"""Alembic environment for ResearchGraph.

Reads DATABASE_URL from the environment (falls back to the default SQLite
path used by db.py).  Imports every SQLModel table so that autogenerate
and hand-written migrations can reference the full metadata.
"""

import os
from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool
from sqlmodel import SQLModel

# --- import all models so their tables are registered on SQLModel.metadata ---
import models  # noqa: F401  (registers Workspace, Group, Node, …)

# ---------------------------------------------------------------------------

config = context.config

# Override the sqlalchemy.url from the environment variable.
db_url: str = os.environ.get("DATABASE_URL", "sqlite:///researchgraph.db")
config.set_main_option("sqlalchemy.url", db_url)

# Optionally configure Python logging from the ini file.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = SQLModel.metadata


# ---------------------------------------------------------------------------
# Offline mode — emit SQL to stdout / a file without a live connection.
# ---------------------------------------------------------------------------

def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        render_as_batch=True,  # required for SQLite ALTER support
    )
    with context.begin_transaction():
        context.run_migrations()


# ---------------------------------------------------------------------------
# Online mode — connect and run migrations transactionally.
# ---------------------------------------------------------------------------

def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            render_as_batch=True,  # required for SQLite ALTER support
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
