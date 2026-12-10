# Authoritative schema assessment

The checked-in SQL is an upgrade fragment, not a reproducible database definition. Migration 001 assumes pre-existing app_users semantics. No migration creates cases even though the runtime reads and writes it. The Drizzle schema exports no table definitions. Migration 009's parent-type check excludes case, whereas the attachment API accepts it. The report schema and services do not establish a verified revision contract. See [migration inventory](../audit-reports/15-DATABASE-MIGRATION-STRATEGY.md).

No sanitized authoritative schema export or migration ledger was supplied or found among workspace SQL files. The SQL inventory contains only migrations 001–018. PostgreSQL tools were absent from PATH, and Docker reported socket permission denied. No credentials, production endpoints or legal records were opened.

| Needed | Specific required evidence |
|---|---|
| Schemas and privileges | App and exposed API schemas, tables, sequence/type definitions, PK/FK/check constraints, indexes, functions, triggers, policies, grants/default grants and service role setup. |
| Account state | Actual app_users ID/role/status constraints, password and activation/reset fields, any session relation and provisioning state. |
| Reports | Actual sessions/report relationships, constraints and revision schema; counts of legacy formats, duplicates and orphans from an authorized read-only diagnostic. No content export. |
| Storage | Bucket IDs, public flags, MIME/size policies, storage.objects grants/RLS, case parent constraints and lifecycle configuration. No object exports. |
| Operational history | Supported baseline versions, migration order and applied statuses, Supabase/PostgreSQL versions, hosting scheduler topology and PostgREST row limits. |

The app can probe expected table/column accessibility via readyz. That does not establish authoritative DDL, role policy correctness, migration or recovery readiness.
