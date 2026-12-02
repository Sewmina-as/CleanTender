> **Baseline reference (v1.0.2).** For additive v1.0.3 API, schema, configuration and acceptance changes, see [Integrity release notes](../hackathon/V1.0.3-RELEASE.md).

# API reference — CleanTender v1.0.2

[← Main README](../../README.md)

**92 declared application endpoints.**
The following inventory is generated from FastAPI route declarations in the supplied release. It lists application routes, including local-only demo routes hidden from OpenAPI. For exact payloads, query parameters, role checks, status codes and schemas, use the handler source and the running `/docs` or `/openapi.json`. A listed endpoint is not necessarily permitted for every caller. Do not send real credentials in examples. The Swagger version label remains 1.0.1 in this source.

## Conventions

- Demo API: `http://localhost:8000`; test: `8001`; production-style staging: `8002`.
- Bearer token for user requests; `X-API-Key` for specifically authorized legacy/admin integration. Resource ownership and assigned roles are checked server-side.
- JSON error format: `{"error":{"code":"...","message":"..."}}`. Upload endpoints use multipart/form-data.
- HTTP 202 is acceptance/queueing, not blockchain finality. Never blindly retry a timed-out write.
- Milestone `position` is zero-based in the database/API; display numbers may be one-based.

## Main

Source: `backend/app/main.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/health` | `health` | Default |
| `GET` | `/config/chain` | `chain_config` | Default |
| `GET` | `/ready` | `ready` | Default |

## Accounts

Source: `backend/app/routers/accounts.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/admin/account-directory` | `directory` | Default |
| `GET` | `/admin/users/{uid}` | `detail` | Default |
| `PATCH` | `/admin/users/{uid}` | `edit` | Default |
| `POST` | `/admin/users/{uid}/reset-password` | `reset_password` | Default |
| `PATCH` | `/auth/me` | `edit_self` | Default |
| `POST` | `/auth/change-password` | `change_password` | Default |
| `POST` | `/auth/logout-all` | `logout_all` | Default |

## Admin

Source: `backend/app/routers/admin.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/admin/overview` | `get_admin_overview` | Default |
| `POST` | `/admin/tenders/{tender_id}/sync` | `force_sync` | Default |
| `POST` | `/admin/tenders/{tender_id}/relay` | `queue_relay` | 202 |
| `POST` | `/admin/tenders/{tender_id}/midnight-sync` | `force_midnight_sync` | Default |
| `GET` | `/admin/users` | `list_users` | Default |
| `POST` | `/admin/users` | `provision_user` | 201 |
| `GET` | `/admin/audit-queue` | `audit_queue` | Default |

## Apex

Source: `backend/app/routers/apex.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/public/tender-categories` | `categories` | Default |
| `GET` | `/tenders/{tender_id}/clarifications` | `questions` | Default |
| `GET` | `/tenders/{tender_id}/clarifications/{question_id}` | `question_detail` | Default |
| `POST` | `/tenders/{tender_id}/clarifications` | `ask` | 201 |
| `POST` | `/tenders/{tender_id}/clarifications/{question_id}/answer` | `answer` | Default |
| `GET` | `/my/bookmarks` | `bookmarks` | Default |
| `GET` | `/my/bookmarks/{tender_id}` | `bookmark_state` | Default |
| `PUT` | `/my/bookmarks/{tender_id}` | `save` | Default |
| `DELETE` | `/my/bookmarks/{tender_id}` | `unsave` | Default |

## Auth

Source: `backend/app/routers/auth.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | `register` | 201_CREATED |
| `POST` | `/auth/login` | `login` | Default |
| `GET` | `/auth/demo-profiles` | `demo_profiles` | Default · hidden from schema |
| `POST` | `/auth/demo-login` | `demo_login` | Default · hidden from schema |
| `GET` | `/auth/me` | `me` | Default |
| `POST` | `/auth/seed` | `seed` | 200_OK |

## Bids

Source: `backend/app/routers/bids.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/tenders/{tender_id}/bids` | `list_bids` | Default |
| `GET` | `/tenders/{tender_id}/bid-summary` | `bid_summary` | Default |
| `POST` | `/tenders/{tender_id}/bids` | `submit_bid` | 201_CREATED |
| `POST` | `/tenders/{tender_id}/bids/reveal` | `reveal_bid` | Default |
| `GET` | `/tenders/{tender_id}/bids/{bidder_key}/status` | `bid_status` | Default |

## Contracts

Source: `backend/app/routers/contracts.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/contracts` | `list_contracts` | Default |
| `GET` | `/contracts/{tid}` | `contract_detail` | Default |
| `GET` | `/my/bid-outcomes` | `outcomes` | Default |
| `POST` | `/contracts/{tid}/milestones/{position}/deliveries` | `submit_delivery` | 201 |
| `GET` | `/contracts/{tid}/deliveries/{did}/download` | `evidence` | Default |
| `POST` | `/contracts/{tid}/milestones/{position}/return` | `return_delivery` | Default |
| `POST` | `/contracts/{tid}/issues` | `report` | 201 |
| `POST` | `/contracts/{tid}/issues/{iid}/resolve` | `resolve` | Default |
| `GET` | `/internal/guide/{role}` | `private_guide` | Default |
| `GET` | `/my/workspace-alerts` | `alerts` | Default |

## Documents

Source: `backend/app/routers/documents.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `POST` | `/tenders/{tender_id}/documents` | `upload_document` | 201 |
| `GET` | `/tenders/{tender_id}/documents` | `list_documents` | Default |
| `GET` | `/documents/{document_id}/download` | `download_document` | Default |
| `DELETE` | `/documents/{document_id}` | `remove_draft_document` | Default |

## Events

Source: `backend/app/routers/events.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/tenders/{tender_id}/events` | `list_events` | Default |

## Milestones

Source: `backend/app/routers/milestones.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/tenders/{tender_id}/milestones` | `list_milestones` | Default |
| `POST` | `/tenders/{tender_id}/milestones/{position}/approve` | `approve` | Default |
| `POST` | `/tenders/{tender_id}/milestones/{position}/released` | `released` | Default |
| `POST` | `/tenders/{tender_id}/milestones/{position}/audit` | `audit` | Default |
| `POST` | `/tenders/{tender_id}/milestones/{position}/request-changes` | `request_changes` | Default |
| `POST` | `/tenders/{tender_id}/milestones/{position}/simulate-payment` | `simulate_payment` | Default |

## Nexus

Source: `backend/app/routers/nexus.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/my/analytics` | `analytics` | Default |
| `GET` | `/my/notifications` | `notifications` | Default |
| `POST` | `/my/notifications/read-all` | `read_all` | Default |
| `POST` | `/my/notifications/{nid}/read` | `read_one` | Default |
| `GET` | `/my/business-profile` | `get_profile` | Default |
| `PUT` | `/my/business-profile` | `save_profile` | Default |
| `GET` | `/contracts/{tid}/messages` | `messages` | Default |
| `POST` | `/contracts/{tid}/messages` | `post_message` | 201 |
| `GET` | `/admin/system-health` | `health` | Default |
| `GET` | `/admin/account-audit` | `audit_history` | Default |
| `GET` | `/contracts/{tid}/attachments/{aid}/download` | `download_attachment` | Default |
| `PUT` | `/contracts/{tid}/milestones/{position}/schedule` | `plan_milestone` | Default |
| `POST` | `/admin/system-health/check-cardano` | `check_cardano` | Default |
| `GET` | `/public/award-summary` | `public_award_summary` | Default |

## Tenders

Source: `backend/app/routers/tenders.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `POST` | `/tenders` | `create_tender` | 201 |
| `GET` | `/tenders` | `list_tenders` | Default |
| `GET` | `/tenders/{tender_id}` | `get_tender` | Default |
| `PATCH` | `/tenders/{tender_id}` | `patch_tender` | Default |
| `POST` | `/tenders/{tender_id}/publish` | `publish_tender` | Default |
| `POST` | `/tenders/{tender_id}/cancel` | `cancel_tender` | Default |
| `GET` | `/tenders/{tender_id}/auto-open` | `auto_open_status` | Default |
| `POST` | `/tenders/{tender_id}/auto-open` | `auto_open_start` | 202 |
| `GET` | `/tenders/{tender_id}/actions` | `tender_actions` | Default |
| `POST` | `/tenders/{tender_id}/refund` | `refund_tender` | 202 |
| `POST` | `/tenders/{tender_id}/milestones/{position}/pay` | `pay_milestone` | 202 |

## Trust Report

Source: `backend/app/routers/trust_report.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/tenders/{tender_id}/trust-report` | `trust_report` | Default |

## Workspace

Source: `backend/app/routers/workspace.py`.

| Method | Path | Handler | Declared success status |
| --- | --- | --- | --- |
| `GET` | `/my/participation` | `participation` | Default |
| `GET` | `/my/participation/{tid}` | `participation_one` | Default |
| `PUT` | `/my/tender-visits/{tid}` | `record_visit` | Default |
| `DELETE` | `/my/tender-visits` | `clear_visits` | Default |
| `GET` | `/my/clarifications` | `clarification_history` | Default |
| `GET` | `/my/action-centre` | `action_centre` | Default |
| `GET` | `/admin/job-directory` | `job_directory` | Default |
| `GET` | `/my/chain-activity` | `chain_activity` | Default |

## Practical request examples

```powershell
Invoke-RestMethod http://localhost:8000/health
Invoke-RestMethod http://localhost:8000/config/chain
# Set $token locally from an authenticated session; never commit or print it.
Invoke-RestMethod http://localhost:8000/my/participation -Headers @{Authorization="Bearer $token"}
```

Do not copy live credentials, bid openings or private documents into issue reports. Test mutations in an isolated test database first.
