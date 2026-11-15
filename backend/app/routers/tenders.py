from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.tender import Tender
from app.schemas.tender import (
    PublishRequest,
    TenderCreate,
    TenderDetail,
    TenderOut,
    TenderPatch,
)
from app.services import tender_lifecycle as lifecycle

router = APIRouter(prefix="/tenders", tags=["tenders"])
DbSession = Annotated[Session, Depends(get_db)]


@router.post("", response_model=TenderDetail, status_code=201)
def create_tender(data: TenderCreate, db: DbSession) -> Tender:
    return lifecycle.create_tender(db, data)


@router.get("", response_model=list[TenderOut])
def list_tenders(
    db: DbSession,
    status: str | None = Query(
        default=None, pattern="^(draft|open|reveal|awarded|completed|cancelled)$"
    ),
    category: str | None = Query(default=None, max_length=80),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[Tender]:
    stmt = select(Tender)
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
def patch_tender(tender_id: int, patch: TenderPatch, db: DbSession) -> Tender:
    return lifecycle.update_draft(db, tender_id, patch)


@router.post("/{tender_id}/publish", response_model=TenderDetail)
def publish_tender(tender_id: int, body: PublishRequest, db: DbSession) -> Tender:
    return lifecycle.publish(db, tender_id, body.escrow_tx, body.midnight_contract)


@router.post("/{tender_id}/cancel", response_model=TenderDetail)
def cancel_tender(tender_id: int, db: DbSession) -> Tender:
    return lifecycle.cancel(db, tender_id)
