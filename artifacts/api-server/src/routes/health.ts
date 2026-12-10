import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";

import { env } from "../config/env";
import { getSupabaseClient } from "../services/supabase.service";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

router.get("/readyz", async (_req, res) => {
  res.set("Cache-Control", "no-store");
  const database = getSupabaseClient();
  if (database) {
    try {
      const signal = AbortSignal.timeout(1500);
      const requirements = [
        [env.supabaseTableName, "id,role,status"],
        ["sessions", "id,office_id"],
        ["cases", "id,office_id"],
        ["reports", "session_id,office_id"],
        ["attachments", "id,office_id"],
      ] as const;
      const probes = await Promise.all(requirements.map(([table, columns]) =>
        database.from(table).select(columns, { head: true }).limit(0).abortSignal(signal),
      ));
      if (!probes.some(({ error }) => error)) {
        res.json({ status: "ready" });
        return;
      }
    } catch {
      // Keep provider and schema details private.
    }
  }
  res.status(503).json({ status: "unavailable" });
});

export default router;
