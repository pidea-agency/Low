import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionCookiePayload } from "../middlewares/auth.middleware";

const data = vi.hoisted(() => ({
  sessions: vi.fn(), cases: vi.fn(), poas: vi.fn(), judgments: vi.fn(), tasks: vi.fn(), members: vi.fn(),
}));
vi.mock("../services/postgres.service", () => ({
  listSessions: data.sessions, listCases: data.cases, listPoa: data.poas,
  listJudgments: data.judgments, listTasks: data.tasks,
}));
vi.mock("../services/supabase.service", () => ({ listOfficeMembers: data.members }));

import { getDashboardStats, getDashboardChartsData } from "../services/session.service";

const staff: SessionCookiePayload = {
  userId: "staff-a", officeId: "office-a", username: "staff-a", displayName: "Same name", role: "staff", issuedAt: 0,
};
const own = { assigned_lawyer_id: staff.userId, status: "Upcoming", notes: "Other name" };
const other = { assignedLawyerId: "staff-b", status: "Finished", notes: staff.displayName };
const unassigned = { assignedLawyerId: null, createdBy: staff.userId, status: "Finished" };
const foreign = { assignedLawyerId: "staff-c", status: "Finished" };
const records = [own, other, unassigned];

beforeEach(() => {
  vi.resetAllMocks();
  for (const query of [data.sessions, data.cases, data.poas, data.tasks, data.judgments]) {
    query.mockImplementation(async (officeId: string) => officeId === "office-a" ? records : [foreign]);
  }
});

describe("Phase 2 dashboard record visibility", () => {
  it("counts staff-visible cases, hearings and POAs by stable ownership", async () => {
    const sameNameStaff = { ...staff, userId: "staff-b", username: "staff-b" };
    expect(await getDashboardStats("office-a", staff)).toMatchObject({ totalCases: 2, totalPoas: 2, finishedHearings: 1 });
    expect(await getDashboardStats("office-a", sameNameStaff)).toMatchObject({ totalCases: 1, totalPoas: 1, finishedHearings: 1 });
    expect(data.cases.mock.calls).toEqual([["office-a"], ["office-a"]]);
  });

  it("restricts staff charts across all legal collections and omits member data", async () => {
    const charts = await getDashboardChartsData("office-a", staff);
    for (const chart of [charts.sessionsStatusDistribution, charts.tasksStatusDistribution, charts.judgmentsDistribution]) {
      expect(chart.reduce((total, row) => total + row.count, 0)).toBe(2);
    }
    expect(charts.teamAiUsage).toBeUndefined();
    expect(data.members).not.toHaveBeenCalled();
    expect(data.judgments).toHaveBeenCalledWith("office-a");
  });

  it("allows an admin aggregate to count the whole requested office only", async () => {
    expect(await getDashboardStats("office-a")).toMatchObject({ totalCases: 3, totalPoas: 3 });
    expect(await getDashboardStats("office-b")).toMatchObject({ totalCases: 1, totalPoas: 1 });
  });
});
