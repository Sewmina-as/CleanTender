"""Bring awarded tenders up to date from the Cardano escrow (read only)."""

import logging
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.tender import Tender
from app.services.cardano import BlockfrostClient, CardanoError
from app.services.chain_events import record_event
from app.services.tender_lifecycle import advance_open_tenders, complete_if_all_released, get_tender

logger = logging.getLogger(__name__)


def sync_awarded_tender(
    db: Session, tender_id: int, client: BlockfrostClient, now: datetime | None = None
) -> list[str]:
    """Mark milestones released as the escrow's paid_count grows. Safe to run twice."""
    now = now or datetime.now(UTC)
    tender = get_tender(db, tender_id, lock=True)
    if tender.status != "awarded" or not tender.escrow_tx:
        db.rollback()
        return []
    state = client.find_escrow_state(tender.escrow_tx, tender.buyer_key_hash)
    actions: list[str] = []
    if state is None:
        db.rollback()
        logger.warning("tender %s: escrow state not found on chain", tender_id)
        return ["escrow_state_not_found"]

    if (
        tender.winner_payout_key
        and state.datum.vendor_hash
        and state.datum.vendor_hash != tender.winner_payout_key
    ):
        logger.warning("tender %s: escrow vendor differs from the relayed winner", tender_id)
        actions.append("vendor_mismatch")

    milestones = tender.milestones
    paid = state.paid_count
    if paid > len(milestones):
        logger.warning(
            "tender %s: paid_count %s exceeds %s milestones", tender_id, paid, len(milestones)
        )
        paid = len(milestones)
    for m in milestones[:paid]:
        if m.status != "released":
            m.status = "released"
            m.released_at = now
            if m.position == paid - 1 and state.utxo_tx_hash != tender.escrow_tx:
                m.release_tx = state.utxo_tx_hash
            actions.append(f"milestone_{m.position}_released")
    record_event(
        db,
        chain="cardano",
        event_type="escrow_state",
        tender_id=tender_id,
        tx_hash=state.utxo_tx_hash,
        payload={"paid_count": state.paid_count, "address": state.address},
    )
    if complete_if_all_released(db, tender):
        actions.append("tender_completed")
    db.commit()
    return actions


def sync_awarded_tenders(db: Session, client: BlockfrostClient) -> dict[int, list[str]]:
    ids = db.scalars(select(Tender.id).where(Tender.status == "awarded")).all()
    results: dict[int, list[str]] = {}
    for tender_id in ids:
        try:
            results[tender_id] = sync_awarded_tender(db, tender_id, client)
        except CardanoError as exc:
            db.rollback()
            logger.warning("tender %s: cardano sync failed: %s", tender_id, exc)
        except Exception:
            db.rollback()
            logger.exception("tender %s: cardano sync crashed", tender_id)
    return results


def sync_one(db: Session, tender_id: int, client: BlockfrostClient | None) -> list[str]:
    """Admin 'force sync': advance deadlines and read the escrow for one tender."""
    tender = get_tender(db, tender_id)
    actions: list[str] = []
    if tender.status == "open" and tender.bidding_end <= datetime.now(UTC):
        if tender_id in advance_open_tenders(db):
            actions.append("moved_to_reveal")
    if client is not None:
        actions += sync_awarded_tender(db, tender_id, client)
    return actions
