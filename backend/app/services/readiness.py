"""Local MVP readiness: distinguish configuration, schema and worker evidence.

No credentials or subprocess output are returned to the browser. A healthy API
is not evidence that either blockchain can accept a transaction.
"""
from datetime import UTC, datetime
from pathlib import Path
import json
import os
from sqlalchemy import inspect
from app.core.config import settings
from app.db.session import Base
import app.models  # register every expected table

STATE = Path(__file__).resolve().parents[2] / '.runtime' / (f'worker-{settings.profile}.json' if settings.profile != 'legacy' else 'worker.json')


def missing_schema(connection):
    inspector = inspect(connection)
    names = set(inspector.get_table_names())
    missing = []
    for table in Base.metadata.sorted_tables:
        if table.name not in names:
            missing.append(table.name)
            continue
        columns = {c['name'] for c in inspector.get_columns(table.name)}
        missing.extend(f'{table.name}.{c.name}' for c in table.columns if c.name not in columns)
    return missing


def heartbeat(state, failed_steps=0):
    """Atomic replacement prevents the API from reading a partial JSON file."""
    STATE.parent.mkdir(exist_ok=True)
    temp = STATE.with_suffix(f'.{os.getpid()}.tmp')
    temp.write_text(json.dumps({'state': state, 'at': datetime.now(UTC).isoformat(), 'failed_steps': failed_steps}), encoding='utf-8')
    temp.replace(STATE)


def worker_status(now=None):
    try:
        item = json.loads(STATE.read_text(encoding='utf-8'))
        age = ((now or datetime.now(UTC)) - datetime.fromisoformat(item['at'])).total_seconds()
        if age < -5 or age > max(120, settings.worker_interval_seconds * 3):
            return 'stale — worker may be busy or stopped'
        if item['state'] == 'stopped':
            return 'stopped'
        if item['state'] == 'running':
            return 'processing'
        return 'degraded' if item['failed_steps'] else 'recent successful cycle'
    except (OSError, ValueError, KeyError, TypeError):
        return 'not observed'
