"""LLM gateway — single entry point for all LLM calls in ResearchGraph.

All other modules MUST call this module; no module may make direct LLM API
calls.  Implements provider failover, per-provider retry with exponential
backoff, structured logging (never logs API keys or prompt content), and
concurrent provider health probing.
"""

import asyncio
import logging
import os
from dataclasses import dataclass, field
from typing import TypedDict

from openai import AsyncOpenAI, BadRequestError, NotFoundError, RateLimitError

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Data types
# ---------------------------------------------------------------------------


@dataclass
class ProviderConfig:
    """Static configuration for a single LLM provider."""

    name: str
    enabled: bool
    base_url: str
    api_key: str  # empty string when no key is required (e.g. Ollama)
    model: str


@dataclass
class ProviderStatus:
    """Runtime reachability status for a provider."""

    name: str
    reachable: bool
    model: str
    error: str | None = None


class LLMMessage(TypedDict):
    """A single message in an LLM conversation."""

    role: str  # "system" | "user" | "assistant"
    content: str


class NoProviderAvailableError(Exception):
    """Raised when every configured provider has been exhausted."""


# ---------------------------------------------------------------------------
# Provider configuration (read from env at import time)
# ---------------------------------------------------------------------------

_GROQ_KEY = os.environ.get("GROQ_API_KEY", "")
_GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")
_OPENROUTER_KEY = os.environ.get("OPENROUTER_API_KEY", "")
_OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434/v1")


def _build_providers() -> list[ProviderConfig]:
    """Return the ordered list of provider configs derived from env vars."""
    return [
        ProviderConfig(
            name="groq",
            enabled=bool(_GROQ_KEY),
            base_url="https://api.groq.com/openai/v1",
            api_key=_GROQ_KEY,
            model="openai/gpt-oss-20b",
        ),
        ProviderConfig(
            name="gemini",
            enabled=bool(_GEMINI_KEY),
            base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
            api_key=_GEMINI_KEY,
            model="gemini-1.5-flash",
        ),
        ProviderConfig(
            name="openrouter",
            enabled=bool(_OPENROUTER_KEY),
            base_url="https://openrouter.ai/api/v1",
            api_key=_OPENROUTER_KEY,
            model="mistralai/mistral-7b-instruct",
        ),
        ProviderConfig(
            name="ollama",
            enabled=True,  # always enabled; no key required
            base_url=_OLLAMA_BASE_URL,
            api_key="ollama",  # AsyncOpenAI requires a non-empty string
            model="llama3",
        ),
    ]


# Module-level provider list; callers may replace this for testing.
PROVIDERS: list[ProviderConfig] = field(default_factory=_build_providers)
PROVIDERS = _build_providers()

# ---------------------------------------------------------------------------
# Core completion call
# ---------------------------------------------------------------------------

_MAX_ATTEMPTS: int = 3
_BACKOFF_SECONDS: tuple[float, ...] = (1.0, 2.0)


async def complete(
    messages: list[LLMMessage],
    max_tokens: int = 1024,
    temperature: float = 0.7,
) -> str:
    """Call the first available LLM provider and return the assistant reply.

    Iterates through enabled providers in order.  For each provider up to
    ``_MAX_ATTEMPTS`` attempts are made with exponential backoff (1 s, 2 s).
    HTTP 429 (rate-limit) immediately moves to the next provider.

    Args:
        messages: Conversation history to send to the model.
        max_tokens: Maximum tokens in the completion.
        temperature: Sampling temperature.

    Returns:
        The assistant message content as a plain string.

    Raises:
        NoProviderAvailableError: When every enabled provider is exhausted.
    """
    enabled = [p for p in PROVIDERS if p.enabled]

    for provider in enabled:
        client = AsyncOpenAI(base_url=provider.base_url, api_key=provider.api_key)

        for attempt in range(1, _MAX_ATTEMPTS + 1):
            logger.info(
                "LLM attempt: provider=%s model=%s attempt=%d",
                provider.name,
                provider.model,
                attempt,
            )
            try:
                response = await client.chat.completions.create(
                    model=provider.model,
                    messages=messages,  # type: ignore[arg-type]
                    max_tokens=max_tokens,
                    temperature=temperature,
                )
                content = response.choices[0].message.content or ""
                logger.info(
                    "LLM success: provider=%s model=%s attempt=%d",
                    provider.name,
                    provider.model,
                    attempt,
                )
                return content

            except RateLimitError:
                logger.warning(
                    "LLM rate-limited: provider=%s model=%s — moving to next provider",
                    provider.name,
                    provider.model,
                )
                break  # do not retry; skip to the next provider

            except Exception as exc:  # noqa: BLE001
                logger.warning(
                    "LLM error: provider=%s model=%s attempt=%d error=%s",
                    provider.name,
                    provider.model,
                    attempt,
                    type(exc).__name__,
                )
                if attempt < _MAX_ATTEMPTS:
                    await asyncio.sleep(_BACKOFF_SECONDS[attempt - 1])
                # else fall through to the next provider

    raise NoProviderAvailableError("All configured LLM providers are unavailable or exhausted.")


# ---------------------------------------------------------------------------
# Provider health probing
# ---------------------------------------------------------------------------


async def probe_provider(config: ProviderConfig) -> bool:
    """Ping a single provider with a minimal completion request.

    A provider is considered reachable if it responds at all — even with a
    400 (bad model) or 404 (model not found) response.  Those errors mean the
    API endpoint is up and the credentials are valid; only connection errors,
    timeouts, and 401/403 auth failures count as unreachable.

    Args:
        config: Provider configuration to probe.

    Returns:
        ``True`` if the provider responded successfully, ``False`` otherwise.
    """
    try:
        client = AsyncOpenAI(
            base_url=config.base_url,
            api_key=config.api_key,
            timeout=5.0,
        )
        await client.chat.completions.create(
            model=config.model,
            messages=[{"role": "user", "content": "hi"}],
            max_tokens=1,
            temperature=0.0,
        )
        return True
    except (BadRequestError, NotFoundError):
        # Provider is reachable — credentials valid, model name mismatch only.
        return True
    except Exception:  # noqa: BLE001
        return False


async def get_provider_status() -> list[ProviderStatus]:
    """Return the reachability status of every enabled provider.

    Probes all enabled providers concurrently.

    Returns:
        A list of :class:`ProviderStatus` objects, one per enabled provider.
    """
    enabled = [p for p in PROVIDERS if p.enabled]

    async def _probe(config: ProviderConfig) -> ProviderStatus:
        reachable = await probe_provider(config)
        return ProviderStatus(
            name=config.name,
            reachable=reachable,
            model=config.model,
            error=None if reachable else "unreachable",
        )

    results = await asyncio.gather(*(_probe(p) for p in enabled))
    return list(results)
