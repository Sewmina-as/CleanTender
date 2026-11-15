from sqlalchemy import inspect

from alembic import command
from app.db.session import engine
from tests.conftest import alembic_config

EXPECTED = {
    "tenders",
    "milestones",
    "documents",
    "bids_index",
    "chain_events",
    "relay_jobs",
    "alembic_version",
}


def test_upgrade_downgrade_upgrade():
    cfg = alembic_config()
    engine.dispose()
    command.downgrade(cfg, "base")
    assert set(inspect(engine).get_table_names()) <= {"alembic_version"}
    command.upgrade(cfg, "head")
    assert set(inspect(engine).get_table_names()) == EXPECTED
    columns = {c["name"] for c in inspect(engine).get_columns("tenders")}
    assert {"buyer_key_hash", "auditor_key_hash", "awarded_tx", "updated_at"} <= columns
