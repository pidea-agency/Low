# Authentication and session security

Signed sessions now use a fresh account lookup through the existing Supabase query and an exact account ID when the cookie carries one. Legacy username-only cookies retain the username lookup. Disabled accounts continue to fail the active-status check. Account-source failure remains fail-closed. The in-process test verifies immediate rejection after a synthetic status change and verifies the fresh ID lookup arguments.

S04, S05 and the atomic portion of S03 remain open. Process-local session versions do not provide restart or cross-worker revocation. Password updates and reset-token consumption are not a shared atomic operation. Preserve the closed public setup endpoint. The authoritative schema and disposable environment must precede durable sessions, reset digest/attempt state, transactional recovery and serialized operator provisioning.
