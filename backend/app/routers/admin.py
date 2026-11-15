from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import require_admin
from app.db.session import get_db
from app.models.relay_job import RelayJob
from app.schemas.chain import RelayJobOut, SyncResult
from app.services import chain_sync, relayer
from app.services import tender_lifecycle as lifecycle
from app.services.cardano import BlockfrostClient

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])
DbSession = Annotated[Session, Depends(get_db)]


@router.post("/tenders/{tender_id}/sync", response_model=SyncResult)
def force_sync(tender_id: int, db: DbSession) -> SyncResult:
    client: BlockfrostClient | None = None
    project_id = settings.blockfrost_project_id.get_secret_value()
    if project_id:
        client = BlockfrostClient(project_id, settings.blockfrost_base_url)
    try:
        actions = chain_sync.sync_one(db, tender_id, client)
    finally:
        if client is not None:
            client.close()
    tender = lifecycle.get_tender(db, tender_id)
    return SyncResult(tender_id=tender_id, status=tender.status, actions=actions)


@router.post("/tenders/{tender_id}/relay", response_model=RelayJobOut, status_code=202)
def queue_relay(tender_id: int, db: DbSession) -> RelayJob:
    return relayer.queue_job_for_admin(db, tender_id)
