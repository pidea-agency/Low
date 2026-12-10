import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import router from "./routes";
import { logger } from "./lib/logger";
import { env, isSupabaseConfigured, isFrontendUrlConfigured } from "./config/env";
import { refreshSettingsFromSupabase } from "./config/settings-store";

// Startup check: Fail loudly if FRONTEND_URL and APP_URL are missing (outside tests)
if (!isFrontendUrlConfigured() && process.env.NODE_ENV !== "test") {
  logger.fatal("FATAL: FRONTEND_URL is not set — all outgoing links will be broken");
  throw new Error("FRONTEND_URL is not set — all outgoing links will be broken");
}

// Startup check: Fail loudly if Supabase credentials are missing (outside tests)
if (!isSupabaseConfigured() && process.env.NODE_ENV !== "test") {
  logger.fatal("FATAL: Database is not configured. Both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required.");
  throw new Error("FATAL: Database is not configured. Both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required.");
}

// Both deployment entry points import this app.
const sessionSecret = env.sessionSecret;
if (process.env.NODE_ENV !== "test") {
  const settingsKey = process.env.SETTINGS_ENCRYPTION_KEY?.trim();
  if (!settingsKey || settingsKey === sessionSecret) {
    throw new Error("SETTINGS_ENCRYPTION_KEY must be configured separately from SESSION_SECRET.");
  }
}

// Pre-load runtime settings from Supabase platform_settings into memory cache
void refreshSettingsFromSupabase().catch((err) => {
  logger.warn({ err }, "Initial settings sync from Supabase encountered error, falling back to disk/env");
});

// ESM and CJS safe directory resolution
const currentFilename = typeof __filename !== "undefined" ? __filename : (typeof import.meta !== "undefined" && import.meta.url ? fileURLToPath(import.meta.url) : process.cwd());
const currentDirname = typeof __dirname !== "undefined" ? __dirname : path.dirname(currentFilename);

const app: Express = express();

// Trust the first proxy (Render/Vercel edge)
app.set("trust proxy", 1);

const pinoHttpMiddleware: any = (pinoHttp as any).default || pinoHttp;

app.use(
  pinoHttpMiddleware({
    logger,
    serializers: {
      req(req: any) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0].replace(/\/auth\/activate\/[^/]+/gi, "/auth/activate/[redacted]"),
        };
      },
      res(res: any) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
const trustedOrigins = new Set(
  [process.env.FRONTEND_URL, process.env.APP_URL, ...(process.env.TRUSTED_WEB_ORIGINS ?? "").split(",")]
    .flatMap((value) => {
      try {
        const url = new URL(value?.trim() ?? "");
        return url.protocol === "https:" || url.protocol === "http:" ? [url.origin] : [];
      } catch {
        return [];
      }
    }),
);
app.use(cors({
  credentials: true,
  origin: (origin, callback) => callback(null, Boolean(origin && trustedOrigins.has(origin))),
}));
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  const site = req.get("sec-fetch-site");
  const disallowedOrigin = origin && !trustedOrigins.has(origin) && site !== "same-origin";
  const missingCrossSiteOrigin = !origin && (site === "cross-site" || site === "same-site");
  if (disallowedOrigin || missingCrossSiteOrigin) {
    res.status(403).json({ error: "Request origin is not allowed", code: "ORIGIN_DENIED" });
    return;
  }
  next();
});
// Handle Vercel Serverless Function pre-parsed body and pre-populated cookies
app.use((req, _res, next) => {
  if (req.body && typeof req.body === "object" && !(req as any)._body) {
    (req as any)._body = true;
  }
  // Ensure req.secret is always set for signed cookies (Vercel edge doesn't set it)
  (req as any).secret = sessionSecret;
  if (req.cookies && !req.signedCookies) {
    delete (req as any).cookies;
  }
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(sessionSecret));

// Mount API routes under /api and root (to handle both rewritten and direct paths)
app.use("/api", router);
app.use(router);

// Serve static frontend files in production / standalone server (Render)
const possibleDistPaths = [
  path.resolve(process.cwd(), "dist"),
  path.resolve(process.cwd(), "artifacts/court-session-management/dist"),
  path.resolve(currentDirname, "../../court-session-management/dist"),
  path.resolve(currentDirname, "../dist"),
  path.resolve(currentDirname, "../../dist"),
];

const distPath = possibleDistPaths.find((p) => {
  try {
    return fs.existsSync(path.join(p, "index.html"));
  } catch {
    return false;
  }
});

if (distPath) {
  logger.info(`[Server] Serving static frontend from: ${distPath}`);
  app.use(express.static(distPath));
  // SPA fallback — return index.html for all non-API routes
  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// Global Express error handler — ensures JSON responses instead of default HTML 500
app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error({ method: req.method }, "Express request error");
  if (
    err?.statusCode === 503 ||
    err?.code === "DATABASE_UNAVAILABLE" ||
    err?.name === "DatabaseUnavailableError" ||
    String(err?.message || "").includes("قاعدة البيانات غير متصلة")
  ) {
    res.status(503).json({
      error: "قاعدة البيانات غير متصلة حالياً",
      code: "DATABASE_UNAVAILABLE",
    });
    return;
  }
  const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : "Invalid request",
  });
});

export default app;
