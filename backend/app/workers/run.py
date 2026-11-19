<<<<<<< Updated upstream
"""Background loop: python -m app.workers.run

Every step is safe to run twice, logs without secrets, and a crash in one tender does not
stop the loop. The same services back the API routes.
"""

import logging
import signal
import threading
from collections.abc import Callable
from datetime import UTC, datetime
from typing import Any

=======
"""Background worker. Start it with:  python -m app.workers.run

Every few seconds it:
  1. moves open tenders whose bidding deadline has passed to 'reveal',
  2. creates one relay job for each reveal tender whose reveal deadline has passed,
  3. runs pending jobs (read the winner from Midnight, set it on the Cardano escrow).

A failed job is never retried by itself. Fix the cause, check the chain, then delete the failed
row in relay_jobs and the next loop creates a fresh job.
"""
import logging
import time
from datetime import datetime, timezone

from sqlalchemy import select
>>>>>>> Stashed changes
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import SessionLocal
<<<<<<< Updated upstream
from app.services import chain_sync, relayer, tender_lifecycle
from app.services.cardano import BlockfrostClient

logger = logging.getLogger("app.worker")


def _step(name: str, fn: Callable[[], Any]) -> Any:
    try:
        return fn()
    except Exception:
        logger.exception("worker step %s failed", name)
        return None


def run_once(
    session_factory: Callable[[], Session] = SessionLocal,
    now: datetime | None = None,
    cardano_client: BlockfrostClient | None = None,
) -> dict[str, Any]:
    """One pass over the four steps. Returns a summary (used by tests and logs)."""
    now = now or datetime.now(UTC)
    summary: dict[str, Any] = {}
    owns_client = False
    project_id = settings.blockfrost_project_id.get_secret_value()
    if cardano_client is None and project_id:
        cardano_client = BlockfrostClient(project_id, settings.blockfrost_base_url)
        owns_client = True
    try:
        with session_factory() as db:
            summary["moved_to_reveal"] = _step(
                "open->reveal", lambda: tender_lifecycle.advance_open_tenders(db, now)
            )
        with session_factory() as db:
            _step("recover", lambda: relayer.fail_stale_running_jobs(db, now))
            summary["jobs_queued"] = _step("enqueue", lambda: relayer.enqueue_due_jobs(db, now))
        with session_factory() as db:
            outcomes = _step("relay", lambda: relayer.process_pending_jobs(db, now)) or []
            summary["relay"] = [(o.tender_id, o.result) for o in outcomes]
        if cardano_client is not None:
            client = cardano_client
            with session_factory() as db:
                summary["cardano"] = _step(
                    "cardano-sync", lambda: chain_sync.sync_awarded_tenders(db, client)
                )
        else:
            logger.info("BLOCKFROST_PROJECT_ID not set; skipping Cardano sync")
    finally:
        if owns_client and cardano_client is not None:
            cardano_client.close()
    return summary


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    stop = threading.Event()
    for sig in (signal.SIGINT, signal.SIGTERM):
        signal.signal(sig, lambda *_: stop.set())
    logger.info("worker started, interval %ss", settings.worker_interval_seconds)
    while not stop.is_set():
        summary = _step("loop", run_once) or {}
        if any(summary.get(k) for k in ("moved_to_reveal", "jobs_queued", "relay")):
            logger.info("worker pass: %s", summary)
        stop.wait(settings.worker_interval_seconds)
    logger.info("worker stopped")
=======
from app.models.relay_job import RelayJob
from app.models.tender import Tender
from app.services import relayer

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
            except Exception:
                log.exception("worker loop error")
            time.sleep(settings.worker_interval_seconds)
    except KeyboardInterrupt:
        log.info("worker stopped")
>>>>>>> Stashed changes


if __name__ == "__main__":
    main()
