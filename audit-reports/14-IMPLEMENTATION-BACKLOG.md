# Implementation backlog

A paths are relative to `artifacts/api-server/src`. W paths are relative to `artifacts/court-session-management/src`. Migration directory references indicate new forward files, with names assigned after the baseline is reconciled. “Ready” means the proposed code can be started once authorized. No application changes were made.

## Order

Contain S01–S03 immediately via authorized operators. Start the source-only parts of R00–R02, R05, R08 and R11 in parallel after approval. Validate R03 before durable state changes. R04, R06 and R12 then proceed with R05 and R11 security gates. Finish release verification in R09/R10 with fixtures and provider access. Retain Arabic RTL, visual identity and established workflows.


## R00 — S01 (P0)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/landing.ts; W pages/landing/types.ts, pages/landing/components/dashboard-preview-card.tsx |
| Root cause | Marketing directly queries privileged legal data. |
| Proposed implementation and security | Remove legal record reads and return approved demonstration DTO. Replace preview binding in place. |
| Migration | None |
| API, UI and compatibility | Keep URL and safe aggregate field compatibility. Treat removed private fields as intentionally unsupported. |
| Regression and rollback | Review public response, caches and old asset consumers. Roll back to safe static response only. |
| Tests, acceptance and Definition of Done | Public contract and synthetic leakage regression. Done when all ingress paths return only approved fields. |
| Readiness and dependencies | Code ready. Deployment owner for containment and log review. |


## R01 — S02 (P0)

| Field | Implementation detail |
|---|---|
| Scope and files | A config/env.ts, app.ts, vercelHandler.ts, middlewares/auth.middleware.ts |
| Root cause | Vercel signing guard exemption and alternate startup key. |
| Proposed implementation and security | Require a dedicated strong production signing credential on all entry points. |
| Migration | None for immediate policy |
| API, UI and compatibility | Cookie contract remains compatible until planned rotation. Preserve independent encryption configuration. |
| Regression and rollback | Forced login and cold-start failure. Recover with known-good configured key and never restore fallback. |
| Tests, acceptance and Definition of Done | Startup config matrix, signed-cookie rotation, hosted smoke. Done when both production entry points enforce the policy. |
| Readiness and dependencies | Code ready. Deployment owner rotates secret. |


## R02 — S03 (P0)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/super-admin.ts, services/supabase.service.ts; scripts/migrations/ |
| Root cause | Public bootstrap with non-atomic existence check. |
| Proposed implementation and security | Disable public route and implement auditable operator provisioning. |
| Migration | After R03, review serialized bootstrap guard and transaction |
| API, UI and compatibility | Update operator workflow and preserve existing administrator accounts. |
| Regression and rollback | Accidental lockout. Roll back operator tooling using restricted access, with public route still disabled. |
| Tests, acceptance and Definition of Done | Public policy, fresh setup, concurrency and recovery. Done when provisioning succeeds only through operator authorization. |
| Readiness and dependencies | Code ready for public gate. Operator and DB access required for provisioning. |


## R03 — D01 (P1)

| Field | Implementation detail |
|---|---|
| Scope and files | scripts/migrations/001_super_admin_and_admin_id.sql through 018_password_reset.sql; lib/db/src/schema/index.ts |
| Root cause | Partial SQL history assumes external schema. |
| Proposed implementation and security | Build versioned baseline and supported upgrades from authoritative schema-only export. |
| Migration | Yes. Avoid applying guessed table definitions. |
| API, UI and compatibility | Keep API and UI compatibility. Document runtime-required fields and effective privileges. |
| Regression and rollback | Lock, drift and conflicting historic DDL. Use backup and staged additive schema changes. |
| Tests, acceptance and Definition of Done | Fresh/upgrade/restore checks with two offices. Done when one repeatable chain produces required schema. |
| Readiness and dependencies | DB export and disposable staging required. |


## R04 — S04, S05, S09 (P1)

| Field | Implementation detail |
|---|---|
| Scope and files | A middlewares/auth.middleware.ts, routes/auth.ts, services/password-reset.service.ts, services/supabase.service.ts; scripts/migrations/ |
| Root cause | Process-local revocation and non-atomic reset. Current status skipped. |
| Proposed implementation and security | Require active account and durable revocation. Consume recovery token with credential update. |
| Migration | Durable session and reset state after R03 |
| API, UI and compatibility | Keep signin and recovery paths, define old cookie transition and explicit logout semantics. |
| Regression and rollback | Lockouts and latency. Compatibility during rollout, forced re-login where necessary. |
| Tests, acceptance and Definition of Done | Two-worker revoke, expiry and single-use reset arbitration. Done when status and revocation apply uniformly. |
| Readiness and dependencies | Active check ready. Durable changes depend on schema access. |


## R05 — S07, S08, S11, S12 (P1/P2)

| Field | Implementation detail |
|---|---|
| Scope and files | A app.ts, routes/reports.ts, routes/sessions.ts, routes/attachments.ts, utils/record-access.ts; W pages/session-detail.tsx |
| Root cause | Duplicated object permission and permissive perimeter defaults. |
| Proposed implementation and security | Reuse parent record policy, exclude private log fields, validate destination and browser origins/CSRF, and preserve approved document actions. |
| Migration | None for route checks |
| API, UI and compatibility | Stable errors, coordinated UI recipient controls, preserve authorized export and download. |
| Regression and rollback | Potential role and cross-origin regressions. Deploy with explicit allowlist and keep stricter data gates during rollback. |
| Tests, acceptance and Definition of Done | Table-driven synthetic role/provider tests, no unauthorized effects. Done when main and related routes agree. |
| Readiness and dependencies | Code ready for local checks. Owner decides recipient overrides and document deletion rights. |


## R06 — S06, D02, F03, F05 (P1)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/reports.ts, services/session.service.ts, services/postgres.service.ts; W pages/session-report.tsx; lib/api-spec/openapi.yaml; scripts/migrations/ |
| Root cause | Local draft, mismatched read model and competing writes. |
| Proposed implementation and security | Version a normalized DTO, read existing formats, persist transactional canonical report and connect accessible save. |
| Migration | Yes. Backfill and constrain based on approved history semantics. |
| API, UI and compatibility | Regenerate clients. Keep PDF style and validated legacy fields. Handle stale draft and failure without losing work. |
| Regression and rollback | Historical or browser drafts lost. Keep compatibility read and reversible migration. |
| Tests, acceptance and Definition of Done | Legacy and fresh round-trip, duplicate submit, rollback, shared-browser draft and PDF. Done when authorized reload sees durable edits. |
| Readiness and dependencies | Depends on R03/R05 and product report history decision. |


## R07 — F01, F02, F04 (P2)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/landing.ts, services/ai.service.ts; W pages/landing/components/dashboard-preview-card.tsx, consultation-modal.tsx |
| Root cause | Marketing fallbacks, popup receipt copy and quota fail-open. |
| Proposed implementation and security | Use data availability states, accurate handoff feedback and confirmed quota. |
| Migration | None for copy and fail-closed change |
| API, UI and compatibility | Preserve consultation experience and explicit AI failure state. |
| Regression and rollback | Lower conversion or quota outage availability. Roll back copy/metrics version independently of data containment. |
| Tests, acceptance and Definition of Done | Empty/unavailable counts, popup cancellation, provider unavailable/denied. Done when receipts and metrics match actual outcomes. |
| Readiness and dependencies | Local code ready after claim/lead wording approval. |


## R08 — Q01, Q02 (P1/P2)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/super-admin.ts, build.mjs; W pages/super-admin.tsx; lib/api-spec/openapi.yaml; scripts/copy-dist.js; vercel.json |
| Root cause | Types drift and competing deployment artifacts; stale root copy priority. |
| Proposed implementation and security | Fix genuine field/scope errors, codify production entry point and copy freshly built assets explicitly. |
| Migration | None |
| API, UI and compatibility | Preserve existing legacy field reads only where schema confirms them. Keep public route URLs. |
| Regression and rollback | Release parity and provider failures. Roll back to prior safe artifact with known source revision. |
| Tests, acceptance and Definition of Done | Clean and repeated build artifact checks, type gates and provider denial tests. Done when builds are reproducible and traceable. |
| Readiness and dependencies | Code ready. Hosting owner confirms supported entry point. |


## R09 — P01, U01, U02, S13 (P2)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/dashboard.ts, services/session.service.ts, services/postgres.service.ts; W pages/cases.tsx, pages/sessions.tsx, pages/judgments.tsx, pages/session-report.tsx |
| Root cause | Unpaged fetch, loose dashboard scope and print-oriented form semantics. |
| Proposed implementation and security | Add stable pagination and owner-approved aggregate visibility. Bind labels and restore focus indicators in screen mode. |
| Migration | Evaluate composite indexes after R03 |
| API, UI and compatibility | Maintain filters and report PDF visual output, and clarify personal metric definitions. |
| Regression and rollback | Pagination gaps and visual errors. Feature-gate page contract and retain keyboard fixes. |
| Tests, acceptance and Definition of Done | High-volume pagination, distinct staff IDs, screen reader and PDF exports. Done when result scope, visible focus and size are verified. |
| Readiness and dependencies | Labels/focus ready. Performance needs fixture; aggregate policy requires owner. |


## R10 — O01, O02, Q03 (P1/P2)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/cron.ts, routes/health.ts, scheduler/reminderScheduler.ts; vercel.json; both application vitest.config.ts; package.json |
| Root cause | Split scheduling and incomplete readiness/fixtures. |
| Proposed implementation and security | Define job cadence, persist claims, expose bounded readiness and split deterministic from staged suites. |
| Migration | Delivery claims after R03 |
| API, UI and compatibility | Keep liveness contract and provider reminder format. Strong failure classification in CI. |
| Regression and rollback | Duplicate dispatch or service withdrawal. Roll back schedule with provider paused or deduplication intact. |
| Tests, acceptance and Definition of Done | Clock-controlled due events, overlap/retry, dependency outage, fixture tests and restore drill. Done with monitored staging cadence and green gates. |
| Readiness and dependencies | Unit/health groundwork ready. Scheduler deployment and provider access required. |


## R11 — S10 (P1)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/settings.ts, config/settings-store.ts, services/supabase.service.ts; W pages/settings.tsx; scripts/migrations/ |
| Root cause | Shared provider store writable by office admins and raw body used. |
| Proposed implementation and security | Scope office-owned settings to tenant and isolate platform fields, parse allowlisted input, propagate persistence failures. |
| Migration | Review existing office settings storage before introducing migration |
| API, UI and compatibility | Preserve dedicated office Google and messaging behavior. Keep platform keys redacted. Office UI uses scoped endpoint. |
| Regression and rollback | Provider configuration drift or lost bindings. Retain read compatibility during migration while restricting global writes. |
| Tests, acceptance and Definition of Done | Two offices, malicious/unknown fields excluded, provider mock and reload after persistence failure. Done when no cross-office settings effects remain. |
| Readiness and dependencies | Safe guard ready. Owner classifies fields and DB access needed for migration. |


## R12 — D03, D04, D05 (P1)

| Field | Implementation detail |
|---|---|
| Scope and files | A routes/sessions.ts, routes/tasks.ts, routes/judgments.ts, routes/poa.ts, routes/attachments.ts, services/postgres.service.ts, services/storage.service.ts; scripts/migrations/007_clients_and_lawyer_assignment.sql, 009_attachments_and_storage.sql; W components/attachments/ |
| Root cause | Related IDs accepted independently and attachment lifecycle crosses storage and SQL. |
| Proposed implementation and security | Validate related IDs consistently, extend case parent constraint and add recoverable deletion/reconciliation. |
| Migration | Yes after D01. New forward migrations, never edit already-applied historical files. |
| API, UI and compatibility | Keep accepted safe record types and attachment controls. Return accurate pending/error on partial deletes. |
| Regression and rollback | Orphans and mismatched references. Reversible additive state, legacy reads and retryable cleanup. |
| Tests, acceptance and Definition of Done | Cross-tenant relations, case insert on clean/upgraded DB, storage and metadata failure injection. Done when invalid links cannot be created and deletes are truthful. |
| Readiness and dependencies | Scoped validators ready. DB/storage access and retention decision required. |
