<<<<<<< Updated upstream
from typing import Annotated

from fastapi import APIRouter, Depends
=======
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
>>>>>>> Stashed changes
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.milestone import Milestone
<<<<<<< Updated upstream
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
=======
from app.models.tender import Tender
from app.schemas.milestone import MilestoneOut, ReleasedIn

router = APIRouter(prefix="/tenders/{tender_id}/milestones", tags=["milestones"])


def _milestones(db: Session, tender_id: int) -> list[Milestone]:
    return list(
        db.scalars(select(Milestone).where(Milestone.tender_id == tender_id).order_by(Milestone.position)).all()
    )


@router.get("", response_model=list[MilestoneOut])
def list_milestones(tender_id: int, db: Session = Depends(get_db)):
    if db.get(Tender, tender_id) is None:
        raise HTTPException(status_code=404, detail="Tender not found")
    return _milestones(db, tender_id)


@router.post("/{position}/released", response_model=MilestoneOut)
def mark_released(tender_id: int, position: int, body: ReleasedIn, db: Session = Depends(get_db)):
    """Records the Cardano transaction that paid a milestone. Completes the tender after the last one."""
    tender = db.get(Tender, tender_id)
    if tender is None:
        raise HTTPException(status_code=404, detail="Tender not found")
    if tender.status != "awarded":
        raise HTTPException(status_code=409, detail=f"Milestones can be released only once awarded (this tender is {tender.status}).")

    milestones = _milestones(db, tender_id)
    target = next((m for m in milestones if m.position == position), None)
    if target is None:
        raise HTTPException(status_code=404, detail="Milestone not found")
    if target.status == "released":
        raise HTTPException(status_code=409, detail="This milestone is already released.")
    if any(m.status != "released" for m in milestones if m.position < position):
        raise HTTPException(status_code=409, detail="Release the earlier milestones first.")

    target.status = "released"
    target.release_tx = body.release_tx.lower()
    target.released_at = datetime.now(timezone.utc)
    if all(m.status == "released" for m in milestones):
        tender.status = "completed"
    db.commit()
    db.refresh(target)
    return target
>>>>>>> Stashed changes
