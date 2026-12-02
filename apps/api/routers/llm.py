"""LLM router — exposes provider health status at GET /api/llm/status."""

from fastapi import APIRouter
from pydantic import BaseModel

from llm.gateway import ProviderStatus, get_provider_status

router = APIRouter(tags=["llm"])


class ProviderStatusResponse(BaseModel):
    """Response schema for the LLM status endpoint."""

    providers: list[ProviderStatus]

    model_config = {"from_attributes": True}


@router.get("/status", response_model=ProviderStatusResponse)
async def llm_status() -> ProviderStatusResponse:
    """Return the reachability status of every configured LLM provider.

    Probes all enabled providers concurrently and reports whether each one
    responded successfully.
    """
    statuses: list[ProviderStatus] = await get_provider_status()
    return ProviderStatusResponse(providers=statuses)
