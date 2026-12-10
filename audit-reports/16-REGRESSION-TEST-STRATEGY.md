# Regression test strategy

## Rerun evidence

Targeted API checks used the previous isolated checkout at the unchanged revision and a scrubbed environment. Command:

```sh
timeout 40 env -i PATH="$PATH" HOME="$audit_tmp" CI=1 NODE_ENV=test pnpm --filter @workspace/api-server exec vitest run --maxWorkers=1 src/__tests__/cron.auth.test.ts src/__tests__/password.policy.test.ts src/__tests__/supabase-unavailable.test.ts
```

Exit 1. Three files failed with 16 passed and 16 failed tests. The 16 failing cases exercise HTTP listeners and the output includes a loopback bind EPERM. Separate these from application assertions. Earlier whole-suite API results had both database setup failures and a time limit. Earlier frontend tests had nine failures. The judgment label is a source-backed product issue. Duplicate or missing selectors in the dashboard, task and POA suites could reflect outdated fixtures or changed UI. Compare rendered accessibility semantics and expected actions before revising selectors. Type errors in the platform integration and view model are confirmed defects. Earlier clean snapshot build passed. The later repeated production build retained root dist because copy-dist prioritizes it, which leaves artifact correctness to verify on a fresh runner. Registry DNS blocked dependency advice.

## Required regression suites

| Layer | Fixtures and assertions | Gate |
|---|---|---|
| Pure unit | Record assignment, creator fallback, stable staff ID aggregation, report parsing and legacy records, status calculations and outbound recipient policy. | No live credentials, time controlled, all deterministic. |
| Express contract | Signed-cookie setup with synthetic account source. Matrix spans visitor, assigned staff, other staff, admin, platform admin, inactive and expired state. Exercise both mounts. | Private fields absent, denied operations record no mutations or outbound side effects. |
| Tenant SQL | Two office fixtures, mixed ownership, link and attachment types, foreign references, report revisions, payment and legal hold state. | Appropriate constraints and policies match API behavior. Validate on clean and upgraded schemas. |
| Concurrent operations | Two process fixtures for session revocation, single-use reset and bootstrap, parallel report updates, delivery claims and settings writes. | Durable shared state. Retries are consistent and provider failures do not produce false receipt. |
| Browser | Arabic RTL login, dashboard navigation, create/edit legal records, invitation, report reload and PDF, attachments, account switching, failures and timeout. | Saved state round-trips across browsers. No sensitive residue or blocked keyboard flow. |
| Visual and accessibility | Small mobile, tablet and desktop. Keyboard focus, labels, dialog escape and return, live errors, contrast and zoom/overflow. | Manual and automated WCAG checks with visual identity preserved. |
| Build and operations | Frozen pnpm lockfile, fresh build and repeat after controlled source artifact change, typecheck, test runner, advisory/secret scan, staged routing, restore and recovery. | Build serves current artifact, reports healthy/up-to-date state, no production credentials in test resources. |
| Performance | Establish representative dataset, measure query plans and paginated requests, frontend transfer and Web Vitals under consistent throttling. | Agree baseline and budgets before optimizing. |

Use named assertions with duplicate and failure scenarios. Keep security tests synthetic and focused on verifying expected controls. Preserve existing assertions unless approved expected behavior changes.
