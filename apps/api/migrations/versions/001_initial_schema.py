"""Initial schema: create all 12 tables.

Revision ID: 001
Revises:
Create Date: 2024-01-01 00:00:00.000000

Tables are created in FK-dependency order to avoid constraint violations:
  workspaces → groups → nodes → edges, tags, node_tags, notes, agents →
  agent_events, claims → runs → fixes

The claims↔runs circular FK is resolved by:
  1. Creating claims first with run_id omitted (added as a column post-runs).
  2. Creating runs (which has nullable FK to claims).
  3. Adding run_id column to claims after runs exists.
  This is safe because both FK columns are nullable.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# ---------------------------------------------------------------------------
# revision identifiers
# ---------------------------------------------------------------------------

revision: str = "001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


# ---------------------------------------------------------------------------
# upgrade
# ---------------------------------------------------------------------------

def upgrade() -> None:
    # 1. workspaces — no foreign keys
    op.create_table(
        "workspaces",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    # 2. groups — FK → workspaces
    op.create_table(
        "groups",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("workspace_id", sa.String(), nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("color_token", sa.String(), nullable=False),
        sa.Column("kind", sa.String(), nullable=False),
        sa.ForeignKeyConstraint(["workspace_id"], ["workspaces.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "kind IN ('topic', 'source_type', 'custom')",
            name="ck_groups_kind",
        ),
    )
    op.create_index("ix_groups_workspace_id", "groups", ["workspace_id"])

    # 3. nodes — FK → workspaces, FK → groups (nullable)
    op.create_table(
        "nodes",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("workspace_id", sa.String(), nullable=False),
        sa.Column("type", sa.String(), nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("url", sa.String(), nullable=True),
        sa.Column("preview", sa.Text(), nullable=True),
        sa.Column("metadata_json", sa.Text(), nullable=True),
        sa.Column("x", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("y", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("group_id", sa.String(), nullable=True),
        sa.Column("read_state", sa.String(), nullable=False, server_default="unread"),
        sa.Column("why_added", sa.Text(), nullable=True),
        sa.Column("importance", sa.String(), nullable=False, server_default="medium"),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["workspace_id"], ["workspaces.id"]),
        sa.ForeignKeyConstraint(["group_id"], ["groups.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "type IN ('paper', 'link', 'dataset', 'code', 'note',"
            " 'question', 'claim', 'run', 'result', 'fix')",
            name="ck_nodes_type",
        ),
        sa.CheckConstraint(
            "read_state IN ('unread', 'reading', 'read')",
            name="ck_nodes_read_state",
        ),
        sa.CheckConstraint(
            "importance IN ('low', 'medium', 'high')",
            name="ck_nodes_importance",
        ),
    )
    op.create_index("ix_nodes_workspace_id", "nodes", ["workspace_id"])

    # 4. edges — FK → workspaces, FK → nodes×2
    op.create_table(
        "edges",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("workspace_id", sa.String(), nullable=False),
        sa.Column("source_id", sa.String(), nullable=False),
        sa.Column("target_id", sa.String(), nullable=False),
        sa.Column("kind", sa.String(), nullable=False),
        sa.Column("status", sa.String(), nullable=False, server_default="pending"),
        sa.Column("label", sa.String(), nullable=True),
        sa.Column("created_by", sa.String(), nullable=False, server_default="user"),
        sa.Column("reason", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["workspace_id"], ["workspaces.id"]),
        sa.ForeignKeyConstraint(["source_id"], ["nodes.id"]),
        sa.ForeignKeyConstraint(["target_id"], ["nodes.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "kind IN ('manual', 'suggested', 'derived')",
            name="ck_edges_kind",
        ),
        sa.CheckConstraint(
            "status IN ('accepted', 'pending', 'rejected')",
            name="ck_edges_status",
        ),
    )
    op.create_index("ix_edges_workspace_id", "edges", ["workspace_id"])

    # 5. tags — FK → workspaces
    op.create_table(
        "tags",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("workspace_id", sa.String(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("color_token", sa.String(), nullable=False),
        sa.ForeignKeyConstraint(["workspace_id"], ["workspaces.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("workspace_id", "name", name="uq_tags_workspace_name"),
    )
    op.create_index("ix_tags_workspace_id", "tags", ["workspace_id"])

    # 6. node_tags — FK → nodes, FK → tags (composite PK)
    op.create_table(
        "node_tags",
        sa.Column("node_id", sa.String(), nullable=False),
        sa.Column("tag_id", sa.String(), nullable=False),
        sa.ForeignKeyConstraint(["node_id"], ["nodes.id"]),
        sa.ForeignKeyConstraint(["tag_id"], ["tags.id"]),
        sa.PrimaryKeyConstraint("node_id", "tag_id"),
    )

    # 7. notes — FK → nodes
    op.create_table(
        "notes",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("node_id", sa.String(), nullable=False),
        sa.Column("body_markdown", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["node_id"], ["nodes.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_notes_node_id", "notes", ["node_id"])

    # 8. agents — no foreign keys
    op.create_table(
        "agents",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("role", sa.String(), nullable=False),
        sa.Column("status", sa.String(), nullable=False, server_default="active"),
        sa.Column("score", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("tries", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("successes", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("prompt_version", sa.String(), nullable=False),
        sa.Column("spawned_from_error_class", sa.String(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("retired_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "status IN ('active', 'retired')",
            name="ck_agents_status",
        ),
    )

    # 9. agent_events — FK → workspaces, FK → agents (nullable), FK → nodes (nullable)
    op.create_table(
        "agent_events",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("workspace_id", sa.String(), nullable=False),
        sa.Column("agent_id", sa.String(), nullable=True),
        sa.Column("action", sa.String(), nullable=False),
        sa.Column("reason", sa.Text(), nullable=False),
        sa.Column("source_ref", sa.String(), nullable=False),
        sa.Column("risk", sa.String(), nullable=False, server_default="low"),
        sa.Column("status", sa.String(), nullable=False, server_default="proposed"),
        sa.Column("simulated", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("result_node_id", sa.String(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["workspace_id"], ["workspaces.id"]),
        sa.ForeignKeyConstraint(["agent_id"], ["agents.id"]),
        sa.ForeignKeyConstraint(["result_node_id"], ["nodes.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "risk IN ('low', 'high')",
            name="ck_agent_events_risk",
        ),
        sa.CheckConstraint(
            "status IN ('proposed', 'approved', 'rejected', 'running',"
            " 'done', 'failed', 'paused')",
            name="ck_agent_events_status",
        ),
    )
    op.create_index("ix_agent_events_workspace_id", "agent_events", ["workspace_id"])

    # 10. claims — created before runs to break the circular FK.
    #     run_id column is omitted here and added after runs is created.
    op.create_table(
        "claims",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("node_id", sa.String(), nullable=False),
        sa.Column("paper_node_id", sa.String(), nullable=True),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("metric", sa.String(), nullable=True),
        sa.Column("reported_value", sa.Float(), nullable=True),
        sa.Column("observed_value", sa.Float(), nullable=True),
        sa.Column("gap", sa.Float(), nullable=True),
        sa.Column("source_page", sa.String(), nullable=True),
        sa.Column("status", sa.String(), nullable=False, server_default="untested"),
        # run_id added below after runs table is created
        sa.ForeignKeyConstraint(["node_id"], ["nodes.id"]),
        sa.ForeignKeyConstraint(["paper_node_id"], ["nodes.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "status IN ('untested', 'reproduced', 'partial', 'failed')",
            name="ck_claims_status",
        ),
    )
    op.create_index("ix_claims_node_id", "claims", ["node_id"])

    # 11. runs — FK → workspaces, FK → claims (nullable)
    op.create_table(
        "runs",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("workspace_id", sa.String(), nullable=False),
        sa.Column("claim_id", sa.String(), nullable=True),
        sa.Column("repo_url", sa.String(), nullable=False),
        sa.Column("commit_sha", sa.String(), nullable=True),
        sa.Column("command", sa.Text(), nullable=False),
        sa.Column("env_lock_json", sa.Text(), nullable=True),
        sa.Column("fidelity", sa.String(), nullable=False, server_default="smoke_test"),
        sa.Column("status", sa.String(), nullable=False, server_default="queued"),
        sa.Column("metrics_json", sa.Text(), nullable=True),
        sa.Column("log_path", sa.String(), nullable=True),
        sa.Column("duration_s", sa.Float(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["workspace_id"], ["workspaces.id"]),
        sa.ForeignKeyConstraint(["claim_id"], ["claims.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "fidelity IN ('read_only', 'smoke_test', 'scaled_down', 'full')",
            name="ck_runs_fidelity",
        ),
        sa.CheckConstraint(
            "status IN ('queued', 'running', 'succeeded', 'failed')",
            name="ck_runs_status",
        ),
    )
    op.create_index("ix_runs_workspace_id", "runs", ["workspace_id"])

    # Add run_id FK column to claims now that runs table exists.
    with op.batch_alter_table("claims") as batch_op:
        batch_op.add_column(sa.Column("run_id", sa.String(), nullable=True))
        batch_op.create_foreign_key(
            "fk_claims_run_id",
            "runs",
            ["run_id"],
            ["id"],
        )

    # 12. fixes — FK → runs (nullable)
    op.create_table(
        "fixes",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("error_fingerprint", sa.String(), nullable=False),
        sa.Column("error_class", sa.String(), nullable=False),
        sa.Column("error_sample", sa.Text(), nullable=False),
        sa.Column("fix_action_json", sa.Text(), nullable=False),
        sa.Column("success_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("fail_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("source_run_id", sa.String(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["source_run_id"], ["runs.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("error_fingerprint", name="uq_fixes_error_fingerprint"),
    )


# ---------------------------------------------------------------------------
# downgrade
# ---------------------------------------------------------------------------

def downgrade() -> None:
    # Drop in reverse order
    op.drop_table("fixes")

    # Remove run_id from claims before dropping runs
    with op.batch_alter_table("claims") as batch_op:
        batch_op.drop_constraint("fk_claims_run_id", type_="foreignkey")
        batch_op.drop_column("run_id")

    op.drop_index("ix_runs_workspace_id", table_name="runs")
    op.drop_table("runs")

    op.drop_index("ix_claims_node_id", table_name="claims")
    op.drop_table("claims")

    op.drop_index("ix_agent_events_workspace_id", table_name="agent_events")
    op.drop_table("agent_events")

    op.drop_table("agents")

    op.drop_index("ix_notes_node_id", table_name="notes")
    op.drop_table("notes")

    op.drop_table("node_tags")

    op.drop_index("ix_tags_workspace_id", table_name="tags")
    op.drop_table("tags")

    op.drop_index("ix_edges_workspace_id", table_name="edges")
    op.drop_table("edges")

    op.drop_index("ix_nodes_workspace_id", table_name="nodes")
    op.drop_table("nodes")

    op.drop_index("ix_groups_workspace_id", table_name="groups")
    op.drop_table("groups")

    op.drop_table("workspaces")
