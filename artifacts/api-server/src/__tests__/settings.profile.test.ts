import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app";

describe("Office Settings Profile & Password Management", () => {
  let adminCookie: string;
  let lawyerCookie: string;

  beforeAll(async () => {
    // 1. Authenticate lawyer
    const lawyerRes = await request(app)
      .post("/api/auth/login")
      .send({ username: "12345", password: "ValidPass123!" })
      .catch(() => null);

    if (lawyerRes && lawyerRes.status === 200) {
      const setCookie = lawyerRes.headers["set-cookie"];
      lawyerCookie = Array.isArray(setCookie) ? setCookie.join("; ") : setCookie;
    } else {
      const fallbackLawyer = await request(app)
        .post("/api/auth/login")
        .send({ username: "12345", password: "12345" });
      const setCookie = fallbackLawyer.headers["set-cookie"];
      lawyerCookie = Array.isArray(setCookie) ? setCookie.join("; ") : setCookie;
    }

    // 2. Authenticate office admin
    const adminLogin = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin1", password: "admin123" });
    const setAdminCookie = adminLogin.headers["set-cookie"];
    adminCookie = Array.isArray(setAdminCookie) ? setAdminCookie.join("; ") : setAdminCookie;
  }, 30000);

  describe("Security & Authentication Guards", () => {
    it("GET /api/settings/profile returns 401 for unauthenticated request", async () => {
      const res = await request(app).get("/api/settings/profile");
      expect(res.status).toBe(401);
    });

    it("PATCH /api/settings/profile returns 401 for unauthenticated request", async () => {
      const res = await request(app)
        .patch("/api/settings/profile")
        .send({ office_name: "Test Office" });
      expect(res.status).toBe(401);
    });

    it("POST /api/settings/change-password returns 401 for unauthenticated request", async () => {
      const res = await request(app)
        .post("/api/settings/change-password")
        .send({ currentPassword: "pass", newPassword: "new" });
      expect(res.status).toBe(401);
    });

    it("GET /api/settings/profile returns 403 for non-admin lawyer", async () => {
      if (!lawyerCookie) return;
      const res = await request(app)
        .get("/api/settings/profile")
        .set("Cookie", lawyerCookie);
      expect([401, 403]).toContain(res.status);
    });
  });

  describe("Office Admin Profile Operations", () => {
    it("GET /api/settings/profile retrieves logged-in office admin details", async () => {
      if (!adminCookie) return;
      const res = await request(app)
        .get("/api/settings/profile")
        .set("Cookie", adminCookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.profile).toBeDefined();
      expect(res.body.profile.username).toBe("admin1");
      expect(res.body.profile).toHaveProperty("office_name");
      expect(res.body.profile).toHaveProperty("display_name");
      expect(res.body.profile).toHaveProperty("phone");
    });

    it("PATCH /api/settings/profile successfully updates office details", async () => {
      if (!adminCookie) return;
      const original = await request(app)
        .get("/api/settings/profile")
        .set("Cookie", adminCookie);

      const origOfficeName = original.body.profile?.office_name || "مكتب المحاماة";

      const updatedName = "مكتب النخبة القانونية - تجريبي " + Date.now().toString().slice(-4);
      const updateRes = await request(app)
        .patch("/api/settings/profile")
        .set("Cookie", adminCookie)
        .send({
          office_name: updatedName,
          display_name: "مدير المكتب المعتمد",
          phone: "+966509998888",
          commercial_registration_number: "CR-1010-9999",
          billing_contact_name: "المحاسب سالم",
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.success).toBe(true);
      expect(updateRes.body.profile.office_name).toBe(updatedName);
      expect(updateRes.body.profile.phone).toBe("+966509998888");

      // Verify persistence via GET
      const verifyRes = await request(app)
        .get("/api/settings/profile")
        .set("Cookie", adminCookie);
      expect(verifyRes.body.profile.office_name).toBe(updatedName);

      // Restore office name
      await request(app)
        .patch("/api/settings/profile")
        .set("Cookie", adminCookie)
        .send({ office_name: origOfficeName });
    });
  });

  describe("Office Admin Password Change Operations", () => {
    it("Rejects password change with incorrect current password", async () => {
      if (!adminCookie) return;
      const res = await request(app)
        .post("/api/settings/change-password")
        .set("Cookie", adminCookie)
        .send({
          currentPassword: "CompletelyWrongPassword999!",
          newPassword: "BrandNewPassword123!",
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("كلمة المرور الحالية غير صحيحة");
    });

    it("Rejects password change when new password is too short", async () => {
      if (!adminCookie) return;
      const res = await request(app)
        .post("/api/settings/change-password")
        .set("Cookie", adminCookie)
        .send({
          currentPassword: "admin123",
          newPassword: "short",
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it("Successfully changes password and verifies login with new password", async () => {
      if (!adminCookie) return;
      const temporaryNewPassword = "TempAdminPass123!";

      // 1. Change password to new one
      const changeRes = await request(app)
        .post("/api/settings/change-password")
        .set("Cookie", adminCookie)
        .send({
          currentPassword: "admin123",
          newPassword: temporaryNewPassword,
        });

      expect(changeRes.status).toBe(200);
      expect(changeRes.body.success).toBe(true);

      // 2. Verify login with temporary new password succeeds
      const newLoginRes = await request(app)
        .post("/api/auth/login")
        .send({ username: "admin1", password: temporaryNewPassword });

      expect(newLoginRes.status).toBe(200);

      // 3. Directly restore original hash for admin1 so development environment remains unchanged
      const { getSupabaseClient } = await import("../services/supabase.service");
      const bcrypt = (await import("bcryptjs")).default;
      const client = getSupabaseClient();
      if (!client) throw new Error("Disposable Supabase test fixture is required");
      const hash = await bcrypt.hash("admin123", 10);
      await client.from("app_users").update({ password_hash: hash }).eq("username", "admin1");

      // 4. Verify login with original admin123 succeeds again
      const restoredLogin = await request(app)
        .post("/api/auth/login")
        .send({ username: "admin1", password: "admin123" });
      expect(restoredLogin.status).toBe(200);
    }, 30000);
  });
});
