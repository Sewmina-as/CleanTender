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

from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import SessionLocal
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


if __name__ == "__main__":
    main()
