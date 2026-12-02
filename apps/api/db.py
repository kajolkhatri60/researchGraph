"""Database engine, session factory, and FastAPI dependency for ResearchGraph."""

import os
from collections.abc import Generator

from sqlalchemy import Engine, event
from sqlmodel import Session, create_engine

DATABASE_URL: str = os.environ.get(
    "DATABASE_URL",
    "sqlite:///researchgraph.db",
)

engine: Engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)


@event.listens_for(engine, "connect")
def _set_sqlite_pragma(dbapi_connection: object, connection_record: object) -> None:  # noqa: ARG001
    """Enable foreign key enforcement on every new SQLite connection."""
    cursor = dbapi_connection.cursor()  # type: ignore[union-attr]
    cursor.execute("PRAGMA foreign_keys = ON")
    cursor.close()


def get_session() -> Generator[Session, None, None]:
    """FastAPI dependency that yields a database session and closes it afterwards."""
    with Session(engine) as session:
        yield session
