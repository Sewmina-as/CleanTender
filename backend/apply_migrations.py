"""Apply migrations_phase1.sql to the database configured in backend/.env.

Run from the backend folder with the virtual environment active:
    python apply_migrations.py
Safe to run more than once.
"""
from pathlib import Path

from sqlalchemy import text

from app.db.session import Base, engine
import app.models  # register every table

# Create missing tables on a fresh install; existing tables are not dropped.
Base.metadata.create_all(engine)

sql = Path(__file__).with_name("migrations_phase1.sql").read_text(encoding="utf-8")
# Drop comment lines, then run each statement.
body = "\n".join(line for line in sql.splitlines() if not line.strip().startswith("--"))
with engine.begin() as conn:
    for statement in (s.strip() for s in body.split(";")):
        if statement:
            conn.execute(text(statement))
    conn.execute(text("ALTER TABLE tenders ADD COLUMN IF NOT EXISTS escrow_version INTEGER NOT NULL DEFAULT 1"))
    conn.execute(text("ALTER TABLE milestones ADD COLUMN IF NOT EXISTS auditor_approved_at TIMESTAMPTZ"))
print("Database is up to date.")
