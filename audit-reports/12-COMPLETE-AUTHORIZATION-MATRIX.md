# Authorization matrix

146 registrations across the Express route modules at revision 7696e897dbc1ace25fa992031cc016c08da6a77b. The table records source-level gates and selected local decision points. The application mounts the router under /api and at the root. Status values are ordinary expected guard results, subject to account-source availability. Runtime assertions remain open.

| Context | Cross-cutting behavior |
|---|---|
| Inactive/suspended with valid signed cookie | Privileged routes rely on attached identity. Session version can invalidate a cookie in one worker. attachAuthUser does not require active status. Subscription middleware checks office-admin suspension and expiry, leaving an inactive-staff gap (S04/S09). |
| Expired office subscription | Routes with requireActiveSubscription fail closed. Dashboard, notifications, office settings, users and subscription overview do not all use that gate. Product must distinguish permitted recovery/administration from legal data and changes. |
| Cross-office read or mutation | Office CRUD generally scopes primary rows by cookie-derived office. Related identifiers and platform-wide settings require separate authorization (S10, D03). SQL policies and effective role grants unverified. |
| Same office, assigned or unassigned | Record gate means self-assigned, or unassigned and self-created. Records assigned to another staff member or unassigned without matching creator are denied where this predicate runs. Exceptions include S08, S11 and S12. |
| Search and exports | Search applies staff record visibility and linked-client filtering. Settings exports require office admin. Platform integration exports use platform-role routes and their dedicated setting bindings. |
| Public aliases | Public means route-specific policy applies. Bootstrap depends on administrator existence, login requires credentials, activation/reset require recovery controls, and cron always needs a dedicated bearer. |

| Method/path | Visitor | Staff | Office admin | Platform admin | Expired subscription | Object/tenant decision | Evidence under routes/ |
|---|---|---|---|---|---|---|---|
| POST `/ai/analyze` | 401 | Office | Office | 403 | 403 | Office context from cookie; verify store predicate and related IDs. | `ai.ts:15`, 21 |
| POST `/attachments` | 401 | Parent gate | Office | 403 | 403 | Office plus parent check | `attachments.ts:87`, 172, 187 |
| GET `/attachments` | 401 | Parent gate | Office | 403 | 403 | Office plus parent check | `attachments.ts:290`, 307 |
| GET `/attachments/:id/download` | 401 | Parent gate | Office | 403 | 403 | Office plus parent check | `attachments.ts:332`, 343 |
| DELETE `/attachments/:id` | 401 | Uploader | Office | 403 | 403 | Office and uploader/admin; parent check omitted S12. | `attachments.ts:379`, 390 |
| POST `/auth/login` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `auth.ts:28`, 37 |
| POST `/auth/admin-login` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `auth.ts:220`, 221 |
| POST `/auth/logout` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `auth.ts:280` |
| GET `/auth/me` | 401 | Self | Self | Self | No route gate | Current identity and subscription response. | `auth.ts:285` |
| GET `/auth/activate/:token` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `auth.ts:386` |
| POST `/auth/activate` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `auth.ts:418`, 462 |
| GET `/cases/stats` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `cases.ts:80`, 83, 86 |
| GET `/cases` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `cases.ts:101`, 116, 117 |
| POST `/cases` | 401 | Create/dispatch | Office | 403 | 403 | Office checks on client/lawyer; staff can choose other office assignee, product policy pending. | `cases.ts:132`, 134, 177 |
| GET `/cases/:id/detail` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `cases.ts:216`, 227, 239, 240, 241 |
| GET `/cases/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `cases.ts:256`, 267 |
| PATCH `/cases/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `cases.ts:284`, 288, 303, 339, 344 |
| PATCH `/cases/:id/reassign` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `cases.ts:366`, 367, 375, 384 |
| DELETE `/cases/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `cases.ts:431`, 442 |
| GET `/clients/legacy-unassigned` | 401 | 403 | Office | 403 | 403 | Office-admin legacy operations. | `clients.ts:81`, 82 |
| POST `/clients/triage-link` | 401 | 403 | Office | 403 | 403 | Office-admin legacy operations. | `clients.ts:130`, 131, 137, 156 |
| GET `/clients` | 401 | Linked client | Office | 403 | 403 | Access from a visible related legal record. | `clients.ts:216`, 221, 222 |
| POST `/clients` | 401 | Office | Office | 403 | 403 | Office context from cookie; verify store predicate and related IDs. | `clients.ts:238`, 240 |
| GET `/clients/:id` | 401 | Linked client | Office | 403 | 403 | Access from a visible related legal record. | `clients.ts:274`, 285, 286 |
| PATCH `/clients/:id` | 401 | Linked client | Office | 403 | 403 | Access from a visible related legal record. | `clients.ts:305`, 309, 318, 319 |
| DELETE `/clients/:id` | 401 | Linked client | Office | 403 | 403 | Access from a visible related legal record. | `clients.ts:358`, 363, 364 |
| GET `/clients/:id/timeline` | 401 | Linked records | Office | 403 | 403 | Related records filtered individually. | `clients.ts:389`, 414, 415, 416, 417, 418 |
| GET `/clients/:id/notes` | 401 | Linked client | Office | 403 | 403 | Access from a visible related legal record. | `clients.ts:445`, 456, 457 |
| POST `/clients/:id/notes` | 401 | Linked client | Office | 403 | 403 | Access from a visible related legal record. | `clients.ts:496`, 500, 514, 515 |
| GET `/cron/reminders` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:40`, 110 |
| GET `/cron/poa-expiry` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:127` |
| POST `/cron/poa-expiry` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:128`, 155 |
| GET `/cron/license-expiry` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:172` |
| POST `/cron/license-expiry` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:173`, 203 |
| GET `/cron/subscription-expiry` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:220` |
| POST `/cron/subscription-expiry` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:221`, 252 |
| GET `/cron/google-sheets-export` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:277` |
| POST `/cron/google-sheets-export` | Bearer only | Bearer only | Bearer only | Bearer only | Job policy | Separate secret; job defines office set. | `cron.ts:278` |
| GET `/dashboard/stats` | 401 | Office | Office | 403 | No route gate | Office aggregates; personal mode uses text matching S13. | `dashboard.ts:15`, 16 |
| GET `/dashboard/charts` | 401 | Office | Office | 403 | No route gate | Office aggregates; personal mode uses text matching S13. | `dashboard.ts:34`, 35, 44 |
| GET `/healthz` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `health.ts:6` |
| GET `/judgments` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `judgments.ts:76`, 80, 81 |
| GET `/judgments/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `judgments.ts:95`, 105 |
| POST `/judgments` | 401 | Create/dispatch | Office | 403 | 403 | Inspect assignment and linked-ID checks. | `judgments.ts:121`, 123, 137, 141 |
| PUT `/judgments/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `judgments.ts:184`, 192, 201, 226, 232 |
| PATCH `/judgments/:id/reassign` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `judgments.ts:264`, 265, 276, 286 |
| DELETE `/judgments/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `judgments.ts:330`, 340 |
| GET `/landing/data` | Public | Public | Public | Public | Public | Global records reach public contract S01. | `landing.ts:14` |
| GET `/notifications` | 401 | Own inbox | Own inbox | 403 | No route gate | Office and recipient; inspect read-all scope. | `notifications.ts:50`, 52 |
| POST `/notifications/:id/read` | 401 | Own inbox | Own inbox | 403 | No route gate | Office and recipient; inspect read-all scope. | `notifications.ts:82` |
| POST `/notifications/read-all` | 401 | Own inbox | Own inbox | 403 | No route gate | Office and recipient; inspect read-all scope. | `notifications.ts:110` |
| POST `/auth/password-reset/request` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `password-reset.ts:24` |
| POST `/auth/password-reset/verify` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `password-reset.ts:48` |
| POST `/auth/password-reset/complete` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `password-reset.ts:72` |
| GET `/poa` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `poa.ts:105`, 109, 110 |
| GET `/poa/:rowId` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `poa.ts:124`, 134 |
| POST `/poa` | 401 | Create/dispatch | Office | 403 | 403 | Inspect assignment and linked-ID checks. | `poa.ts:151`, 153, 204, 207 |
| PUT `/poa/:rowId` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `poa.ts:263`, 264, 276, 332 |
| POST `/poa/:rowId/revoke` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `poa.ts:395`, 396 |
| PATCH `/poa/:id/reassign` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `poa.ts:435`, 436, 447, 456 |
| DELETE `/poa/:rowId` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `poa.ts:504`, 505 |
| GET `/sessions/:id/report` | 401 | Office only | Office | 403 | 403 | Parent staff assignment check missing S08. | `reports.ts:30` |
| PUT `/sessions/:id/report` | 401 | Office only | Office | 403 | 403 | Parent staff assignment check missing S08. | `reports.ts:60`, 66 |
| GET `/reports/monthly` | 401 | 403 | Office admin | 403 | 403 | Office context from cookie; verify store predicate and related IDs. | `reports.ts:101`, 101, 102 |
| GET `/search` | 401 | Scoped results | Office | 403 | 403 | Visible related clients and record filter; check limits before filtering. | `search.ts:48`, 49, 69, 79, 88, 92, 96, 100 |
| GET `/sessions` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `sessions.ts:164`, 165, 177, 178 |
| POST `/sessions` | 401 | Create/dispatch | Office | 403 | 403 | Inspect assignment and linked-ID checks. | `sessions.ts:213`, 214, 234, 237 |
| GET `/sessions/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `sessions.ts:287`, 304 |
| PATCH `/sessions/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `sessions.ts:330`, 336, 344, 357, 360 |
| DELETE `/sessions/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `sessions.ts:418`, 427 |
| PATCH `/sessions/:id/reassign` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `sessions.ts:448`, 449, 463 |
| POST `/sessions/:id/send-whatsapp` | 401 | Create/dispatch | Office | 403 | 403 | Office row check only; parent assignment check missing S11. | `sessions.ts:522` |
| GET `/settings/profile` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:141` |
| PATCH `/settings/profile` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:181`, 184 |
| POST `/settings/change-password` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:242`, 245 |
| GET `/settings/google-binding` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:322` |
| POST `/settings/google-test` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:486`, 490 |
| POST `/settings/google-bind` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:544`, 547 |
| POST `/settings/google-disconnect` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:607` |
| GET `/settings` | 401 | 403 | Office admin | 403 | No route gate | Check shared settings/provider effects; S10 for generic PUT. | `settings.ts:647` |
| PUT `/settings` | 401 | 403 | Office admin | 403 | No route gate | Check shared settings/provider effects; S10 for generic PUT. | `settings.ts:653`, 654 |
| POST `/settings/google-export` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:679` |
| POST `/settings/google-auto-export` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:719` |
| POST `/settings/test-whatsapp-connection` | 401 | 403 | Office admin | 403 | No route gate | Check shared settings/provider effects; S10 for generic PUT. | `settings.ts:758`, 759 |
| POST `/settings/disconnect-whatsapp` | 401 | 403 | Office admin | 403 | No route gate | Check shared settings/provider effects; S10 for generic PUT. | `settings.ts:901` |
| POST `/settings/whatsapp-qr` | 401 | 403 | Office admin | 403 | No route gate | Check shared settings/provider effects; S10 for generic PUT. | `settings.ts:917` |
| POST `/settings/test-whatsapp` | 401 | 403 | Office admin | 403 | No route gate | Check shared settings/provider effects; S10 for generic PUT. | `settings.ts:967`, 968 |
| GET `/settings/notification-templates` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:1034` |
| PUT `/settings/notification-templates/:eventType` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:1049`, 1050 |
| GET `/settings/notification-templates/test-send/quota` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:1077` |
| POST `/settings/notification-templates/test-send` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:1088`, 1089 |
| GET `/settings/whatsapp-logs` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `settings.ts:1180` |
| GET `/subscription/overview` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `subscription.ts:26` |
| PATCH `/subscription/members/:id/quota` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `subscription.ts:42`, 44 |
| POST `/super-admin/setup-first` | Public | Public | Public | Public | Public | Credential, token, setup state or public data contract as applicable. | `super-admin.ts:125`, 127 |
| GET `/super-admin/overview` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:158` |
| GET `/super-admin/audit-log` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:172` |
| GET `/super-admin/settings` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:190` |
| PATCH `/super-admin/settings` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:204`, 206 |
| POST `/super-admin/test-db-connection` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:254` |
| GET `/super-admin/plans` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:317` |
| POST `/super-admin/plans` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:331`, 333 |
| PATCH `/super-admin/plans/:id` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:378`, 380 |
| DELETE `/super-admin/plans/:id` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:417` |
| GET `/super-admin/office-features/:officeId` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:442` |
| GET `/super-admin/admins` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:457` |
| POST `/super-admin/admins` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:477`, 479 |
| PATCH `/super-admin/admins/:id` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:569`, 571 |
| POST `/super-admin/admins/:id/extend` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:661`, 663 |
| POST `/super-admin/admins/:id/toggle-status` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:723`, 725 |
| POST `/super-admin/admins/:id/reset-ai-usage` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:772` |
| DELETE `/super-admin/admins/:id` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:798` |
| GET `/super-admin/unlinked-members` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:824` |
| POST `/super-admin/link-member` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:838`, 840 |
| GET `/super-admin/users` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:874` |
| GET `/super-admin/payments` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:888` |
| POST `/super-admin/payments` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:904`, 906 |
| PATCH `/super-admin/payments/:id` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:974`, 976 |
| GET `/super-admin/reports/overview` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1022` |
| GET `/super-admin/messages/templates` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1153` |
| PATCH `/super-admin/messages/templates/:id` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1160` |
| POST `/super-admin/messages/send` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1188` |
| GET `/super-admin/messages/history` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1347` |
| GET `/super-admin/green-api/settings` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1360` |
| POST `/super-admin/green-api/settings` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1381` |
| POST `/super-admin/green-api/test` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1429` |
| POST `/super-admin/green-api/qr` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1550` |
| POST `/super-admin/green-api/send-test` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1606` |
| GET `/super-admin/google-sheets/settings` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1703` |
| POST `/super-admin/google-sheets/settings` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1736` |
| POST `/super-admin/google-sheets/test` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1784` |
| POST `/super-admin/google-sheets/sync` | 401 | 403 | 403 | Platform | Independent | Platform scope; verify operator intent and target integrity. | `super-admin.ts:1848` |
| GET `/tasks` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `tasks.ts:72`, 76, 77 |
| GET `/tasks/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `tasks.ts:102`, 112 |
| POST `/tasks` | 401 | Create/dispatch | Office | 403 | 403 | Inspect assignment and linked-ID checks. | `tasks.ts:128`, 130, 144, 150 |
| PUT `/tasks/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `tasks.ts:189`, 197, 206, 219, 225 |
| PATCH `/tasks/:id/reassign` | 401 | 403 | Office | 403 | 403 | Admin mutation; office-scoped row and assignment validation. | `tasks.ts:255`, 256, 267, 277 |
| DELETE `/tasks/:id` | 401 | Record gate | Office | 403 | 403 | Assigned self or unassigned and created by self; office first. | `tasks.ts:321`, 331 |
| GET `/users` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `users.ts:73` |
| POST `/users` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `users.ts:96`, 99 |
| POST `/users/:id/resend-activation` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `users.ts:170` |
| PATCH `/users/:id` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `users.ts:223`, 228 |
| POST `/users/:id/toggle-status` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `users.ts:290`, 295 |
| DELETE `/users/:id` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `users.ts:335` |
| GET `/users/activity-log` | 401 | 403 | Office admin | 403 | No route gate | Office context from cookie; verify store predicate and related IDs. | `users.ts:361` |
| GET `/workload` | 401 | 403 | Office admin | 403 | 403 | Office context from cookie; verify store predicate and related IDs. | `workload.ts:38`, 39 |
