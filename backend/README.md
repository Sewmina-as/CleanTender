# CleanTender API

FastAPI backend for the CleanTender sealed-bid procurement and escrow platform. It stores
tender details, documents and status, and carries the winner from Midnight to Cardano by
running the scripts that already exist. It never holds a private key and never decides who
wins.

## Setup

Python 3.12+ and PostgreSQL 17 (or 18).

```bash
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # then edit it
```

Create two databases in pgAdmin (or psql): `cleantender` and `cleantender_test`.

## Migrations

```bash
alembic upgrade head        # build the whole schema on an empty database
alembic downgrade base      # roll everything back
alembic revision -m "what changed"   # new migration (write it by hand, with a downgrade)
```

Never call `create_all`. If your `cleantender` database already has the old `tenders` table,
run `alembic stamp 0001` once, then `alembic upgrade head`.

Migrations: 0001 baseline tenders, 0002 extend tenders, 0003 milestones, 0004 documents,
0005 bids_index, 0006 chain_events, 0007 relay_jobs.

## Run

```bash
uvicorn app.main:app --reload          # API, docs at http://localhost:8000/docs
python -m app.workers.run              # background worker (separate terminal)
```

## Test and lint

```bash
# Optional: defaults to postgresql+psycopg://postgres:postgres@localhost:5432/cleantender_test
export TEST_DATABASE_URL=postgresql+psycopg://USER:PASSWORD@localhost:5432/cleantender_test
pytest
ruff check .
```

Tests use the `cleantender_test` database (created if missing; the name must end in `_test`).
Subprocess and Blockfrost are mocked, so no test touches a real chain.

## The relayer commands

`RELAYER_READ_COMMAND` and `RELAYER_RELAY_COMMAND` are split with `shlex` and run **without a
shell**, with a timeout and captured output. Values such as the contract address are passed as
separate arguments and cannot inject anything.

* Reader: receives the Midnight contract address (as the last argument, or where `{contract}`
  appears; `{out}` is a temp file path if the reader can write one). It must print or write the
  JSON `{contractAddress, revealEnd, checkedAt, revealClosed, hasWinner, lowestBid,
  winnerPayout}`. Exit 0 ok, 2 reveal still open (retry later), 3 no bids revealed. If the reader
  always writes the same file (for example `winner.json`), set `RELAYER_READ_OUTPUT_FILE`
  (relative to `RELAYER_WORKDIR`); the file is deleted before each run so a stale answer is
  never used.
* Relay: receives the escrow tx hash and the winner file path (last two arguments, or at
  `{escrow_tx}` / `{winner_file}`). Must print a line ending `Transaction hash: <64 hex>`.
* Windows tip: reader runs in Ubuntu on WSL, so use `wsl -d Ubuntu -- ...` in the command and
  forward slashes in paths.

Relay safety rules implemented in `app/services/relayer.py`: nothing runs before `reveal_end`
and the reader must say `revealClosed` and `hasWinner`; `winnerPayout` must be exactly 56 hex;
one live job per tender (partial unique index); jobs are claimed with
`FOR UPDATE SKIP LOCKED`; failures retry with exponential backoff up to
`RELAYER_MAX_ATTEMPTS`; success stores the winner, sets `awarded` and writes a `chain_events`
row. If it cannot be sure whether a transaction was sent (timeout, or success without a hash
line) the job is marked `failed` and is never retried automatically: check the chain, then
`POST /admin/tenders/{id}/relay` to queue a new one.

## Worker loop (every `WORKER_INTERVAL_SECONDS`)

1. `open` tenders past `bidding_end` become `reveal`.
2. `reveal` tenders past `reveal_end` with no job get a relay job.
3. Pending relay jobs run.
4. `awarded` tenders are synced from Cardano (needs `BLOCKFROST_PROJECT_ID`): milestones are
   marked released as the escrow `paid_count` grows, and the tender completes when all are.

## API

All routes are listed at `/docs`. Errors always look like
`{"error": {"code": "...", "message": "..."}}`. `/admin/*` needs the `X-API-Key` header.
Phase 2 (wallet login, roles) will replace `get_principal` in `app/core/security.py`; the
routers already depend only on `require_admin` / `require_roles`.

## Deploy

Build the image (`docker build -t cleantender-api .`), run `alembic upgrade head` as a release
step, then run the API (default command) and the worker (`python -m app.workers.run`) as two
processes from the same image. In production set `APP_ENV=production`, a real `ADMIN_API_KEY`
(16+ characters) and explicit `CORS_ORIGINS`; the app refuses to start otherwise. Put
`STORAGE_DIR` on a persistent volume. The image does not contain Node or the Midnight/Cardano
scripts, so the worker needs them added (or a host that has them) for `RELAYER_*` commands.
