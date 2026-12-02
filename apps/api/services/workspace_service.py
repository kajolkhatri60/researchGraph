"""Workspace service — CRUD operations for the Workspace entity."""

from datetime import UTC, datetime
from uuid import uuid4

from sqlmodel import Session, select

from models.workspace import Workspace

DEMO_WORKSPACE_ID = "00000000-0000-4000-8000-000000000001"
DEMO_WORKSPACE_NAME = "Paper reproduction: demo"


def create_workspace(session: Session, name: str) -> Workspace:
    """Create a new workspace with a UUID v4 id and UTC timestamps."""
    now = datetime.now(tz=UTC)
    workspace = Workspace(
        id=str(uuid4()),
        name=name,
        created_at=now,
        updated_at=now,
    )
    session.add(workspace)
    session.commit()
    session.refresh(workspace)
    return workspace


def list_workspaces(session: Session) -> list[Workspace]:
    """Return all workspaces ordered by created_at descending."""
    statement = select(Workspace).order_by(Workspace.created_at.desc())  # type: ignore[attr-defined]
    return list(session.exec(statement).all())


def get_workspace(session: Session, workspace_id: str) -> Workspace | None:
    """Return a workspace by id, or None if not found."""
    return session.get(Workspace, workspace_id)


def get_or_create_demo_workspace(session: Session) -> Workspace:
    """Return the demo workspace, creating it if it does not exist."""
    existing = session.get(Workspace, DEMO_WORKSPACE_ID)
    if existing is not None:
        return existing
    now = datetime.now(tz=UTC)
    demo = Workspace(
        id=DEMO_WORKSPACE_ID,
        name=DEMO_WORKSPACE_NAME,
        created_at=now,
        updated_at=now,
    )
    session.add(demo)
    session.commit()
    session.refresh(demo)
    return demo


def update_workspace(
    session: Session, workspace_id: str, name: str
) -> Workspace | None:
    """Update workspace name and set updated_at to current UTC time.

    Returns the updated workspace, or None if not found.
    """
    workspace = session.get(Workspace, workspace_id)
    if workspace is None:
        return None
    workspace.name = name
    workspace.updated_at = datetime.now(tz=UTC)
    session.add(workspace)
    session.commit()
    session.refresh(workspace)
    return workspace


def delete_workspace(session: Session, workspace_id: str) -> bool:
    """Delete a workspace. Returns True if deleted, False if not found."""
    workspace = session.get(Workspace, workspace_id)
    if workspace is None:
        return False
    session.delete(workspace)
    session.commit()
    return True
