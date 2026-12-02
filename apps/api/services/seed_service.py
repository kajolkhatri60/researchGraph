"""Demo workspace seeding — creates the demo workspace only when the DB is empty."""

from datetime import UTC, datetime

from sqlmodel import Session, select

from models.workspace import Workspace

DEMO_WORKSPACE_ID = "00000000-0000-4000-8000-000000000001"
DEMO_WORKSPACE_NAME = "Paper reproduction: demo"


def seed_demo_workspace(session: Session) -> None:
    """Create the demo workspace if no workspaces exist in the database.

    This is a one-time seed: if any workspace is present (even a user-created
    one), the function does nothing.  It will NOT recreate the demo workspace
    if a user later deletes it — use ``workspace_service.get_or_create_demo_workspace``
    for that behaviour.
    """
    statement = select(Workspace).limit(1)
    existing = session.exec(statement).first()
    if existing is not None:
        return

    now = datetime.now(tz=UTC)
    demo = Workspace(
        id=DEMO_WORKSPACE_ID,
        name=DEMO_WORKSPACE_NAME,
        created_at=now,
        updated_at=now,
    )
    session.add(demo)
    session.commit()
