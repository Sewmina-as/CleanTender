from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.tender import Tender
from app.schemas.tender import TenderCreate, TenderOut

router = APIRouter(prefix="/tenders", tags=["tenders"])


@router.post("", response_model=TenderOut, status_code=201)
def create_tender(data: TenderCreate, db: Session = Depends(get_db)):
    tender = Tender(**data.model_dump())
    db.add(tender)
    db.commit()
    db.refresh(tender)
    return tender


@router.get("", response_model=list[TenderOut])
def list_tenders(db: Session = Depends(get_db)):
    return db.scalars(select(Tender).order_by(Tender.id.desc())).all()


@router.get("/{tender_id}", response_model=TenderOut)
def get_tender(tender_id: int, db: Session = Depends(get_db)):
    tender = db.get(Tender, tender_id)
    if tender is None:
        raise HTTPException(status_code=404, detail="Tender not found")
    return tender
