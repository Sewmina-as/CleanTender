from app.core.security import Principal, ensure_can_view, get_principal
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.chain_event import ChainEvent
from app.schemas.chain import ChainEventOut
from app.services import tender_lifecycle as lifecycle

router = APIRouter(tags=["events"])


@router.get("/tenders/{tender_id}/events", response_model=list[ChainEventOut])
def list_events(
    tender_id: int,
    db: Annotated[Session, Depends(get_db)],
    who: Annotated[Principal, Depends(get_principal)],
    chain: Literal["cardano", "midnight"] | None = None,
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[ChainEvent]:
    ensure_can_view(who, lifecycle.get_tender(db, tender_id))
    stmt = select(ChainEvent).where(ChainEvent.tender_id == tender_id)
    if chain:
        stmt = stmt.where(ChainEvent.chain == chain)
    stmt = stmt.order_by(ChainEvent.observed_at.desc(), ChainEvent.id.desc())
    return list(db.scalars(stmt.limit(limit).offset(offset)).all())
