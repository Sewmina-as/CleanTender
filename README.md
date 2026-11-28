# CleanTender v1.0.1 — Hackathon Edition / Final workspace and WSL reliability update

**Confidential competition. Accountable execution.** A testnet procurement prototype by Horosyx / Team Horous. This release candidate includes the cumulative Apex 3D features, procurement trust reports and additional edge-case safeguards. No real funds or production claims.

## Start here (existing Windows installation)

1. Stop the Next.js, FastAPI and Python worker terminals. Back up the project, PostgreSQL, private receipts, wallet files, WSL state and transaction journals. Do not reset Docker volumes. Extract the release over `D:\Workspace\CleanTender`, using the incremental patch if you already installed v1.0.0 (preserves your npm manifests).
2. In PowerShell at the project root:

```powershell
node frontend/install-3d.cjs
powershell -ExecutionPolicy Bypass -File .\check-v1.ps1
```

The first command installs the pinned Three.js packages, generates a resolved npm lock when needed, and restores dependencies. Commit the resulting package.json and package-lock.json together. The check script runs offline tests in a disposable source copy, frontend tests, the production build and TypeScript, and settlement unit tests. It does not mutate your database or spend funds.

3. Start your existing Midnight local chain in Ubuntu WSL, if stopped: `cd ~/cleantender/midnight-hello; yarn env:up; yarn wait:dust`.
4. From PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-windows.ps1 -Profile demo -Dev
```

The launcher applies existing migrations and checks PostgreSQL configuration before starting the services. Open http://localhost:3000. All five shared demo profiles appear only if enabled. Never expose demo mode to the internet. This release adds the private tender_visits table; the launcher applies the migration. No smart contract or Midnight runtime changes are needed.

## New installation

Use `install-windows.ps1` to install Python and Node dependencies, then follow `docs/history/BASE-README.md` for detailed PostgreSQL, WSL, Compact, Aiken V2 and Preprod wallet setup. The original guide predates profiles; use `docs/ENVIRONMENT-PROFILES.md` and the current `start-windows.ps1` when they differ. Configure unique secrets in `backend/.env`; never commit it. Use a dedicated funded Preprod wallet, separate auditor wallet, and a compatible V2 blueprint. For WSL, `~/cleantender/midnight-hello` is the expected existing directory; configure your `.env` commands to match. Do not copy local wallets between environments.

## Environment profiles

| Profile | Frontend | API | Behaviour |
|---|---|---|---|
| demo | 3000 | 8000 | Shared demo accounts, local Midnight and Cardano Preprod |
| test | 3001 | 8001 | Independent PostgreSQL, simulated awards and payments, no external blockchain execution |
| production | 3002 | 8002 | Individual accounts and isolated testnet infrastructure; no real-money deployment |

Create the test/production DB and `.env.test` / `.env.production` from the examples once; read `docs/ENVIRONMENT-PROFILES.md`. Use `-Profile test -Dev` or `-Profile production` with the launcher. Stop the previous profile before switching. The production profile is staging-like, not public mainnet readiness.

## Workspace refinement

Vendor: open `/dashboard/vendor#participation` to find account-linked bids, clarification questions, bookmarks and newly recorded visits. Older anonymous receipts remain in Private bid receipts; restore the original receipt on a new device. Buyer: open Supplier questions. Auditor: use the paginated assigned approval queue and chain activity. Admin: use the searchable Automation job directory. See `docs/hackathon/WORKSPACE-REFINEMENT.md` for current checks and limitations.

## v1 trust report

Open `/tenders/{id}/report` from any published tender or public Transparency list. It shows actual indexed bid counts, award provenance if known, recorded payment evidence, and safe explorer links for matching testnet references. Download JSON or print/save as PDF in the browser. It is an application evidence snapshot, not an independent proof or a certificate of integrity. Placeholder records have no external explorer links; private contact details, bidder identity mapping, receipt secrets, and delivery files are excluded. Older records may show missing provenance; do not fabricate a reference.

## Hackathon pack

- `docs/hackathon/DEMO-RUNBOOK.md` — role-by-role rehearsal, exceptional cases, evidence log and release gate
- `docs/hackathon/PITCH.md` — 5-minute script and judge Q&A
- `docs/hackathon/ARCHITECTURE.md` — system and trust boundaries
- `docs/hackathon/RESEARCH.md` — problem evidence, research references and proposed validation
- `docs/hackathon/CleanTender-Pitch.pptx` — editable 8-slide pitch deck
- `docs/hackathon/VALIDATION.md` — this release's test results and known blockers

## Important limitations

The platform backend relays the winner to Cardano, and some transactions use platform-managed testnet signing keys. Bidder-to-account associations are visible to the operator. Prices become public on valid reveal; delivery quality is assessed by people. The current implementation does not solve every form of collusion or procurement corruption. An uncertain Cardano write needs manual chain reconciliation before any retry. The simulated test environment is not a proof that the real chains work. The full production build and live chain rehearsal must pass locally before tagging v1.0.1; no claim of production readiness is made.

## Windows / WSL incident recovery

See [WSL recovery and relay reconciliation](docs/hackathon/WSL-RECOVERY.md) for the tender 33 incident, UTF-16/NUL fix, bounded polling, and safe recovery instructions. This release does not repair an unavailable local WSL/Docker installation automatically.
