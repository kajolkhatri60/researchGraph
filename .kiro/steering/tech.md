# Technology (locked, do not substitute without asking)

Frontend (apps/web): React 18 + TypeScript (strict, no `any`) + Vite + Tailwind CSS +
shadcn/ui + @xyflow/react (canvas) + Zustand (state) + lucide-react (icons) +
cmdk (command palette) + framer-motion (minimal use).
Backend (apps/api): Python 3.11 + FastAPI + SQLModel/SQLite + Pydantic + WebSocket.
AI: OpenAI-compatible client behind ONE gateway module with provider failover
(free tiers: several providers, plus optional local Ollama). Provider keys come from .env.
Embeddings: sentence-transformers all-MiniLM-L6-v2 on CPU. PDF: PyMuPDF.
Runner: `uv` virtual environment per run in `.runs/<run_id>/`, subprocess with timeouts.
Chat control: python-telegram-bot (optional module).

## Engineering rules
- Must run on a laptop CPU. No paid services or GPUs required.
- All LLM calls go through `apps/api/llm/gateway.py` (failover, retries, logging, rate-limit handling).
- Every agent action writes an `agent_events` row with action, reason and source BEFORE running.
- Runner may only execute inside `.runs/<run_id>/`; installs and code execution need approval.
- Provide `.env.example`; never commit secrets.
- Python: type hints everywhere, ruff-clean. TypeScript: strict, ESLint-clean.
- Add pytest tests for: Fix Memory lookup, controller scoring, runner error capture.
- Graceful degradation: if no LLM provider is reachable, the app still loads and shows a clear status.
