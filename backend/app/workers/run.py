"""Background worker. Start it with:  python -m app.workers.run

Every few seconds it:
  1. moves open tenders whose bidding deadline has passed to 'reveal',
  2. creates one relay job for each reveal tender whose reveal deadline has passed,
  3. runs pending jobs (read the winner from Midnight, set it on the Cardano escrow),
  4. watches awarded tenders on Cardano and marks milestones released as they are paid.

A failed job is never retried by itself. Fix the cause, check the chain, then delete the failed
row in relay_jobs and the next loop creates a fresh job.
"""
import logging
import time
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import SessionLocal
from app.models.relay_job import RelayJob
from app.models.tender import Tender
from app.services import cardano, chain_sync, relayer

log = logging.getLogger("worker")


def _now() -> datetime:
    return datetime.now(timezone.utc)


def recover_interrupted(db: Session) -> None:
    """A job still 'running' at startup was cut off. It may have sent a transaction, so a person must check."""
    for job in db.scalars(select(RelayJob).where(RelayJob.status == "running")).all():
        job.status = "failed"
        job.last_error = "Interrupted while running. Check the chain before retrying."
        log.warning("job %s was interrupted and is marked failed", job.id)
    db.commit()


def step_open_to_reveal(db: Session) -> None:
    tenders = db.scalars(select(Tender).where(Tender.status == "open", Tender.bidding_end <= _now())).all()
    for tender in tenders:
        tender.status = "reveal"
        log.info("tender %s: open -> reveal", tender.id)
    db.commit()


def step_create_jobs(db: Session) -> None:
    has_job = select(RelayJob.id).where(RelayJob.tender_id == Tender.id).exists()
    tenders = db.scalars(
        select(Tender).where(
            Tender.status == "reveal",
            Tender.reveal_end <= _now(),
            Tender.escrow_tx.is_not(None),
            Tender.midnight_contract.is_not(None),
            ~has_job,
        )
    ).all()
    for tender in tenders:
        db.add(RelayJob(tender_id=tender.id, status="pending", attempts=0, next_attempt_at=_now()))
        log.info("tender %s: relay job created", tender.id)
    db.commit()


def step_run_next_job(db: Session) -> bool:
    """Runs one due job. Returns False when there is nothing to do."""
    job = db.scalars(
        select(RelayJob)
        .where(RelayJob.status == "pending", RelayJob.next_attempt_at <= _now())
        .order_by(RelayJob.id)
        .limit(1)
        .with_for_update(skip_locked=True)
    ).first()
    if job is None:
        return False
    job.status = "running"
    job_id = job.id
    db.commit()  # visible to others before the slow commands start
    outcome = relayer.execute(db, job_id)
    log.info("job %s: %s", job_id, outcome)
    return True


def step_sync_milestones(db: Session) -> None:
    """Reads the Cardano escrow of each awarded tender and records milestone payments."""
    if not settings.blockfrost_project_id:
        return
    tenders = db.scalars(
        select(Tender).where(
            Tender.status == "awarded",
            Tender.awarded_tx.is_not(None),
            Tender.escrow_tx.is_not(None),
        )
    ).all()
    for tender in tenders:
        try:
            chain_sync.sync_tender(db, tender)
        except cardano.CardanoError as exc:
            db.rollback()
            log.warning("tender %s: could not read the escrow: %s", tender.id, exc)
        except Exception:
            db.rollback()
            log.exception("tender %s: milestone sync failed", tender.id)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    log.info("worker started (every %s seconds)", settings.worker_interval_seconds)
    with SessionLocal() as db:
        recover_interrupted(db)
    try:
        while True:
            try:
                with SessionLocal() as db:
                    step_open_to_reveal(db)
                    step_create_jobs(db)
                    while step_run_next_job(db):
                        pass
                    step_sync_milestones(db)
            except Exception:
                log.exception("worker loop error")
            time.sleep(settings.worker_interval_seconds)
    except KeyboardInterrupt:
        log.info("worker stopped")


if __name__ == "__main__":
    main()
