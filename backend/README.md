# CleanTender API

FastAPI backend and worker for CleanTender. It stores tenders, milestones, documents and public
chain data, and carries the Midnight winner to the Cardano escrow by running the existing
scripts. It never holds a private key and never decides who wins.

## Python and virtual environment

Use **`.venv`** and delete the other one (`venv`). Python 3.14 is what you have installed.

```powershell
cd D:\Workspace\CleanTender\backend
py -3.14 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
```

Copy `.env.example` to `.env` and edit it. `.env` is read once at startup: restart the API and
the worker after editing it. Never commit it.

## Database and migrations

```powershell
alembic current            # live database: must say 0007 (the head)
alembic upgrade head       # on the live database this does nothing: it is already at 0007
alembic downgrade base     # scratch databases only
```

`alembic upgrade head` on an EMPTY database builds the whole schema. Never `stamp`, drop or
re-run anything against the live database. Revisions 0001 to 0007 are the original history
and build the live schema completely. New changes start at 0008.

**Prove the migrations against the live database first** (read only on live):

```powershell
python scripts/verify_migrations.py --pg-bin "C:/Program Files/PostgreSQL/17/bin"
```

It builds a scratch database from the migrations, diffs `pg_dump --schema-only` of both at the
live revision, runs `alembic check` and a full downgrade, then drops the scratch database.
Back up the live database (`pg_dump`) before running `alembic upgrade head` on it.

## Run

```powershell
uvicorn app.main:app --reload          # http://localhost:8000/docs
python -m app.workers.run              # second terminal
```

## Test and lint

Create nothing by hand: the tests create `cleantender_test` (the name must end in `_test`) and
never touch the live database or a real chain (subprocess and Blockfrost are mocked).

```powershell
$env:TEST_DATABASE_URL = "postgresql+psycopg://USER:PASSWORD@localhost:5432/cleantender_test"
pytest
ruff check .
```

## What the worker does every `WORKER_INTERVAL_SECONDS`

1. `open` tenders past `bidding_end` become `reveal`.
2. `reveal` tenders past `reveal_end` with no job get one relay job.
3. Pending jobs run: the reader reads the Midnight winner, then the relay script sets it on Cardano.
4. Public Midnight bids are stored in `bids_index` (throttled, `BIDS_SYNC_INTERVAL_SECONDS`).
5. Awarded tenders are synced from Cardano: milestones are marked released, and the tender completes.

Safety rules: a job never relays before `reveal_end`; there is at most one live job per tender
(database index); a tender that is already awarded is never relayed again; a relay timeout, a
relay failure, or a relay without a transaction hash line fails the job and is never retried by
itself (check the chain, then `POST /admin/tenders/{id}/relay`); a read failure retries up to
`RELAYER_MAX_READ_ATTEMPTS`; reader exit code 2 is "try later", not an error.
Failure messages keep the first and the last line of the command output.

## Routes

`/docs` lists all of them. New in WS1: `PATCH /tenders/{id}` (drafts only), `POST /tenders/{id}/cancel`,
`GET /tenders/{id}/escrow`, `GET/POST /tenders/{id}/documents`, `GET /documents/{id}/download`,
`GET /tenders/{id}/bids`, `GET /tenders/{id}/events`, `POST /admin/tenders/{id}/relay`,
`POST /admin/tenders/{id}/sync` (admin routes need `X-API-Key`), `GET /ready`.
Errors are always `{"error": {"code": "...", "message": "..."}}`. Illegal status changes are 409.
Milestones: at least 2 ADA each (2000000 lovelace) and they must add up to the budget.

See `docs/READER_CONTRACT.md` (reader change still to do) and `docs/FRONTEND_NOTES.md`.

## Docker

```powershell
docker build --target api -t cleantender-api .
docker build --target worker -t cleantender-worker .
```
Run `alembic upgrade head` as a release step. The worker image still needs Node and the relayer
scripts (WS4).
