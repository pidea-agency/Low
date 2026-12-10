# Database migration strategy

## Checked-in baseline

`lib/db/src/schema/index.ts` exports no table models. The 18 SQL migrations represent an incomplete upgrade chain. The authoritative migration input must be a sanitized schema-only dump and the applied revision list for the supported deployment, together with PostgREST grants, default privileges and Storage policies. No tenant rows are required.

| Migration | Reviewed purpose and dependencies |
|---|---|
| 001 | Alters app_users role constraint and self-referencing admin relationship. Requires app_users baseline. |
| 002 | Offices, rate_limits, sessions, POA, judgments, tasks and reports. Office indexes and tenant policies. Report uniqueness and many relationship constraints are absent from this file. |
| 003–004 | Phone, activation fields/indexes and permitted account statuses. Compare live status constraint before upgrade. |
| 005–006 | Plans, plan association, platform settings and audit data. Determine which runtime fields are actually authoritative. |
| 007 | Clients, assignment and client foreign keys with SET NULL. Foreign keys do not encode the owning office. |
| 008–010 | Notifications and POA tracking, attachment metadata/storage schema, and search indexes. The attachment type check excludes case. Verify bucket grants independently. |
| 011–012 | Client notes cascade on client deletion. Payments use numeric(12,2), payment status check and cascade on office-user deletion. Confirm retention requirements before adjusting order of deletes. |
| 013–015 | Platform settings, broadcasts, per-office notification templates and office/event uniqueness. Compare settings table to system-row compatibility fallback. |
| 016–018 | Client classification, law office fields and reset data. Compare application column assumptions for cases and linked case IDs with live schema. |

Declared tenant policies use app.current_office_id or service role in the relevant tables. Runtime uses a server-side Supabase client and relies on office predicates for privileged operations. Verify request role, grants, policy predicates, functions and RLS with the authoritative baseline. No procedure or constraint is assumed based on TypeScript alone.

## Upgrade and recovery

1. Obtain schema-only snapshots and migration history. Compare tables, columns, types, defaults, constraints, indexes, roles, policies and functions. Establish baseline fixtures and record divergence.
2. Run baseline plus new additive migrations in disposable staging. Populate only synthetic rows for two offices, three staff ownership states, suspended accounts and expired subscriptions. Preserve legacy nulls and parse existing serialized report representations before enforcing required fields.
3. Resolve D03 with scoped validators first. Inventory and quarantine invalid links with owner-approved reconciliation. Add reviewed tenant-pair uniqueness and foreign key constraints where appropriate, then validate.
4. Resolve D04 by extending the authoritative attachment parent check. Resolve D05 with a durable deletion state or queue. Test storage and metadata failures and confirm legal hold behavior.
5. Agree on latest-report versus version history semantics. Backfill a canonical representation using an approved deterministic rule, preserve source copies and reconcile before adding uniqueness or restricting writes. Make writes atomic and preserve a compatibility reader during rollout.
6. Add durable session and reset state and delivery claims, then deploy application consumers. Validate failure and concurrent completion on independent workers.
7. Exercise rehearsal restore, rollback, integrity checks and version transitions. Retain reversible columns and compatibility reads until verified. Reverse application flags first. Avoid rollback that restores public disclosures or loses new reports.

## Verification status

No migration ran. No local psql, postgres or initdb was found. Docker socket access was denied. Database authorization, actual RLS, concurrent writes and recovery remain open. See [required access](17-BLOCKERS-AND-REQUIRED-ACCESS.md).
