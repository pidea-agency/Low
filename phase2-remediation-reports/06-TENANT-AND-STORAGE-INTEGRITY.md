# Tenant and Storage integrity

Phase 1 relationship checks remain in force. The corrected dashboard and scheduler use office-scoped lookups. SQL tenant constraints and reconciliation require the authoritative schema and disposable environment.

Attachment deletion still requires uploader or office-admin access and current parent access. After those checks it returns 409 with ATTACHMENT_RETENTION_REQUIRED. Neither storage nor metadata removal is invoked. This is an interim hold while a recoverable retention and legal-hold lifecycle is unavailable. Upload and download paths and existing data were not changed.

Case attachment compatibility and metadata/object recovery are unverified. Add the reviewed parent-type migration and tenant constraints only after checking deployed metadata relationships and Storage policies. Reconcile suspected orphaned objects with restricted inventories and retain them until explicit approval.
