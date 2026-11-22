import hashlib
from datetime import UTC, datetime
import re
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import AppError, ConflictError
from app.db.session import get_db
from app.models.bid_index import BidIndex
from app.schemas.chain import BidCreate, BidOut
from app.services import tender_lifecycle as lifecycle

router = APIRouter(tags=["bids"])

_HEX = re.compile(r"^[0-9a-fA-F]+$")


@router.get("/tenders/{tender_id}/bids", response_model=list[BidOut])
def list_bids(
    tender_id: int,
    db: Annotated[Session, Depends(get_db)],
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[BidIndex]:
    lifecycle.get_tender(db, tender_id)
    stmt = (
        select(BidIndex)
        .where(BidIndex.tender_id == tender_id)
        .order_by(BidIndex.placed_at, BidIndex.id)
        .limit(limit)
        .offset(offset)
    )
    return list(db.scalars(stmt).all())


@router.post(
    "/tenders/{tender_id}/bids",
    response_model=BidOut,
    status_code=status.HTTP_201_CREATED,
)
def submit_bid(
    tender_id: int,
    bid_in: BidCreate,
    db: Annotated[Session, Depends(get_db)],
) -> BidIndex:
    tender = lifecycle.get_tender(db, tender_id)
    if tender.status != "open":
        raise AppError(
            status_code=400,
            code="invalid_state",
            message=f"Cannot submit bid: tender is currently in '{tender.status}' status, must be 'open'.",
        )

    bidder_key = bid_in.bidder_key.strip().lower()
    if len(bidder_key) < 16 or not _HEX.match(bidder_key):
        raise AppError(
            status_code=400,
            code="invalid_key",
            message="Bidder key must be a valid hex string of at least 16 characters.",
        )

    commitment = bid_in.commitment.strip().lower() if bid_in.commitment else ""
    if not commitment:
        seed = f"{bidder_key}:{bid_in.bid_amount}:{datetime.now(UTC).timestamp()}"
        commitment = hashlib.sha256(seed.encode()).hexdigest()
    elif len(commitment) != 64 or not _HEX.match(commitment):
        raise AppError(
            status_code=400,
            code="invalid_commitment",
            message="Commitment must be a 64-hex SHA-256 / Poseidon hash.",
        )

    existing = db.scalar(
        select(BidIndex).where(
            BidIndex.tender_id == tender_id,
            BidIndex.bidder_key == bidder_key,
        )
    )
    if existing:
        raise ConflictError(
            "bid_exists",
            "This bidder key has already submitted a sealed bid for this tender.",
        )

    bid = BidIndex(
        tender_id=tender_id,
        bidder_key=bidder_key,
        commitment=commitment,
        placed_at=datetime.now(UTC),
    )
    db.add(bid)
    try:
        db.commit()
        db.refresh(bid)
    except IntegrityError:
        db.rollback()
        raise ConflictError(
            "bid_exists",
            "This bidder key has already submitted a sealed bid for this tender.",
        ) from None

    return bid
