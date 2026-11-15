"""baseline tenders table (the table that already exists)

Revision ID: 0001
Revises:
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Existing databases that already have this table: run `alembic stamp 0001` once.
    op.create_table(
        "tenders",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("category", sa.String(80), nullable=False),
        sa.Column("budget_lovelace", sa.BigInteger(), nullable=False),
        sa.Column("bidding_end", sa.DateTime(timezone=True), nullable=False),
        sa.Column("reveal_end", sa.DateTime(timezone=True), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("escrow_tx", sa.String(64), nullable=True),
        sa.Column("midnight_contract", sa.String(64), nullable=True),
        sa.Column("winner_payout_key", sa.String(56), nullable=True),
        sa.Column("winning_bid", sa.BigInteger(), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
    )


def downgrade() -> None:
    op.drop_table("tenders")
