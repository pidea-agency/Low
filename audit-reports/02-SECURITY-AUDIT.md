# Security assessment

Hold release for S01, S02 and S03. S01 is an unauthenticated disclosure in source. S02 depends on Vercel configuration, and S03 depends on bootstrap state. The audit did not contact a live target or access confidential records. The [finding registry](FINDINGS-REGISTRY.md) contains evidence, remediation and defensive verification criteria for every finding.

| Area | Evidence and assessment |
|---|---|
| Authentication | Signed, HTTP-only, time-bounded cookie; SameSite Lax and production Secure flag. Role derived from server-side lookup. Session signing, active account and revocation issues S02, S04, S09. See auth.middleware.ts:28–54,117–135,155–203. |
| Passwords and recovery | Bcrypt and shared policy, invitation activation and reset handlers. Reset single-use issue S05. Fresh platform bootstrap S03. No MFA flow identified. |
| Tenant and role authorization | Scoped predicates and reusable guards exist. Report routes and public preview are concrete exceptions S01 and S08. Effective database policies and complete role/object matrix require verification. |
| API/browser controls | Reflected credentialed CORS and raw exception strings S07. S06 stores legal drafts and S08 logs report data. Vercel config adds nosniff and API no-store. Effective CSP, HTTPS, CSRF and cache policy require staging checks across both URL mounts. |
| Abuse resistance | Login and cron guards exist. Validate distributed and concurrent rate limits, provider quotas F04, request payload bounds and admin action audit coverage. |
| Files and integrations | Attachment route declares MIME/extension allowlists and 15 MiB limit. Verify file content validation, signed URL lifetimes, egress destinations, provider permissions, sensitive data transfer and bucket policy before launch. |
| Secrets and supply chain | Root local .env and service-account.json are ignored and exact paths did not appear in accessible history. Values were not read. Complete history content scanning, built-bundle secret scanning and dependency advisories remain unverified. |

Public JSON field exposure maps to OWASP API3. Role/object checks map to API1 and API5. Session and recovery controls map to API2. Configuration and perimeter checks map to API8. This is a control review using the API Top 10 and ASVS categories, with no conformance claim. CVSS vectors are deferred until deployment context and data scope are evidenced. [OWASP API Security Top 10](https://api-security.owasp.org/editions/2023/en/0x11-t10/) · [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)

SQL injection, XSS, SSRF, open redirects, file traversal, malicious uploads, command injection, prototype pollution, unsafe deserialization and client-secret exposure remain verification areas. No exploit was developed or run. Use synthetic data to verify the defensive conditions in the registry.

## Checkpoint additions

S10 covers shared settings writes by office administrators. S11 covers missing parent authorization in manual dispatch. S12 covers attachment deletion after loss of parent visibility, and S13 covers staff aggregate scope. See [12](12-COMPLETE-AUTHORIZATION-MATRIX.md) and [containment](18-CRITICAL-SECURITY-CONTAINMENT-PLAN.md). Live provider and storage settings remain unverified.

## Remaining control review

| Control | Source evidence and verification boundary |
|---|---|
| Credential handling | auth.ts and supabase.service.ts use password verification and signed cookies. Reset and activation involve provider delivery. Verify timing, distributed limits and account lifecycle with synthetic accounts. |
| Egress and provider secrets | settings.ts:758–771 accepts provider URL input and can access shared settings. ai.service.ts:166–169 builds the configured upstream URL. Treat destination policy and provider credential ownership as part of S10. Review redirect policy, DNS boundaries and private-network egress in isolated infrastructure. |
| Inputs and injection | Route schemas coexist with use of raw req.body after validation. Review parsed-vs-raw fields, path/query type limits and PostgREST filter construction. The review does not establish usable SQL injection, XSS, path traversal or command injection. |
| Browser and transport | app.ts:70 and :118–136 establish CORS and error concerns. Verify CSRF, cookies, HTTPS, CSP, headers and cache behavior across root and /api at the deployment boundary. |
| File storage | Review signed-link duration, generated object keys, multipart MIME handling and provider policy alongside D04–D05 and S12. Validating only handler policy is insufficient to establish direct bucket isolation. |
| Error handling and logs | S08 logs report bodies. Review raw provider errors, settings synchronization diagnostics and hosted redaction/retention before release. |
| Supply chain | Existing installed dependencies enabled offline build and tests. Advisory data remains unavailable, and all bundle contents and repository history were not secret-scanned in this checkpoint. |
