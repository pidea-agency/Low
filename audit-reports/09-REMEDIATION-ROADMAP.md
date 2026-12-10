# Prioritized remediation roadmap

Effort is estimated in engineer-days. Estimates assume access to an authoritative schema, a staging datastore, provider test accounts, a product owner for report requirements and cooperation from deployment owners. Tasks within each stage can run in parallel unless the dependency column indicates otherwise.

| Task | Phase | Findings and priority | Affected modules and implementation | Dependencies | Effort | Done and required tests | Regression risk |
|---|---|---|---|---|---|---|---|
| R00 | 0 | S01 P0 | Landing API/UI. Remove record fields and use synthetic demonstration. Review historical deployment exposure if applicable. | Data owner | 1–2 | Public data contract tests and authorized deployment review pass. | Preview layout |
| R01 | 0 | S02 P0 | Env and handlers. Require dedicated signing secret, validate deployment config and rotate affected sessions if applicable. | Hosting owner | 1–2 | Missing-key matrix fails closed in both hosts. Sign-in works with the configured key. | Forced re-login |
| R02 | 0 | S03 P0 | Platform routes and SQL. Replace public bootstrap with atomic operator provisioning. | Hosting and DB owners | 1–2 | Fresh staging stays closed to public provisioning and operator setup is repeatable. | Recovery and onboarding |
| R03 | 1 | D01 P1 | SQL scripts. Reconstruct baseline and version all expected tables; validate staging replay and upgrades. | Authoritative schema | 3–7 | Clean schema and upgrade fixture match and restore succeeds. | Data drift and locks |
| R04 | 1 | S04, S05, S09 P1 | Authentication and recovery. Persist revocation and atomic token consumption; require active account. | R03 | 5–9 | Multi-worker activation, logout, suspension and single-use reset tests pass. | Existing sessions and reset expiry |
| R05 | 1 | S07, S08 P1/P2 | Express and reports. Enforce parent policy, strip body logs, constrain origins, implement CSRF protections and public errors. | Product role matrix | 3–6 | Two-office access and origin tests pass; logs have no legal content. | Office member access, clients |
| R06 | 2 | S06, D02, F03 P1 | Report editor, SQL and service. Define single authoritative persisted format, reconcile duplicates and migrate drafts. | R03, R05 | 5–9 | Save, reload, shared-browser, concurrent write and PDF checks pass. | Old drafts and historical reports |
| R07 | 2 | F01, F02, F04 P2 | Landing and AI. Correct claims and WhatsApp state, require confirmed paid quota. | R00, product owner | 3–6 | Empty/outage UI, handoff and quota-failure regressions pass. | Funnel conversion and AI availability |
| R08 | 3 | Q01, Q02 P1/P2 | API model, Vercel and builds. Fix type/runtime branch errors, select canonical artifact and update contracts. | Hosting owner | 4–8 | Type checks, deployment parity and provider-denial tests pass. | Supported endpoints and integration behavior |
| R09 | 4 | P01, U01, U02 P2 | Case/session queries and accessible forms. Filter and page at database, fix accessible names and focus. | R03, R06 for report UI | 4–8 | Large-tenant pagination, query plans, keyboard and WCAG checks pass. | Sorting, labels and PDF rendering |
| R10 | 5 | O01, O02, Q03 P1/P2 | Cron, health and CI. Establish durable delivery claims, staging integration test suite, readiness and operational drills. | R03, R04, R08 | 7–12 | Reminder-window tests, outage/restore drills, green CI and browser workflow suite. | Duplicate/missed notifications and health behavior |

Critical path runs from R03 into R04/R06 and R10. Launch must also wait for R00–R02, authorization tests in R05 and a clean release through R08. R07 and most of R09 can proceed alongside that path. Estimated effort is 37–71 engineer-days if all listed tasks enter scope. This excludes incident investigation, provider onboarding and wait time for schema access. Work estimates overlap in areas such as CI and settings, so they are planning ranges.

## Deep-audit execution backlog

Use [14](14-IMPLEMENTATION-BACKLOG.md) for file-level implementation, including R11 for shared settings and R12 for legal relationships and attachments. Original estimates predate the new findings and require re-estimation after schema and policy decisions. Use [18](18-CRITICAL-SECURITY-CONTAINMENT-PLAN.md) for immediate operator containment.
