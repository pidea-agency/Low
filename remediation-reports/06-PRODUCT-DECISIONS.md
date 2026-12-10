# Product decisions

| Decision | Options and recommended interim behavior | Affected modules |
|---|---|---|
| Staff aggregates | Assignment-scoped personal figures or approved office aggregates. Prefer canonical assignment for personal views. Current aggregate access is unchanged pending policy. | Dashboard routes and service, dashboards |
| Report history | Latest canonical report or preserved immutable revisions. Preserve historical material as-is pending a decision. | Report routes, editor, database |
| Attachment retention | Soft removal with retention/legal hold or authorized permanent deletion. Preserve existing deletion semantics with the parent access gate. | Attachment route, storage, Supabase |
| Reminder overrides | Verified participant selection or a separate privileged exception workflow. Interim behavior only accepts same-office verified-on-record recipients. | Sessions route, messaging UI and provider |
| Recovery and bootstrap | Named authorized operators with approved recovery credentials. Initial provisioning is now CLI-only and must be run once by an authorized operator until atomic protection exists. | CLI, platform account source |
