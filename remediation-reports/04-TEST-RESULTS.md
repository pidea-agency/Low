# Test results

Commands ran in a temporary copy under a scrubbed environment with the existing dependencies and synthetic mocks. The build sets NODE_ENV=production. Test commands set NODE_ENV=test. No live provider credentials or production data were used.

| Command | Exit | Outcome |
|---|---|---|
| `pnpm run typecheck` | 0 | Workspace libraries, both main applications, mockup sandbox and scripts passed. |
| `NODE_ENV=production pnpm run build` | 0 | Both server targets and Vite artifacts built. Esbuild reports the existing CJS import.meta warning. |
| `pnpm --filter @workspace/api-server exec vitest run src/__tests__/phase1-security.test.ts` | 0 | 16 security regressions passed without binding sockets or invoking providers. |
| `node --check api/index.js`, `node --check 'api/[...path].js'`, `node --check artifacts/api-server/dist/vercel-handler.cjs` | 0 | Built serverless artifact and both loader wrappers parse correctly. |
| `node api/index.js`, `node 'api/[...path].js'`, `node artifacts/api-server/dist/index.mjs` | 1 each, expected | With production mode, blank SESSION_SECRET and dummy startup metadata, all three refused to start due to signing configuration. No listener or provider call started. |
| `cmp dist/index.html artifacts/court-session-management/dist/index.html` | 0 | Root index matches the freshly built Vite HTML. |
| `pnpm --filter @workspace/court-session-management exec vitest run --maxWorkers=2` | 0 | 12 tests passed across six files. Updated stale selectors to actual Arabic controls. Tests continue to assert visible authorization, successful persistence feedback and failure handling. |
| `pnpm --filter @workspace/api-server exec vitest run --maxWorkers=1 src/__tests__/cron.auth.test.ts src/__tests__/password.policy.test.ts src/__tests__/supabase-unavailable.test.ts` | 1 | 16 passed, 16 failed. Loopback listen EPERM blocked the socket-based checks. They do not establish a product failure. |

The new security suite uses in-process HTTP objects. It covers both public landing and bootstrap mounts, missing or weak signing keys in Vercel and standalone configuration, inactive accounts, report ownership and no unauthorized persistence, former attachment uploaders, shared settings role checks, browser origins, reminder ownership and destinations, relationship scope and quota provider suppression.

Initial passes revealed obsolete frontend selectors, a malformed isolated socket fixture and compiler errors in the new tests. Corrected the fixture and TypeScript signatures, added working label associations and kept functional assertions. Existing full database-backed and browser suites remain blocked. No production launch action was performed.
