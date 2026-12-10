# Diwan production readiness

**NOT PRODUCTION READY**

The public landing endpoint returns identifiable court-session information from an office-agnostic database query (S01). Vercel can accept a built-in session signing key under missing configuration (S02). A deployment with no platform administrator allows public initial administrator creation (S03). These are confirmed source findings. Actual deployment settings and prior exposure were not verified.

| Executive question | Assessment |
|---|---|
| End-to-end functionality | Database-backed implementations exist for major legal workflows. Complete workflows remain unverified. Report editing is disconnected from server persistence (F03). |
| Fake or misleading functionality | The landing route mixes fabricated figures with live data. The consultation form reports receipt at WhatsApp handoff (F01, F02). |
| Sensitive data | Source exposes private data through the landing contract, report storage and logs (S01, S06, S08). |
| Authentication and authorization | Server controls exist, with material exceptions in signing, bootstrap, session lifecycle and record access (S02–S05, S08, S09). |
| Safe to serve real users | Hold launch. Deployment is not reproducible from the checked-in migrations and important jobs and reports are unreliable (D01, D02, O01). |
| Highest-risk defects | Public legal record disclosure, conditional signing fallback and public bootstrap. |
| Required before launch | Close the P0s, establish reproducible schema and session lifecycle, restore secure report persistence, and pass representative staging workflows and release checks. |
| Work that can wait | Broader contract generation and bundle tuning can follow launch once required correctness, page performance and provider gates pass. |
| Architecture | Keep React/Vite, Express and Supabase. Improve policy, schema, operational and deployment ownership incrementally. |
| Remediation effort | Approximately 37–71 engineer-days across the roadmap, assuming access to authoritative schema and disposable provider environments. |

The build completed in isolation. Type checking failed in both main packages. The frontend suite reported nine failures and the API run did not reach a complete result. Browser, dependency advisory and production integration verification remain open.

[Full audit and scorecard](01-FULL-SYSTEM-AUDIT.md) · [Evidence registry](FINDINGS-REGISTRY.md) · [Remediation roadmap](09-REMEDIATION-ROADMAP.md) · [Launch checklist](11-PRODUCTION-LAUNCH-CHECKLIST.md)

## Deep-audit checkpoint

The 23 original findings remain open and eight source findings were added. The additional high-risk areas include shared provider settings, manual reminders, attachment deletion and legal relationship integrity. The earlier remediation estimate predates these additions. See the [engineering backlog](14-IMPLEMENTATION-BACKLOG.md) and [containment plan](18-CRITICAL-SECURITY-CONTAINMENT-PLAN.md).
