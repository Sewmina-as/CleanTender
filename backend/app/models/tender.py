from datetime import datetime

from sqlalchemy import BigInteger, DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class Tender(Base):
    __tablename__ = "tenders"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(80), default="general")
    budget_lovelace: Mapped[int] = mapped_column(BigInteger)
    bidding_end: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    reveal_end: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    # draft -> open -> reveal -> awarded -> completed
    status: Mapped[str] = mapped_column(String(20), default="draft")
    escrow_tx: Mapped[str | None] = mapped_column(String(64), nullable=True)
    midnight_contract: Mapped[str | None] = mapped_column(String(64), nullable=True)
    winner_payout_key: Mapped[str | None] = mapped_column(String(56), nullable=True)
    winning_bid: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
