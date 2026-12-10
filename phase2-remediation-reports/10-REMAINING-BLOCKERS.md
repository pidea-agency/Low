# Remaining blockers

- An authorized schema-only export, deployment migration ledger, Storage settings and disposable Supabase project are needed for all new database migrations and cross-worker verification. See [exact operator procedure](03-DATABASE-MIGRATIONS.md).
- A loopback-enabled isolated runner is needed for existing socket-dependent integration tests. Browser and assistive technology execution need an approved browser and synthetic staging session.
- Approved test messaging, AI and Storage accounts or equivalent local fixtures are needed for end-to-end delivery, cancellation, retry, retention and quota tests.
- Confirm production scheduling capabilities, single schedule ownership and traffic-gate configuration before changing cron intervals. No cloud configuration was changed.
- Identify the approved data owner for retention/legal holds, ambiguous orphan reconciliation and legacy report draft import. Product policy is approved, but actual retention configuration and migration mappings are still required.
