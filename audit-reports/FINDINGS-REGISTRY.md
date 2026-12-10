# Findings registry

| ID | Finding | Category | Severity | Verification | Impact | Effort |
|---|---|---|---|---|---|---|
| S01 | Public landing data exposes private legal records | Security | P0 | Confirmed | Confidential client and case details can reach unauthenticated visitors when deployed with real session records. Live exposure history is unverified. | 1–2 days |
| S02 | Vercel accepts a built-in session signing key | Security | P0 | Confirmed | If deployed with this configuration, session authenticity can fail system-wide. Effective production configuration is unverified. | 1–2 days |
| S03 | Initial platform administrator provisioning is publicly reachable | Security | P0 | Confirmed | A fresh or incorrectly restored deployment can grant platform administration to an unauthorized party. | 1–2 days |
| S04 | Session revocation is local to each process | Security | P1 | Confirmed | Session invalidation after credential change cannot be guaranteed across workers or restarts. | 3–5 days |
| S05 | Reset token consumption is process-local and follows the password update | Security | P1 | Confirmed | Single-use behavior is not dependable across workers or parallel completion attempts. | 2–4 days |
| S06 | Legal report drafts persist in browser storage | Security | P1 | Confirmed | Sensitive data persists on shared browsers and stale drafts can override current form data. | 2–4 days |
| D01 | Checked-in migrations cannot bootstrap an empty database | Database | P1 | Confirmed | Clean deployments and disaster recovery are not reproducible using the repository alone. | 3–7 days |
| D02 | Session report persistence uses two independent writes | Database | P1 | Confirmed | Failure or retry can create duplicates or divergent reports and status. | 3–5 days |
| F01 | Public analytics combine fabricated values and mislabeled counts | Functional | P2 | Confirmed | Visitors can infer false activity and reliability claims. | 1–2 days |
| F02 | Consultation form reports success at WhatsApp handoff | Functional | P2 | Confirmed | Users may believe a request was received even if the popup was blocked or the message abandoned. | 0.5–2 days |
| F03 | Report editor changes only the draft and exported document | Functional | P1 | Confirmed | The authoritative report can remain stale when the user completes an editable PDF. | 2–4 days |
| O01 | Reminder scheduling differs by deployment target | Operations | P1 | Confirmed | Reminder windows can be missed on Vercel. Repeated or overlapping sweeps can duplicate sends absent a durable claim. | 3–6 days |
| P01 | Core lists lack database pagination and filter too late | Performance | P2 | Confirmed | Larger offices face rising payloads and may see incomplete results when the datastore caps returned rows. | 3–6 days |
| O02 | Health endpoint proves process liveness only | Operations | P2 | Confirmed | Broken database configuration or incompatible schema can leave a listening process marked healthy. | 1–2 days |
| S07 | CORS reflects credentialed origins and errors can expose internals | Security | P2 | Confirmed | Cross-origin data exposure depends on browser cookie context. Unexpected errors can expose internal details. | 1–3 days |
| Q01 | API contract and deployment ownership are fragmented | Maintainability | P2 | Confirmed | Contract drift and executing stale artifacts may escape source review. | 3–6 days |
| F04 | AI analysis proceeds if quota evaluation throws | Business logic | P2 | Confirmed | Billed processing may proceed during quota-store errors. | 1–3 days |
| U01 | Report text inputs suppress the native focus outline | Accessibility | P2 | Confirmed | Keyboard users may lose focus location. Full WCAG conformance is unverified. | 0.5–1 day |
| S08 | Report endpoints omit staff record authorization and log report content | Security | P1 | Confirmed | Staff report access is broader than session detail access. Legal content enters application logs on writes. | 2–4 days |
| S09 | Signed sessions do not require the current staff account to be active | Security | P1 | Confirmed | An inactive staff account can retain access when its signed session still passes version checking, including instances affected by S04. | 1–2 days |
| Q02 | Type errors mask broken platform integration error paths | Quality | P1 | Confirmed | The integration can lose its intended error handling, and release builds can ship unresolved application errors. | 2–4 days |
| U02 | Judgment form label is detached from its input | Accessibility | P2 | Confirmed | Accessible name and label interaction are impaired, and tests do not reach the expected save flow. | 0.5–1 day |
| Q03 | Workspace tests do not provide a clean release signal | Quality | P1 | Confirmed | Release regressions can go undetected and existing failures obscure new ones. | 3–6 days |

## S01 — Public landing data exposes private legal records

| Field | Assessment |
|---|---|
| Category and severity | Security, P0 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Landing preview |
| Supporting evidence | `artifacts/api-server/src/routes/landing.ts:14,54–84,103–107` |
| Technical description | The public handler selects recent sessions with no office predicate and returns party names, judicial details and notes. |
| Root cause | The marketing preview directly uses the privileged database client. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Confidential client and case details can reach unauthenticated visitors when deployed with real session records. Live exposure history is unverified. |
| Solution and implementation | Remove all session queries and record fields from the public contract. Use clearly labeled synthetic examples and approved aggregates. Review existing exposure with the data owner. |
| Dependencies | Landing API, preview, Supabase |
| Effort | 1–2 days |
| Regression risk | Preview rendering and cache invalidation |
| Acceptance criteria | Public response contains only approved fields. |
| Required tests | Use synthetic tenant fixtures to assert the public response excludes every tenant record and private field. |

## S02 — Vercel accepts a built-in session signing key

| Field | Assessment |
|---|---|
| Category and severity | Security, P0 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Session authentication |
| Supporting evidence | `artifacts/api-server/src/config/env.ts:89–101; artifacts/api-server/src/app.ts:25–32,85; artifacts/api-server/src/middlewares/auth.middleware.ts:155–171` |
| Technical description | Production validation excludes Vercel and the getter supplies a source-defined key. App startup accepts an independent settings encryption key. |
| Root cause | Encryption and signing configuration are checked as alternatives. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | If deployed with this configuration, session authenticity can fail system-wide. Effective production configuration is unverified. |
| Solution and implementation | Require an independently configured strong signing key in every production entry point. Rotate any affected credentials and invalidate affected sessions. |
| Dependencies | Vercel handler, Express, cookie middleware, settings encryption |
| Effort | 1–2 days |
| Regression risk | Forced sign-in and settings decryption if keys were shared |
| Acceptance criteria | Production startup rejects missing, blank and known fallback keys across entry points. |
| Required tests | Configuration matrix and signed-cookie regression with authorized synthetic accounts. |

## S03 — Initial platform administrator provisioning is publicly reachable

| Field | Assessment |
|---|---|
| Category and severity | Security, P0 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Platform bootstrap |
| Supporting evidence | `artifacts/api-server/src/routes/super-admin.ts:125–152; artifacts/api-server/src/services/supabase.service.ts:1989–2013` |
| Technical description | The creation handler precedes the role middleware. An empty administrator set is its only authorization gate. The existence check and create are separate. |
| Root cause | Provisioning shares the public application listener. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | A fresh or incorrectly restored deployment can grant platform administration to an unauthorized party. |
| Solution and implementation | Move provisioning to an authenticated operator command and serialize initialization in the database. |
| Dependencies | Platform setup, app_users |
| Effort | 1–2 days |
| Regression risk | Initial account recovery and new environment setup |
| Acceptance criteria | Public app provides no unauthenticated privileged provisioning. |
| Required tests | Verify policy in a clean staging deployment and test concurrent authorized provisioning. |

## S04 — Session revocation is local to each process

| Field | Assessment |
|---|---|
| Category and severity | Security, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Logout and account recovery |
| Supporting evidence | `artifacts/api-server/src/services/supabase.service.ts:246–258; artifacts/api-server/src/routes/auth.ts:280–284; artifacts/api-server/src/middlewares/auth.middleware.ts:161–171` |
| Technical description | A process Map supplies session versions and initializes missing entries to one. Logout clears a browser cookie. |
| Root cause | No durable shared revocation state participates in cookie verification. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Session invalidation after credential change cannot be guaranteed across workers or restarts. |
| Solution and implementation | Persist session IDs or a durable account session version and enforce expiration and revocation on every worker. |
| Dependencies | Supabase, login, reset, profile and logout |
| Effort | 3–5 days |
| Regression risk | Active sessions and request latency |
| Acceptance criteria | Revocations apply across workers and survive restarts. |
| Required tests | Verify ordinary login, logout, password change and reset on two staging workers. |

## S05 — Reset token consumption is process-local and follows the password update

| Field | Assessment |
|---|---|
| Category and severity | Security, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Password recovery |
| Supporting evidence | `artifacts/api-server/src/services/password-reset.service.ts:40–42,139–177,467–472` |
| Technical description | A Set tracks consumed token nonces. Password update happens before recording consumption. |
| Root cause | Credential mutation and token consumption lack a shared atomic transaction. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Single-use behavior is not dependable across workers or parallel completion attempts. |
| Solution and implementation | Store a digest and consume it atomically in the same transaction as the credential update. Apply durable attempt limits. |
| Dependencies | Password reset, app_users, session revocation |
| Effort | 2–4 days |
| Regression risk | Expired-code handling and retry UX |
| Acceptance criteria | At most one completion succeeds across workers. |
| Required tests | Concurrent completion, expiry and outage tests using synthetic accounts. |

## S06 — Legal report drafts persist in browser storage

| Field | Assessment |
|---|---|
| Category and severity | Security, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Session report editor |
| Supporting evidence | `artifacts/court-session-management/src/pages/session-report.tsx:180–219` |
| Technical description | The full editable report is stored under the session ID and loaded before existing server data. |
| Root cause | Local drafts have no identity binding, expiry or deletion lifecycle in the editor. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Sensitive data persists on shared browsers and stale drafts can override current form data. |
| Solution and implementation | Use authenticated drafts with ownership and expiry, or keep draft fields in memory. Remove legacy draft data through an explicit migration. |
| Dependencies | Report UI, logout, report API |
| Effort | 2–4 days |
| Regression risk | Users may lose old local drafts |
| Acceptance criteria | Legal draft data does not persist across user changes and draft status is explicit. |
| Required tests | Verify shared-browser account transitions, draft precedence and cleanup. |

## D01 — Checked-in migrations cannot bootstrap an empty database

| Field | Assessment |
|---|---|
| Category and severity | Database, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Provisioning and cases |
| Supporting evidence | `scripts/migrations/001_super_admin_and_admin_id.sql:4–6; artifacts/api-server/src/services/postgres.service.ts:3813–3820,3947; lib/db/src/schema/index.ts` |
| Technical description | The first SQL file alters an existing app_users table. Runtime reads and writes cases and no checked-in migration creates that table. |
| Root cause | The repository depends on an externally provisioned baseline schema. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Clean deployments and disaster recovery are not reproducible using the repository alone. |
| Solution and implementation | Capture a sanitized authoritative baseline and add versioned migrations for cases and missing constraints. |
| Dependencies | Supabase, SQL migrations, case API |
| Effort | 3–7 days |
| Regression risk | Existing tenants, schema drift and lock time |
| Acceptance criteria | Fresh setup and supported upgrade paths produce the same expected schema. |
| Required tests | Empty and upgrade migrations, schema comparison, restore drill and case round trip. |

## D02 — Session report persistence uses two independent writes

| Field | Assessment |
|---|---|
| Category and severity | Database, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Hearing reports |
| Supporting evidence | `artifacts/api-server/src/services/postgres.service.ts:1456–1485; scripts/migrations/002_multi_tenant_postgres_tables.sql:111–121` |
| Technical description | The service inserts into reports and then updates sessions.report. The migration has an index but no unique office/session constraint. |
| Root cause | Two copies of the same report have separate commit boundaries. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Failure or retry can create duplicates or divergent reports and status. |
| Solution and implementation | Choose an authoritative report representation, reconcile old duplicates, and make any required mirrored write transactional. |
| Dependencies | Sessions and reports, report UI |
| Effort | 3–5 days |
| Regression risk | Historical report ordering and status |
| Acceptance criteria | Save is atomic and retries preserve the intended logical report. |
| Required tests | Duplicate submission, forced second-write failure, and reconciliation tests. |

## F01 — Public analytics combine fabricated values and mislabeled counts

| Field | Assessment |
|---|---|
| Category and severity | Functional, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Landing analytics |
| Supporting evidence | `artifacts/api-server/src/routes/landing.ts:19–70,93–107; artifacts/court-session-management/src/pages/landing/components/dashboard-preview-card.tsx:13–18` |
| Technical description | Static satisfaction, uptime and years appear in the API. Preview counters count recent sessions, call the sum urgent tasks and substitute hardcoded totals on missing data. |
| Root cause | Marketing content, observed metrics and outage fallbacks share a single data contract. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Visitors can infer false activity and reliability claims. |
| Solution and implementation | Publish attributable approved metrics with precise definitions and visibly mark unavailable data. |
| Dependencies | Landing API and frontend |
| Effort | 1–2 days |
| Regression risk | Marketing layout and copy |
| Acceptance criteria | No unlabeled sample or fallback metric is presented as live. |
| Required tests | Verify success, empty and unavailable responses and compare each label to its source. |

## F02 — Consultation form reports success at WhatsApp handoff

| Field | Assessment |
|---|---|
| Category and severity | Functional, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Consultation |
| Supporting evidence | `artifacts/court-session-management/src/pages/landing/components/consultation-modal.tsx:28–51` |
| Technical description | The handler opens a prefilled WhatsApp message and immediately sets submission state. |
| Root cause | There is no delivery acknowledgement or lead persistence. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Users may believe a request was received even if the popup was blocked or the message abandoned. |
| Solution and implementation | Label the action as opening WhatsApp, or persist a consented lead and confirm server receipt. |
| Dependencies | Landing modal, contact config |
| Effort | 0.5–2 days |
| Regression risk | Lead conversion and contact routing |
| Acceptance criteria | Confirmation accurately indicates handoff versus delivery. |
| Required tests | Check blocked popups, cancellation, unavailable integration and successful handoff. |

## F03 — Report editor changes only the draft and exported document

| Field | Assessment |
|---|---|
| Category and severity | Functional, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Report editor |
| Supporting evidence | `artifacts/court-session-management/src/pages/session-report.tsx:147–153,215–220,430–455; artifacts/api-server/src/routes/reports.ts:60–98` |
| Technical description | The editor reads existing reports and updates browser storage. Its visible export path generates PDF and does not call the server write handler. |
| Root cause | The frontend editing flow and report API are disconnected. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | The authoritative report can remain stale when the user completes an editable PDF. |
| Solution and implementation | Connect save to the authoritative report after defining the persisted field contract and resolving D02 and S06. |
| Dependencies | Report UI, client, report routes |
| Effort | 2–4 days |
| Regression risk | Generated PDF and backward-compatible report fields |
| Acceptance criteria | A saved report is returned after reload and on another authorized browser. |
| Required tests | Create, edit, save, reload, export and handle API failure. |

## O01 — Reminder scheduling differs by deployment target

| Field | Assessment |
|---|---|
| Category and severity | Operations, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Court reminders and scheduled integrations |
| Supporting evidence | `vercel.json:56–65; artifacts/api-server/src/routes/cron.ts:60–71; artifacts/api-server/src/scheduler/reminderScheduler.ts:248,333,396–425` |
| Technical description | Vercel schedules one reminder sweep daily and requires Google Sheets configuration. The standalone scheduler uses its own intervals and the sweep records dispatch after sending. |
| Root cause | Schedule definitions and integration prerequisites are split across deployment modes. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Reminder windows can be missed on Vercel. Repeated or overlapping sweeps can duplicate sends absent a durable claim. |
| Solution and implementation | Publish one supported schedule with durable per-event claim and delivery state. Decouple reminders from optional Sheets exports. |
| Dependencies | Cron, standalone scheduler, WhatsApp |
| Effort | 3–6 days |
| Regression risk | Notification frequency and duplicate suppression |
| Acceptance criteria | Expected reminder windows are covered and retries are safe. |
| Required tests | Synthetic hearing near each time window, provider failure and concurrent sweep checks. |

## P01 — Core lists lack database pagination and filter too late

| Field | Assessment |
|---|---|
| Category and severity | Performance, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Cases and sessions |
| Supporting evidence | `artifacts/api-server/src/services/postgres.service.ts:969–980,3800–3876` |
| Technical description | Session retrieval selects all matching columns. Cases are read before most filtering and load client records separately. |
| Root cause | List APIs lack bounded query contracts. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Larger offices face rising payloads and may see incomplete results when the datastore caps returned rows. |
| Solution and implementation | Add tenant-scoped filtering, projections and stable cursor pagination. Validate supporting indexes. |
| Dependencies | Case and session API, UI and search |
| Effort | 3–6 days |
| Regression risk | Ordering, counts and aggregate consistency |
| Acceptance criteria | Filters query the full authorized dataset and response size is bounded. |
| Required tests | Large synthetic office, boundary pagination and query-plan validation. |

## O02 — Health endpoint proves process liveness only

| Field | Assessment |
|---|---|
| Category and severity | Operations, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Deployment health |
| Supporting evidence | `artifacts/api-server/src/routes/health.ts:6–9; artifacts/api-server/src/app.ts:13–38` |
| Technical description | Health returns a literal status and verifies no database or schema dependency. |
| Root cause | Liveness and readiness are not independently implemented. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Broken database configuration or incompatible schema can leave a listening process marked healthy. |
| Solution and implementation | Add bounded internal readiness and deploy smoke checks while preserving lightweight liveness. |
| Dependencies | Express, hosting, Supabase |
| Effort | 1–2 days |
| Regression risk | Temporary routing withdrawal during outages |
| Acceptance criteria | Unhealthy releases are prevented from receiving production traffic. |
| Required tests | Database outage, timeout, missing migration and recovery tests. |

## S07 — CORS reflects credentialed origins and errors can expose internals

| Field | Assessment |
|---|---|
| Category and severity | Security, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | API perimeter |
| Supporting evidence | `artifacts/api-server/src/app.ts:46–47,70,118–136; vercel.json:67–76` |
| Technical description | The CORS policy reflects origins with credentials and the error handler returns exception messages. |
| Root cause | Perimeter defaults are wider than the browser API contract requires. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Cross-origin data exposure depends on browser cookie context. Unexpected errors can expose internal details. |
| Solution and implementation | Use a production allowlist, apply CSRF controls to cookie-authenticated mutation routes and emit stable public errors. |
| Dependencies | Express, CDN, client fetch |
| Effort | 1–3 days |
| Regression risk | Cross-origin deployments and error displays |
| Acceptance criteria | Allowed origins work, untrusted origins and unsafe cross-origin mutations are rejected, errors are redacted. |
| Required tests | Cross-origin integration tests and error-contract regression. |

## Q01 — API contract and deployment ownership are fragmented

| Field | Assessment |
|---|---|
| Category and severity | Maintainability, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | API and release tooling |
| Supporting evidence | `lib/api-spec/openapi.yaml; artifacts/api-server/src/routes/index.ts:27–48; artifacts/api-server/build.mjs:104–154; vercel.json:3–54` |
| Technical description | The generated contract covers a subset while route families use direct fetch. Build regenerates checked-in root handlers while Vercel also declares an Express service. |
| Root cause | Incremental expansion left separate API and deployment entry points. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Contract drift and executing stale artifacts may escape source review. |
| Solution and implementation | Choose an authoritative deployment entry point and expand contract coverage incrementally. |
| Dependencies | API clients, artifacts, build and vercel.json |
| Effort | 3–6 days |
| Regression risk | Compatibility with deployed routes |
| Acceptance criteria | Release identifies one source revision and each critical contract has a regression test. |
| Required tests | Clean artifact provenance, route parity and contract generation smoke tests. |

## F04 — AI analysis proceeds if quota evaluation throws

| Field | Assessment |
|---|---|
| Category and severity | Business logic, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Court-message extraction |
| Supporting evidence | `artifacts/api-server/src/services/ai.service.ts:132–170` |
| Technical description | Explicit denial is handled but an unexpected eligibility error is logged and analysis proceeds. |
| Root cause | Quota availability is treated as optional during upstream processing. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Billed processing may proceed during quota-store errors. |
| Solution and implementation | Fail closed for configured paid providers and record reservation outcomes. |
| Dependencies | AI service and Supabase quota |
| Effort | 1–3 days |
| Regression risk | Extraction availability during data-store disruptions |
| Acceptance criteria | Provider requests require a confirmed reservation. |
| Required tests | Verify denied, unavailable, concurrent and successful quota cases. |

## U01 — Report text inputs suppress the native focus outline

| Field | Assessment |
|---|---|
| Category and severity | Accessibility, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Session report editor |
| Supporting evidence | `artifacts/court-session-management/src/pages/session-report.tsx:240–254` |
| Technical description | Inline styles set outline to none on the print-like inputs without a local substitute. |
| Root cause | Interactive fields reuse a print-oriented visual treatment. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Keyboard users may lose focus location. Full WCAG conformance is unverified. |
| Solution and implementation | Add a visible focus-visible treatment in interactive mode and verify accessible names. |
| Dependencies | Report editor, print style |
| Effort | 0.5–1 day |
| Regression risk | PDF appearance |
| Acceptance criteria | Every keyboard-reachable field has visible focus and an accessible name. |
| Required tests | Keyboard and screen reader review at mobile and desktop widths. |

## S08 — Report endpoints omit staff record authorization and log report content

| Field | Assessment |
|---|---|
| Category and severity | Security, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Session report API |
| Supporting evidence | `artifacts/api-server/src/routes/reports.ts:30–44,60–80; artifacts/api-server/src/routes/sessions.ts:287–328; artifacts/api-server/src/services/postgres.service.ts:1333–1350,1456–1458` |
| Technical description | The report handlers pass only office and session identifiers to the store. The session detail path separately checks record access. Report writes log the entire supplied body. |
| Root cause | Report routes duplicate the session authorization decision and log request payloads. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Staff report access is broader than session detail access. Legal content enters application logs on writes. |
| Solution and implementation | Reuse the parent session access predicate on reads and writes. Remove raw report payload from logs and enforce restricted log retention. |
| Dependencies | Session, reports, Pino and hosted logs |
| Effort | 2–4 days |
| Regression risk | Existing staff workflows and log-based diagnostics |
| Acceptance criteria | Parent session and report enforce identical access policy and logs exclude legal text. |
| Required tests | Assert same-office assignment denial and redact synthetic report fields in test log capture. |

## S09 — Signed sessions do not require the current staff account to be active

| Field | Assessment |
|---|---|
| Category and severity | Security, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Account suspension and activation |
| Supporting evidence | `artifacts/api-server/src/middlewares/auth.middleware.ts:161–190,340–384; artifacts/api-server/src/services/supabase.service.ts:821–845` |
| Technical description | The account lookup returns status, but attachAuthUser checks only existence and session version. Subscription middleware checks the office admin status. |
| Root cause | Account status is handled at login and in selected routes, rather than centrally for established sessions. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | An inactive staff account can retain access when its signed session still passes version checking, including instances affected by S04. |
| Solution and implementation | Require explicit active account status before attaching identity and make revocation durable. |
| Dependencies | Auth middleware, office membership |
| Effort | 1–2 days |
| Regression risk | Legacy status defaults and activation routing |
| Acceptance criteria | Inactive accounts are consistently rejected across protected routes. |
| Required tests | Suspend a synthetic staff account and verify its ordinary session is rejected on every worker. |

## Q02 — Type errors mask broken platform integration error paths

| Field | Assessment |
|---|---|
| Category and severity | Quality, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Platform Google Sheets and release QA |
| Supporting evidence | `artifacts/api-server/src/routes/super-admin.ts:1812–1838,2035–2061; artifacts/court-session-management/src/pages/super-admin.tsx:1270–1275,6487–6507` |
| Technical description | Both package typechecks fail. The API permission-error branches reference a name outside its scope. |
| Root cause | Production transpilation does not enforce type correctness and route contracts have drifted. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | The integration can lose its intended error handling, and release builds can ship unresolved application errors. |
| Solution and implementation | Correct scope and reconcile model fields with actual supported schemas. Gate CI on the workspace checks. |
| Dependencies | Platform integration, UI models and CI |
| Effort | 2–4 days |
| Regression risk | Compatibility of legacy data and integration feedback |
| Acceptance criteria | Typecheck exits zero and provider denial yields intended feedback. |
| Required tests | Mock upstream denial and verify both UI and API behavior. |

## U02 — Judgment form label is detached from its input

| Field | Assessment |
|---|---|
| Category and severity | Accessibility, P2 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Judgment form |
| Supporting evidence | `artifacts/court-session-management/src/pages/judgments.tsx:867; artifacts/court-session-management/src/__tests__/judgments.page.test.tsx` |
| Technical description | Testing Library could locate the label but reported no associated control for both judgment save tests. |
| Root cause | The visual label is implemented without programmatic input association. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Accessible name and label interaction are impaired, and tests do not reach the expected save flow. |
| Solution and implementation | Connect labels to controls using stable ids and inspect sibling fields. |
| Dependencies | Judgment form and tests |
| Effort | 0.5–1 day |
| Regression risk | Input IDs and field selector stability |
| Acceptance criteria | All inputs have programmatic labels and the save flow is testable. |
| Required tests | Run judgment save suite and verify accessible names. |

## Q03 — Workspace tests do not provide a clean release signal

| Field | Assessment |
|---|---|
| Category and severity | Quality, P1 |
| Verification | Confirmed in source. Runtime impact depends on the deployed configuration and data. |
| Affected feature | Unit and API tests |
| Supporting evidence | `package.json:9; artifacts/api-server/vitest.config.ts; artifacts/court-session-management/vitest.config.ts` |
| Technical description | Frontend direct run had 9 failures. API isolated run encountered unavailable Supabase and timed out. Most failed UI assertions occur before the intended persistence checks. |
| Root cause | Fixture configuration and current UI selectors require reconciliation. |
| Verification method | Review the cited control and verify the acceptance criteria in isolated staging with synthetic data. |
| Impact | Release regressions can go undetected and existing failures obscure new ones. |
| Solution and implementation | Establish deterministic offline unit suites and separately configured disposable database integration suites. Correct tests alongside verified product defects. |
| Dependencies | Vitest, fixture helpers, pre-release CI |
| Effort | 3–6 days |
| Regression risk | Tests could be weakened during updates |
| Acceptance criteria | All required checks pass in disposable environments with clear fixture provenance. |
| Required tests | Repeat clean runs plus real database fixtures and browser workflows. |

## Checkpoint revalidation

Current source remains at revision 7696e897dbc1ace25fa992031cc016c08da6a77b. The source mechanisms were reviewed against cited paths. The unchanged revision also retains the earlier captured type and frontend test diagnostics. No findings were closed.

| ID | Revalidation evidence | Qualification |
|---|---|---|
| S01 | Recent global session rows and private fields enter the public response | Confirmed in source. Live exposure unverified. |
| S02 | Production secret guard excludes Vercel; independent encryption key can satisfy startup | Confirmed conditional. Deployment environment unverified. |
| S03 | Bootstrap registered before platform guard; check and create are separate | Confirmed conditional. Initial and restored states unverified. |
| S04 | Session version is a Map and logout clears only the browser cookie | Confirmed. Multi-worker behavior requires staging. |
| S05 | Process-local reset nonce and separate password mutation/consumption | Confirmed. Do not infer a deployed replay incident. |
| S06 | Full editor state is persisted in browser storage under session ID and loaded before API data | Confirmed. Shared-browser recovery policy requires owner decision. |
| D01 | Migration 001 requires pre-existing app_users and no migration creates cases | Confirmed for checked-in SQL. External baseline might exist. |
| D02 | Report insert and session mirror update occur separately | Confirmed. Append history may be intentional, so duplicates are a risk relative to approved report semantics. |
| F01 | Static claims, sample fallbacks and recent-session counters labeled as task activity | Confirmed. Public display per metric varies. |
| F02 | WhatsApp popup immediately sets submitted and displays receipt copy | Confirmed. |
| F03 | Report editor reads, drafts and exports with no observed persistence mutation | Confirmed. A generated PUT client already exists. |
| O01 | Different Vercel and standalone schedules, Sheets gate and post-send marks | Confirmed configuration. Actual missed/double sends unverified. |
| P01 | No pagination in inspected case/session reads; cases filtered in process | Confirmed. Actual row limits and timings unverified. |
| O02 | healthz returns a literal liveness result | Confirmed. Whether deployment has separate readiness is unverified. |
| S07 | Credentialed reflective CORS and exception messages in JSON | Confirmed source controls. Browser disclosure and effective CSRF exposure remain unverified. |
| Q01 | Contract coverage and deployment ownership diverge; existing root dist takes precedence on copy | Confirmed. Served artifact and hosted route precedence remain unverified. |
| F04 | Unexpected AI quota exception permits processing to continue | Confirmed branch. Provider billing impact unverified. |
| U01 | Report inputs suppress native outline | Confirmed styling. Actual focus visibility remains unverified. |
| S08 | Report route only verifies office scope and logs supplied body | Confirmed. Production logging and historical access unknown. |
| S09 | attachAuthUser does not require an active account; subscription checks office status | Confirmed for a signed session that still validates. |
| Q02 | Type diagnostics and out-of-scope variable in two platform Sheets catch blocks | Confirmed. Preserve the earlier API direct exit 1 and frontend wrapper exit 1. |
| U02 | Judgment form has unassociated label in source and Testing Library | Confirmed. Related forms still need review. |
| Q03 | Earlier frontend suite red; API suite timed out, and targeted API rerun hits bind restriction | Confirmed absence of a green release signal. API assertions cannot establish handler defects under this runner. |

## Additional findings

Each item is confirmed in current source or checked-in contract. Runtime impact depends on deployment and data state.

| ID | Severity | Finding |
|---|---|---|
| S10 | P1 | Shared platform settings writable by an office administrator |
| S11 | P1 | Manual session reminder omits staff record authorization |
| S12 | P1 | Attachment deletion skips parent access after reassignment |
| S13 | P2 | Staff dashboard aggregates bypass canonical assignment rules |
| D03 | P1 | Legal relationship writes do not consistently validate related IDs by office |
| D04 | P1 | Case attachment type conflicts with checked-in constraint |
| D05 | P1 | Attachment deletion can report success after storage failure |
| F05 | P1 | Report read response diverges from generated client model |

### S10 — Shared platform settings writable by an office administrator

- **Severity and status** — P1, confirmed source condition.
- **Affected feature and evidence** — `routes/settings.ts:118,647–672; config/settings-store.ts:358–427` (server paths relative to artifacts/api-server/src).
- **Technical description** — Office-admin middleware guards a tenant-independent configuration store. The PUT validates then passes raw body keys into that store.
- **Root cause** — Office/operational settings ownership is conflated and parsed fields are discarded.
- **Impact** — An office can affect shared provider configuration and other offices’ behavior. Live configuration and outbound consequences are unverified.
- **Implementation** — Preserve office settings in office-scoped storage and restrict shared keys to the platform role. Use parsed data, field allowlists and approved egress config.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Two-office isolation, role, unknown field and failed persistence tests.


### S11 — Manual session reminder omits staff record authorization

- **Severity and status** — P1, confirmed source condition.
- **Affected feature and evidence** — `routes/sessions.ts:522–538,581–585,637–655` (server paths relative to artifacts/api-server/src).
- **Technical description** — The reminder handler checks office membership of the session, then sends legal fields without the record policy used by session detail. The request body can supply a fallback destination.
- **Root cause** — Dispatch duplicates the fetch without sharing the parent operation authorization and destination policy.
- **Impact** — Same-office unauthorized dispatch and disclosure to an unverified destination are possible where messaging is active.
- **Implementation** — Apply the session object policy before recipient resolution and restrict recipients to verified participants and authorized override rules.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Mock provider and assert no dispatch for unauthorized users or unverified recipients.


### S12 — Attachment deletion skips parent access after reassignment

- **Severity and status** — P1, confirmed source condition.
- **Affected feature and evidence** — `routes/attachments.ts:332–347,379–406` (server paths relative to artifacts/api-server/src).
- **Technical description** — Former uploader eligibility survives loss of access to the parent record, unlike download.
- **Root cause** — Delete checks uploader or admin and office, with no parent visibility check.
- **Impact** — A former custodian may remove evidence for a case they no longer handle. Final policy needs owner approval.
- **Implementation** — Require parent access and uploader/admin privilege with explicit legal retention policy.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Check upload/reassignment/delete and office-admin recovery using synthetic attachments.


### S13 — Staff dashboard aggregates bypass canonical assignment rules

- **Severity and status** — P2, confirmed source condition.
- **Affected feature and evidence** — `routes/dashboard.ts:15–45; services/session.service.ts:451–495,513–541` (server paths relative to artifacts/api-server/src).
- **Technical description** — Clients select scope. Personal mode uses text matching and leaves POA counts office-wide. Default mode uses office totals.
- **Root cause** — Aggregates and object routes use different access models.
- **Impact** — Staff may see office activity beyond intended visibility and get inaccurate personal metrics. Product policy for aggregate access remains open.
- **Implementation** — Define staff aggregate policy and scope named personal metrics by stable identity and canonical access.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Identical display names, same-office foreign records, and approved office aggregate fixtures.


### D03 — Legal relationship writes do not consistently validate related IDs by office

- **Severity and status** — P1, confirmed source condition.
- **Affected feature and evidence** — `routes/sessions.ts:229–263,351–353; routes/tasks.ts:138–170,213–217; routes/judgments.ts:130–163,219–221; services/postgres.service.ts:1114–1118,1687–1691,2554–2558; scripts/migrations/007_clients_and_lawyer_assignment.sql:30–64` (server paths relative to artifacts/api-server/src).
- **Technical description** — Selected create/update paths persist body-provided associations. Checked-in client foreign keys enforce existence without the owning office.
- **Root cause** — Primary record tenant scope is not also applied to relationship targets.
- **Impact** — Cross-office links or orphan case identifiers may be written depending on deployed constraints. Name projection and behavior require verification.
- **Implementation** — Use scoped related-record validators and composite tenant constraints after an orphan/cross-tenant data review.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Reject cross-office create/patch on every affected family, preserve null and valid links.


### D04 — Case attachment type conflicts with checked-in constraint

- **Severity and status** — P1, confirmed source condition.
- **Affected feature and evidence** — `routes/attachments.ts:8,187–225; scripts/migrations/009_attachments_and_storage.sql:4–14` (server paths relative to artifacts/api-server/src).
- **Technical description** — Upload accepts case as an attachment parent and checks it, while the SQL check admits only client, poa, judgment, session and task.
- **Root cause** — New case functionality did not update the checked-in storage schema.
- **Impact** — Case attachment inserts can fail on a schema matching migration 009. Deployed constraint unverified.
- **Implementation** — Extend the versioned constraint after confirming canonical deployed definitions and parent identifier type.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Upload and download a synthetic case file on clean and upgraded schemas.


### D05 — Attachment deletion can report success after storage failure

- **Severity and status** — P1, confirmed source condition.
- **Affected feature and evidence** — `routes/attachments.ts:401–407; services/storage.service.ts:89–115` (server paths relative to artifacts/api-server/src).
- **Technical description** — The storage delete returns false on failure; handler ignores the result, deletes metadata and returns success.
- **Root cause** — Storage and metadata deletion are independent without a recoverable lifecycle.
- **Impact** — Sensitive files can remain orphaned and operators may believe they were removed. Metadata failure after storage deletion can also leave a broken listing.
- **Implementation** — Use a retryable deletion state and report durable outcome. Reconcile orphaned objects with authorized storage inventory.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Inject storage and metadata failures, verify retries do not hide incomplete deletion.


### F05 — Report read response diverges from generated client model

- **Severity and status** — P1, confirmed source condition.
- **Affected feature and evidence** — `routes/reports.ts:30–44; services/postgres.service.ts:1333–1349; lib/api-spec/openapi.yaml:252–269,578; artifacts/court-session-management/src/pages/session-report.tsx:191–201` (server paths relative to artifacts/api-server/src).
- **Technical description** — API delivers a session envelope with a serialized report field. OpenAPI and editor expect flat report fields.
- **Root cause** — Backend persistence DTO and generated response DTO are disconnected.
- **Impact** — Persisted content can appear empty in the editor or PDF if no local draft exists.
- **Implementation** — Normalize and validate a stable API DTO; decode legacy formats without discarding data. Coordinate with transactional backend and editor save.
- **Dependencies and regression risk** — See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) for files, migration, compatibility and rollout.
- **Acceptance and verification** — Legacy fixtures and fresh report contract round-trip, including empty and malformed rows.
