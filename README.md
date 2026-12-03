<div align="center">

<img src="frontend/public/brand/cleantender-crest.png" alt="CleanTender royal crest" width="116" />

# CleanTender

**Confidential competition. Transparent decisions. Accountable execution.**

By **Horosyx** · Developed by **Team Horous**

![Stage](https://img.shields.io/badge/stage-hackathon%20MVP-163050) ![Network](https://img.shields.io/badge/network-testnet%20only-B58B35) ![Frontend](https://img.shields.io/badge/frontend-Next.js-222222) ![Backend](https://img.shields.io/badge/backend-FastAPI-008C80)

[Features](#features) · [Architecture](#architecture) · [Installation](#installation) · [Usage](#usage) · [Validation](#validation) · [Documentation](#documentation)

</div>

> [!IMPORTANT]
> This is the first public distribution of a hackathon prototype, intended for evaluation and testnet demonstrations. Midnight runs locally and Cardano uses Preprod test ADA. It is not a certified procurement system, production financial service or trustless cross-chain bridge. Never use mainnet funds or expose shared demo accounts publicly.

## Overview

CleanTender brings sealed tender competition, supplier qualification, evidence-based award decisions and milestone settlement into a single procurement workflow. A buyer publishes an opportunity, vendors commit and reveal bids, Midnight tracks the lowest valid revealed price, and an application relay records the award against a Cardano escrow. Delivery evidence is reviewed by the buyer and assigned auditor before eligible payments are released.

The platform aims to make decisions easier to inspect without exposing sealed bid prices prematurely. It does not guarantee that physical delivery is satisfactory, eliminate collusion or replace applicable procurement rules.

## Features

| Area | Capability |
| --- | --- |
| Marketplace | Discover, search, filter and save published opportunities; ask clarification questions |
| Competition | Tender-specific sealed commitments, private receipts, deadline-bound reveal and deterministic price selection |
| Integrity | One account-linked bid per tender, required private supplier qualification and conflict declarations, assigned-auditor decisions |
| Settlement | Cardano Preprod milestone escrow, buyer and auditor approval, sequential payment and surplus/refund handling |
| Disputes | Formal application-level payment holds and controlled resolution |
| Transparency | Public Trust Report, cancellation reasons, refund states and recorded transaction evidence |
| Workspaces | Buyer, vendor, auditor and administrator dashboards, participation and contract history, action centre and notifications |
| Interface | Royal crest, responsive layout, light/dark/system themes, scroll-linked effects and optional 3D ledger artwork |

## Architecture

```mermaid
flowchart TD
    U[Buyer / Vendor / Auditor / Administrator] --> F[Next.js frontend]
    F --> A[FastAPI backend]
    A --> DB[(PostgreSQL)]
    A --> W[Background worker and trusted relay]
    W --> M[Midnight local chain / Compact]
    W --> C[Cardano Preprod / Aiken escrow]
    C --> B[Blockfrost API]
    A --> S[Private document storage]
```

| Layer | Technology |
| --- | --- |
| Web | Next.js, React, TypeScript, Framer Motion, Three.js |
| API and jobs | FastAPI, Python, SQLAlchemy, background worker |
| Persistence | PostgreSQL and controlled document storage |
| Confidential competition | Midnight, Compact, local node/indexer/proof server |
| Escrow | Cardano Preprod, Aiken, JavaScript transaction scripts, Blockfrost |
| Development environment | Windows PowerShell, Ubuntu WSL 2, Docker Compose |

See [architecture and trust boundaries](docs/hackathon/ARCHITECTURE.md) and the [operator guide](docs/OPERATOR-GUIDE.md#6-blockchain-design) for the detailed lifecycle and custody model. The application relay and managed signing keys are trusted components; reveal data becomes public by design.

## Installation

### 1. Prerequisites

The reference installation is Windows 10/11 with Ubuntu WSL 2. Use a machine with hardware virtualization, a stable internet connection and sufficient memory/storage for the local chain and development services. 16 GB RAM or more is recommended for comfortable development; this is not a benchmarked minimum.

| Software | Required configuration |
| --- | --- |
| [Python](https://www.python.org/downloads/) | 3.12 or 3.13 on Windows |
| [Node.js](https://nodejs.org/) | 22 on Windows and Ubuntu; npm available |
| [PostgreSQL](https://www.postgresql.org/download/) | Dedicated database and user per profile |
| [WSL](https://learn.microsoft.com/en-us/windows/wsl/install) | Ubuntu, WSL 2 |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | WSL integration enabled for Ubuntu |
| [Yarn Classic](https://classic.yarnpkg.com/) | 1.22.22 in Ubuntu |
| [Aiken](https://aiken-lang.org/) | 1.1.24, compatible with the V2 validator |
| [Midnight Compact](https://docs.midnight.network/) | Compiler compatible with the bundled contract and SDK |
| [Blockfrost](https://blockfrost.io/) | Cardano Preprod project and dedicated funded testnet wallet for live demo |

### 2. Obtain and install the source

Extract the complete project into an empty directory. Commands below use `D:\Workspace\CleanTender`; adapt every absolute Windows path and WSL mount path if your location differs.

In PowerShell:

```powershell
cd D:\Workspace\CleanTender
powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
```

The installer sets up application dependencies and initial configuration. If Aiken is installed in WSL, compile the active validator from Ubuntu:

```bash
cd /mnt/d/Workspace/CleanTender/blockchain/escrow-v2
aiken check && aiken build
```

Check that `blockchain/escrow-v2/plutus.json` is generated. Do not use the legacy V1 blueprint in its place.

### 3. Initialize Midnight

Start Docker Desktop with Ubuntu integration enabled. In Ubuntu:

```bash
cd /mnt/d/Workspace/CleanTender
bash install-ubuntu.sh "$HOME/cleantender/midnight-hello"
cd ~/cleantender/midnight-hello
docker compose ps
yarn wait:dust
```

Use a new runtime directory only for a fresh instance. The node, indexer and proof server must be healthy. Preserve chain volumes and wallet state after initialization.

### 4. Configure the backend and wallets

Create a fresh PostgreSQL database (e.g. `CleanTender`) and configure `backend/.env` using `backend/.env.example`. Supply the actual database URL, unique administrator/JWT secrets, your Preprod Blockfrost project ID, absolute script/wallet paths and matching WSL runtime commands. Never commit secrets or wallet files.

The demo uses `APP_ENV=development`, `ENABLE_DEMO_ACCOUNTS=true`, `WINNER_SOURCE=midnight`, and `ALLOW_PLACEHOLDER_CHAIN_REFS=false`. For complete environment values, see the [demo configuration example](docs/OPERATOR-GUIDE.md#91-complete-demo-example).

From PowerShell, create dedicated testnet wallets:

```powershell
cd D:\Workspace\CleanTender\blockchain\scripts
$env:CT_PROFILE = 'demo'
node create-demo-wallets.mjs
node --experimental-wasm-modules wallet-status.mjs
```

Fund the platform wallet using the [Cardano testnet faucet](https://docs.cardano.org/cardano-testnets/tools/faucet). Use sufficient spendable test ADA plus separate collateral; a 10 ADA example tender may need roughly 25–30 test ADA across suitable UTxOs, depending on fees and funding structure. Verify funding:

```powershell
node --experimental-wasm-modules wallet-status.mjs --check
```

The vendor's browser wallet supplies a payout credential; it does not fund the platform escrow. Keep all private keys and receipts local.

### 5. Validate and launch

From the backend directory, with the virtual environment installed:

```powershell
cd D:\Workspace\CleanTender\backend
$env:CT_PROFILE = 'demo'
.\.venv\Scripts\python.exe check-cardano.py
.\.venv\Scripts\python.exe apply_migrations.py
.\.venv\Scripts\python.exe doctor.py
cd ..
powershell -ExecutionPolicy Bypass -File .\start-windows.ps1 -Profile demo -Dev
```

Check each command result before proceeding. The launcher starts the API, worker and frontend; leave Docker and PostgreSQL running. Omit `-Dev` to use the built frontend. The [full installation guide](docs/OPERATOR-GUIDE.md#8-installation) includes prerequisites, paths, environment examples and startup diagnostics.

| Local service | Address |
| --- | --- |
| Website | http://localhost:3000 |
| API documentation | http://localhost:8000/docs |
| API liveness | http://localhost:8000/health |
| Database/schema readiness | http://localhost:8000/ready |
| Chain and profile configuration | http://localhost:8000/config/chain |

### Environment profiles

| Profile | Settings | Website/API ports | Purpose |
| --- | --- | --- | --- |
| `demo` | `.env` | 3000 / 8000 | Local demo accounts and real testnet integration |
| `test` | `.env.test` | 3001 / 8001 | Isolated application simulation; no external chain writes |
| `production` | `.env.production` | 3002 / 8002 | Individually provisioned accounts; restricted testnet staging only |

Follow the [profile guide](docs/ENVIRONMENT-PROFILES.md) before switching; databases, credentials, storage and live wallet/runtime state must be isolated. Do not treat the staging profile as a mainnet deployment.

## Usage

In local demo mode, use the role shortcuts on the login screen. Keep the buyer, two vendors, auditor and administrator in separate browser profiles. Vendor registration is public; privileged roles are provisioned through controlled administration.

1. **Buyer:** Create a tender with scope, requirements, budget, deadlines and milestones. Request opening and verify recorded chain references.
2. **Vendor:** Complete qualification review if required, submit a sealed commitment and preserve the original private receipt. Reveal during the allowed period.
3. **Award:** After the reveal window and final verification, inspect the recorded outcome. If no valid winner exists, follow the cancellation and refund evidence.
4. **Delivery:** Winning vendor submits evidence; buyer reviews, assigned auditor authorizes eligible payment. Formal disputes hold new application-initiated payments.
5. **Settlement:** Worker coordinates sequential Cardano payments. Confirm recorded transactions rather than treating queued jobs as final.
6. **Public verification:** Inspect the Trust Report, actual chain references and labeled outcomes.

See the [role-based user guide](docs/OPERATOR-GUIDE.md#11-user-guide) and [demo runbook](docs/hackathon/DEMO-RUNBOOK.md).

## Validation

Run the isolated acceptance script from the project root:

```powershell
powershell -ExecutionPolicy Bypass -File .\check-v1.ps1
```

This runs the configured offline suites and frontend build/typecheck. It does not validate a complete live blockchain lifecycle. Complete the [acceptance worksheet](docs/reference/RELEASE-CHECKLIST.md), including Windows/WSL setup, PostgreSQL migrations, browser/mobile rendering, access control, qualification, commit/reveal, cancellation/refund, disputes and actual testnet settlement. Do not claim that unperformed checks passed.

## Security and limitations

- Sealed prices become public during reveal. The operator can link accounts to bid records; multiple independent accounts and direct ledger use are not prevented cryptographically.
- The cross-chain relay and platform-managed signers are trusted. Formal payment holds are enforced by the application, not a general on-chain dispute freeze.
- The Trust Report is recorded application evidence, not independent audit certification. Qualification review is not verified organizational identity.
- Never expose demo credentials, database, wallet state, private receipts or blockchain service ports. Verify actual transaction history before retrying an uncertain write.
- The prototype requires independent security review, production infrastructure, legal assessment and live acceptance before any real procurement use.

## Documentation

| Guide | Contents |
| --- | --- |
| [User and operator guide](docs/OPERATOR-GUIDE.md) | Detailed installation, role workflows, architecture and troubleshooting |
| [Environment profiles](docs/ENVIRONMENT-PROFILES.md) | Demo, simulation and staging isolation |
| [Architecture](docs/hackathon/ARCHITECTURE.md) | Components and trust boundaries |
| [Integrity and outcomes](docs/INTEGRITY-AND-OUTCOMES.md) | Qualification, relay checks, dispute holds and exceptional states |
| [API reference](docs/reference/API.md) | Source-derived route inventory |
| [Data model](docs/reference/DATA-MODEL.md) | Source-derived ORM inventory |
| [Configuration reference](docs/reference/CONFIGURATION.md) | Settings and defaults |
| [Demo runbook](docs/hackathon/DEMO-RUNBOOK.md) | Rehearsal and evidence collection |
| [Acceptance worksheet](docs/reference/RELEASE-CHECKLIST.md) | Release gate and actual results |
| [Opening recovery](docs/hackathon/OPENING-RECOVERY.md) · [WSL recovery](docs/hackathon/WSL-RECOVERY.md) | Safe operator reconciliation |
| [Research](docs/hackathon/RESEARCH.md) | Background and proposed pilot |

## Team and license

**Horosyx · Team Horous**

Project credit: [Achintha Sewmina Gamage (@Sewmina-as)](https://github.com/Sewmina-as).

The project-wide redistribution license has not yet been specified. A public repository should include the owner-approved license before reuse rights are represented; third-party components retain their respective licenses.
