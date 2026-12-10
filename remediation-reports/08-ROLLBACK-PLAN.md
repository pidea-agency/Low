# Rollback plan

Keep public landing data and public provisioning disabled in any fallback release. If a deployment must be withdrawn, serve a safe static landing page and close the affected ingress or use a previously verified protected build. Never restore a signing fallback.

Before a staged release, record the expected source revision, frontend and server artifact provenance, current provider configuration and encrypted settings recovery material with the deployment owner. Use the prior safe UI independently if needed. Maintain stricter authorization on the server, and keep provider routes restricted if UI compatibility requires a temporary fallback.

Use a separate approved previous settings decryption key during a controlled transition and rotate the signing key independently. Rebuild and revalidate both root adapters and standalone server after rollback. No source or database rollback was executed.
