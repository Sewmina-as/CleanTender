from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import Principal, ensure_can_manage, require_buyer
from app.db.session import get_db
from app.models.tender import Tender
from app.schemas.tender import (
    PublishRequest,
    TenderCreate,
    TenderDetail,
    TenderOut,
    TenderPatch,
)
from app.services import auto_open
from app.services import tender_lifecycle as lifecycle

router = APIRouter(prefix="/tenders", tags=["tenders"])
DbSession = Annotated[Session, Depends(get_db)]
Buyer = Annotated[Principal, Depends(require_buyer)]


def _owned(db: Session, tender_id: int, who: Principal) -> None:
    ensure_can_manage(who, lifecycle.get_tender(db, tender_id).creator_id)


@router.post("", response_model=TenderDetail, status_code=201)
def create_tender(data: TenderCreate, db: DbSession, who: Buyer) -> Tender:
    return lifecycle.create_tender(db, data, creator_id=who.user_id)


@router.get("", response_model=list[TenderOut])
def list_tenders(
    db: DbSession,
    status: str | None = Query(
        default=None, pattern="^(draft|open|reveal|awarded|completed|cancelled)$"
    ),
    category: str | None = Query(default=None, max_length=80),
    creator_id: int | None = Query(default=None, ge=1, description="Only tenders made by this buyer"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[Tender]:
    stmt = select(Tender)
    if creator_id is not None:
        stmt = stmt.where(Tender.creator_id == creator_id)
    else:
        # The public list shows published tenders only; drafts appear under the buyer's own list.
        stmt = stmt.where(Tender.status != "draft")
    if status:
        stmt = stmt.where(Tender.status == status)
    if category:
        stmt = stmt.where(Tender.category == category)
    stmt = stmt.order_by(Tender.created_at.desc(), Tender.id.desc()).limit(limit).offset(offset)
    return list(db.scalars(stmt).all())


@router.get("/{tender_id}", response_model=TenderDetail)
def get_tender(tender_id: int, db: DbSession) -> Tender:
    return lifecycle.get_tender(db, tender_id)


@router.patch("/{tender_id}", response_model=TenderDetail)
def patch_tender(tender_id: int, patch: TenderPatch, db: DbSession, who: Buyer) -> Tender:
    _owned(db, tender_id, who)
    return lifecycle.update_draft(db, tender_id, patch)


@router.post("/{tender_id}/publish", response_model=TenderDetail)
def publish_tender(tender_id: int, body: PublishRequest, db: DbSession, who: Buyer) -> Tender:
    _owned(db, tender_id, who)
    return lifecycle.publish(db, tender_id, body.escrow_tx, body.midnight_contract)


@router.post("/{tender_id}/cancel", response_model=TenderDetail)
def cancel_tender(tender_id: int, db: DbSession, who: Buyer) -> Tender:
    _owned(db, tender_id, who)
    return lifecycle.cancel(db, tender_id)


def _open_state(state: auto_open.OpenState) -> dict[str, object]:
    return {"state": state.state, "error": state.error, "since": state.since}


@router.get("/{tender_id}/auto-open")
def auto_open_status(tender_id: int, db: DbSession) -> dict[str, object]:
    """Progress of the one-click opening: idle | queued | running | failed | done."""
    return _open_state(auto_open.state_of(db, lifecycle.get_tender(db, tender_id)))


@router.post("/{tender_id}/auto-open", status_code=202)
def auto_open_start(tender_id: int, db: DbSession, who: Buyer) -> dict[str, object]:
    """Deploy on Midnight, lock the Cardano escrow and open bidding, in the background."""
    _owned(db, tender_id, who)
    return _open_state(auto_open.request(db, lifecycle.get_tender(db, tender_id)))
