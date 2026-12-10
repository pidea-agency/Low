# Blockers and required access

| Blocker | Exact evidence | Required access or decision | Remaining verification |
|---|---|---|---|
| Disposable database and schema | psql, postgres and initdb absent from PATH; Docker daemon socket reports permission denied. Drizzle export is empty and checked-in migrations assume an existing app_users. | Schema-only authoritative dump, migration history and dedicated disposable PostgreSQL/Supabase environment with synthetic records. | Migrations, role grants and RLS, relation integrity, concurrency, report persistence, Storage policies and restore rehearsal. |
| HTTP fixture runner | Targeted Supertest execution produced `listen EPERM: operation not permitted 127.0.0.1`. | Authorized isolated runner permitting loopback sockets and fake/test provider endpoints. | Rerun offline API checks and authorization matrix. |
| Browser and accessibility | No Chromium or Chrome executable or Playwright browser cache found, and no connected browser tool was available during this review. | Approved browser runner with a disposable app and fixture users. | Interaction-by-interaction record, keyboard, screen reader, viewport, RTL and performance checks. |
| Advisory lookup | Previous isolated `pnpm audit --json` could not resolve the package registry (EAI_AGAIN). | Approved registry/advisory mirror or exported advisory report for the lockfile. | Advisory triage, dependency provenance and bundle secret scan using redacted output. |
| Deployment evidence | No authorization to access or modify live deployment. | Owner-verified deployed revision, path/route mapping, config-presence checks, schedules and incident contact. | Assess S01–S03 exposure history and verify containment across both route mounts. |
| Integration verification | No approved disposable Google, WhatsApp, email, AI or Storage accounts. | Test credentials through a secret manager and controlled provider recipients/destinations, or mocks. | Quotas, delivery, redirects, callback/failure behavior and data destinations. |
| Product/retention policy | Report history, staff aggregate access, evidence deletion, reminder destination and recovery rights are underspecified. | Product and data owner decisions. | Lock API contract, object policy matrix, history compatibility and retention acceptance criteria. |

Repository-only verification and report preparation can proceed. Production remediation and configuration changes require explicit approval and appropriately scoped access.
