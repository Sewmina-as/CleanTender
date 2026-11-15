from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.bid_index import BidIndex
from app.schemas.chain import BidOut
from app.services import tender_lifecycle as lifecycle

router = APIRouter(tags=["bids"])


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
