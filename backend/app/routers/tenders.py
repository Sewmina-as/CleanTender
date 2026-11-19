from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.milestone import Milestone
from app.models.tender import Tender
from app.schemas.tender import PublishIn, TenderCreate, TenderOut

router = APIRouter(prefix="/tenders", tags=["tenders"])


def _get_or_404(db: Session, tender_id: int) -> Tender:
    tender = db.get(Tender, tender_id)
    if tender is None:
        raise HTTPException(status_code=404, detail="Tender not found")
    return tender


@router.post("", response_model=TenderOut, status_code=201)
def create_tender(data: TenderCreate, db: Session = Depends(get_db)):
    tender = Tender(**data.model_dump(exclude={"milestones"}))
    db.add(tender)
    db.flush()  # gives the tender its id before the milestones are added
    for position, m in enumerate(data.milestones):
        db.add(Milestone(tender_id=tender.id, position=position, amount_lovelace=m.amount_lovelace))
    db.commit()
    db.refresh(tender)
    return tender


@router.get("", response_model=list[TenderOut])
def list_tenders(db: Session = Depends(get_db)):
    return db.scalars(select(Tender).order_by(Tender.id.desc())).all()


@router.get("/{tender_id}", response_model=TenderOut)
def get_tender(tender_id: int, db: Session = Depends(get_db)):
    return _get_or_404(db, tender_id)


@router.post("/{tender_id}/publish", response_model=TenderOut)
def publish_tender(tender_id: int, body: PublishIn, db: Session = Depends(get_db)):
    """Opens a draft tender once its Cardano escrow is locked and its Midnight contract deployed."""
    tender = _get_or_404(db, tender_id)
    if tender.status != "draft":
        raise HTTPException(status_code=409, detail=f"Only a draft can be published (this tender is {tender.status}).")
    tender.escrow_tx = body.escrow_tx.lower()
    tender.midnight_contract = body.midnight_contract.lower()
    tender.status = "open"
    db.commit()
    db.refresh(tender)
    return tender
