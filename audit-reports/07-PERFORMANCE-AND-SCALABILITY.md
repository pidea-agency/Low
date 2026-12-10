# Performance and scalability

The isolated production-mode frontend build emitted roughly 4.5 MiB of assets on disk. The largest files by allocated disk size were the report route (~1,000 KiB), platform admin (~964 KiB), entry script (~868 KiB) and global CSS (~196 KiB). Esbuild reported 32.4 MB each for the API server entry and Vercel handler. These are build outputs. Compressed transfer, parse time, latency and cold starts remain unmeasured.

Route splitting in App.tsx:20–43 limits loading of feature chunks before navigation. The report's PDF library and platform-admin interface warrant attribution with a bundle analyzer. Measure before changing dependencies. SPA rendering avoids server hydration but initial app JS still blocks interaction.

P01 is evidenced in query shape, and public exact counts in landing.ts:31–44 can scale with full table size. The notification dropdown polls every 30 seconds (notifications-dropdown.tsx:73), and auth and subscription checks share a short-lived account cache. Production row counts, index plans, service connection pressure, fan-out, browser waterfall and LCP/INP/CLS remain unverified. Exercise high-volume synthetic offices after pagination, with fixed query budgets and measured load.
