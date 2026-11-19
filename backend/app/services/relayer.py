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
