<<<<<<< Updated upstream
"""Carry the winner from Midnight to Cardano by wrapping the existing scripts.

Safety rules (see the brief, section 9):
 1. run only when now >= reveal_end AND the reader says revealClosed and hasWinner
 2. winnerPayout must be exactly 56 hex characters
 3. idempotent: one live job per tender (partial unique index) and a re-check before sending
 4. jobs are claimed with SELECT ... FOR UPDATE SKIP LOCKED
 5. failures retry with exponential backoff, then stop after RELAYER_MAX_ATTEMPTS
 6. success stores the winner, sets status awarded and writes a chain_events row

The claim is committed (status running) BEFORE the external command runs, so no database
lock is held during the transaction on Cardano. A crash after sending but before the commit
leaves the job `running`; `fail_stale_running_jobs` then marks it failed for a human to check
the chain, instead of ever sending a second transaction.
"""

import logging
import os
import re
import tempfile
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from sqlalchemy import exists, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import AppError
from app.core.process import CommandFailedToStart, CommandTimeout, build_argv, run_command
from app.models.relay_job import RelayJob
from app.models.tender import Tender
from app.services import midnight
from app.services.chain_events import record_event
from app.services.tender_lifecycle import get_tender, transition

logger = logging.getLogger(__name__)

_HEX56 = re.compile(r"^[0-9a-fA-F]{56}$")
_TX_LINE = re.compile(r"Transaction hash:\s*([0-9a-fA-F]{64})\s*$", re.MULTILINE)
MAX_BACKOFF_SECONDS = 3600


class PermanentRelayError(Exception):
    """Retrying cannot help (bad data, no winner)."""


class AmbiguousRelayError(Exception):
    """We cannot tell whether the transaction was sent. Never retry automatically."""


class TransientRelayError(Exception):
    """Retry with backoff."""


class RevealStillOpen(Exception):
    pass


@dataclass(frozen=True)
class Outcome:
    job_id: int
    tender_id: int
    result: str  # done | deferred | retry | failed
    detail: str = ""


def _now() -> datetime:
    return datetime.now(UTC)


# ---------------------------------------------------------------- queue helpers


def create_job(db: Session, tender_id: int, now: datetime | None = None) -> RelayJob:
    """Return the live job for this tender, or create one. Never creates a second live job."""
    live = db.scalars(
        select(RelayJob).where(RelayJob.tender_id == tender_id, RelayJob.status != "failed")
    ).first()
    if live is not None:
        return live
    job = RelayJob(tender_id=tender_id, next_attempt_at=now or _now())
    try:
        with db.begin_nested():
            db.add(job)
    except IntegrityError:  # another worker created it first
        live = db.scalars(
            select(RelayJob).where(RelayJob.tender_id == tender_id, RelayJob.status != "failed")
        ).first()
        if live is None:
            raise
        return live
    return job


def enqueue_due_jobs(db: Session, now: datetime | None = None) -> list[int]:
    """Create a job for reveal tenders whose reveal_end has passed and that have no job."""
    now = now or _now()
    ids = db.scalars(
        select(Tender.id).where(
            Tender.status == "reveal",
            Tender.reveal_end <= now,
            ~exists().where(RelayJob.tender_id == Tender.id),
        )
    ).all()
    created: list[int] = []
    for tender_id in ids:
        try:
            create_job(db, tender_id, now)
            db.commit()
            created.append(tender_id)
            logger.info("relay job queued for tender %s", tender_id)
        except Exception:
            db.rollback()
            logger.exception("could not queue relay job for tender %s", tender_id)
    return created


def queue_job_for_admin(db: Session, tender_id: int, now: datetime | None = None) -> RelayJob:
    now = now or _now()
    tender = get_tender(db, tender_id, lock=True)
    if tender.status != "reveal":
        raise AppError(409, "illegal_transition", f"Cannot relay a tender that is {tender.status}")
    if now < tender.reveal_end:
        raise AppError(409, "reveal_open", "The reveal window has not closed yet")
    if not tender.midnight_contract or not tender.escrow_tx:
        raise AppError(409, "not_published", "Tender has no escrow_tx / midnight_contract")
    job = create_job(db, tender_id, now)
    db.commit()
    return job


def _claim_next(db: Session, now: datetime) -> RelayJob | None:
    stmt = (
        select(RelayJob)
        .join(Tender, Tender.id == RelayJob.tender_id)
        .where(
            RelayJob.status == "pending",
            RelayJob.next_attempt_at <= now,
            Tender.status == "reveal",
            Tender.reveal_end <= now,  # rule 1: never before the reveal window closed
        )
        .order_by(RelayJob.id)
        .limit(1)
        .with_for_update(of=RelayJob, skip_locked=True)  # rule 4
    )
    job = db.scalars(stmt).first()
    if job is None:
        return None
    job.status = "running"
    job.attempts += 1
    db.flush()
    return job


def fail_stale_running_jobs(db: Session, now: datetime | None = None) -> int:
    now = now or _now()
    limit = now - timedelta(seconds=settings.relayer_command_timeout_seconds * 2 + 60)
    result = db.execute(
        update(RelayJob)
        .where(RelayJob.status == "running", RelayJob.updated_at < limit)
        .values(
            status="failed",
            last_error="interrupted while running; check the chain before queueing again",
        )
    )
    db.commit()
    count = result.rowcount or 0  # type: ignore[attr-defined]
    if count:
        logger.warning("marked %s stale running relay job(s) as failed", count)
    return count


# ---------------------------------------------------------------- the external work


def validate_winner(info: midnight.WinnerInfo, tender_contract: str) -> tuple[str, int]:
    if info.contract_address.lower() != tender_contract.lower():
        raise PermanentRelayError("reader answered for a different contract")
    if not info.reveal_closed:
        raise RevealStillOpen()
    if not info.has_winner:
        raise PermanentRelayError("no winner reported")
    payout = info.winner_payout or ""
    if not _HEX56.match(payout):
        raise PermanentRelayError("winnerPayout is not exactly 56 hex characters")
    bid_text = info.lowest_bid or ""
    if not bid_text.isascii() or not bid_text.isdigit() or int(bid_text) <= 0:
        raise PermanentRelayError("lowestBid is not a positive integer")
    return payout.lower(), int(bid_text)


def _relay(escrow_tx: str, info: midnight.WinnerInfo) -> str:
    with tempfile.TemporaryDirectory(prefix="ct-relay-") as tmp:
        winner_file = os.path.join(tmp, "winner.json")
        with open(winner_file, "w", encoding="utf-8") as fh:
            fh.write(info.to_reader_json())
        try:
            argv = build_argv(
                settings.relayer_relay_command,
                {"escrow_tx": escrow_tx, "winner_file": winner_file},
            )
        except CommandFailedToStart as exc:
            raise TransientRelayError(str(exc)) from exc
        try:
            result = run_command(
                argv, settings.relayer_command_timeout_seconds, settings.relayer_workdir or None
            )
        except CommandFailedToStart as exc:
            raise TransientRelayError(str(exc)) from exc  # never started: safe to retry
        except CommandTimeout as exc:
            raise AmbiguousRelayError(
                "relay command timed out; the transaction may have been sent"
            ) from exc
    if result.returncode != 0:
        tail = (result.stderr or result.stdout).strip()[-300:]
        raise TransientRelayError(f"relay command exited with code {result.returncode}: {tail}")
    matches = _TX_LINE.findall(result.stdout)
    if not matches:
        raise AmbiguousRelayError(
            "relay command succeeded but printed no 'Transaction hash:' line; check the chain"
        )
    return matches[-1].lower()


def _execute(contract: str, escrow_tx: str) -> tuple[str, str, int]:
    """Read, validate, relay. Returns (tx_hash, payout_key, lowest_bid)."""
    try:
        info = midnight.read_winner(contract)
    except midnight.RevealWindowOpen as exc:
        raise RevealStillOpen() from exc
    except midnight.NoWinnerRevealed as exc:
        raise PermanentRelayError("no bids were revealed, so there is no winner") from exc
    except midnight.MidnightReadError as exc:
        raise TransientRelayError(str(exc)) from exc
    payout, bid = validate_winner(info, contract)
    tx_hash = _relay(escrow_tx, info)
    return tx_hash, payout, bid


# ---------------------------------------------------------------- finishing a job


def _backoff(attempts: int) -> timedelta:
    seconds = settings.relayer_backoff_seconds * (2 ** max(attempts - 1, 0))
    return timedelta(seconds=min(seconds, MAX_BACKOFF_SECONDS))


def _short(message: str) -> str:
    return message[:500]


def process_next_job(db: Session, now: datetime | None = None) -> Outcome | None:
    """Claim and run one pending job. Returns None when nothing is claimable."""
    now = now or _now()
    job = _claim_next(db, now)
    if job is None:
        db.rollback()
        return None
    job_id, tender_id = job.id, job.tender_id
    tender = db.get(Tender, tender_id, populate_existing=True)
    assert tender is not None
    contract, escrow_tx = tender.midnight_contract, tender.escrow_tx
    db.commit()  # job is now `running`; the row lock is released

    def finish(
        status: str,
        error: str | None,
        *,
        refund_attempt: bool = False,
        retry_in: timedelta | None = None,
    ) -> None:
        j = db.get(RelayJob, job_id, populate_existing=True)
        assert j is not None
        j.status = status
        j.last_error = _short(error) if error else None
        if refund_attempt:
            j.attempts = max(j.attempts - 1, 0)
        if retry_in is not None:
            j.next_attempt_at = now + retry_in
        db.commit()

    if not contract or not escrow_tx:
        finish("failed", "tender has no midnight_contract / escrow_tx")
        return Outcome(job_id, tender_id, "failed", "not published")

    try:
        tx_hash, payout, bid = _execute(contract, escrow_tx)
    except RevealStillOpen:
        finish(
            "pending",
            "reveal window still open",
            refund_attempt=True,
            retry_in=timedelta(seconds=max(settings.worker_interval_seconds, 30)),
        )
        return Outcome(job_id, tender_id, "deferred", "reveal window still open")
    except PermanentRelayError as exc:
        finish("failed", str(exc))
        logger.warning("relay job %s failed permanently: %s", job_id, exc)
        return Outcome(job_id, tender_id, "failed", str(exc))
    except AmbiguousRelayError as exc:
        finish("failed", str(exc))
        logger.error("relay job %s ambiguous, needs a human: %s", job_id, exc)
        return Outcome(job_id, tender_id, "failed", str(exc))
    except TransientRelayError as exc:
        j = db.get(RelayJob, job_id, populate_existing=True)
        assert j is not None
        attempts = j.attempts
        if attempts >= settings.relayer_max_attempts:
            finish("failed", f"gave up after {attempts} attempts: {exc}")
            logger.error("relay job %s gave up after %s attempts", job_id, attempts)
            return Outcome(job_id, tender_id, "failed", str(exc))
        finish("pending", str(exc), retry_in=_backoff(attempts))
        logger.warning("relay job %s attempt %s failed, will retry", job_id, attempts)
        return Outcome(job_id, tender_id, "retry", str(exc))

    # The transaction was sent. Record it in one commit (rule 6).
    tender = get_tender(db, tender_id, lock=True)
    if tender.status == "reveal":
        tender.winner_payout_key = payout
        tender.winning_bid = bid
        tender.awarded_tx = tx_hash
        transition(tender, "awarded")
    job = db.get(RelayJob, job_id, populate_existing=True)
    assert job is not None
    job.status = "done"
    job.tx_hash = tx_hash
    job.last_error = None
    record_event(
        db,
        chain="cardano",
        event_type="winner_relayed",
        tender_id=tender_id,
        tx_hash=tx_hash,
        payload={"job_id": job_id, "winning_bid": bid, "winner_payout_key": payout},
    )
    db.commit()
    logger.info("tender %s awarded via relay job %s", tender_id, job_id)
    return Outcome(job_id, tender_id, "done", tx_hash)


def process_pending_jobs(db: Session, now: datetime | None = None) -> list[Outcome]:
    outcomes: list[Outcome] = []
    for _ in range(settings.relayer_batch_size):
        try:
            outcome = process_next_job(db, now)
        except Exception:
            db.rollback()
            logger.exception("relay job crashed")
            break
        if outcome is None:
            break
        outcomes.append(outcome)
    return outcomes
=======
"""Runs the two scripts that carry the Midnight winner to the Cardano escrow.

The commands come from .env, are split like a shell would but run WITHOUT a shell,
and only validated values (64 hex strings) are ever put into them.
"""
import json
import logging
import re
import shlex
import subprocess
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.relay_job import RelayJob
from app.models.tender import Tender

log = logging.getLogger("relayer")

HEX56 = re.compile(r"^[0-9a-f]{56}$")
HEX64 = re.compile(r"^[0-9a-f]{64}$")
TX_LINE = re.compile(r"Transaction hash:\s*([0-9a-fA-F]{64})")


class RelayError(Exception):
    """Something went wrong. The message is stored on the job."""


class NoWinner(Exception):
    """The Midnight tender ended with no revealed bids."""


@dataclass
class CommandResult:
    code: int | None  # None means the command timed out
    stdout: str
    stderr: str


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _tail(res: CommandResult, limit: int = 600) -> str:
    text = (res.stderr.strip() or res.stdout.strip() or "no output")
    return text[-limit:]


def build_args(template: str, **values: str) -> list[str]:
    """Split the command, then substitute {name} placeholders inside each argument."""
    args = shlex.split(template)
    out = []
    for arg in args:
        for name, value in values.items():
            arg = arg.replace("{" + name + "}", value)
        out.append(arg)
    return out


def _run(template: str, **values: str) -> CommandResult:
    if not template.strip():
        raise RelayError("The relayer command is not set in .env.")
    args = build_args(template, **values)
    try:
        proc = subprocess.run(
            args,
            cwd=settings.relayer_workdir or None,
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            timeout=settings.relayer_command_timeout_seconds,
            shell=False,
        )
    except subprocess.TimeoutExpired:
        return CommandResult(None, "", "timed out")
    except FileNotFoundError:
        raise RelayError(f"Command not found: {args[0]}")
    return CommandResult(proc.returncode, proc.stdout or "", proc.stderr or "")


def read_winner(tender: Tender) -> dict | None:
    """Asks Midnight for the winner. Returns None while the Midnight reveal window is still open."""
    out_file = Path(settings.relayer_workdir or ".") / settings.relayer_read_output_file
    out_file.unlink(missing_ok=True)  # never trust a stale answer

    res = _run(settings.relayer_read_command, contract=tender.midnight_contract)
    if res.code == 2:
        return None
    if res.code == 3:
        raise NoWinner()
    if res.code is None:
        raise RelayError("The reader timed out.")
    if res.code != 0:
        raise RelayError(f"The reader failed (exit {res.code}): {_tail(res)}")
    if not out_file.exists():
        raise RelayError("The reader finished but wrote no winner file.")

    data = json.loads(out_file.read_text(encoding="utf-8-sig"))
    if data.get("revealClosed") is not True or data.get("hasWinner") is not True:
        raise RelayError("The reader did not report a closed reveal window with a winner.")
    payout = str(data.get("winnerPayout", "")).lower()
    if not HEX56.match(payout):
        raise RelayError("The winner payout key is not 56 hex characters.")
    bid = str(data.get("lowestBid", ""))
    if not bid.isdigit() or int(bid) <= 0:
        raise RelayError("The winning bid is not a positive number.")
    if str(data.get("contractAddress", "")).lower() != (tender.midnight_contract or "").lower():
        raise RelayError("The winner file belongs to a different Midnight contract.")
    return {"payout": payout, "bid": int(bid)}


def relay_winner(tender: Tender) -> str:
    """Sets the winner on the Cardano escrow. Returns the transaction hash."""
    res = _run(
        settings.relayer_relay_command,
        escrow_tx=tender.escrow_tx or "",
        winner_file=settings.relayer_read_output_file,
    )
    if res.code is None:
        raise RelayError("The relay timed out. A transaction may have been sent: check the chain before retrying.")
    if res.code != 0:
        raise RelayError(f"The relay failed (exit {res.code}): {_tail(res)}")
    match = TX_LINE.search(res.stdout)
    if not match:
        raise RelayError("The relay exited cleanly but printed no transaction hash: check the chain before retrying.")
    return match.group(1).lower()


def _fail(job: RelayJob, message: str) -> None:
    job.status = "failed"
    job.last_error = message[:2000]
    log.error("job %s failed: %s", job.id, message)


def execute(db: Session, job_id: int) -> str:
    """Runs one claimed job. Returns a short word for the log: done, waiting, retry or failed."""
    job = db.get(RelayJob, job_id)
    tender = db.get(Tender, job.tender_id)

    if not (tender.escrow_tx and HEX64.match(tender.escrow_tx.lower()) and tender.midnight_contract and HEX64.match(tender.midnight_contract.lower())):
        _fail(job, "The tender has no valid escrow transaction or Midnight contract.")
        db.commit()
        return "failed"

    try:
        winner = read_winner(tender)
    except NoWinner:
        _fail(job, "No bids were revealed, so there is no winner.")
        db.commit()
        return "failed"
    except RelayError as exc:
        job.attempts += 1
        job.last_error = str(exc)[:2000]
        if job.attempts >= settings.relayer_max_read_attempts:
            _fail(job, f"Gave up after {job.attempts} attempts: {exc}")
            db.commit()
            return "failed"
        job.status = "pending"
        job.next_attempt_at = _now() + timedelta(seconds=60)
        db.commit()
        return "retry"

    if winner is None:  # Midnight reveal window still open: try again later, not an error
        job.status = "pending"
        job.next_attempt_at = _now() + timedelta(seconds=settings.worker_interval_seconds)
        db.commit()
        return "waiting"

    # From here a transaction may be sent, so any failure needs a person to check the chain.
    try:
        tx_hash = relay_winner(tender)
    except RelayError as exc:
        _fail(job, str(exc))
        db.commit()
        return "failed"

    tender.winner_payout_key = winner["payout"]
    tender.winning_bid = winner["bid"]
    tender.awarded_tx = tx_hash
    tender.status = "awarded"
    job.status = "done"
    job.tx_hash = tx_hash
    job.last_error = None
    db.commit()
    log.info("tender %s awarded: bid %s, payout %s, tx %s", tender.id, winner["bid"], winner["payout"], tx_hash)
    return "done"
>>>>>>> Stashed changes
