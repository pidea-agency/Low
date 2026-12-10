# Changed files

The pre-existing audit reports were preserved. This directory records remediation decisions and verification. No deployments, database writes, migrations or pushes were performed.

| File | Purpose |
|---|---|
| `.env.example` | Document public contact, allowed origins and transitional decryption variables. |
| `api/[...path].js` | Replace stale bundled handlers with thin loaders for the current API build. |
| `api/index.js` | Replace stale bundled handlers with thin loaders for the current API build. |
| `artifacts/api-server/build.mjs` | Emit the serverless bundle alongside fresh API artifacts. |
| `artifacts/api-server/src/__tests__/phase1-security.test.ts` | In-process Express security and quota regression coverage with synthetic records. |
| `artifacts/api-server/src/__tests__/settings.profile.test.ts` | Fail clearly when a disposable cleanup client is unavailable. |
| `artifacts/api-server/src/app.ts` | Validate signing and encryption, restrict browser origins, redact activation paths and sanitize generic errors. |
| `artifacts/api-server/src/config/env.ts` | Require dedicated signing configuration consistently. |
| `artifacts/api-server/src/lib/encryption.ts` | Separate settings encryption and explicit legacy decryption. |
| `artifacts/api-server/src/middlewares/auth.middleware.ts` | Accept active accounts only. |
| `artifacts/api-server/src/routes/ai.ts` | Return an explicit quota-unavailable response and sanitize unhandled errors. |
| `artifacts/api-server/src/routes/attachments.ts` | Require current parent access for deletion. |
| `artifacts/api-server/src/routes/auth.ts` | Remove activation tokens from error logs. |
| `artifacts/api-server/src/routes/judgments.ts` | Validate office-owned relation targets. |
| `artifacts/api-server/src/routes/landing.ts` | Return only safe public metadata with cache protection. |
| `artifacts/api-server/src/routes/poa.ts` | Validate linked case within the office. |
| `artifacts/api-server/src/routes/reports.ts` | Use parent session authorization on reads and writes and omit report bodies from logs. |
| `artifacts/api-server/src/routes/sessions.ts` | Scope relationships and reminder destinations and validate parent visibility before dispatch. |
| `artifacts/api-server/src/routes/settings.ts` | Separate shared provider control from office settings, enforce strict fields and approved provider locations. |
| `artifacts/api-server/src/routes/super-admin.ts` | Close public provisioning and correct platform contracts and Sheets handling. |
| `artifacts/api-server/src/routes/tasks.ts` | Validate related client and case IDs. |
| `artifacts/api-server/src/scripts/provision-platform-admin.ts` | Read protected operator input from standard input and invoke restricted setup. |
| `artifacts/api-server/src/services/ai.service.ts` | Prevent paid calls without confirmed quota and avoid logging provider bodies. |
| `artifacts/api-server/src/services/postgres.service.ts` | Omit raw database error details from shared log paths. |
| `artifacts/api-server/src/services/supabase.service.ts` | Check existing platform administrator directly before operator provisioning. |
| `artifacts/api-server/src/utils/record-access.ts` | Validate supplied relationships against office-scoped lookups. |
| `artifacts/api-server/src/vercelHandler.ts` | Document packaged entry point. |
| `artifacts/court-session-management/src/__tests__/dashboard.roles.page.test.tsx` | Check actual management links by role instead of obsolete component test IDs. |
| `artifacts/court-session-management/src/__tests__/judgments.page.test.tsx` | Use labeled controls, supply required data and assert failure/reference and successful persistence UI. |
| `artifacts/court-session-management/src/__tests__/poa.page-save.test.tsx` | Use live control names and preserve missing-client and failed-save assertions. |
| `artifacts/court-session-management/src/__tests__/poa.page.test.tsx` | Assert actual legacy row alongside the triage warning. |
| `artifacts/court-session-management/src/__tests__/tasks.page.test.tsx` | Exercise the current task dialog and verify save success and error reference. |
| `artifacts/court-session-management/src/pages/dashboard-admin.tsx` | Show office-management links only to authorized roles and remove unsupported delivery claim. |
| `artifacts/court-session-management/src/pages/judgments.tsx` | Associate labels and show safe reference IDs in failure feedback. |
| `artifacts/court-session-management/src/pages/landing/components/consultation-modal.tsx` | Describe handoff, handle unavailable and blocked popups, and keep form input local until handoff. |
| `artifacts/court-session-management/src/pages/landing/components/cta-section.tsx` | Handle missing public WhatsApp destination. |
| `artifacts/court-session-management/src/pages/landing/components/dashboard-preview-card.tsx` | Label demonstration and use unavailable states for metrics. |
| `artifacts/court-session-management/src/pages/landing/components/hero-section.tsx` | Label actual landing demo rows and remove unsupported claims. |
| `artifacts/court-session-management/src/pages/landing/components/landing-footer.tsx` | Use configured WhatsApp contact and remove unsupported broad claims. |
| `artifacts/court-session-management/src/pages/landing/components/practice-areas-section.tsx` | Remove hardcoded WhatsApp fallback. |
| `artifacts/court-session-management/src/pages/landing/types.ts` | Match the reduced public contract. |
| `artifacts/court-session-management/src/pages/poa.tsx` | Require client on new records, associate labels, activate unlinked filter and restore actionable triage feedback. |
| `artifacts/court-session-management/src/pages/session-report.tsx` | Restore screen-only keyboard focus without changing PDF rendering. |
| `artifacts/court-session-management/src/pages/settings.tsx` | Display shared WhatsApp controls only to the platform role and remove fake defaults. |
| `artifacts/court-session-management/src/pages/super-admin.tsx` | Use declared subscription and AI usage model fields. |
| `artifacts/court-session-management/src/pages/tasks.tsx` | Keep server reference IDs in save failure feedback. |
| `scripts/copy-dist.js` | Copy the current Vite build on every run. |
