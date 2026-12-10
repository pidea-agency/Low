# Phase 2 changed files

Phase 1 changes remain in the working tree. The following list is the additional Phase 2 delta.

| File | Purpose |
|---|---|
| `artifacts/api-server/src/middlewares/auth.middleware.ts` | Use a fresh account lookup for signed identity. |
| `artifacts/api-server/src/services/supabase.service.ts` | Exact signed ID lookup and AI mutex cleanup. |
| `artifacts/api-server/src/routes/dashboard.ts` | Server-enforced office and personal scope. |
| `artifacts/api-server/src/services/session.service.ts` | Use visible legal records for dashboard counts and charts. |
| `artifacts/api-server/src/routes/sessions.ts` | Replace text matching with stable identity for personal sessions. |
| `artifacts/api-server/src/services/postgres.service.ts` | Push down compatible case filters and order ties by ID. |
| `artifacts/api-server/src/routes/attachments.ts` | Retain parent authorization and refuse premature permanent deletion. |
| `artifacts/api-server/src/routes/health.ts` | Add bounded readiness probes. |
| `artifacts/api-server/src/routes/cron.ts` | Remove Google Sheets prerequisite from reminder cron. |
| `artifacts/api-server/src/scheduler/reminderScheduler.ts` | Read persisted sessions by office, scope recipients, avoid duplicate template messaging. |
| `artifacts/api-server/src/services/notification-template.service.ts` | Support in-app-only dispatch after worker sends. |
| `artifacts/court-session-management/src/pages/dashboard-admin.tsx` | Remove fabricated status/times and surface stats errors. |
| `artifacts/court-session-management/src/pages/session-report.tsx` | Keep edits in memory and preserve legacy browser draft data. |
| `artifacts/api-server/src/__tests__/phase1-security.test.ts` | Preserve Phase 1 tests and add readiness, current-account and retention checks. |
| `artifacts/api-server/src/__tests__/phase2-dashboard.test.ts` | Two-office and same-display-name staff coverage. |
| `artifacts/api-server/src/__tests__/scheduler.isolation.test.ts` | Verify scoped real DB-shaped query contract through mocks and operation without Sheets. |

All 13 Phase 2 report files were added. No migration, production configuration or deployment artifact was changed in the workspace during Phase 2.
