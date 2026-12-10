# Production launch checklist

- [ ] S01 — Approve public response schema and validate absence of private legal data. Assess historical production exposure if applicable.
- [ ] S02 and S03 — Require dedicated session signing configuration on each host and restrict administrator provisioning.
- [ ] S04, S05, S08 and S09 — Pass two-office and multi-worker authentication, recovery and record authorization gates.
- [ ] S06 and S07 — Remove persistent browser legal drafts, redact report data from logs and verify browser/API perimeter controls.
- [ ] D01 and D02 — Rebuild staging from documented migrations, run rollback and restore drill, verify report consistency.
- [ ] F01–F04 — Correct marketing and lead status, connect report saving and verify paid quota.
- [ ] Q01–Q03 — Establish release entry point, pass build, type and test gates in CI and complete dependency/secret scanning.
- [ ] O01 and O02 — Confirm scheduled jobs, signing, readiness alerts and provider failure recovery.
- [ ] P01, U01 and U02 — Verify large-case pagination and critical workflow accessibility at agreed viewports.
- [ ] Record data processing approval, privacy and retention requirements, monitoring ownership, rollback procedure and a final release sign-off.
