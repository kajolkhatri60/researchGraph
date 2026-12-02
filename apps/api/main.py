"""FastAPI application entry point for ResearchGraph API."""

# Load .env from the repo root (two levels up from apps/api/) before any
# other module reads environment variables.  This runs before the gateway
# module-level os.environ.get() calls.
import pathlib

from dotenv import load_dotenv

_ENV_FILE = pathlib.Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(_ENV_FILE, override=False)

import subprocess  # noqa: E402
from collections.abc import AsyncGenerator  # noqa: E402
from contextlib import asynccontextmanager  # noqa: E402

from fastapi import FastAPI  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from sqlmodel import Session  # noqa: E402

from db import engine  # noqa: E402
from routers import health, llm, workspaces, ws  # noqa: E402
from services.seed_service import seed_demo_workspace  # noqa: E402


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Run startup tasks before the application begins serving requests."""
    # Apply all pending database migrations.
    subprocess.run(["alembic", "upgrade", "head"], check=True)  # noqa: S603, S607

    # Seed the demo workspace when no workspaces exist yet.
    with Session(engine) as session:
        seed_demo_workspace(session)

    yield


app = FastAPI(title="ResearchGraph API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(workspaces.router, prefix="/api/workspaces")
app.include_router(ws.router, prefix="/ws")
app.include_router(llm.router, prefix="/api/llm")
