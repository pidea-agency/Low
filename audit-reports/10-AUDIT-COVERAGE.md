# Audit coverage and limitations

Audited revision 7696e897dbc1ace25fa992031cc016c08da6a77b. The initial tracked inventory contained 425 paths. Source inspection prioritized runtime and business workflows, with path inventories for all tracked areas. The [API inventory](05-API-AND-DATABASE-AUDIT.md) records registered handlers. The audit review did not establish a line-by-line behavioral result for every component or endpoint.

| Area | Inspection and remaining work |
|---|---|
| Root and infrastructure | Workspace manifests, package scripts, Vercel services/rewrites/schedules, lockfile presence, root handlers' build path, Git inventory and selected exact-path history. Replit/local deployment parity and artifact content review remain open. |
| API | Router inventory, auth/security controls, legal services, settings, scheduler, reports, AI, provider call sites and representative CRUD handlers. Detailed validation and authorization matrix remains open. |
| Frontend | App routing, query provider, navigation layout, report workflow, public landing, domain page inventory and test diagnostics. Design-system primitives and every form, modal and button still require behavioral and accessibility walkthrough. |
| Mockup and generated assets | Artifact and build inventory. Mockup components, generated schema parity and all bundled artifact contents were not checked individually. |
| Database and scripts | Migration inventory, entity and index checks, selected relationships and integrity paths. SQL and diagnostic scripts were not executed. Deployed grants, RLS, performance and recovery remain unverified. |
| Test suite | Script/config inspection and isolated commands documented in [testing](08-TESTING-AND-PRODUCTION-READINESS.md). Browser, production auth, third-party providers, staging data and dependency advisory verification remain open. |
| Local-only data | Ignored .env, service account data, .aws, node_modules and dist were excluded from source scope. No secret values or customer information were read. |

No production services were contacted. No packages were installed and no application files or deployed data were edited. Production build scripts did generate files inside the temporary copy. No security exploitation or vulnerability reproduction was performed. The scope supports a release hold because confirmed source blockers exist, with runtime exposure history and full workflow completeness still unresolved.

## Checkpoint continuation

All 146 route registrations have source-level gate entries and tracked product pages have interaction/call-site coordinates. Full object-level and browser execution remains open. The static migration inventory and architecture boundaries are documented. The 23 original findings were revalidated and eight added. No deployed services or data were touched.

- [Authorization](12-COMPLETE-AUTHORIZATION-MATRIX.md)
- [Workflow and frontend call sites](13-END-TO-END-WORKFLOW-MATRIX.md)
- [Database strategy](15-DATABASE-MIGRATION-STRATEGY.md)
- [Regression strategy](16-REGRESSION-TEST-STRATEGY.md)
- [Access blockers](17-BLOCKERS-AND-REQUIRED-ACCESS.md)
