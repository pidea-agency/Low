# Architecture review

Diwan is an Arabic, right-to-left legal-office workspace. The repository uses pnpm workspaces, React 19.1, Vite 6, Wouter, TanStack Query, TypeScript 5.9 and Express 5. The application has no Next.js router, RSC, Server Actions, middleware, ISR or Next.js image optimization. The next-themes dependency supplies theme utilities. See `pnpm-workspace.yaml:14–36`, `package.json:6–11`, and `artifacts/court-session-management/src/App.tsx:1–52`.

```mermaid
flowchart LR
 Visitor --> SPA[React Vite SPA]
 Staff --> SPA
 OfficeAdmin --> SPA
 PlatformAdmin --> SPA
 SPA -->|TanStack Query and direct API calls| API[Express routes]
 API --> Auth[Signed cookie and role checks]
 Auth --> Accounts[(Supabase app_users)]
 API --> Services[Legal and platform services]
 Services --> PG[(Supabase Postgres)]
 Services --> Files[(Supabase Storage)]
 Services --> Sheets[Google Sheets export]
 Services --> WA[WhatsApp Green API]
 Services --> Email[Resend]
 Services --> AI[AI providers and rule parser]
 Cron[Vercel Cron or standalone node-cron] --> Services
 SPA --> Draft[Browser report draft]
 Sandbox[Vite mockup sandbox]
```

```mermaid
sequenceDiagram
 participant B as Browser
 participant E as Express
 participant U as Account store
 participant D as Legal data store
 B->>E: Submit credentials
 E->>U: Account lookup and password verification
 E-->>B: Signed HTTP-only cookie
 B->>E: Request with cookie
 E->>U: Resolve current identity and role
 E->>E: Session version and route policy
 E->>D: Office-scoped query where implemented
 E-->>B: Data or authorization error
```

The SPA provides lazy route loading and shares generated validation and clients for some workflows. The Express API has clear domain routers and reusable role middleware. Some production workflows still code roles and tenant scoping independently. The public marketing router crosses the legal-data boundary, reports omit the session object policy, and settings mix a database-backed platform record, legacy migration, environment values and a local file cache. The resulting failure modes matter more than the absence of a layered architecture.

| Module | Responsibility | Coupling and failure mode |
|---|---|---|
| court-session-management | Public landing and authenticated legal and admin screens | Generated hooks and direct fetch split failure and contract handling |
| api-server | Express routes, provider integrations and job coordination | Large Supabase, Postgres, Settings and Super Admin modules combine policy, business logic and persistence |
| api-spec, api-zod, api-client-react | Orval API schema, validation and React clients | Endpoint catalogue exceeds generated contract |
| db and scripts/migrations | Drizzle definition and SQL migration history | Runtime Supabase schema has an external baseline |
| mockup-sandbox | Design previews | Vercel declares a separate service. Production necessity is unverified |
| api | Vercel CJS bundles | Build overwrites tracked generated handlers. Both outputs differed byte-for-byte from the tracked artifacts in the initial isolated build |
| Vercel and standalone Express | SPA and API hosting and schedules | Route ownership and reminder timing differ. Root copy-dist checks existing root dist before the freshly built frontend (scripts/copy-dist.js:4–21) |

The database, service credential and upstream communication providers are central dependencies. Preserve the monorepo and domain routers. Consolidate authorization, release ownership and schema history incrementally. A complete import-cycle analysis and deployment parity verification remain open.

## Extraction boundaries

- Keep Express routers as transport adapters. Pull shared parent authorization into the existing record-access module and make office scope an explicit input, with separate policy decisions for aggregate and admin operations.
- In postgres.service.ts, report persistence (1333–1549), attachments (3174–3441) and cases (3781 onward) already have identifiable method clusters. Extract a single cluster alongside its integration tests, preserving legacy decoding and test-store behavior.
- In supabase.service.ts, identity and quota (779 onward), payments (2490 onward) and account provisioning (3715 onward) have separate failure modes. Keep one Supabase client factory and move domain policies behind its existing interface as callers migrate.
- In super-admin.tsx, separate the integration, payment and broadcast sections by feature-specific typed view model after contract errors are resolved. Preserve the existing layout and routes. Avoid broad reorganization before regression coverage.
- Shared settings needs explicit ownership before extraction. Tenant-owned credentials and platform configuration must not share a write contract.
