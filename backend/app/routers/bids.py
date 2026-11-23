import re
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import AppError, ConflictError, NotFoundError
from app.core.security import Principal, require_vendor
from app.db.session import get_db
from app.models.bid_index import BidIndex
from app.schemas.chain import BidCreate, BidOut, BidRevealRequest
from app.services import bid_commitments
from app.services import tender_lifecycle as lifecycle
from app.services.chain_events import record_event

router = APIRouter(tags=["bids"])

_HEX = re.compile(r"^[0-9a-fA-F]+$")
_HEX64 = re.compile(r"^[0-9a-fA-F]{64}$")


def _now() -> datetime:
    return datetime.now(UTC)


def _require_database_mode(action: str) -> None:
    if settings.midnight_mode:
        raise AppError(
            409,
            "use_midnight",
            f"This deployment runs sealed bids on Midnight: {action} with the tender's Midnight "
            "contract. The bid list here updates from the ledger.",
        )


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
    _vendor: Annotated[Principal, Depends(require_vendor)],
) -> BidIndex:
    _require_database_mode("place your bid")
    tender = lifecycle.get_tender(db, tender_id)
    now = _now()
    if tender.status != "open":
        raise AppError(
            status_code=400,
            code="invalid_state",
            message=f"Cannot submit bid: tender is currently in '{tender.status}' status, must be 'open'.",
        )
    # The worker moves the status every few seconds; the deadline itself is what counts.
    if now >= tender.bidding_end:
        raise AppError(400, "bidding_closed", "Bidding has closed for this tender.")

    bidder_key = bid_in.bidder_key.strip().lower()
    if not _HEX.match(bidder_key):
        raise AppError(
            status_code=400,
            code="invalid_key",
            message="Bidder key must be a valid hex string of at least 16 characters.",
        )

    commitment = bid_in.commitment.strip().lower()
    if not _HEX64.match(commitment):
        raise AppError(
            status_code=400,
            code="invalid_commitment",
            message="Commitment must be a 64-hex SHA-256 hash.",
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
        placed_at=now,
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


@router.post("/tenders/{tender_id}/bids/reveal", response_model=BidOut)
def reveal_bid(
    tender_id: int,
    body: BidRevealRequest,
    db: Annotated[Session, Depends(get_db)],
) -> BidIndex:
    """Open a sealed bid. The commitment is recomputed from the secret and must match exactly."""
    _require_database_mode("reveal your bid")
    tender = lifecycle.get_tender(db, tender_id, lock=True)
    now = _now()

    if tender.status not in ("open", "reveal"):
        raise AppError(
            400, "invalid_state", f"Bids cannot be revealed while the tender is '{tender.status}'."
        )
    if now < tender.bidding_end:
        raise AppError(400, "bidding_open", "Bidding is still open. Reveal after it closes.")
    if now >= tender.reveal_end:
        raise AppError(400, "reveal_closed", "The reveal period has ended.")

    secret = body.secret.strip().lower()
    if not _HEX.match(secret):
        raise AppError(400, "invalid_secret", "The bid secret must be a hex string.")

    # Find the bid: new bids by the key derived from the secret, old bids by the key itself.
    candidates = {bid_commitments.bidder_key_for(secret), secret}
    bid = db.scalars(
        select(BidIndex)
        .where(BidIndex.tender_id == tender_id, BidIndex.bidder_key.in_(candidates))
        .with_for_update()
    ).first()
    if bid is None:
        raise NotFoundError("Sealed bid for this secret")
    if bid.revealed_at is not None:
        raise ConflictError("already_revealed", "This bid has already been revealed.")

    scheme = bid_commitments.verify_reveal(
        stored_bidder_key=bid.bidder_key,
        stored_commitment=bid.commitment,
        secret=secret,
        amount_lovelace=body.amount_lovelace,
        amount_text=body.amount_text,
    )
    if scheme is None:
        raise AppError(
            400,
            "commitment_mismatch",
            "The amount does not match the sealed bid. Use the exact amount from your bid receipt.",
        )
    if scheme == "legacy":
        # The old form sent bid_amount = round(ADA * 1e6); make sure the text gives the same value.
        if bid_commitments.ada_text_to_lovelace(body.amount_text or "") != body.amount_lovelace:
            raise AppError(400, "commitment_mismatch", "ADA text and lovelace amount disagree.")

    if body.amount_lovelace > tender.budget_lovelace:
        raise AppError(400, "over_budget", "This bid is above the tender budget and is not valid.")

    bid.revealed_amount = body.amount_lovelace
    bid.revealed_at = now
    bid.payout_key = body.payout_key
    record_event(
        db,
        chain="midnight",
        event_type="bid_revealed",
        tender_id=tender_id,
        tx_hash=None,
        payload={
            "bidder_key": bid.bidder_key,
            "amount_lovelace": body.amount_lovelace,
            "scheme": scheme,
            "verified_by": "backend",
        },
    )
    db.commit()
    db.refresh(bid)
    return bid
