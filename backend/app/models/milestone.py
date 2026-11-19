from datetime import datetime

<<<<<<< Updated upstream
from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base
from app.models.tender import Tender
=======
from sqlalchemy import BigInteger, DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base
>>>>>>> Stashed changes


class Milestone(Base):
    __tablename__ = "milestones"
<<<<<<< Updated upstream
    __table_args__ = (
        UniqueConstraint("tender_id", "position", name="uq_milestones_tender_position"),
        CheckConstraint("status IN ('pending','approved','released')", name="ck_milestones_status"),
        CheckConstraint("position >= 0", name="ck_milestones_position"),
        CheckConstraint("amount_lovelace > 0", name="ck_milestones_amount"),
        Index("ix_milestones_tender_id", "tender_id"),
    )
=======
>>>>>>> Stashed changes

    id: Mapped[int] = mapped_column(primary_key=True)
    tender_id: Mapped[int] = mapped_column(ForeignKey("tenders.id", ondelete="CASCADE"))
    position: Mapped[int]
    amount_lovelace: Mapped[int] = mapped_column(BigInteger)
<<<<<<< Updated upstream
    status: Mapped[str] = mapped_column(String(20), default="pending", server_default="pending")
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    release_tx: Mapped[str | None] = mapped_column(String(64), nullable=True)
    released_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    tender: Mapped[Tender] = relationship(back_populates="milestones")
=======
    status: Mapped[str] = mapped_column(String(20), default="pending")
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    release_tx: Mapped[str | None] = mapped_column(String(64), nullable=True)
    released_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
>>>>>>> Stashed changes
