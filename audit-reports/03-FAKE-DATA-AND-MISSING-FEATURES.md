# Fake data and incomplete features

“Persisted path” means source traces to a database write or read. Database-backed runtime verification remains open.

| Feature | Data source | Implementation status | Issue | Required fix |
|---|---|---|---|---|
| Public legal preview | Recent sessions plus fabricated field fallback | Real and mocked | Private rows, blended demo content S01 and F01 | Use labeled synthetic preview |
| Landing activity and credibility | Exact table counts, recent session data and literals | Partly integrated | Sample counters and unsupported claims F01 | Publish defined metrics and unavailable state |
| Consultation | Browser opens prefilled WhatsApp message | Handoff only | Inaccurate completion state F02 | Show handoff or record real receipt |
| Sign-in and platform sign-in | Supabase app_users and signed cookie | Persisted account path | S02, S04 and S09 | Harden session lifecycle |
| Staff provisioning, activation and password reset | Users API, hashed credentials and delivery adapters | Real but partially integrated | S05 and delivery unverified | Atomic token changes and provider QA |
| Dashboards and workload | Dashboard and workload APIs over office data | Persisted read paths | Effective data completeness unverified | Reconcile with seeded DB |
| Chat extraction | AI and rule parser, then session creation | Real but partially integrated | Quota error F04 and provider data handling | Explicit fallback and quota enforcement |
| Sessions and detail | Session API and Postgres | Persisted path | P01, report-state coupling | Verify creation, cancellation and ownership |
| Session report | API read, browser draft, PDF, separate write endpoint | Partly integrated | S06, S08, F03 and D02 | Connect secure durable save |
| Cases | Case routes and Supabase cases | Persisted path with schema prerequisite | D01 and P01 | Reproducible migration and list contract |
| Clients and chronology | Client records, notes and related legal records | Persisted path | Related record permission and live integrity unverified | Verify linking and deletion with two offices |
| POA, tasks, judgments | Domain APIs and Postgres | Persisted paths | Generated browser POA and case numbers are suggestions, collision behavior unverified | Set uniqueness policy and verify writes |
| Attachments | Storage bytes and metadata table | Persisted path | Scanning and deployment size limits unverified | Verify provider and metadata consistency |
| Notifications and search | API and tenant-scoped data services | Real read/write paths | Provider guarantees and search matching unverified | Validate read state and actor visibility |
| Profile, subscriptions and office settings | app_users, settings and provider integrations | Real but partially integrated | Cache consistency and effective delivery unverified | Targeted release fixture verification |
| Payments | Operator-entered database ledger | Persisted manual workflow | No integrated checkout, payment settlement or refund path identified | Define commercial scope and label manual entry |
| Platform reports, plans and broadcasts | Supabase records and provider dispatch | Real but partially integrated | Delivery and reconciliation unverified | Model delivery outcomes and audit correspondence |
| Google Sheets and WhatsApp | Settings, database and external APIs | Real integration paths | Scheduling O01 and live service behavior unverified | Verify tenant credential binding and failure handling |
| Sidebar pinning and theme | UI state and localStorage | Static preference | Appropriate browser-local data | No persistence change required |
| Vitest fixtures and mockup sandbox | Test and design artifacts | Intentional fixture and preview | Deployment exposure of sandbox unverified | Restrict sandbox to approved environments |

Evidence includes `artifacts/court-session-management/src/App.tsx:137–324`, corresponding route files, `routes/super-admin.ts:904–968`, `routes/landing.ts:14–119`, and the registry. No payment provider success claim is inferred from the manual ledger.
