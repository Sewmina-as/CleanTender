"""milestones

Revision ID: 0003
Revises: 0002
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0003"
down_revision: str | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "milestones",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("tender_id", sa.Integer(), nullable=False),
        sa.Column("position", sa.Integer(), nullable=False),
        sa.Column("amount_lovelace", sa.BigInteger(), nullable=False),
        sa.Column("status", sa.String(20), server_default="pending", nullable=False),
        sa.Column("approved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("release_tx", sa.String(64), nullable=True),
        sa.Column("released_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["tender_id"], ["tenders.id"], ondelete="CASCADE"),
        sa.UniqueConstraint("tender_id", "position", name="uq_milestones_tender_position"),
        sa.CheckConstraint(
            "status IN ('pending','approved','released')", name="ck_milestones_status"
        ),
        sa.CheckConstraint("position >= 0", name="ck_milestones_position"),
        sa.CheckConstraint("amount_lovelace > 0", name="ck_milestones_amount"),
    )
    op.create_index("ix_milestones_tender_id", "milestones", ["tender_id"])


def downgrade() -> None:
    op.drop_index("ix_milestones_tender_id", table_name="milestones")
    op.drop_table("milestones")
