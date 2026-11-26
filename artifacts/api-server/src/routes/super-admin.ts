import { Router, type IRouter } from "express";
import { google } from "googleapis";
import { z } from "zod";
import { validatePassword } from "@workspace/api-zod";

const SetupFirstSuperAdminSchema = z.object({
  username: z.string().trim().min(1, "اسم المستخدم مطلوب."),
  password: z.string().min(1, "كلمة المرور مطلوبة."),
  email: z.string().optional(),
  display_name: z.string().optional(),
});

const UpdatePlatformSettingsSchema = z.record(z.any());

const PlanSchema = z.object({
  name: z.string().optional(),
  slug: z.string().optional(),
  ai_quota_limit: z.number().optional(),
  price: z.string().nullable().optional(),
  features: z.record(z.any()).optional(),
}).passthrough();

const CreateAdminSchema = z.object({
  username: z.string().trim().min(1, "اسم المستخدم مطلوب."),
  password: z.string().optional(),
  display_name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  plan_slug: z.string().optional(),
  planSlug: z.string().optional(),
  subscription_expires_at: z.string().optional(),
  subscriptionExpiresAt: z.string().optional(),
  ai_quota_limit: z.number().optional(),
  aiQuotaLimit: z.number().optional(),
}).passthrough();

const UpdateAdminSchema = z.object({
  password: z.string().optional(),
  display_name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  plan_slug: z.string().optional(),
  planSlug: z.string().optional(),
  subscription_expires_at: z.string().optional(),
  subscriptionExpiresAt: z.string().optional(),
  ai_quota_limit: z.number().optional(),
  aiQuotaLimit: z.number().optional(),
  status: z.enum(["active", "suspended"]).optional(),
}).passthrough();

const ExtendAdminSchema = z.object({
  days: z.number().optional(),
  months: z.number().optional(),
  years: z.number().optional(),
}).passthrough();

const ToggleAdminStatusSchema = z.object({
  status: z.enum(["active", "suspended"]).optional(),
}).passthrough();

const LinkMemberSchema = z.object({
  memberId: z.string().optional(),
  member_id: z.string().optional(),
  adminId: z.string().optional(),
  admin_id: z.string().optional(),
}).passthrough();

const CreatePaymentSchema = z.object({
  office_id: z.string().optional(),
  officeId: z.string().optional(),
  amount: z.union([z.number(), z.string()]).optional(),
  payment_method: z.string().optional(),
  paymentMethod: z.string().optional(),
  reference_number: z.string().optional(),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
}).passthrough();

const UpdatePaymentSchema = z.object({
  status: z.string().optional(),
  notes: z.string().optional(),
}).passthrough();
import { attachAuthUser, requireSuperAdmin } from "../middlewares/auth.middleware";
import {
  listSupabaseAdmins,
  createSupabaseAdmin,
  updateSupabaseAdmin,
  deleteSupabaseAdmin,
  toggleAdminStatus,
  resetAdminAiUsage,
  listUnlinkedMembers,
  linkMemberToAdmin,
  setupFirstSuperAdmin,
  listSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  getOfficeFeatures,
  getSuperAdminOverview,
  recordAuditLog,
  listAuditLogs,
  getPlatformSettings,
  updatePlatformSettings,
  createPayment,
  updatePayment,
  listPayments,
  getPaymentById,
  listSuperAdminUsers,
  getSuperAdminReportsOverview,
  getSupabaseClient,
} from "../services/supabase.service";
import { env, isSupabaseConfigured } from "../config/env";
import { logger } from "../lib/logger";
import { dispatchEventNotification } from "../services/notification-template.service";
import { createNotification } from "../services/postgres.service";
import { ensureSettingsLoaded, getSettings, saveSettings } from "../config/settings-store";
import { WhatsappReminderChannel } from "../services/reminder/channels/whatsappChannel";

const router: IRouter = Router();

/**
 * POST /api/super-admin/setup-first
 * Allows seeding the initial super admin account once, only if no super admin exists in the system.
 */
router.post("/super-admin/setup-first", async (req, res) => {
  try {
    const parseResult = SetupFirstSuperAdminSchema.safeParse(req.body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.errors[0]?.message || "اسم المستخدم وكلمة المرور مطلوبان.";
      res.status(400).json({ error: errorMsg });
      return;
    }
    const { username, password, email, display_name } = req.body;
    if (!username || !password) {
      res.status(400).json({ error: "اسم المستخدم وكلمة المرور مطلوبان." });
      return;
    }
    const admin = await setupFirstSuperAdmin({
      username,
      password,
      email,
      display_name,
    });
    res.status(201).json(admin);
  } catch (err: any) {
    logger.error({ err }, "Failed in setupFirstSuperAdmin");
    res.status(400).json({ error: err.message || "فشل إعداد حساب المشرف الأول." });
  }
});

// Protect all following routes with Super Admin middleware
router.use("/super-admin", attachAuthUser, requireSuperAdmin);

/**
 * GET /api/super-admin/overview
 * Returns system-wide aggregates for offices, subscriptions, and AI usage.
 */
router.get("/super-admin/overview", async (_req, res) => {
  try {
    const overview = await getSuperAdminOverview();
    res.json(overview);
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch super admin overview");
    res.status(500).json({ error: err.message || "فشل جلب النظرة العامة." });
  }
});

/**
 * GET /api/super-admin/audit-log
 * Paginated list of audit events, optionally filtered by office_id.
 */
router.get("/super-admin/audit-log", async (req, res) => {
  try {
    const office_id = typeof req.query.office_id === "string" ? req.query.office_id : undefined;
    const page = typeof req.query.page === "string" ? parseInt(req.query.page, 10) : undefined;
    const limit = typeof req.query.limit === "string" ? parseInt(req.query.limit, 10) : undefined;

    const result = await listAuditLogs({ office_id, page, limit });
    res.json(result);
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch audit log");
    res.status(500).json({ error: err.message || "فشل جلب سجل الأحداث." });
  }
});

/**
 * GET /api/super-admin/settings
 * Returns global platform configuration.
 */
router.get("/super-admin/settings", async (_req, res) => {
  try {
    const settings = await getPlatformSettings();
    res.json(settings);
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch platform settings");
    res.status(500).json({ error: err.message || "فشل جلب إعدادات المنصة." });
  }
});

/**
 * PATCH /api/super-admin/settings
 * Updates global platform configuration.
 */
router.patch("/super-admin/settings", async (req, res) => {
  try {
    const parseResult = UpdatePlatformSettingsSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات إعدادات المنصة غير صالحة." });
      return;
    }
    const {
      activation_link_expiry_hours,
      new_office_registration_enabled,
      support_contact_email,
      support_contact_phone,
    } = req.body;

    const updated = await updatePlatformSettings({
      activation_link_expiry_hours:
        activation_link_expiry_hours !== undefined
          ? Math.max(1, Number(activation_link_expiry_hours))
          : undefined,
      new_office_registration_enabled:
        new_office_registration_enabled !== undefined
          ? Boolean(new_office_registration_enabled)
          : undefined,
      support_contact_email:
        support_contact_email !== undefined ? String(support_contact_email).trim() : undefined,
      support_contact_phone:
        support_contact_phone !== undefined ? String(support_contact_phone).trim() : undefined,
    });

    // Record audit log
    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "updated_platform_settings",
      details: {
        changes: req.body,
      },
    });

    res.json(updated);
  } catch (err: any) {
    logger.error({ err }, "Failed to update platform settings");
    res.status(400).json({ error: err.message || "فشل تحديث إعدادات المنصة." });
  }
});

/**
 * POST /api/super-admin/test-db-connection
 * Tests live connectivity to Supabase database and reports status, latency, and table health.
 */
router.post("/super-admin/test-db-connection", async (_req, res) => {
  const startTime = Date.now();
  const client = getSupabaseClient();

  if (!client) {
    res.status(503).json({
      connected: false,
      configured: false,
      latencyMs: 0,
      error: "قاعدة البيانات غير متصلة حالياً. لم يتم ضبط إعدادات الاتصال بـ Supabase.",
      message: "تعذر الاتصال بقاعدة البيانات.",
    });
    return;
  }

  try {
    const tableName = env.supabaseTableName || "app_users";
    const { count, error } = await client
      .from(tableName)
      .select("id", { count: "exact", head: true })
      .limit(1);

    const latencyMs = Date.now() - startTime;

    if (error) {
      res.status(500).json({
        connected: false,
        configured: true,
        latencyMs,
        error: `فشل الاستعلام من قاعدة البيانات: ${error.message} (رمز الخطأ: ${error.code || "unknown"})`,
        message: "تم الوصول إلى الخادم لكن حدث خطأ أثناء تنفيذ الاستعلام.",
      });
      return;
    }

    const host = env.supabaseUrl ? new URL(env.supabaseUrl).hostname : "Supabase";

    res.json({
      connected: true,
      configured: true,
      latencyMs,
      host,
      tableName,
      userCount: count ?? 0,
      message: `الاتصال بقاعدة البيانات (${host}) نشط وسليم تماماً!`,
    });
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;
    logger.error({ err }, "Super Admin test-db-connection failed");
    res.status(500).json({
      connected: false,
      configured: true,
      latencyMs,
      error: err?.message || "تعذر إتمام الاتصال بقاعدة البيانات.",
      message: "حدث خطأ غير متوقع أثناء فحص الاتصال.",
    });
  }
});

/**
 * GET /api/super-admin/plans
 * Returns all subscription plans with office counts.
 */
router.get("/super-admin/plans", async (_req, res) => {
  try {
    const plans = await listSubscriptionPlans();
    res.json({ plans });
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch subscription plans");
    res.status(500).json({ error: err.message || "فشل جلب باقات الاشتراك." });
  }
});

/**
 * POST /api/super-admin/plans
 * Creates a new subscription plan with feature flags and default quota.
 */
router.post("/super-admin/plans", async (req, res) => {
  try {
    const parseResult = PlanSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات الباقة غير صالحة." });
      return;
    }
    const { name, slug, ai_quota_limit, price, features } = req.body;
    if (!name || typeof name !== "string" || !name.trim()) {
      res.status(400).json({ error: "اسم الباقة مطلوب." });
      return;
    }
    if (!slug || typeof slug !== "string" || !slug.trim()) {
      res.status(400).json({ error: "معرف الباقة (Slug) مطلوب." });
      return;
    }

    const plan = await createSubscriptionPlan({
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      ai_quota_limit: ai_quota_limit !== undefined ? Number(ai_quota_limit) : 100,
      price: typeof price === "string" ? price.trim() : "",
      features: typeof features === "object" && features !== null ? features : {},
    });

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "created_plan",
      details: {
        plan_id: plan.id,
        name: plan.name,
        slug: plan.slug,
      },
    });

    res.status(201).json(plan);
  } catch (err: any) {
    logger.error({ err }, "Failed to create subscription plan");
    res.status(400).json({ error: err.message || "فشل إنشاء باقة الاشتراك." });
  }
});

/**
 * PATCH /api/super-admin/plans/:id
 * Updates an existing subscription plan.
 */
router.patch("/super-admin/plans/:id", async (req, res) => {
  try {
    const parseResult = PlanSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات تحديث الباقة غير صالحة." });
      return;
    }
    const id = String(req.params.id);
    const { name, slug, ai_quota_limit, price, features } = req.body;

    const plan = await updateSubscriptionPlan(id, {
      name,
      slug,
      ai_quota_limit: ai_quota_limit !== undefined ? Number(ai_quota_limit) : undefined,
      price,
      features,
    });

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "updated_plan",
      details: {
        plan_id: id,
        changes: req.body,
      },
    });

    res.json(plan);
  } catch (err: any) {
    logger.error({ err, id: req.params.id }, "Failed to update subscription plan");
    res.status(400).json({ error: err.message || "فشل تعديل باقة الاشتراك." });
  }
});

/**
 * DELETE /api/super-admin/plans/:id
 * Deletes a plan only if no office is currently assigned to it.
 */
router.delete("/super-admin/plans/:id", async (req, res) => {
  try {
    const id = String(req.params.id);
    await deleteSubscriptionPlan(id);

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "deleted_plan",
      details: {
        plan_id: id,
      },
    });

    res.status(200).json({ success: true, message: "تم حذف باقة الاشتراك بنجاح." });
  } catch (err: any) {
    logger.error({ err, id: req.params.id }, "Failed to delete subscription plan");
    res.status(400).json({ error: err.message || "فشل حذف باقة الاشتراك." });
  }
});

/**
 * GET /api/super-admin/office-features/:officeId
 * Resolves the effective plan, features, and quotas for a given office.
 */
router.get("/super-admin/office-features/:officeId", async (req, res) => {
  try {
    const officeId = String(req.params.officeId);
    const resolved = await getOfficeFeatures(officeId);
    res.json(resolved);
  } catch (err: any) {
    logger.error({ err, officeId: req.params.officeId }, "Failed to resolve office features");
    res.status(500).json({ error: err.message || "فشل جلب ميزات المكتب." });
  }
});

/**
 * GET /api/super-admin/admins
 * Returns all office admins with their subscription details and member counts.
 */
router.get("/super-admin/admins", async (_req, res) => {
  try {
    const admins = await listSupabaseAdmins();
    res.json({
      isSupabaseConfigured: isSupabaseConfigured(),
      admins,
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch office admins");
    res.status(500).json({
      error: err.message || "فشل جلب قائمة المكاتب.",
      admins: [],
    });
  }
});

/**
 * POST /api/super-admin/admins
 * Creates a new Office Admin (Buyer) account with subscription and quota settings.
 */
router.post("/super-admin/admins", async (req, res) => {
  try {
    const parseResult = CreateAdminSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات مدير المكتب غير صالحة." });
      return;
    }
    const {
      username,
      password,
      office_name,
      email,
      display_name,
      phone,
      plan_id,
      plan_tier,
      billing_cycle,
      subscription_end_date,
      subscription_notes,
      ai_quota_limit,
      ai_quota_limit_override,
      commercial_registration_number,
      commercialRegistrationNumber,
      billing_contact_name,
      billingContactName,
      billing_contact_phone,
      billingContactPhone,
      billing_contact_email,
      billingContactEmail,
      office_address,
      officeAddress,
    } = req.body;

    if (!username || !password || !office_name) {
      res.status(400).json({ error: "اسم المستخدم، كلمة المرور، واسم المكتب جميعها مطلوبة." });
      return;
    }

    const passwordValidation = validatePassword(password, { username, email });
    if (!passwordValidation.isValid) {
      res.status(400).json({ error: passwordValidation.message, code: passwordValidation.reason });
      return;
    }

    const newAdmin = await createSupabaseAdmin({
      username,
      password,
      office_name,
      email,
      display_name,
      phone,
      plan_id,
      plan_tier,
      billing_cycle,
      subscription_end_date,
      subscription_notes,
      commercial_registration_number: commercial_registration_number?.trim() || commercialRegistrationNumber?.trim() || null,
      billing_contact_name: billing_contact_name?.trim() || billingContactName?.trim() || null,
      billing_contact_phone: billing_contact_phone?.trim() || billingContactPhone?.trim() || null,
      billing_contact_email: billing_contact_email?.trim() || billingContactEmail?.trim() || null,
      office_address: office_address?.trim() || officeAddress?.trim() || null,
      ai_quota_limit: ai_quota_limit !== undefined ? Number(ai_quota_limit) : undefined,
      ai_quota_limit_override:
        ai_quota_limit_override !== undefined && ai_quota_limit_override !== null
          ? Number(ai_quota_limit_override)
          : undefined,
    });

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "created_office",
      target_office_id: newAdmin.id,
      details: {
        office_name: newAdmin.office_name,
        username: newAdmin.username,
        plan_tier: newAdmin.plan_tier,
        plan_id: newAdmin.plan_id,
      },
    });

    res.status(201).json(newAdmin);
  } catch (err: any) {
    logger.error({ err }, "Failed to create office admin");
    res.status(400).json({ error: err.message || "فشل إنشاء حساب مدير المكتب." });
  }
});

/**
 * PATCH /api/super-admin/admins/:id
 * Updates an office admin's subscription, plan, status, notes or quota.
 */
router.patch("/super-admin/admins/:id", async (req, res) => {
  try {
    const parseResult = UpdateAdminSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات تحديث المكتب غير صالحة." });
      return;
    }
    const id = String(req.params.id);
    const {
      password,
      office_name,
      display_name,
      email,
      phone,
      status,
      plan_id,
      plan_tier,
      billing_cycle,
      subscription_end_date,
      subscription_notes,
      ai_quota_limit,
      ai_quota_limit_override,
      ai_usage_count,
      commercial_registration_number,
      commercialRegistrationNumber,
      billing_contact_name,
      billingContactName,
      billing_contact_phone,
      billingContactPhone,
      billing_contact_email,
      billingContactEmail,
      office_address,
      officeAddress,
    } = req.body;

    if (password !== undefined && typeof password === "string" && password.trim() !== "") {
      const passwordValidation = validatePassword(password, { email });
      if (!passwordValidation.isValid) {
        res.status(400).json({ error: passwordValidation.message, code: passwordValidation.reason });
        return;
      }
    }

    const updated = await updateSupabaseAdmin(id, {
      password,
      office_name,
      display_name,
      email,
      phone,
      status,
      plan_id,
      plan_tier,
      billing_cycle,
      subscription_end_date,
      subscription_notes,
      commercial_registration_number: commercial_registration_number !== undefined ? commercial_registration_number : commercialRegistrationNumber,
      billing_contact_name: billing_contact_name !== undefined ? billing_contact_name : billingContactName,
      billing_contact_phone: billing_contact_phone !== undefined ? billing_contact_phone : billingContactPhone,
      billing_contact_email: billing_contact_email !== undefined ? billing_contact_email : billingContactEmail,
      office_address: office_address !== undefined ? office_address : officeAddress,
      ai_quota_limit: ai_quota_limit !== undefined ? Number(ai_quota_limit) : undefined,
      ai_quota_limit_override:
        ai_quota_limit_override !== undefined
          ? ai_quota_limit_override === null
            ? null
            : Number(ai_quota_limit_override)
          : undefined,
      ai_usage_count: ai_usage_count !== undefined ? Number(ai_usage_count) : undefined,
    });

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "updated_office",
      target_office_id: id,
      details: {
        office_name: updated.office_name,
        changes: req.body,
      },
    });

    res.json(updated);
  } catch (err: any) {
    logger.error({ err, id: req.params.id }, "Failed to update office admin");
    res.status(400).json({ error: err.message || "فشل تعديل بيانات المكتب." });
  }
});

/**
 * POST /api/super-admin/admins/:id/extend
 * Fast subscription extension (+1 month or +1 year).
 */
router.post("/super-admin/admins/:id/extend", async (req, res) => {
  try {
    const parseResult = ExtendAdminSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات تمديد الاشتراك غير صالحة." });
      return;
    }
    const id = String(req.params.id);
    const { period } = req.body; // '1m' | '1y'

    const admins = await listSupabaseAdmins();
    const admin = admins.find((a) => a.id === id);
    if (!admin) {
      res.status(404).json({ error: "المكتب غير موجود." });
      return;
    }

    // Determine base date (either current expiry if in future, or now)
    const now = new Date();
    let baseDate = now;
    if (admin.subscription_end_date) {
      const existing = new Date(admin.subscription_end_date);
      if (existing > now) {
        baseDate = existing;
      }
    }

    const newDate = new Date(baseDate);
    if (period === "1m") {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }

    const updated = await updateSupabaseAdmin(id, {
      subscription_end_date: newDate.toISOString(),
      status: "active", // Automatically reactivate if suspended
    });

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "extended_subscription",
      target_office_id: id,
      details: {
        office_name: updated.office_name,
        period,
        subscription_end_date: updated.subscription_end_date,
      },
    });

    res.json(updated);
  } catch (err: any) {
    logger.error({ err, id: req.params.id }, "Failed to extend subscription");
    res.status(400).json({ error: err.message || "فشل تمديد الاشتراك." });
  }
});

/**
 * POST /api/super-admin/admins/:id/toggle-status
 * Suspends or reactivates an office admin (and revokes sessions).
 */
router.post("/super-admin/admins/:id/toggle-status", async (req, res) => {
  try {
    const parseResult = ToggleAdminStatusSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "حالة المكتب غير صالحة." });
      return;
    }
    const id = String(req.params.id);
    const { status } = req.body;
    const updated = await toggleAdminStatus(id, status);

    if (status === "suspended") {
      dispatchEventNotification({
        officeId: id,
        eventType: "subscription_suspended",
        recipientUserId: id,
        recipientPhone: updated.phone || null,
        placeholderData: {
          platformName: "منصة رَسَند",
          officeName: updated.office_name || "مكتب المحاماة",
          reason: "تم تعليق الاشتراك بواسطة إدارة المنصة",
        },
        relatedRecordType: "subscription",
        relatedRecordId: id,
      }).catch((e) => logger.warn({ e, id }, "Failed to dispatch subscription_suspended notification"));
    }

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: status === "suspended" ? "suspended_office" : "activated_office",
      target_office_id: id,
      details: {
        office_name: updated.office_name,
        new_status: status,
      },
    });

    res.json(updated);
  } catch (err: any) {
    logger.error({ err, id: req.params.id }, "Failed to toggle office admin status");
    res.status(400).json({ error: err.message || "فشل تغيير حالة المكتب." });
  }
});

/**
 * POST /api/super-admin/admins/:id/reset-ai-usage
 * Resets an office's AI usage counter to 0.
 */
router.post("/super-admin/admins/:id/reset-ai-usage", async (req, res) => {
  try {
    const id = String(req.params.id);
    const updated = await resetAdminAiUsage(id);

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "reset_ai_usage",
      target_office_id: id,
      details: {
        office_name: updated.office_name,
      },
    });

    res.json(updated);
  } catch (err: any) {
    logger.error({ err, id: req.params.id }, "Failed to reset office AI usage");
    res.status(400).json({ error: err.message || "فشل تصفير استهلاك الذكاء الاصطناعي للمكتب." });
  }
});

/**
 * DELETE /api/super-admin/admins/:id
 * Deletes an office admin account and handles unlinking linked staff members.
 */
router.delete("/super-admin/admins/:id", async (req, res) => {
  try {
    const id = String(req.params.id);
    await deleteSupabaseAdmin(id);

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "deleted_office",
      target_office_id: id,
      details: {
        office_id: id,
      },
    });

    res.status(204).send();
  } catch (err: any) {
    logger.error({ err, id: req.params.id }, "Failed to delete office admin");
    res.status(400).json({ error: err.message || "فشل حذف حساب المكتب." });
  }
});

/**
 * GET /api/super-admin/unlinked-members
 * Lists staff members who have no linked office admin.
 */
router.get("/super-admin/unlinked-members", async (_req, res) => {
  try {
    const unlinked = await listUnlinkedMembers();
    res.json({ unlinked });
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch unlinked members");
    res.status(500).json({ error: err.message || "فشل جلب الأعضاء غير المرتبطين." });
  }
});

/**
 * POST /api/super-admin/link-member
 * Links an unlinked staff member to a designated office admin.
 */
router.post("/super-admin/link-member", async (req, res) => {
  try {
    const parseResult = LinkMemberSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات ربط العضو غير صالحة." });
      return;
    }
    const { memberId, adminId } = req.body;
    if (!memberId || !adminId) {
      res.status(400).json({ error: "معرف العضو ومعرف مدير المكتب مطلوبان." });
      return;
    }
    const linked = await linkMemberToAdmin(memberId, adminId);

    await recordAuditLog({
      actor_id: (req as any).user?.id,
      actor_username: (req as any).user?.username,
      action: "linked_member",
      target_office_id: adminId,
      details: {
        member_id: memberId,
        admin_id: adminId,
      },
    });

    res.json({ success: true, member: linked });
  } catch (err: any) {
    logger.error({ err }, "Failed to link member to admin");
    res.status(400).json({ error: err.message || "فشل ربط العضو بالمكتب." });
  }
});

/**
 * GET /api/super-admin/users
 * Lists all users across all offices (office admins, staff/lawyers, super admins) with office association.
 */
router.get("/super-admin/users", async (_req, res) => {
  try {
    const users = await listSuperAdminUsers();
    res.json(users);
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch super admin users");
    res.status(500).json({ error: err.message || "فشل جلب قائمة المستخدمين." });
  }
});

/**
 * GET /api/super-admin/payments
 * Lists manual payment records, optionally filterable by office_id and status.
 */
router.get("/super-admin/payments", async (req, res) => {
  try {
    const office_id = typeof req.query.office_id === "string" ? req.query.office_id.trim() : undefined;
    const status = typeof req.query.status === "string" ? req.query.status.trim() : undefined;
    const payments = await listPayments({ office_id, status });
    res.json(payments);
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch payments");
    res.status(500).json({ error: err.message || "فشل جلب قائمة المدفوعات." });
  }
});

/**
 * POST /api/super-admin/payments
 * Manually records a payment for an office and writes an audit log entry.
 */
router.post("/super-admin/payments", async (req, res) => {
  try {
    const parseResult = CreatePaymentSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات الدفعة غير صالحة." });
      return;
    }
    const { office_id, amount, currency, payment_date, method, status, notes } = req.body;
    if (!office_id) {
      res.status(400).json({ error: "معرف المكتب مطلوب." });
      return;
    }
    if (amount === undefined || amount === null || isNaN(Number(amount)) || Number(amount) <= 0) {
      res.status(400).json({ error: "المبلغ غير صالح." });
      return;
    }

    const recorded_by = (req as any).user?.id || req.authUser?.userId || null;
    const payment = await createPayment({
      office_id,
      amount: Number(amount),
      currency,
      payment_date,
      method,
      status,
      notes,
      recorded_by,
    });

    dispatchEventNotification({
      officeId: office_id,
      eventType: "payment_recorded",
      recipientUserId: office_id,
      placeholderData: {
        amount: String(payment.amount),
        currency: payment.currency || "SAR",
        reference: payment.id,
        paymentDate: payment.payment_date || new Date().toISOString().split("T")[0],
        method: payment.method || "تحويل بنكي",
      },
      relatedRecordType: "payment",
      relatedRecordId: payment.id,
    }).catch((e) => logger.warn({ e, office_id }, "Failed to dispatch payment_recorded notification"));

    await recordAuditLog({
      actor_id: (req as any).user?.id || req.authUser?.userId || "super_admin",
      actor_username: (req as any).user?.username || req.authUser?.username || "مشرف المنصة",
      action: "create_payment",
      target_office_id: office_id,
      details: {
        payment_id: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        method: payment.method,
        payment_date: payment.payment_date,
      },
    });

    res.status(201).json(payment);
  } catch (err: any) {
    logger.error({ err }, "Failed to create payment");
    res.status(500).json({ error: err.message || "فشل تسجيل الدفعة." });
  }
});

/**
 * PATCH /api/super-admin/payments/:id
 * Updates payment status and/or notes and records an audit log.
 */
router.patch("/super-admin/payments/:id", async (req, res) => {
  try {
    const parseResult = UpdatePaymentSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "بيانات تحديث الدفعة غير صالحة." });
      return;
    }
    const id = req.params.id;
    const { status, notes, amount, method, payment_date } = req.body;

    const updated = await updatePayment(id, {
      status,
      notes,
      amount: amount !== undefined ? Number(amount) : undefined,
      method,
      payment_date,
    });

    if (!updated) {
      res.status(404).json({ error: "سجل الدفعة غير موجود." });
      return;
    }

    await recordAuditLog({
      actor_id: (req as any).user?.id || req.authUser?.userId || "super_admin",
      actor_username: (req as any).user?.username || req.authUser?.username || "مشرف المنصة",
      action: "update_payment",
      target_office_id: updated.office_id,
      details: {
        payment_id: id,
        new_status: updated.status,
        notes: updated.notes,
        amount: updated.amount,
      },
    });

    res.json(updated);
  } catch (err: any) {
    logger.error({ err }, "Failed to update payment");
    res.status(500).json({ error: err.message || "فشل تحديث الدفعة." });
  }
});

/**
 * GET /api/super-admin/reports/overview
 * Returns general platform reports: total revenue, active subscriptions, total users, total offices,
 * 6-month monthly revenue trend, and subscription distribution by plan.
 */
router.get("/super-admin/reports/overview", async (_req, res) => {
  try {
    const reports = await getSuperAdminReportsOverview();
    res.json(reports);
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch super admin reports overview");
    res.status(500).json({ error: err.message || "فشل جلب ملخص التقارير." });
  }
});

/**
 * =========================================================================
 * SUPER ADMIN MESSAGING & NOTIFICATION SYSTEM FOR LAW FIRMS / OFFICES
 * =========================================================================
 */

interface SuperAdminMessageTemplate {
  id: string;
  name: string;
  category: 'onboarding' | 'subscriptions' | 'payments' | 'usage' | 'announcements';
  categoryArabic: string;
  title: string;
  body: string;
  channels: { in_app: boolean; whatsapp: boolean };
  placeholders: string[];
}

interface SuperAdminMessageLog {
  id: string;
  sent_at: string;
  title: string;
  body: string;
  target_type: string;
  target_office_name?: string;
  recipients_count: number;
  channels: { in_app: boolean; whatsapp: boolean };
  template_id?: string;
  status: 'sent' | 'failed';
}

const defaultSuperAdminTemplates: SuperAdminMessageTemplate[] = [
  {
    id: 'welcome_office',
    name: 'رسالة ترحيب بانضمام مكتب محاماة جديد',
    category: 'onboarding',
    categoryArabic: 'الترحيب والتفعيل',
    title: 'مرحباً بكم في منصة رَسَند القضائية',
    body: 'أهلاً بكم أستاذ {{adminName}} ومكتب {{officeName}} في منصة رَسَند لإدارة المكاتب القانونية. تم تفعيل اشتراككم في باقة {{planName}} بنجاح. نتمنى لكم تجربة عمل استثنائية ونحن دوماً في خدمتكم عبر الدعم الفني: {{supportPhone}}.',
    channels: { in_app: true, whatsapp: true },
    placeholders: ['officeName', 'adminName', 'planName', 'supportPhone', 'expiryDate'],
  },
  {
    id: 'subscription_expiring_soon',
    name: 'تنبيه: اقتراب انتهاء مدة اشتراك المكتب',
    category: 'subscriptions',
    categoryArabic: 'الاشتراكات والتجديد',
    title: 'تنبيه: اشتراك مكتبكم يوشك على الانتهاء',
    body: 'نود إشعاركم بأن اشتراك مكتب {{officeName}} في باقة {{planName}} سينتهي خلال {{daysRemaining}} يوماً (بتاريخ {{expiryDate}}). يرجى المبادرة بالتجديد لضمان استمرارية الوصول لكافة الخدمات والملفات دون أي انقطاع.',
    channels: { in_app: true, whatsapp: true },
    placeholders: ['officeName', 'planName', 'daysRemaining', 'expiryDate', 'supportPhone'],
  },
  {
    id: 'subscription_renewed',
    name: 'إشعار: تم تجديد اشتراك المكتب بنجاح',
    category: 'subscriptions',
    categoryArabic: 'الاشتراكات والتجديد',
    title: 'تم تجديد الاشتراك بنجاح ✓',
    body: 'تم تجديد اشتراك مكتب {{officeName}} بنجاح في باقة {{planName}}. صلاحية الاشتراك الحالية تمتد حتى تاريخ {{expiryDate}}. شكراً لثقتكم المستمرة بنا.',
    channels: { in_app: true, whatsapp: true },
    placeholders: ['officeName', 'planName', 'expiryDate', 'supportPhone'],
  },
  {
    id: 'subscription_suspended',
    name: 'إشعار: انتهاء وتعليق اشتراك المكتب',
    category: 'subscriptions',
    categoryArabic: 'الاشتراكات والتجديد',
    title: 'إشعار: انتهاء صلاحية الاشتراك وتوقف الخدمات',
    body: 'نلفت انتباهكم إلى أن اشتراك مكتب {{officeName}} قد انتهت صلاحيته وتوقفت الخدمات مؤقتاً. لتجديد الاشتراك واستعادة صلاحيات الوصول، يرجى سداد الرسوم أو التواصل مع إدارة المنصة: {{supportPhone}}.',
    channels: { in_app: true, whatsapp: true },
    placeholders: ['officeName', 'planName', 'supportPhone'],
  },
  {
    id: 'payment_confirmed',
    name: 'إشعار: تأكيد استلام وسداد دفعة مالية',
    category: 'payments',
    categoryArabic: 'المدفوعات والفواتير',
    title: 'تم استلام وتأكيد سداد الدفعة',
    body: 'تم بنجاح تسجيل وتأكيد استلام دفعة مالية بقيمة {{amount}} {{currency}} لمكتب {{officeName}}. شكراً لالتزامكم ونتمنى لكم مزيداً من التوفيق والنجاح.',
    channels: { in_app: true, whatsapp: true },
    placeholders: ['officeName', 'amount', 'currency', 'supportPhone'],
  },
  {
    id: 'ai_quota_warning',
    name: 'تنبيه: اقتراب استهلاك حصة الذكاء الاصطناعي',
    category: 'usage',
    categoryArabic: 'الاستخدام والحصص',
    title: 'تنبيه: استهلاك حصة تحليلات الذكاء الاصطناعي',
    body: 'تنبيه لمكتب {{officeName}}: لقد تم استهلاك معظم حصتكم الشهرية لتحليلات الذكاء الاصطناعي المتاحة لباقة {{planName}}. يمكنكم ترقية الباقة لزيادة الرصيد فوراً.',
    channels: { in_app: true, whatsapp: false },
    placeholders: ['officeName', 'planName', 'supportPhone'],
  },
  {
    id: 'system_announcement',
    name: 'إعلان عام / صيانة وتحديثات المنصة',
    category: 'announcements',
    categoryArabic: 'إعلانات وتحديثات المنصة',
    title: 'إعلان هام من إدارة المنصة',
    body: 'السادة مدراء وأعضاء مكاتب المحاماة، نود إحاطتكم علماً بـ: {{announcementContent}}. شاكرين لكم حسن تعاونكم الدائم.',
    channels: { in_app: true, whatsapp: true },
    placeholders: ['officeName', 'announcementContent', 'supportPhone'],
  },
];

let superAdminTemplatesState: SuperAdminMessageTemplate[] = [...defaultSuperAdminTemplates];
const superAdminMessagesLog: SuperAdminMessageLog[] = [
  {
    id: 'log-seed-1',
    sent_at: new Date(Date.now() - 3600 * 1000 * 24 * 2).toISOString(),
    title: 'مرحباً بكم في منصة رَسَند القضائية',
    body: 'أهلاً بكم في منصة رَسَند لإدارة المكاتب القانونية...',
    target_type: 'all',
    recipients_count: 3,
    channels: { in_app: true, whatsapp: true },
    template_id: 'welcome_office',
    status: 'sent',
  },
];

/**
 * GET /api/super-admin/messages/templates
 */
router.get("/super-admin/messages/templates", async (_req, res) => {
  res.json(superAdminTemplatesState);
});

/**
 * PATCH /api/super-admin/messages/templates/:id
 */
router.patch("/super-admin/messages/templates/:id", async (req, res) => {
  const { id } = req.params;
  const idx = superAdminTemplatesState.findIndex((t) => t.id === id);
  if (idx === -1) {
    res.status(404).json({ error: "القالب غير موجود." });
    return;
  }
  const current = superAdminTemplatesState[idx];
  const updated: SuperAdminMessageTemplate = {
    ...current,
    title: typeof req.body.title === 'string' ? req.body.title : current.title,
    body: typeof req.body.body === 'string' ? req.body.body : current.body,
    channels: req.body.channels ? { ...current.channels, ...req.body.channels } : current.channels,
  };
  superAdminTemplatesState[idx] = updated;

  await recordAuditLog({
    action: 'super_admin_update_message_template',
    actor_id: (req as any).authUser?.userId || 'super_admin',
    details: { template_id: id, name: updated.name },
  });

  res.json(updated);
});

/**
 * POST /api/super-admin/messages/send
 */
router.post("/super-admin/messages/send", async (req, res) => {
  try {
    const {
      targetType = 'all',
      officeId,
      templateId,
      title,
      body,
      channels = { in_app: true, whatsapp: false },
      customPlaceholders = {},
    } = req.body;

    if (!title || !body) {
      res.status(400).json({ error: "عنوان الرسالة ونصها حقول إجبارية." });
      return;
    }

    const allAdmins = await listSupabaseAdmins();
    const settings = await getPlatformSettings();
    const supportPhone = settings.support_contact_phone || "+966500000000";

    let targetAdmins = allAdmins;
    let targetOfficeName: string | undefined = undefined;

    if (targetType === 'specific' && officeId) {
      targetAdmins = allAdmins.filter(
        (a) => a.id === officeId || a.username === officeId
      );
      if (targetAdmins.length > 0) {
        targetOfficeName = targetAdmins[0].office_name || targetAdmins[0].username;
      }
    } else if (targetType === 'active') {
      targetAdmins = allAdmins.filter(
        (a) => a.status !== 'suspended' && (!a.subscription_expires_at || new Date(a.subscription_expires_at) > new Date())
      );
    } else if (targetType === 'expiring') {
      targetAdmins = allAdmins.filter((a) => {
        if (!a.subscription_expires_at) return false;
        const diffDays = Math.ceil((new Date(a.subscription_expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 14;
      });
    } else if (targetType === 'expired') {
      targetAdmins = allAdmins.filter(
        (a) => a.status === 'suspended' || (a.subscription_expires_at && new Date(a.subscription_expires_at) < new Date())
      );
    }

    let dispatchedCount = 0;

    for (const admin of targetAdmins) {
      const officeName = admin.office_name || admin.username || "مكتب المحاماة";
      const adminName = admin.display_name || admin.username || "الأستاذ المحامي";
      const planName = admin.plan_slug || "الأساسية";
      const expiryDate = admin.subscription_expires_at
        ? new Date(admin.subscription_expires_at).toISOString().slice(0, 10)
        : "غير محدد";
      const daysRemaining = admin.subscription_expires_at
        ? Math.max(0, Math.ceil((new Date(admin.subscription_expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
        : 30;

      // Replace dynamic placeholders
      const resolvedTitle = title
        .replace(/{{officeName}}/g, officeName)
        .replace(/{{adminName}}/g, adminName)
        .replace(/{{planName}}/g, planName)
        .replace(/{{expiryDate}}/g, expiryDate)
        .replace(/{{daysRemaining}}/g, String(daysRemaining))
        .replace(/{{supportPhone}}/g, supportPhone);

      const resolvedBody = body
        .replace(/{{officeName}}/g, officeName)
        .replace(/{{adminName}}/g, adminName)
        .replace(/{{planName}}/g, planName)
        .replace(/{{expiryDate}}/g, expiryDate)
        .replace(/{{daysRemaining}}/g, String(daysRemaining))
        .replace(/{{amount}}/g, String(customPlaceholders.amount || "1,500"))
        .replace(/{{currency}}/g, String(customPlaceholders.currency || "ر.س"))
        .replace(/{{announcementContent}}/g, String(customPlaceholders.announcementContent || body))
        .replace(/{{supportPhone}}/g, supportPhone);

      // In-app notification creation
      if (channels.in_app) {
        try {
          await createNotification({
            officeId: admin.id,
            userId: admin.id,
            type: "super_admin_broadcast",
            title: resolvedTitle,
            body: resolvedBody,
          });
          dispatchedCount++;
        } catch (nErr) {
          logger.warn({ nErr, adminId: admin.id }, "Could not write in-app notification for admin");
        }
      } else {
        dispatchedCount++;
      }

      // Direct WhatsApp dispatch via Super Admin's dedicated Green API if configured and selected
      if (channels.whatsapp && admin.phone) {
        try {
          const appSettings = await ensureSettingsLoaded();
          if (appSettings.superAdminWhatsappInstanceId && appSettings.superAdminWhatsappToken) {
            const channel = new WhatsappReminderChannel();
            await channel.sendRaw(resolvedBody, admin.phone, {
              apiUrl: appSettings.superAdminWhatsappApiUrl || "https://api.green-api.com",
              token: appSettings.superAdminWhatsappToken,
              instanceId: appSettings.superAdminWhatsappInstanceId,
            });
            logger.info({ phone: admin.phone, adminId: admin.id }, "Dispatched WhatsApp message via Super Admin dedicated Green API");
          } else {
            logger.warn({ phone: admin.phone }, "Super Admin dedicated Green API not configured; skipped WhatsApp dispatch");
          }
        } catch (waErr) {
          logger.warn({ waErr, phone: admin.phone }, "Failed to send WhatsApp message via Super Admin dedicated Green API");
        }
      }
    }

    const logEntry: SuperAdminMessageLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      sent_at: new Date().toISOString(),
      title,
      body,
      target_type: targetType,
      target_office_name: targetOfficeName,
      recipients_count: dispatchedCount,
      channels,
      template_id: templateId,
      status: 'sent',
    };

    superAdminMessagesLog.unshift(logEntry);

    await recordAuditLog({
      action: 'super_admin_broadcast_dispatched',
      actor_id: (req as any).authUser?.userId || 'super_admin',
      details: {
        target_type: targetType,
        recipients_count: dispatchedCount,
        title,
        channels,
      },
    });

    res.json({
      success: true,
      recipientsCount: dispatchedCount,
      log: logEntry,
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to send super admin broadcast message");
    res.status(500).json({ error: err.message || "فشل إرسال الرسالة للمكاتب." });
  }
});

/**
 * GET /api/super-admin/messages/history
 */
router.get("/super-admin/messages/history", async (_req, res) => {
  res.json(superAdminMessagesLog);
});

/**
 * =========================================================================
 * GREEN API WHATSAPP PLATFORM GATEWAY CONTROLLERS FOR SUPER ADMIN
 * =========================================================================
 */

/**
 * GET /api/super-admin/green-api/settings
 */
router.get("/super-admin/green-api/settings", async (_req, res) => {
  try {
    const s = await ensureSettingsLoaded();
    res.json({
      instanceId: s.superAdminWhatsappInstanceId || "",
      apiUrl: s.superAdminWhatsappApiUrl || "https://api.green-api.com",
      tokenMasked: s.superAdminWhatsappToken ? `${s.superAdminWhatsappToken.slice(0, 4)}••••••••` : "",
      hasToken: !!s.superAdminWhatsappToken,
      whatsappNumber: s.superAdminWhatsappNumber || "",
      connected: !!s.superAdminWhatsappConnected,
      isDedicated: true,
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to fetch Super Admin Green API settings");
    res.status(500).json({ error: err.message || "فشل جلب إعدادات Green API للسوبر أدمن." });
  }
});

/**
 * POST /api/super-admin/green-api/settings
 */
router.post("/super-admin/green-api/settings", async (req, res) => {
  try {
    const { instanceId, token, apiUrl, whatsappNumber } = req.body;
    const current = await ensureSettingsLoaded();

    const patch: Record<string, any> = {};
    if (instanceId !== undefined) patch.superAdminWhatsappInstanceId = String(instanceId).trim();
    if (apiUrl !== undefined) patch.superAdminWhatsappApiUrl = String(apiUrl).trim();
    if (whatsappNumber !== undefined) patch.superAdminWhatsappNumber = String(whatsappNumber).trim();

    // Only update token if not masked
    if (token && !token.includes("•") && !token.includes("*")) {
      patch.superAdminWhatsappToken = String(token).trim();
    }

    const updated = await saveSettings(patch);

    await recordAuditLog({
      action: "super_admin_update_green_api_settings",
      actor_id: (req as any).authUser?.userId || "super_admin",
      details: {
        instanceId: patch.superAdminWhatsappInstanceId || current.superAdminWhatsappInstanceId,
        apiUrl: patch.superAdminWhatsappApiUrl || current.superAdminWhatsappApiUrl,
      },
    });

    res.json({
      success: true,
      message: "تم حفظ إعدادات بوابة Green API المخصصة للسوبر أدمن بنجاح (معزولة عن المكاتب).",
      settings: {
        instanceId: updated.superAdminWhatsappInstanceId || "",
        apiUrl: updated.superAdminWhatsappApiUrl || "https://api.green-api.com",
        tokenMasked: updated.superAdminWhatsappToken ? `${updated.superAdminWhatsappToken.slice(0, 4)}••••••••` : "",
        hasToken: !!updated.superAdminWhatsappToken,
        whatsappNumber: updated.superAdminWhatsappNumber || "",
        connected: !!updated.superAdminWhatsappConnected,
        isDedicated: true,
      },
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to save Super Admin Green API settings");
    res.status(500).json({ error: err.message || "فشل حفظ إعدادات Green API." });
  }
});

/**
 * POST /api/super-admin/green-api/test
 */
router.post("/super-admin/green-api/test", async (req, res) => {
  try {
    const s = await ensureSettingsLoaded();
    const rawInstanceId = req.body?.instanceId !== undefined ? String(req.body.instanceId).trim() : s.superAdminWhatsappInstanceId;
    const rawToken = req.body?.token !== undefined ? String(req.body.token).trim() : s.superAdminWhatsappToken;
    const isMaskedToken = rawToken ? (rawToken.includes("•") || rawToken.includes("*")) : false;
    const token = isMaskedToken ? (s.superAdminWhatsappToken || "") : (rawToken || s.superAdminWhatsappToken || "");
    const instanceId = rawInstanceId || s.superAdminWhatsappInstanceId || "";
    const rawApiUrl = String(req.body?.apiUrl || s.superAdminWhatsappApiUrl || "https://api.green-api.com").trim();

    if (!instanceId || !token) {
      res.status(400).json({
        success: false,
        connected: false,
        error: "يرجى إدخال معرف النسخة (Instance ID) ورمز المصادقة (Token) لبوابة السوبر أدمن أولاً.",
      });
      return;
    }

    const base = (rawApiUrl || "https://api.green-api.com").replace(/\/+$/, "");
    const targetUrl = `${base}/waInstance${instanceId}/getStateInstance/${token}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(targetUrl, {
      method: "GET",
      headers: { "Accept": "application/json" },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errJson = (await response.json().catch(() => ({}))) as Record<string, any>;
      const message = errJson.message || `فشلت المصادقة مع مزود Green API (رمز الخطأ: ${response.status})`;
      res.status(400).json({
        success: false,
        connected: false,
        stateInstance: "unauthorized",
        error: message,
      });
      return;
    }

    const data = (await response.json()) as { stateInstance?: string };
    const state = data?.stateInstance || "unknown";

    if (state === "authorized") {
      let connectedPhone: string | null = null;
      let deviceId: string | null = null;
      try {
        const waRes = await fetch(`${base}/waInstance${instanceId}/getWaSettings/${token}`);
        if (waRes.ok) {
          const waData = (await waRes.json()) as Record<string, any>;
          if (waData?.phone) {
            connectedPhone = String(waData.phone).replace(/\D/g, "");
          }
          if (waData?.deviceId) {
            deviceId = String(waData.deviceId);
          }
        }
      } catch (e) {
        logger.warn({ e }, "Failed to fetch getWaSettings from Super Admin Green API");
      }

      await saveSettings({
        superAdminWhatsappConnected: true,
        superAdminWhatsappNumber: connectedPhone || s.superAdminWhatsappNumber || "966500000000",
        ...(instanceId && token && !isMaskedToken
          ? {
              superAdminWhatsappInstanceId: instanceId,
              superAdminWhatsappToken: token,
              superAdminWhatsappApiUrl: rawApiUrl,
            }
          : {}),
      });

      res.json({
        success: true,
        connected: true,
        stateInstance: "authorized",
        phone: connectedPhone || s.superAdminWhatsappNumber,
        deviceId,
        message: "بوابة Green API المخصصة للسوبر أدمن متصلة وتعمل بنجاح (معزولة عن المكاتب) ✓",
      });
    } else {
      await saveSettings({ superAdminWhatsappConnected: false });
      let message = "المثيل غير مقترن حالياً. يرجى مسح رمز الـ QR لربط الحساب الخاص بالسوبر أدمن.";
      if (state === "notAuthorized") {
        message = "المثيل غير مصرح. يرجى الضغط على زر «عرض رمز QR» ومسحه من تطبيق واتساب بالهاتف.";
      } else if (state === "blocked") {
        message = "حساب الواتساب محظور من مزود الخدمة.";
      } else if (state === "sleepMode") {
        message = "النسخة في وضع السكون. يرجى فتح واتساب على هاتفك لتنشيطها.";
      } else if (state === "starting") {
        message = "جارٍ بدء تشغيل نسخة الواتساب على خوادم Green API...";
      }

      res.json({
        success: false,
        connected: false,
        stateInstance: state,
        message,
      });
    }
  } catch (err: any) {
    logger.error({ err }, "Super Admin Green API test connection failed");
    res.status(500).json({
      success: false,
      connected: false,
      error: err.name === "AbortError"
        ? "انتهت مهلة الاتصال بمزود Green API. تأكد من صحة الرابط والاتصال بالإنترنت."
        : err.message || "فشل الاتصال بـ Green API.",
    });
  }
});

/**
 * POST /api/super-admin/green-api/qr
 */
router.post("/super-admin/green-api/qr", async (req, res) => {
  try {
    const s = await ensureSettingsLoaded();
    const rawInstanceId = String(req.body?.instanceId ?? "").trim();
    const rawToken = String(req.body?.token ?? "").trim();
    const isMaskedToken = rawToken.includes("•") || rawToken.includes("*");

    const instanceId = rawInstanceId || s.superAdminWhatsappInstanceId || "";
    const token = (!rawToken || isMaskedToken) ? (s.superAdminWhatsappToken || "") : rawToken;
    const rawApiUrl = String(req.body?.apiUrl || s.superAdminWhatsappApiUrl || "https://api.green-api.com").trim();

    if (!instanceId || !token) {
      res.status(400).json({ error: "معرف النسخة (Instance ID) ورمز المصادقة (Token) مطلوبان لبوابة السوبر أدمن." });
      return;
    }

    const base = rawApiUrl.replace(/\/+$/, "");
    const qrResponse = await fetch(`${base}/waInstance${instanceId}/qr/${token}`);

    if (!qrResponse.ok) {
      const err = (await qrResponse.json().catch(() => ({}))) as Record<string, any>;
      res.status(400).json({ error: err.message || "فشل جلب رمز QR من Green API." });
      return;
    }

    const data = (await qrResponse.json()) as { type?: string; message?: string };
    let phone: string | null = null;

    if (data.type === "alreadyLogged") {
      try {
        const waRes = await fetch(`${base}/waInstance${instanceId}/getWaSettings/${token}`);
        if (waRes.ok) {
          const waData = (await waRes.json()) as Record<string, any>;
          phone = waData?.phone ? String(waData.phone).replace(/\D/g, "") : null;
        }
      } catch {}
      await saveSettings({
        superAdminWhatsappConnected: true,
        superAdminWhatsappNumber: phone || s.superAdminWhatsappNumber || undefined,
      });
    }

    res.json({
      type: data.type || "unknown",
      message: data.message,
      phone: phone || s.superAdminWhatsappNumber,
    });
  } catch (err: any) {
    logger.error({ err }, "WhatsApp QR fetch failed in super admin");
    res.status(500).json({ error: err.message || "فشل جلب رمز الاستجابة السريعة من Green API." });
  }
});

/**
 * POST /api/super-admin/green-api/send-test
 */
router.post("/super-admin/green-api/send-test", async (req, res) => {
  try {
    const { phone, message } = req.body;
    if (!phone || !message) {
      res.status(400).json({ error: "رقم الهاتف المستلم ونص الرسالة حقول مطلوبة." });
      return;
    }

    const s = await ensureSettingsLoaded();
    if (!s.superAdminWhatsappInstanceId || !s.superAdminWhatsappToken) {
      res.status(400).json({
        success: false,
        error: "يرجى تهيئة وحفظ بيانات Green API المخصصة للسوبر أدمن أولاً.",
      });
      return;
    }

    const channel = new WhatsappReminderChannel();
    const sendRes = await channel.sendRaw(message, phone, {
      apiUrl: s.superAdminWhatsappApiUrl || "https://api.green-api.com",
      token: s.superAdminWhatsappToken,
      instanceId: s.superAdminWhatsappInstanceId,
    });

    if (sendRes.success) {
      res.json({
        success: true,
        messageId: sendRes.messageId,
        message: "تم إرسال الرسالة بنجاح عبر بوابة Green API المخصصة للسوبر أدمن ✓",
      });
    } else {
      res.status(400).json({
        success: false,
        error: sendRes.error || "فشل إرسال الرسالة عبر Green API.",
      });
    }
  } catch (err: any) {
    logger.error({ err }, "Super admin Green API send-test failed");
    res.status(500).json({ error: err.message || "فشل إرسال رسالة الاختبار." });
  }
});

// ============================================================================
// Google Sheets Central Integration for Super Admin (Completely Isolated)
// ============================================================================

function getSuperAdminSheetsClient(settings?: any) {
  let credentials: { client_email?: string; private_key?: string } | null = null;

  // 1. If Super Admin configured a dedicated service account JSON, parse it
  if (settings?.superAdminGoogleServiceAccountJson) {
    try {
      credentials = typeof settings.superAdminGoogleServiceAccountJson === "string"
        ? JSON.parse(settings.superAdminGoogleServiceAccountJson)
        : settings.superAdminGoogleServiceAccountJson;
    } catch {
      // fallback to system credentials
    }
  }

  // 2. Otherwise fallback to system default service account
  if (!credentials || !credentials.client_email || !credentials.private_key) {
    credentials = env.googleServiceAccountJson as {
      client_email?: string;
      private_key?: string;
    } | null;
  }

  if (!credentials || !credentials.client_email || !credentials.private_key) {
    throw new Error(
      "بيانات حساب الخدمة (Google Service Account JSON) غير متوفرة في النظام."
    );
  }
  const privateKey = credentials.private_key.replace(/\\n/g, "\n");
  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return {
    sheets: google.sheets({ version: "v4", auth }),
    clientEmail: credentials.client_email,
  };
}

function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
}

/**
 * GET /api/super-admin/google-sheets/settings
 */
router.get("/super-admin/google-sheets/settings", async (_req, res) => {
  try {
    const s = await ensureSettingsLoaded();
    let clientEmail = "";
    if (s.superAdminGoogleServiceAccountJson) {
      try {
        const parsed = JSON.parse(s.superAdminGoogleServiceAccountJson);
        clientEmail = parsed.client_email || "";
      } catch {}
    }
    if (!clientEmail) {
      const serviceAccount = env.googleServiceAccountJson as { client_email?: string } | null;
      clientEmail = serviceAccount?.client_email || "";
    }

    res.json({
      spreadsheetId: s.superAdminGoogleSpreadsheetId || "",
      sheetName: s.superAdminGoogleSheetName || "مكاتب المحاماة والاشتراكات",
      clientEmail,
      hasServiceAccount: Boolean(clientEmail),
      hasCustomServiceAccount: Boolean(s.superAdminGoogleServiceAccountJson),
      lastSyncAt: s.superAdminGoogleLastSyncAt || null,
      isDedicated: true,
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to get super admin Google Sheets settings");
    res.status(500).json({ error: "فشل استرجاع إعدادات Google Sheets." });
  }
});

/**
 * POST /api/super-admin/google-sheets/settings
 */
router.post("/super-admin/google-sheets/settings", async (req, res) => {
  try {
    const rawId = String(req.body.spreadsheetId || "").trim();
    const sheetName = String(req.body.sheetName || "مكاتب المحاماة والاشتراكات").trim();
    const serviceAccountJson = req.body.serviceAccountJson !== undefined ? req.body.serviceAccountJson : undefined;

    if (!rawId) {
      res.status(400).json({ error: "معرف جدول البيانات المخصص للسوبر أدمن (Spreadsheet ID أو الرابط) مطلوب." });
      return;
    }

    const spreadsheetId = extractSpreadsheetId(rawId);
    const patch: Record<string, any> = {
      superAdminGoogleSpreadsheetId: spreadsheetId,
      superAdminGoogleSheetName: sheetName || "مكاتب المحاماة والاشتراكات",
    };

    if (serviceAccountJson !== undefined) {
      patch.superAdminGoogleServiceAccountJson = serviceAccountJson ? String(serviceAccountJson).trim() : "";
    }

    await saveSettings(patch);

    const user = (req as any).user;
    await recordAuditLog({
      action: "google_sheets_settings_updated",
      entity_type: "settings",
      user_id: user?.id,
      username: user?.username,
      details: { spreadsheetId, sheetName, isDedicated: true },
    });

    res.json({
      success: true,
      message: "تم حفظ إعدادات الربط المخصصة للسوبر أدمن مع Google Sheets بنجاح (معزولة عن المكاتب).",
      spreadsheetId,
      sheetName,
      isDedicated: true,
    });
  } catch (err: any) {
    logger.error({ err }, "Failed to save super admin Google Sheets settings");
    res.status(500).json({ error: "فشل حفظ إعدادات Google Sheets." });
  }
});

/**
 * POST /api/super-admin/google-sheets/test
 */
router.post("/super-admin/google-sheets/test", async (req, res) => {
  try {
    const s = await ensureSettingsLoaded();
    const rawId = String(
      req.body.spreadsheetId || s.superAdminGoogleSpreadsheetId || ""
    ).trim();
    if (!rawId) {
      res.status(400).json({ error: "يرجى إدخال أو حفظ معرّف جدول بيانات Google المخصص للسوبر أدمن أولاً." });
      return;
    }
    const spreadsheetId = extractSpreadsheetId(rawId);

    const { sheets } = getSuperAdminSheetsClient(s);
    const meta = await sheets.spreadsheets.get({
      spreadsheetId,
    });

    const title = meta.data.properties?.title || "جدول بيانات Google";
    const existingSheets = (meta.data.sheets || []).map((sh) => sh.properties?.title || "");

    res.json({
      success: true,
      message: `تم الاتصال بنجاح بجدول بيانات السوبر أدمن: "${title}" ✓`,
      title,
      sheets: existingSheets,
      spreadsheetId,
      url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
    });
  } catch (err: any) {
    logger.error({ err }, "Super admin Google Sheets test failed");
    const rawMsg = String(err?.message || err || "");
    const status = Number(err?.status || err?.code || 0);

    let errorArabic = "فشل الاتصال بجدول البيانات المخصص للسوبر أدمن.";
    if (
      status === 403 ||
      rawMsg.includes("caller does not have permission") ||
      rawMsg.includes("PERMISSION_DENIED")
    ) {
      let clientEmail = (env.googleServiceAccountJson as any)?.client_email || "حساب الخدمة";
      if (s.superAdminGoogleServiceAccountJson) {
        try {
          const parsed = JSON.parse(s.superAdminGoogleServiceAccountJson);
          if (parsed.client_email) clientEmail = parsed.client_email;
        } catch {}
      }
      errorArabic = `لا تملك الصلاحية للوصول إلى هذا الجدول. يرجى فتح الجدول في Google Sheets والنقر على مشاركة (Share) وإضافة بريد الخدمة التالي بصلاحية محرر (Editor):\n${clientEmail}`;
    } else if (status === 404 || rawMsg.includes("not found")) {
      errorArabic = "لم يتم العثور على جدول البيانات. تأكد من صحة معرف الجدول (Spreadsheet ID).";
    } else if (rawMsg.includes("JSON") || rawMsg.includes("حساب الخدمة")) {
      errorArabic = "بيانات حساب الخدمة (Google Service Account) غير مهيأة بشكل صحيح في الخادم.";
    }

    res.status(400).json({
      success: false,
      error: errorArabic,
      details: rawMsg,
    });
  }
});

/**
 * POST /api/super-admin/google-sheets/sync
 */
router.post("/super-admin/google-sheets/sync", async (req, res) => {
  try {
    const s = await ensureSettingsLoaded();
    const rawId = String(
      req.body.spreadsheetId || s.superAdminGoogleSpreadsheetId || ""
    ).trim();
    const targetSheetName = String(
      req.body.sheetName || s.superAdminGoogleSheetName || "مكاتب المحاماة والاشتراكات"
    ).trim();

    if (!rawId) {
      res.status(400).json({ error: "يرجى تحديد وحفظ معرف جدول Google المخصص للسوبر أدمن للبدء في المزامنة." });
      return;
    }
    const spreadsheetId = extractSpreadsheetId(rawId);

    const { sheets, clientEmail } = getSuperAdminSheetsClient(s);

    // 1. Check if the spreadsheet is accessible & find/create the sheet tab
    const meta = await sheets.spreadsheets.get({ spreadsheetId });
    const existingSheets = (meta.data.sheets || []).map((sh) => sh.properties?.title || "");

    if (!existingSheets.includes(targetSheetName)) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: targetSheetName,
                  rightToLeft: true,
                },
              },
            },
          ],
        },
      });
    }

    // 2. Fetch all admins and payments
    const [admins, allPayments] = await Promise.all([
      listSupabaseAdmins(),
      listPayments(),
    ]);

    // Build payments map by office ID
    const officePaymentsMap = new Map<string, { totalPaid: number; count: number }>();
    for (const p of allPayments) {
      const officeId = (p as any).office_id || (p as any).officeId || "";
      if (!officeId) continue;
      const current = officePaymentsMap.get(officeId) || { totalPaid: 0, count: 0 };
      const amt = Number(p.amount) || 0;
      if ((p as any).status === "completed" || (p as any).status === "paid") {
        current.totalPaid += amt;
      }
      current.count += 1;
      officePaymentsMap.set(officeId, current);
    }

    // 3. Define the comprehensive columns header (24 columns)
    const headers = [
      "معرّف المكتب (Office ID)",
      "اسم مكتب المحاماة (Office Name)",
      "اسم المستخدم للمشرف (Admin Username)",
      "اسم المشرف المسؤول (Admin Full Name)",
      "البريد الإلكتروني (Email)",
      "رقم الهاتف / الواتساب (Phone)",
      "رقم السجل التجاري (Commercial Registration)",
      "عنوان المقر (Office Address)",
      "اسم مسؤول الفوترة (Billing Contact Name)",
      "هاتف الفوترة (Billing Phone)",
      "بريد الفوترة (Billing Email)",
      "باقة الاشتراك (Subscription Plan)",
      "دورة الفوترة (Billing Cycle)",
      "سعر الباقة (Plan Price)",
      "تاريخ انتهاء الاشتراك (Expires At)",
      "الأيام المتبقية (Days Remaining)",
      "حالة الاشتراك (Status)",
      "حصة الذكاء الاصطناعي (AI Quota Limit)",
      "استهلاك الذكاء الاصطناعي (AI Quota Used)",
      "إجمالي المدفوعات المسجلة (Total Paid SAR)",
      "عدد الدفعات (Payments Count)",
      "عدد موظفي المكتب (Staff Members)",
      "تاريخ إنشاء المكتب (Created At)",
      "آخر مزامنة وتحديث (Last Sync)",
    ];

    const now = new Date();
    const nowIso = now.toISOString();
    const nowArabic = now.toLocaleString("ar-SA", { timeZone: "Asia/Riyadh" });

    // 4. Construct all rows
    const rows = admins.map((admin: any) => {
      const expiry = admin.subscription_end_date || admin.subscription_expires_at || null;
      let daysRemainingStr = "غير محدد";
      if (expiry) {
        const expDate = new Date(expiry);
        const diffTime = expDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        daysRemainingStr = diffDays > 0 ? `${diffDays} يوم` : `منتهي (${Math.abs(diffDays)} يوم مضت)`;
      }

      const paymentInfo = officePaymentsMap.get(admin.id) || { totalPaid: 0, count: 0 };
      const planName = admin.plan?.name || (admin.plan_tier ? `باقة ${admin.plan_tier}` : "غير محدد");
      const planPrice = admin.plan?.price ? `${admin.plan.price} ر.س` : "-";
      const billingCycleStr =
        admin.billing_cycle === "annual" ? "سنوي" : admin.billing_cycle === "monthly" ? "شهري" : "-";
      const statusStr =
        admin.status === "active" ? "نشط" : admin.status === "suspended" ? "موقوف" : "نشط";

      return [
        admin.id || "",
        admin.office_name || admin.display_name || "بدون اسم",
        admin.username || "",
        admin.display_name || "",
        admin.email || "",
        admin.phone || "",
        admin.commercial_registration_number || admin.commercialRegistrationNumber || "",
        admin.office_address || admin.officeAddress || "",
        admin.billing_contact_name || admin.billingContactName || "",
        admin.billing_contact_phone || admin.billingContactPhone || "",
        admin.billing_contact_email || admin.billingContactEmail || "",
        planName,
        billingCycleStr,
        planPrice,
        expiry ? new Date(expiry).toLocaleDateString("ar-SA") : "غير محدد",
        daysRemainingStr,
        statusStr,
        admin.ai_quota_limit != null ? String(admin.ai_quota_limit) : "100",
        admin.ai_quota_used != null ? String(admin.ai_quota_used) : "0",
        paymentInfo.totalPaid > 0 ? `${paymentInfo.totalPaid.toFixed(2)} ر.س` : "0.00 ر.س",
        String(paymentInfo.count),
        String(admin.member_count ?? 0),
        admin.created_at ? new Date(admin.created_at).toLocaleDateString("ar-SA") : "",
        nowArabic,
      ];
    });

    // 5. Clear target sheet first to completely prevent duplicates
    try {
      await sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: `'${targetSheetName}'!A1:Z${Math.max(rows.length + 50, 500)}`,
      });
    } catch {
      // ignore clear error if empty
    }

    // 6. Write header + all rows at once
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `'${targetSheetName}'!A1`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [headers, ...rows],
      },
    });

    // 7. Update settings with last sync timestamp & persist
    await saveSettings({
      superAdminGoogleSpreadsheetId: spreadsheetId,
      superAdminGoogleSheetName: targetSheetName,
      superAdminGoogleLastSyncAt: nowIso,
    });

    const user = (req as any).user;
    await recordAuditLog({
      action: "google_sheets_synced",
      entity_type: "google_sheets",
      user_id: user?.id,
      username: user?.username,
      details: {
        spreadsheetId,
        sheetName: targetSheetName,
        syncedOfficesCount: admins.length,
        isDedicated: true,
      },
    });

    res.json({
      success: true,
      message: `تمت مزامنة بيانات ${admins.length} مكتب محاماة بنجاح مع Google Sheets (الجدول المخصص للسوبر أدمن) ✓`,
      syncedCount: admins.length,
      lastSyncAt: nowIso,
      sheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
    });
  } catch (err: any) {
    logger.error({ err }, "Super admin Google Sheets sync failed");
    const rawMsg = String(err?.message || err || "");
    const status = Number(err?.status || err?.code || 0);

    let errorArabic = "فشلت عملية المزامنة مع جدول Google Sheets الخاص بالسوبر أدمن.";
    if (
      status === 403 ||
      rawMsg.includes("caller does not have permission") ||
      rawMsg.includes("PERMISSION_DENIED")
    ) {
      let clientEmail = (env.googleServiceAccountJson as any)?.client_email || "حساب الخدمة";
      if (s.superAdminGoogleServiceAccountJson) {
        try {
          const parsed = JSON.parse(s.superAdminGoogleServiceAccountJson);
          if (parsed.client_email) clientEmail = parsed.client_email;
        } catch {}
      }
      errorArabic = `لا تملك الصلاحية للكتابة في هذا الجدول. يرجى التأكد من مشاركة الجدول مع البريد:\n${clientEmail}\nبصلاحية محرر (Editor).`;
    } else if (status === 404 || rawMsg.includes("not found")) {
      errorArabic = "لم يتم العثور على جدول البيانات. تأكد من صحة معرف الجدول (Spreadsheet ID).";
    }

    res.status(400).json({
      success: false,
      error: errorArabic,
      details: rawMsg,
    });
  }
});

export default router;

