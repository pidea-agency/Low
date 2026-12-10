# Remaining blockers

- Deployable schema, tenant fixtures, Storage permissions, database migration history and provider sandboxes remain unavailable.
- Loopback is restricted. Existing Supertest suites require an authorized runner and dedicated fixtures. New regression tests exercise Express in memory using synthetic data and mocked services.
- Deployment owners must configure separate keys, approve public contact/provider origins and verify Vercel packaging against the actual target. No deployment changes or live rotations were authorized.
- Browser/assistive technology verification remains pending. JSX/DOM assertions do not establish WCAG or viewport conformance.
- See [audit access requirements](../audit-reports/17-BLOCKERS-AND-REQUIRED-ACCESS.md) and [product decisions](06-PRODUCT-DECISIONS.md).
