# Migration and verification procedure

No migration was created or executed. D01 and all new database-level transactions and constraints remain blocked.

1. Ask the database owner for the authoritative schema-only export, using an approved read-only source, schema-management export, or sanitized clone. With a configured libpq service and credentials held outside the repository, the operator can use:

   ```sh
   pg_dump --dbname=service=diwan_schema_export --schema-only \
     --schema=public --schema=storage --file=diwan-schema-review.sql
   ```

   Include any additional app-exposed schemas. Review definitions for sensitive defaults, function bodies and owner/role data before sharing. Preserve grant and policy information. Supply an applied migration list and sanitized Storage configuration separately.
2. Compare exports and version ledger to migrations 001–018 and current app contracts. Source-verify IDs, role grants, relation types, DDL dependencies, historical compatibility and tenant boundaries before authoring forward migrations.
3. In disposable Supabase, establish an empty-install path and a representative upgrade path using synthetic offices, staff, hearings, attachments and reports. Execute migration and restore rehearsals on both, including RLS/Storage and constraint checks.
4. Add schema-specific session/recovery/provisioning transactions, report revisions and optimistic concurrency, attachment holds and recoverable deletion, tenant relationships, and quota/reminder reservations only after the comparison. Roll out additive schema first, preserve legacy readers and legal history, and prove reversibility.
5. Collect migration logs, schema diffs, reconciliation counts without business content, and two-worker verification results. Have the owner approve ambiguous historical records before any production remediation.
