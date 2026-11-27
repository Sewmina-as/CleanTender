# CleanTender by Horosyx — dual-chain testnet release candidate

**Brand:** Horosyx · **Project team:** Team Horous · **Project credit:** Achintha Sewmina Gamage

This is a **fresh, versioned source distribution**, combining the original frontend, FastAPI backend, PostgreSQL models/migrations, Cardano scripts/validator and supplied Midnight runtime. It is not an independently audited or live-tested production release. Do not use mainnet or real funds. Keep the original installation and database intact. No private keys, live `.env` files or dependency caches are included.

## Role-based workspaces and public interface

- `/dashboard/buyer`: owned tenders, draft management, procurement and milestone navigation.
- `/dashboard/vendor`: opportunities and browser-local bid receipts (not a cross-device bid identity index).
- `/dashboard/auditor`: payment approval queue, chain activity and independent authorization for the designated auditor account.
- `/dashboard/admin`: account provisioning, platform activity and relay job operations. Admin does not inherit auditor payment authority.
- `/`: public responsive landing page, interactive lifecycle, network explanations, live open-tender cards and Horosyx / Team Horous credits.
- Role-aware navigation, authenticated detail requests, session validation, filtered tender lists, loading/error/empty states and reduced-motion support.

These are source-level changes; run the full frontend build and manually verify desktop/mobile screens and all four workflows before deployment.

## What the new workflow implements

1. A provisioned buyer creates a tender and chooses automatic opening (or saves a draft). A draft can be edited and supporting documents uploaded and hashed before opening. The worker deploys the Midnight tender, checks/funds Cardano escrow and publishes only after the escrow is indexed.
2. A vendor seals the bid locally in the browser using a random secret and a commitment bound to the tender, amount and payout key. The vendor saves the receipt. The worker submits the sealed commitment to Midnight.
3. The worker moves the tender into reveal at the deadline. Vendors must deliberately reveal using their receipt; the platform cannot automatically reveal a bid it does not know. Midnight checks the commitment, price limits and deadlines.
4. After reveal closes, the worker waits for pending submissions and a configurable grace period, verifies tender ID, budget, minimum bid and reveal deadline from Midnight, and relays the winning bid to Cardano. If no winner is observed, it requests a refund rather than fabricating a winner. Indexer freshness/finality still needs live validation.
5. The buyer approves completed work. The designated auditor independently authorizes the milestone through their account. The worker queues and sends a Cardano payment, with both configured wallet signatures. No manual transaction hash is needed for the ordinary real-chain payment path.
6. After the final milestone, surplus and reserve are returned to the funding wallet; Cardano synchronization tracks payment progress. The tender becomes completed once all milestones are recorded as released.

## Settlement v2 design and compatibility

- The original `blockchain/escrow/plutus.json` and validator are retained. Never overwrite them with v2 code. New tenders use `blockchain/escrow-v2/validators/escrow.ak` and a freshly compiled v2 `plutus.json`. A different validator creates a different address. Old lower-bid escrows **cannot** be retroactively upgraded.
- For example, original 10 ADA budget, milestones 2/3/5 ADA and winning price 7 ADA: effective plan is 1.4/2.1/3.5 ADA. Integer division rounds each nonfinal milestone down; the final milestone takes the remainder. The original plan is recorded in the winner relay event. V2 retains the 3 ADA surplus plus a 2 ADA reserve until the final release, then refunds 5 ADA to the platform funding wallet (fees are funded separately).
- Each milestone has a 1 ADA minimum policy, so the lowest permitted bid is `max(ceil(1_000_000 * budget / original_milestone))` in lovelace. In the example the minimum is 5 ADA. This is intentionally conservative. Actual Cardano minimum-UTxO/fees depend on network parameters and transaction shape; the live transaction builder must validate them. This may restrict otherwise economically valid bids.
- The Midnight tender constructor now includes `minBid` as a fifth argument. Its generated contract assets must be rebuilt. A v2 Cardano escrow and the revised Midnight contract are intended for **new tenders**. Existing active Midnight contracts need their original runtime/compiler assets. Do not migrate funded tenders by changing their database version.
- **Trust model:** platform-held testnet wallet files fund and sign Cardano transactions, and a separate auditor wallet co-signs releases. An assigned auditor account must authorize each payment. This is custodial, not buyer-browser-funded or independent hardware-wallet signing. Cardano trusts the relayer's verified Midnight result; there is no cryptographic cross-chain light-client proof. The code does not verify physical deliverables autonomously.
- Unknown transaction outcomes are blocked for reconciliation rather than blindly retried. Opening journals must be retained. If a failed operation might have sent a transaction, check actual chain state before changing jobs or journals. Do not delete a journal or create a replacement tender to bypass this.

## 1. Extract and install Windows dependencies

Use a **new folder**, e.g. `D:\Workspace\CleanTender-Complete`. Stop the previous API, worker and frontend before using the same ports. Use a new PostgreSQL database (recommended for the first test). Prerequisites: Node.js 22+, Python 3.12 or 3.13, reachable PostgreSQL, Aiken v1.1.24, WSL Ubuntu with Yarn 1.22.22, the Compact compiler compatible with language 0.28, and Docker Compose. Internet is required to install dependencies, build contracts and contact testnets. The package deliberately does not bundle large dependency folders.

PowerShell:

```powershell
cd D:\Workspace\CleanTender-Complete
powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
```

This creates the backend virtual environment, installs dependencies with pinned lockfiles, creates `backend/.env` from the template with generated admin/JWT secrets, checks settlement arithmetic, builds the frontend, and runs Aiken checks/build if Aiken is available in Windows. It never copies your old secrets or modifies your original repository. If Aiken is only installed in Ubuntu:

```bash
cd /mnt/d/Workspace/CleanTender-Complete/blockchain/escrow-v2
aiken check && aiken build
```

Verify that `blockchain/escrow-v2/plutus.json` was created. Do not substitute the legacy blueprint. If the compiler reports an error, stop before any funds are locked. Keep the generated blueprint for the full life of its escrows.

## 2. Prepare Midnight in Ubuntu WSL

Use the existing Ubuntu tooling; this script does not use sudo or install OS packages. It installs into a separate directory so the prior project remains available for legacy tenders.

```bash
cd /mnt/d/Workspace/CleanTender-Complete
bash install-ubuntu.sh
```

The script copies the full Midnight runtime to `~/cleantender/midnight-hello-v3`, installs from the supplied Yarn lock, compiles `contracts/tender.compact`, runs the bid collector unit tests, starts the supplied Docker Compose services and checks wallet sync. If it fails after creating the folder, inspect the actual error and resume from the new folder rather than rerun over it:

```bash
cd ~/cleantender/midnight-hello-v3
yarn install --frozen-lockfile
yarn compile
yarn env:up
yarn wait:dust
yarn test:local
```

The live contract tests take several minutes because they wait for real bidding/reveal deadlines. Test configuration defaults to the publicly known dev seed on the isolated local network only. Do not send real funds to it. If wallet sync fails, inspect `docker compose ps`, `docker compose logs --tail=100 node indexer proof-server`, and the wallet log. Do not reset a running chain containing test tenders. The runtime's original wallet implementation is retained; the previous sync/DUST problem has not been reproduced or resolved here. Outside the local network set a funded private `MIDNIGHT_SEED` and unique `MIDNIGHT_STATE_PASSWORD` in your own environment. The new source distribution does not automatically carry these secrets from the old project.

## 3. Configure local PostgreSQL, accounts and wallets

Edit `backend/.env` (not the example). Set `DATABASE_URL` to a new PostgreSQL database, `BLOCKFROST_PROJECT_ID` to a **preprod** project ID, and verify `RELAYER_WORKDIR` points to this distribution's `blockchain/scripts`. Preserve generated `ADMIN_API_KEY` and `JWT_SECRET`. Keep `WINNER_SOURCE=midnight`, `AUTO_SETTLE=true`, `ALLOW_PLACEHOLDER_CHAIN_REFS=false`. The WSL commands in the template use `~/cleantender/midnight-hello-v3` and installed `yarn -s vite-node`. If your WSL distribution or new folder differs, update all four commands consistently, including `MIDNIGHT_DEPLOY_COMMAND` with `{minimum}`.

PowerShell, from the new project:

```powershell
cd backend
.\.venv\Scripts\python.exe apply_migrations.py
.\.venv\Scripts\python.exe provision_user.py buyer@example.com buyer 'Test Buyer'
.\.venv\Scripts\python.exe provision_user.py auditor@example.com auditor 'Test Auditor'
.\.venv\Scripts\python.exe provision_user.py admin@example.com admin 'Test Operator'
```

Each prompts for a strong password locally and prints the new user ID. Set `AUDITOR_USER_ID` in `.env` to the auditor's ID. Vendor accounts register on the website. `APP_ENV=production` disables known demo accounts and public privileged registration; it does not mean the code is production-ready. The admin CLI provisions the initial admin; the admin workspace can then provision trusted buyer and auditor accounts. Do not reuse a development database containing known demo passwords in production.

Create **new preprod-only wallets** locally: `blockchain/scripts/wallet.json` for the platform buyer/funder and `blockchain/scripts/auditor.json` for the separate signer. The format is a JSON array of mnemonic words. Keep these files private. The old uploaded wallets may have been exposed; do not reuse them for real funds. Do not upload these or `.env`. The vendor uses a connected Cardano testnet wallet / payment key and never supplies a mnemonic. Fund the platform wallet on Cardano preprod with the budget, 2 ADA reserve, transaction fees and a separate pure ADA collateral UTxO (5+ ADA). More than one UTxO is needed. The auditor signer does not fund the transaction in this design. Check addresses and available UTxOs without printing keys:

```powershell
cd ..\blockchain\scripts
node --experimental-wasm-modules wallet-status.mjs
```

If you need to use an existing database, back it up first, inspect legacy data, run `python apply_migrations.py` only after reviewing schema compatibility, and keep legacy tenders on their old runtime. Fresh installations can use `alembic upgrade head` instead of the idempotent migration helper; do not run both migration strategies on the same fresh database without accounting for Alembic history. Revision 0010 adds `escrow_version` (existing rows default to 1) and `auditor_approved_at`.

## 4. Start the website, API and worker

Leave Midnight Docker running. From the new project root in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-windows.ps1
```

The startup script applies additive migrations, runs configuration preflight, starts API, waits for `/ready`, starts the single worker, then starts the built frontend. Use `-Dev` to start the Next dev server instead. Visit `http://localhost:3000`. API docs: `http://localhost:8000/docs`. Do not run two workers or old/new instances on the same database and wallet. A PostgreSQL advisory lock also prevents duplicate worker instances.

## 5. Required acceptance test before claiming full readiness

- [ ] Windows dependency install and full Next production build succeed.
- [ ] `aiken check` and `aiken build` succeed for v2. Confirm the v2 validator address differs from legacy.
- [ ] `yarn compile`, `yarn wait:dust`, and `yarn test:local` succeed with the supplied Docker images.
- [ ] Fresh PostgreSQL migration succeeds and API/worker start.
- [ ] Create a tender with 10 ADA, milestones 2/3/5 ADA, bidding and reveal deadlines far enough apart (at least 20 minutes lead; allow additional time for proofs). Verify a new contract and escrow lock holding 12 ADA plus separate collateral.
- [ ] Two vendor accounts seal 8 ADA and 7 ADA bids. Verify no price or secret appears in API or Midnight before reveal; receipt persists.
- [ ] After bidding closes, reveal both; verify 7 ADA wins after the reveal closes and the worker settles 1.4/2.1/3.5 ADA, not 10 ADA.
- [ ] Buyer approves, wrong auditor is denied, configured auditor authorizes, and worker pays each milestone sequentially. Check the vendor receives exactly the effective schedule and the remaining 5 ADA is returned on final release. Inspect confirmations and accounting on testnet.
- [ ] A separate tender with no valid reveals automatically queues a verified refund and becomes cancelled after confirmation.
- [ ] Restart the worker while idle and after an uncertain transaction in a separate disposable test. Confirm no duplicate escrow or payment; reconcile ambiguous transactions manually.
- [ ] Exercise unauthorized access, cancellation, low-bid/late-reveal rejection, insufficient funds, failed network calls and wallet/indexer restart.
- [ ] Check login routing, role mismatch redirects, private drafts, admin/auditor separation, session expiry and all four workspace views.
- [ ] Verify desktop and mobile layouts, keyboard navigation, reduced motion, marketplace failure/retry states and live tender cards.

## Offline validation completed in the preparation environment

- 40 Python tests passed, including prior regression checks, proportional integer settlement, auditor permission/authorization, automatic payment queueing, legacy protection, and mismatched ledger terms. Chain calls are mocked.
- 4 Node settlement tests passed, including 100 generated integer cases.
- 45 TypeScript/TSX files transpiled with no syntax diagnostics; this is not a Next or SDK type check.
- Cardano `.mjs` syntax checks, shell syntax and Alembic revision discovery succeeded.
- **Not executed here:** npm/Yarn dependency installation, full Next/SDK build, Aiken/Compact compilation, Docker services, PostgreSQL integration, wallet synchronization, actual signing/submission, real Cardano/Midnight transactions or a live end-to-end lifecycle. No production readiness or security audit is claimed. Follow the acceptance checklist above.
