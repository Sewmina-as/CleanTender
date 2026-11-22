from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.milestone import Milestone
from app.schemas.milestone import ReleasedRequest
from app.schemas.tender import MilestoneOut
from app.services import tender_lifecycle as lifecycle

router = APIRouter(prefix="/tenders/{tender_id}/milestones", tags=["milestones"])
DbSession = Annotated[Session, Depends(get_db)]


@router.get("", response_model=list[MilestoneOut])
def list_milestones(tender_id: int, db: DbSession) -> list[Milestone]:
    return list(lifecycle.get_tender(db, tender_id).milestones)


@router.post("/{position}/approve", response_model=MilestoneOut)
def approve(tender_id: int, position: int, db: DbSession) -> Milestone:
    return lifecycle.approve_milestone(db, tender_id, position)


@router.post("/{position}/released", response_model=MilestoneOut)
def released(tender_id: int, position: int, body: ReleasedRequest, db: DbSession) -> Milestone:
    return lifecycle.mark_milestone_released(db, tender_id, position, body.release_tx)
