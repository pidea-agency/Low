# Audit plan

| Phase | Scope and verification approach |
|---|---|
| 1 | Inventory tracked source and deployment entry points. Map the actual stack, roles, architecture and persistence. |
| 2 | Trace data provenance for public, office and platform workflows. Distinguish demos and fixtures from user-facing data. |
| 3 | Examine signing, account lifecycle, object policy, API and provider boundaries through static defensive review. |
| 4 | Catalogue handlers and trace validation, transactions, schema constraints and upgrade assumptions. |
| 5 | Trace major UI workflows and run available isolated browser checks. Record missing fixtures and visual verification limits. |
| 6 | Inspect query shapes and build artifacts, and flag measurements still needed in staging. |
| 7 | Run safe build, type, test and dependency checks from a temporary copy, then assess operational release gates. |
| 8 | Consolidate evidence, findings, readiness verdict, roadmap and launch checklist. |

The master specification defines coverage. The progress file records open verification. Keep production data and application code outside the audit workspace changes.
