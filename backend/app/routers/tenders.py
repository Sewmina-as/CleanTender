from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import AppError
from app.core.security import Principal, ensure_can_manage, ensure_can_view, get_principal, require_buyer
from app.db.session import get_db
from app.models.tender import Tender
from app.schemas.tender import (
    PublishRequest,
    TenderCreate,
    TenderDetail,
    TenderOut,
    TenderPatch,
)
from app.services import auto_open, chain_actions, settlement, auditor_assignment
from app.services import tender_lifecycle as lifecycle

router = APIRouter(prefix="/tenders", tags=["tenders"])
DbSession = Annotated[Session, Depends(get_db)]
Buyer = Annotated[Principal, Depends(require_buyer)]
Viewer = Annotated[Principal, Depends(get_principal)]


def _owned(db: Session, tender_id: int, who: Principal) -> None:
    ensure_can_manage(who, lifecycle.get_tender(db, tender_id).creator_id)


@router.post("", response_model=TenderDetail, status_code=201)
def create_tender(data: TenderCreate, db: DbSession, who: Buyer) -> Tender:
    return lifecycle.create_tender(db, data, creator_id=who.user_id)


@router.get("", response_model=list[TenderOut])
def list_tenders(
    db: DbSession,
    who: Viewer,
    status: str | None = Query(
        default=None, pattern="^(draft|open|reveal|awarded|completed|cancelled)$"
    ),
    category: str | None = Query(default=None, max_length=80),
    creator_id: int | None = Query(default=None, ge=1, description="Only tenders made by this buyer"),
    include_drafts: bool = False,
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[Tender]:
    stmt = select(Tender)
    if creator_id is not None:
        stmt = stmt.where(Tender.creator_id == creator_id)
    elif not (include_drafts and who.role == "admin"):
        # The public list shows published tenders only; drafts appear under the buyer's own list.
        stmt = stmt.where(Tender.status != "draft")
    if creator_id is not None and not (who.role == "admin" or (who.role == "buyer" and who.user_id == creator_id)):
        stmt = stmt.where(Tender.status != "draft")
    if status:
        stmt = stmt.where(Tender.status == status)
    if category:
        stmt = stmt.where(Tender.category == category)
    stmt = stmt.order_by(Tender.created_at.desc(), Tender.id.desc()).limit(limit).offset(offset)
    return list(db.scalars(stmt).all())


@router.get("/{tender_id}", response_model=TenderDetail)
def get_tender(tender_id: int, db: DbSession, who: Viewer) -> Tender:
    tender = lifecycle.get_tender(db, tender_id)
    ensure_can_view(who, tender)
    return tender


@router.patch("/{tender_id}", response_model=TenderDetail)
def patch_tender(tender_id: int, patch: TenderPatch, db: DbSession, who: Buyer) -> Tender:
    _owned(db, tender_id, who)
    return lifecycle.update_draft(db, tender_id, patch)


@router.post("/{tender_id}/publish", response_model=TenderDetail)
def publish_tender(tender_id: int, body: PublishRequest, db: DbSession, who: Buyer) -> Tender:
    _owned(db, tender_id, who)
    if who.role != "admin" and (settings.midnight_mode or body.escrow_tx or body.midnight_contract):
        raise AppError(403, "chain_verification_required", "Use automatic opening; only an administrator may recover real chain references.")
    return lifecycle.publish(db, tender_id, body.escrow_tx, body.midnight_contract, body.escrow_version)


@router.post("/{tender_id}/cancel", response_model=TenderDetail)
def cancel_tender(tender_id: int, db: DbSession, who: Buyer) -> Tender:
    _owned(db, tender_id, who)
    tender = lifecycle.get_tender(db, tender_id)
    locked = tender.status in ("open", "reveal") and chain_actions.escrow_is_real(db, tender)
    return lifecycle.cancel(db, tender_id, escrow_locked=locked)


def _open_state(state: auto_open.OpenState) -> dict[str, object]:
    return {"state": state.state, "error": state.error, "since": state.since}


@router.get("/{tender_id}/auto-open")
def auto_open_status(tender_id: int, db: DbSession, who: Viewer) -> dict[str, object]:
    """Progress of the one-click opening: idle | queued | running | failed | done."""
    tender = lifecycle.get_tender(db, tender_id)
    ensure_can_view(who, tender)
    return _open_state(auto_open.state_of(db, tender))


@router.post("/{tender_id}/auto-open", status_code=202)
def auto_open_start(tender_id: int, db: DbSession, who: Buyer) -> dict[str, object]:
    """Deploy on Midnight, lock the Cardano escrow and open bidding, in the background."""
    _owned(db, tender_id, who)
    return _open_state(auto_open.request(db, lifecycle.get_tender(db, tender_id, lock=True)))


def _action(state: chain_actions.ActionState) -> dict[str, object]:
    return {"state": state.state, "error": state.error, "position": state.position}


@router.get("/{tender_id}/actions")
def tender_actions(tender_id: int, db: DbSession, who: Viewer) -> dict[str, object]:
    """What the tender page needs for its Cardano buttons, and their progress."""
    tender = lifecycle.get_tender(db, tender_id)
    ensure_can_view(who, tender)
    return {
        "can_audit": who.role == "auditor" and auditor_assignment.can_audit(tender, who.user_id),
        "escrow_locked": chain_actions.escrow_is_real(db, tender),
        "no_winner": chain_actions.no_winner(db, tender),
        "revealed_bids": chain_actions.revealed_count(db, tender_id),
        "refund_enabled": chain_actions.enabled("refund"),
        "release_enabled": chain_actions.enabled("release"),
        "payment_plan_mismatch": tender.status == "awarded" and settlement.payment_mismatch(tender),
        "refund": _action(chain_actions.state_of(db, tender, "refund")),
        "release": _action(chain_actions.state_of(db, tender, "release")),
    }


@router.post("/{tender_id}/refund", status_code=202)
def refund_tender(tender_id: int, db: DbSession, who: Buyer) -> dict[str, object]:
    """Cancel the tender and return the escrow to the buyer on Cardano (no winner set yet)."""
    _owned(db, tender_id, who)
    return _action(chain_actions.request_refund(db, lifecycle.get_tender(db, tender_id, lock=True)))


@router.post("/{tender_id}/milestones/{position}/pay", status_code=202)
def pay_milestone(tender_id: int, position: int, db: DbSession, who: Buyer) -> dict[str, object]:
    """Pay an approved milestone from the escrow to the winner on Cardano."""
    _owned(db, tender_id, who)
    return _action(chain_actions.request_release(db, lifecycle.get_tender(db, tender_id, lock=True), position))
