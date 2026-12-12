import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.TRUSTED_WEB_ORIGINS = "https://diwan-test.invalid";
});

const mocks = vi.hoisted(() => ({
  quota: vi.fn(),
  account: vi.fn(),
  listAccounts: vi.fn(),
  client: vi.fn(),
  getSession: vi.fn(),
  getClient: vi.fn(),
  getCase: vi.fn(),
  getReport: vi.fn(),
  saveReport: vi.fn(),
  attachment: vi.fn(),
  deleteAttachment: vi.fn(),
  deleteFile: vi.fn(),
  send: vi.fn(),
}));

vi.mock("../config/settings-store", async (original) => ({
  ...await original<typeof import("../config/settings-store")>(),
  getSettings: () => ({ aiApiKey: "synthetic-provider-key" }),
  refreshSettingsFromSupabase: vi.fn().mockResolvedValue({}),
}));
vi.mock("../services/supabase.service", async (original) => ({
  ...await original<typeof import("../services/supabase.service")>(),
  checkAndIncrementOfficeAiUsage: mocks.quota,
  findUserByIdOrUsername: mocks.account,
  listSupabaseUsers: mocks.listAccounts,
  getSupabaseClient: mocks.client,
}));
vi.mock("../services/session.service", async (original) => ({
  ...await original<typeof import("../services/session.service")>(),
  getSessionById: mocks.getSession,
  getSessionReport: mocks.getReport,
  saveSessionReport: mocks.saveReport,
}));
vi.mock("../services/postgres.service", async (original) => ({
  ...await original<typeof import("../services/postgres.service")>(),
  getSessionById: mocks.getSession,
  getAttachmentById: mocks.attachment,
  getClientById: mocks.getClient,
  getCaseById: mocks.getCase,
  deleteAttachment: mocks.deleteAttachment,
}));
vi.mock("../services/storage.service", async (original) => ({
  ...await original<typeof import("../services/storage.service")>(),
  deleteFile: mocks.deleteFile,
}));
vi.mock("../services/reminder/channels/whatsappChannel", async (original) => ({
  ...await original<typeof import("../services/reminder/channels/whatsappChannel")>(),
  WhatsappReminderChannel: class { send = mocks.send; },
}));

import app from "../app";
import { officeRelationshipsExist } from "../utils/record-access";
import { env } from "../config/env";
import { createSignedSessionCookie } from "../middlewares/auth.middleware";
import { analyzeCourtMessage, AiQuotaUnavailableError } from "../services/ai.service";

class InProcessSocket extends Socket {
  chunks: Buffer[] = [];

  override _writev(chunks: Array<{ chunk: Buffer | string; encoding: BufferEncoding }>, callback: (error?: Error | null) => void) {
    for (const { chunk, encoding } of chunks) {
      this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
    }
    callback();
  }

  override _write(chunk: Buffer | string, encoding: BufferEncoding, callback: (error?: Error | null) => void) {
    this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
    callback();
  }
}

async function send(method: string, url: string, headers: Record<string, string> = {}, payload?: object) {
  const socket = new InProcessSocket();
  const req = new IncomingMessage(socket);
  req.method = method;
  req.url = url;
  req.headers = headers;
  if (payload !== undefined) Object.assign(req, { body: payload });
  req.httpVersion = "1.1";
  const res = new ServerResponse(req);
  res.assignSocket(socket);
  const completed = new Promise<void>((resolve, reject) => {
    res.once("finish", resolve);
    res.once("error", reject);
  });
  app(req, res);
  req.complete = true;
  req.push(null);
  await completed;
  const [, body] = Buffer.concat(socket.chunks).toString("utf8").split("\r\n\r\n");
  socket.destroy();
  return { status: res.statusCode, body, headers: res.getHeaders() };
}

const staff = { id: "staff-a", username: "staff-a", role: "staff", status: "active", admin_id: "office-a" };
const admin = {
  id: "office-a", username: "office-a", role: "admin", status: "active",
  subscription_end_date: "2099-01-01",
};
function authenticate(user: typeof staff | typeof admin = staff) {
  mocks.account.mockImplementation(async (id: string) => id === user.id ? user : id === admin.id ? admin : null);
  return { cookie: createSignedSessionCookie({ username: user.username, userId: user.id }) };
}

afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Phase 1 security controls", () => {
  it.each(["/landing/data", "/api/landing/data"])("keeps the public DTO independent of legal records at %s", async (url) => {
    vi.stubEnv("PUBLIC_CONSULTATION_WHATSAPP", "");
    const select = vi.fn().mockResolvedValue({ data: [{ notes: "office-a synthetic" }, { notes: "office-b synthetic" }] });
    mocks.client.mockReturnValue({ from: vi.fn().mockReturnValue({ select }) });
    const res = await send("GET", url);
    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(JSON.parse(res.body)).toEqual({
      success: true,
      office: { name: expect.any(String), whatsappNumber: "", whatsappFormatted: "", whatsappUrl: "" },
    });
    expect(mocks.client).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();
  });

  it.each(["/super-admin/setup-first", "/api/super-admin/setup-first"])("closes public setup at %s", async (url) => {
    expect((await send("POST", url)).status).toBe(404);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it("requires a strong production signing key on Vercel and standalone", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const vercel of ["1", undefined]) {
      vi.stubEnv("VERCEL", vercel);
      for (const value of [undefined, "", "weak", "your-random-session-secret-min-32-chars"]) {
        vi.stubEnv("SESSION_SECRET", value);
        expect(() => env.sessionSecret).toThrow("SESSION_SECRET");
      }
    }
  });

  it("rejects a signed session for a suspended account", async () => {
    expect((await send("GET", "/api/auth/me", authenticate({ ...staff, status: "suspended" }))).status).toBe(401);
  });

  it.each([["GET", { assignedLawyerId: "staff-b" }], ["PUT", null]])(
    "denies %s reports for an inaccessible parent",
    async (method, parent) => {
      mocks.getSession.mockResolvedValue(parent);
      const res = await send(method, "/api/sessions/1/report", authenticate(), method === "PUT" ? { summary: "Synthetic" } : undefined);
      expect(res.status).toBe(404);
      expect(mocks.getReport).not.toHaveBeenCalled();
      expect(mocks.saveReport).not.toHaveBeenCalled();
    },
  );

  it("blocks former attachment uploaders who lost parent access", async () => {
    mocks.attachment.mockResolvedValue({ relatedRecordType: "session", relatedRecordId: "1", uploadedBy: staff.id });
    mocks.getSession.mockResolvedValue({ assignedLawyerId: "staff-b" });
    expect((await send("DELETE", "/api/attachments/id", authenticate())).status).toBe(403);
    expect(mocks.deleteFile).not.toHaveBeenCalled();
    expect(mocks.deleteAttachment).not.toHaveBeenCalled();
  });

  it("denies office admins shared settings writes and rejects cross-site mutations", async () => {
    const headers = authenticate(admin);
    expect((await send("PUT", "/api/settings", headers)).status).toBe(403);
    expect((await send("POST", "/api/auth/logout", {
      ...headers, origin: "https://untrusted.invalid", "sec-fetch-site": "cross-site",
    })).status).toBe(403);
  });

  it("allows approved origins and same-origin browser mutations", async () => {
    const headers = authenticate();
    const approved = await send("POST", "/api/auth/logout", {
      ...headers, origin: "https://diwan-test.invalid", "sec-fetch-site": "cross-site",
    });
    expect(approved.status).toBe(204);
    expect(approved.headers["access-control-allow-origin"]).toBe("https://diwan-test.invalid");
    expect((await send("POST", "/api/auth/logout", {
      ...headers, origin: "https://local-app.invalid", "sec-fetch-site": "same-origin",
    })).status).toBe(204);
  });

  it("preserves authorized report reads and writes without sharing office scope", async () => {
    mocks.getSession.mockImplementation(async (_id: number, office: string) =>
      office === "office-a" ? { assignedLawyerId: staff.id } : null);
    mocks.getReport.mockResolvedValue({ report: "synthetic report" });
    mocks.saveReport.mockResolvedValue({ report: "synthetic report" });
    const headers = authenticate();
    expect((await send("GET", "/api/sessions/1/report", headers)).status).toBe(200);
    expect((await send("PUT", "/api/sessions/1/report", headers, { summary: "synthetic report" })).status).toBe(200);
    expect(mocks.getReport).toHaveBeenCalledWith(1, "office-a");
    expect(mocks.saveReport).toHaveBeenCalledWith(1, '{"summary":"synthetic report"}', "office-a");
  });

  it("does not dispatch a reminder for an inaccessible parent", async () => {
    mocks.getSession.mockResolvedValue({ assignedLawyerId: "staff-b" });
    expect((await send("POST", "/api/sessions/1/send-whatsapp", authenticate())).status).toBe(404);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("checks related clients and cases in the acting office", async () => {
    mocks.getClient.mockResolvedValue(null);
    expect(await officeRelationshipsExist("office-a", { clientId: "client-b" })).toBe(false);
    expect(mocks.getClient).toHaveBeenCalledWith("client-b", "office-a");
    mocks.getCase.mockResolvedValue({ id: "case-a" });
    expect(await officeRelationshipsExist("office-a", { clientId: null, caseId: "case-a" })).toBe(true);
    expect(mocks.getCase).toHaveBeenCalledWith("case-a", "office-a");
  });

  it("denies a caller-supplied reminder destination outside the parent participants", async () => {
    mocks.getSession.mockResolvedValue({ assignedLawyerId: staff.id, clientId: "client-a", status: "Upcoming" });
    mocks.getClient.mockResolvedValue({ phone: "+15550100001" });
    const res = await send("POST", "/api/sessions/1/send-whatsapp", authenticate(), {
      recipientPhone: "+15550100002",
    });
    expect(res.status).toBe(403);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("never calls a paid provider when quota authorization is unavailable", async () => {
    mocks.quota.mockRejectedValue(new Error("quota store unavailable"));
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await expect(analyzeCourtMessage("Synthetic hearing", staff.id)).rejects.toBeInstanceOf(AiQuotaUnavailableError);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("Phase 2 operational and attachment controls", () => {
  it("checks live identity by signed account ID on every request", async () => {
    mocks.listAccounts.mockResolvedValue([staff, admin]);
    const headers = authenticate();
    expect((await send("GET", "/api/auth/me", headers)).status).toBe(200);
    mocks.account.mockResolvedValue({ ...staff, status: "suspended" });
    expect((await send("GET", "/api/auth/me", headers)).status).toBe(401);
    expect(mocks.account).toHaveBeenCalledTimes(2);
    expect(mocks.account).toHaveBeenLastCalledWith(staff.id, { fresh: true, byId: true });
  });

  it("keeps liveness available and readiness unavailable without the database", async () => {
    expect((await send("GET", "/healthz")).status).toBe(200);
    const response = await send("GET", "/api/readyz");
    expect(response.status).toBe(503);
    expect(JSON.parse(response.body)).toEqual({ status: "unavailable" });
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("fails readiness when a required relation is missing", async () => {
    const probe = vi.fn().mockResolvedValue({ error: null });
    mocks.client.mockReturnValue({
      from: (table: string) => ({
        select: () => ({ limit: () => ({ abortSignal: () =>
          table === "cases" ? Promise.resolve({ error: { message: "internal schema detail" } }) : probe(),
        }) }),
      }),
    });
    const unavailable = await send("GET", "/api/readyz");
    expect(unavailable.status).toBe(503);
    expect(JSON.parse(unavailable.body)).toEqual({ status: "unavailable" });
    const from = vi.fn().mockReturnValue({ select: () => ({ limit: () => ({ abortSignal: probe }) }) });
    mocks.client.mockReturnValue({ from });
    const ready = await send("GET", "/api/readyz");
    expect(ready.status).toBe(200);
    expect(from.mock.calls.flat()).toEqual(expect.arrayContaining(["cases", "sessions", "reports", "attachments"]));
  });

  it("preserves attachment metadata and the object without an approved retention lifecycle", async () => {
    mocks.attachment.mockResolvedValue({
      uploadedBy: staff.id, relatedRecordType: "session", relatedRecordId: "1",
    });
    mocks.getSession.mockResolvedValue({ assignedLawyerId: staff.id });
    const response = await send("DELETE", "/api/attachments/synthetic", authenticate());
    expect(response.status).toBe(409);
    expect(JSON.parse(response.body).code).toBe("ATTACHMENT_RETENTION_REQUIRED");
    expect(mocks.deleteFile).not.toHaveBeenCalled();
    expect(mocks.deleteAttachment).not.toHaveBeenCalled();
  });
});
