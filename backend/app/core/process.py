"""Run an external command safely: argument list, no shell, timeout, captured output."""

import logging
import shlex
import subprocess
from dataclasses import dataclass

logger = logging.getLogger(__name__)


class CommandTimeout(Exception):
    pass


class CommandFailedToStart(Exception):
    pass


@dataclass(frozen=True)
class CommandResult:
    returncode: int
    stdout: str
    stderr: str


def build_argv(
    template: str, values: dict[str, str], optional: frozenset[str] = frozenset()
) -> list[str]:
    """Split a command template (shlex, no shell) and fill {placeholders}.

    Values are substituted AFTER splitting, so a value can never add arguments. When a
    placeholder is not used in the template, its value is appended in the order given,
    except keys listed in `optional`, which are only filled where the template asks for them.
    """
    if not template.strip():
        raise CommandFailedToStart("command is not configured")
    try:
        parts = shlex.split(template)
    except ValueError as exc:
        raise CommandFailedToStart("Invalid quoting in command template") from exc
    used: set[str] = set()
    argv: list[str] = []
    for part in parts:
        for key, value in values.items():
            token = "{" + key + "}"
            if token in part:
                part = part.replace(token, value)
                used.add(key)
        argv.append(part)
    argv.extend(v for k, v in values.items() if k not in used and k not in optional)
    return argv


def run_command(argv: list[str], timeout: float, cwd: str | None = None) -> CommandResult:
    from app.core.config import settings
    if settings.profile == "test":
        raise CommandFailedToStart("External chain commands are disabled in the test profile")
    logger.info("running command %s", argv[0] if argv else "?")  # executable only, never args
    try:
        proc = subprocess.run(  # noqa: S603  (argument list, shell=False)
            argv,
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
            shell=False,
            cwd=cwd or None,
        )
    except subprocess.TimeoutExpired as exc:
        raise CommandTimeout(f"command timed out after {timeout}s") from exc
    except OSError as exc:
        raise CommandFailedToStart(f"could not start command: {type(exc).__name__}") from exc
    return CommandResult(proc.returncode, proc.stdout or "", proc.stderr or "")
