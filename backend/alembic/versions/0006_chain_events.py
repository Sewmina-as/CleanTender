"""chain_events

Revision ID: 0006
Revises: 0005
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "0006"
down_revision: str | None = "0005"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "chain_events",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("chain", sa.String(20), nullable=False),
        sa.Column("tender_id", sa.Integer(), nullable=True),
        sa.Column("event_type", sa.String(60), nullable=False),
        sa.Column("tx_hash", sa.String(64), nullable=True),
        sa.Column(
            "payload",
            postgresql.JSONB(),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column(
            "observed_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.ForeignKeyConstraint(["tender_id"], ["tenders.id"], ondelete="SET NULL"),
        sa.UniqueConstraint("chain", "tx_hash", "event_type", name="uq_chain_events_chain_tx_type"),
        sa.CheckConstraint("chain IN ('cardano','midnight')", name="ck_chain_events_chain"),
    )
    op.create_index("ix_chain_events_tender_id", "chain_events", ["tender_id"])


def downgrade() -> None:
    op.drop_index("ix_chain_events_tender_id", table_name="chain_events")
    op.drop_table("chain_events")
