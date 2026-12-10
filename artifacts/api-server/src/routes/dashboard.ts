import { Router, type IRouter } from "express";
import { z } from "zod";
import { GetDashboardStatsResponse } from "@workspace/api-zod";
import { getDashboardStats, getDashboardChartsData } from "../services/session.service";
import { logger } from "../lib/logger";
import { attachAuthUser, requireOfficeContext } from "../middlewares/auth.middleware";

const DashboardQuerySchema = z.object({
  scope: z.string().optional(),
});

const router: IRouter = Router();

router.get("/dashboard/stats", attachAuthUser, requireOfficeContext, async (req, res) => {
  const queryResult = DashboardQuerySchema.safeParse(req.query);
  if (!queryResult.success) {
    res.status(400).json({ error: "معايير لوحة التحكم غير صالحة." });
    return;
  }
  try {
    const actor = req.authUser;
    if (!actor?.officeId || !actor.userId || (actor.role !== "admin" && actor.role !== "staff")) {
      res.sendStatus(403);
      return;
    }
    const officeId = actor.officeId;
    const personalActor = actor.role === "staff" || queryResult.data.scope === "personal"
      ? { ...actor, role: "staff" }
      : undefined;
    const stats = await getDashboardStats(officeId, personalActor);
    const data = GetDashboardStatsResponse.parse(stats);
    res.json(data);
  } catch {
    logger.error("Failed to load dashboard stats");
    res.status(500).json({ error: "فشل تحميل إحصائيات لوحة التحكم." });
  }
});

router.get("/dashboard/charts", attachAuthUser, requireOfficeContext, async (req, res) => {
  const queryResult = DashboardQuerySchema.safeParse(req.query);
  if (!queryResult.success) {
    res.status(400).json({ error: "معايير مخططات لوحة التحكم غير صالحة." });
    return;
  }
  try {
    const actor = req.authUser;
    if (!actor?.officeId || !actor.userId || (actor.role !== "admin" && actor.role !== "staff")) {
      res.sendStatus(403);
      return;
    }
    const officeId = actor.officeId;
    const personalActor = actor.role === "staff" || queryResult.data.scope === "personal"
      ? { ...actor, role: "staff" }
      : undefined;
    const chartsData = await getDashboardChartsData(officeId, personalActor, actor.role === "admin" && !personalActor);
    res.json(chartsData);
  } catch {
    logger.error("Failed to load dashboard charts data");
    res.status(500).json({ error: "فشل تحميل بيانات المخططات البيانية." });
  }
});

export default router;
