# Frontend and UX assessment

The Arabic SPA provides right-to-left shell layout, desktop sidebar, mobile drawer, lazy routes, loading fallback and a shared toast layer. Evidence is in `artifacts/court-session-management/src/App.tsx:20–118`. Public routes include landing, sign-in, activation and recovery. The protected shell exposes dashboards, extraction, sessions, reports, legal records, client profiles, settings and subscription. Users and platform administration have additional role guards. See `App.tsx:137–324` for the frontend route inventory.

| Workflow | Source trace and verification |
|---|---|
| Authentication | Login and activation pages submit API requests; signed cookie and current-user query drive the guards. Role transitions and expired sessions require a browser run. |
| Cases, clients, tasks, POA and judgments | Forms to corresponding APIs, tenant access checks, Supabase then list refresh. Vitest save suites for judgments, tasks and POA reported failures. Browser form behavior remains unverified. |
| Sessions and report | Sessions detail links to report editor. It reads the report, favors browser draft and exports a PDF. Save integration and focus issues are F03 and U01. |
| Search and notifications | Shared search and notification components are mounted in the shell. Polling interval and permission-aware results require viewport and failure testing. |
| Subscription and platform management | Platform and office roles access direct fetch flows. Manual payments and end-user subscription visibility are different workflows. Verify slow and failed mutations and duplicate submits. |
| Public landing and lead flow | F01 and F02 affect data accuracy and handoff feedback. Modal consent copy should match actual WhatsApp transfer. |

The report field focus defect is confirmed in code. WCAG 2.2 AA conformance, visual consistency, accessible names, contrast, focus order, screen-reader behavior, mobile/desktop overflow and responsiveness are unverified. Test the public entry, mobile drawer, nested dialogs, case creation, notification preferences, report editor and logout at representative widths and with keyboard only. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Follow-up

The [workflow matrix](13-END-TO-END-WORKFLOW-MATRIX.md) indexes page calls and controls. F05 adds a report data-shape mismatch. The audit did not verify responsive or visual behavior. U01 therefore remains a source-level styling concern and U02 is reproduced by the earlier DOM test.
