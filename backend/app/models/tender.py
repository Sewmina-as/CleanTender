from datetime import datetime, timezone

from sqlalchemy import BigInteger, DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Tender(Base):
    __tablename__ = "tenders"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(80), default="general")
    budget_lovelace: Mapped[int] = mapped_column(BigInteger)
    bidding_end: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    reveal_end: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    # draft -> open -> reveal -> awarded -> completed (or cancelled)
    status: Mapped[str] = mapped_column(String(20), default="draft")
    escrow_tx: Mapped[str | None] = mapped_column(String(64), nullable=True)
    midnight_contract: Mapped[str | None] = mapped_column(String(64), nullable=True)
    winner_payout_key: Mapped[str | None] = mapped_column(String(56), nullable=True)
    winning_bid: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), default=utcnow
    )
    buyer_key_hash: Mapped[str | None] = mapped_column(String(56), nullable=True)
    auditor_key_hash: Mapped[str | None] = mapped_column(String(56), nullable=True)
    awarded_tx: Mapped[str | None] = mapped_column(String(64), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), default=utcnow, onupdate=utcnow
    )
