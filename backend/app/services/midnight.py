"""Read the sealed-bid winner from Midnight by running the existing reader script.

We do not decode the Midnight ledger here. The reader's JSON contract:
  {contractAddress, revealEnd, checkedAt, revealClosed, hasWinner, lowestBid, winnerPayout}
Exit codes: 0 ok, 2 reveal window still open, 3 no bids were revealed.
"""

import json
import logging
import os
import re
import tempfile
from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.core.config import settings
from app.core.process import CommandFailedToStart, CommandTimeout, build_argv, run_command

logger = logging.getLogger(__name__)

_HEX64 = re.compile(r"^[0-9a-fA-F]{64}$")


class MidnightReadError(Exception):
    """The read failed (retryable)."""


class RevealWindowOpen(Exception):
    """Reader exit code 2: not an error, try again later."""


class NoWinnerRevealed(Exception):
    """Reader exit code 3: no bids were revealed."""


class WinnerInfo(BaseModel):
    """Exactly the reader's JSON. Values are kept as the reader wrote them (strings)."""

    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    contract_address: str = Field(alias="contractAddress")
    reveal_end: str | None = Field(default=None, alias="revealEnd")
    checked_at: str | None = Field(default=None, alias="checkedAt")
    reveal_closed: bool = Field(alias="revealClosed")
    has_winner: bool = Field(alias="hasWinner")
    lowest_bid: str | None = Field(default=None, alias="lowestBid")
    winner_payout: str | None = Field(default=None, alias="winnerPayout")

    def to_reader_json(self) -> str:
        return json.dumps(self.model_dump(by_alias=True), sort_keys=True)


def _extract_json(text: str) -> dict[str, object] | None:
    text = text.strip()
    candidates = [text]
    candidates += [ln.strip() for ln in reversed(text.splitlines()) if ln.strip().startswith("{")]
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        candidates.append(text[start : end + 1])
    for candidate in candidates:
        try:
            data = json.loads(candidate)
        except ValueError:
            continue
        if isinstance(data, dict):
            return data
    return None


def read_winner(contract_address: str) -> WinnerInfo:
    """Run the reader for one contract. Raises the exceptions above instead of guessing."""
    if not _HEX64.match(contract_address):
        raise MidnightReadError("contract address is not 64 hex characters")
    workdir = settings.relayer_workdir or None
    output_file = (
        Path(workdir or ".") / settings.relayer_read_output_file
        if settings.relayer_read_output_file
        else None
    )
    with tempfile.TemporaryDirectory(prefix="ct-read-") as tmp:
        out_path = os.path.join(tmp, "winner.json")
        try:
            argv = build_argv(
                settings.relayer_read_command,
                {"contract": contract_address, "out": out_path},
                frozenset({"out"}),
            )
        except CommandFailedToStart as exc:
            raise MidnightReadError(str(exc)) from exc
        # A stale file from an earlier run must never be mistaken for a fresh answer.
        if output_file is not None and output_file.exists():
            output_file.unlink()
        try:
            result = run_command(argv, settings.relayer_command_timeout_seconds, workdir)
        except (CommandTimeout, CommandFailedToStart) as exc:
            raise MidnightReadError(str(exc)) from exc

        if result.returncode == 2:
            raise RevealWindowOpen()
        if result.returncode == 3:
            raise NoWinnerRevealed()
        if result.returncode != 0:
            raise MidnightReadError(
                f"reader exited with code {result.returncode}: {result.stderr.strip()[-300:]}"
            )

        data: dict[str, object] | None = None
        if os.path.exists(out_path):
            data = _extract_json(Path(out_path).read_text(encoding="utf-8"))
        if data is None:
            data = _extract_json(result.stdout)
        if data is None and output_file is not None and output_file.exists():
            data = _extract_json(output_file.read_text(encoding="utf-8"))
    if data is None:
        raise MidnightReadError("reader printed no JSON")
    try:
        info = WinnerInfo.model_validate(data)
    except ValidationError as exc:
        raise MidnightReadError("reader JSON does not match the contract") from exc
    if info.contract_address.lower() != contract_address.lower():
        raise MidnightReadError("reader answered for a different contract")
    logger.info("midnight read: revealClosed=%s hasWinner=%s", info.reveal_closed, info.has_winner)
    return info
