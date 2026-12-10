# Deferred database work

| Findings | Required inputs and migration work |
|---|---|
| D01 | Obtain sanitized schema-only export, deployment migration history, grants, functions, schemas, storage policies and an isolated Supabase project. Reproduce supported baseline and upgrade paths. |
| S04, S05 | Verify account and reset-state columns. Add shared revocation and atomic one-use reset in the same transaction as password change. Test two workers and restart. |
| S06, D02, F03, F05 | Decide latest-only versus revisions. Inventory legacy report formats, drafts and divergent copies. Define compatible DTO, transactional write path and preservation/backfill plan. |
| D03 | Compare deployed client and case FK types and scope. Inventory orphans and cross-office references with restricted reports. Add composite tenant constraints after reconciliation. Source checks are a first layer. |
| D04, D05 | Confirm deployed parent-type constraint and bucket policies. Extend forward migration for case attachments and add recoverable deletion, retention and reconciliation. |
| O01, F04 | Verify scheduler topology and quota model. Add shared transactional reservation and dispatch claims, with isolated concurrency and recovery tests. |
| S03, S10 | Serialize authorized provisioning after confirming the schema. Agree on office credential ownership and migrate only confirmed fields from the legacy shared store. |

No migration was executed. Retain existing rows and approved report/attachment revisions through migrations and rollback rehearsals.
