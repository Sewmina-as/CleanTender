from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import ensure_can_view, get_principal, Principal, ensure_can_manage, require_buyer, require_auditor
from app.db.session import get_db
from app.models.milestone import Milestone
from app.schemas.milestone import ReleasedRequest
from app.schemas.tender import MilestoneOut
from app.services import tender_lifecycle as lifecycle, chain_actions
from app.core.errors import AppError
from app.services import auditor_assignment
from datetime import UTC, datetime

router = APIRouter(prefix="/tenders/{tender_id}/milestones", tags=["milestones"])
DbSession = Annotated[Session, Depends(get_db)]
Buyer = Annotated[Principal, Depends(require_buyer)]


@router.get("", response_model=list[MilestoneOut])
def list_milestones(tender_id: int, db: DbSession, who: Annotated[Principal, Depends(get_principal)]) -> list[Milestone]:
    tender = lifecycle.get_tender(db, tender_id)
    ensure_can_view(who, tender)
    return list(tender.milestones)


@router.post("/{position}/approve", response_model=MilestoneOut)
def approve(tender_id: int, position: int, db: DbSession, who: Buyer) -> Milestone:
    tender = lifecycle.get_tender(db, tender_id)
    ensure_can_manage(who, tender.creator_id)
    if tender.escrow_version == 2 and (who.role != "buyer" or who.user_id != tender.creator_id):
        raise AppError(403, "buyer_required", "Only the tender's buyer may approve V2 milestones.")
    return lifecycle.approve_milestone(db, tender_id, position)


@router.post("/{position}/released", response_model=MilestoneOut)
def released(
    tender_id: int, position: int, body: ReleasedRequest, db: DbSession, who: Buyer
) -> Milestone:
    ensure_can_manage(who, lifecycle.get_tender(db, tender_id).creator_id)
    tender = lifecycle.get_tender(db, tender_id)
    if chain_actions.escrow_is_real(db, tender):
        raise AppError(409, "chain_verification_required", "Real payments must use Pay on Cardano or verified chain synchronization.")
    return lifecycle.mark_milestone_released(db, tender_id, position, body.release_tx)


@router.post("/{position}/audit", response_model=MilestoneOut)
def audit(tender_id: int, position: int, db: DbSession, who: Annotated[Principal, Depends(require_auditor)]) -> Milestone:
    tender = lifecycle.get_tender(db, tender_id, lock=True)
    if who.role != "auditor" or not auditor_assignment.can_audit(tender, who.user_id):
        raise AppError(403, "auditor_required", "Only the independent auditor assigned to this tender can authorize payment.")
    if tender.creator_id == who.user_id or tender.status != "awarded":
        raise AppError(409, "invalid_audit", "Only an awarded tender can be audited by a separate auditor.")
    milestone = lifecycle._get_milestone(tender, position)
    if milestone.status != "approved":
        raise AppError(409, "buyer_required", "Buyer must approve the milestone first.")
    if tender.assigned_auditor_id is None:
        auditor_assignment.assign(db, tender, legacy=True)
    if milestone.auditor_approved_at is None:
        milestone.auditor_approved_at = datetime.now(UTC)
        from app.services.chain_events import record_event
        record_event(db, chain="cardano", event_type="milestone_auditor_authorized", tender_id=tender_id, tx_hash=None, payload={"position": position, "auditor_user_id": who.user_id})
        db.commit()
    return milestone
