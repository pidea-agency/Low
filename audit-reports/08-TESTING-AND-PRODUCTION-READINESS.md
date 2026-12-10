# Testing and production readiness

Checks ran from a temporary snapshot with copied installed dependencies, Node 24.15.0 and pnpm 10.33.0. The environment was scrubbed and no workspace credential files were copied. The initial test and build commands set CI=1 and NODE_ENV=test. The Vite build still used its default production mode. The production-environment build was checked separately. See Q02 and Q03.

| Command | Result |
|---|---|
| pnpm run build | Exit 0. Express CJS import.meta warning and large outputs. |
| NODE_ENV=production pnpm run build | Exit 0. All build tasks completed. The replay used the same isolated snapshot, and root copy-dist retained its existing output because it prioritizes root dist. |
| pnpm run typecheck | Exit 2. Workspace aborted on API package failure. |
| pnpm --filter @workspace/api-server exec tsc -p tsconfig.json --noEmit --pretty false | Exit 1. Invalid AppUser fields, mismatched audit/WhatsApp records, undefined variable in Sheets error branches, and nullable test client. |
| pnpm --filter @workspace/court-session-management exec tsc -p tsconfig.json --noEmit --pretty false | Exit 1 from pnpm wrapping a compiler exit of 2. Platform subscription fields and view-model mismatch. |
| pnpm run test | Exit 1. Workspace runner stopped after frontend package failure. |
| pnpm --filter @workspace/court-session-management exec vitest run --maxWorkers=2 | Exit 1. Five files failed, one passed. Nine tests failed, three passed. |
| pnpm --filter @workspace/api-server exec vitest run --maxWorkers=1 | Exit 124 after the 90-second timeout. Database-dependent suites reported missing Supabase and setup failures. No complete result summary. |
| pnpm audit --json --fetch-retries=0 | Unsupported CLI option. |
| pnpm audit --json | Retried with npm_config_fetch_retries=0 and timeout 20. Registry DNS resolution reported EAI_AGAIN. Advisory status unverified. |

Frontend tests report missing dashboard selectors, an unassociated judgment label, ambiguous POA action, missing triage warning and missing task action. These results do not establish that the submit handlers failed, because most tests stopped before the API call. API suite coverage includes tenancy, role checks, reminders, activation, legacy fallback, attachments, reports, settings, search and save behavior. A disposable seeded Supabase fixture is required to separate application failures from setup dependencies.

No repository ESLint script or config was identified. Browser and assistive technology execution did not occur. No installed browser was found via common executable paths, and no isolated authenticated environment was available. Unit DOM results are not viewport or accessibility conformance evidence.

Production configuration includes Vercel services and cron, a standalone Express server and Replit files. Two root lockfiles exist, but workspace scripts explicitly use pnpm. Verify frozen installs via the authoritative lockfile in CI. There is no checked-in CI pipeline or Dockerfile in the tracked tree. Retention, restore/rollback, deployed routing, provider quotas, logs/alerts and release ownership need explicit operational validation.

## Targeted rerun

Three API suites reran with 16 passing and 16 failing tests. HTTP tests hit loopback bind EPERM. See [16](16-REGRESSION-TEST-STRATEGY.md) for exact command and result, and [17](17-BLOCKERS-AND-REQUIRED-ACCESS.md) for runner requirements.
