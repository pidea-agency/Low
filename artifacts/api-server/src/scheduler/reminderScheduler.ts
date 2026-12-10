import cron from "node-cron";
import { env } from "../config/env";
import { logger } from "../lib/logger";
import { markReminderSent } from "../services/session.service";
import { notify } from "../services/reminder/reminder.service";
import { runPoaExpirySweep } from "../services/reminder/poa-expiry.service";
import { runLicenseExpirySweep } from "../services/reminder/license-expiry.service";
import { runSubscriptionExpirySweep } from "../services/reminder/subscription-expiry.service";
import { runGoogleSheetsAutoExportSweep } from "../services/reminder/google-sheets-auto-export.service";
import { dispatchEventNotification } from "../services/notification-template.service";
import { computeHearingDateTime } from "../utils/hijri";
import { listSupabaseUsers, type AppUser } from "../services/supabase.service";
import { listSessions } from "../services/postgres.service";
import type { ReminderPayload } from "../services/reminder/reminder.types";

const MS_PER_HOUR = 60 * 60 * 1000;

export interface OfficeReminderResult {
  officeId: string;
  remindersFound: number;
  sent: number;
  skipped: number;
  failed: number;
  reason?: string;
}

/**
 * Masks phone numbers for secure logging (masks all characters except the last 3 digits).
 */
export function maskPhone(phone?: string | null): string {
  if (!phone) return "";
  const cleaned = phone.trim();
  if (cleaned.length <= 3) return "***";
  return "*".repeat(cleaned.length - 3) + cleaned.slice(-3);
}

/**
 * Formats the exact remaining time as a human-readable Arabic string.
 * e.g. "يوم و 3 ساعات و 25 دقيقة" or "5 ساعات و 12 دقيقة" or "45 دقيقة"
 */
function formatRemainingTime(diffMs: number): string {
  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];

  if (days > 0) {
    parts.push(days === 1 ? "يوم" : days === 2 ? "يومين" : `${days} أيام`);
  }
  if (hours > 0) {
    parts.push(
      hours === 1 ? "ساعة"
      : hours === 2 ? "ساعتين"
      : hours <= 10 ? `${hours} ساعات`
      : `${hours} ساعة`,
    );
  }
  if (minutes > 0 || parts.length === 0) {
    parts.push(
      minutes === 1 ? "دقيقة"
      : minutes === 2 ? "دقيقتين"
      : minutes <= 10 ? `${minutes} دقائق`
      : `${minutes} دقيقة`,
    );
  }

  return `متبقي ${parts.join(" و ")}`;
}

/**
 * Runs reminder processing isolated per office tenant.
 * - Iterates over active offices
 * - Skips offices without registered authorized recipient phone (never falls back to global numbers)
 * - Returns a per-office result summary
 */
export async function runReminderSweep(): Promise<OfficeReminderResult[]> {
  const results: OfficeReminderResult[] = [];
  const allUsers = await listSupabaseUsers();
  const now = new Date();
  const offices = allUsers.filter((user) =>
    user.role === "admin" && user.status === "active" &&
    (!user.subscription_end_date || new Date(user.subscription_end_date) > now),
  );

  for (const office of offices) {
    const officeId = office.office_id || office.id;
    const registeredPhone = office.phone?.trim() || "";
    const normalizedPhone = registeredPhone.replace(/^\+/, "");
    const recipientPhone = /^[1-9]\d{7,14}$/.test(normalizedPhone) ? registeredPhone : null;
    try {
      const sessions = await listSessions(officeId);
      let remindersFound = 0;
      let sent = 0;
      let skipped = 0;
      let failed = 0;

      for (const session of sessions) {
        if (session.status === "Cancelled" || session.status === "Finished") {
          continue;
        }
        const hearingAt = computeHearingDateTime(
          session.sessionDateHijri,
          session.sessionTime,
        );
        if (!hearingAt) {
          continue;
        }

        const diffMs = hearingAt.getTime() - now.getTime();
        const hoursLeft = diffMs / MS_PER_HOUR;
        const remainingText = formatRemainingTime(diffMs);

        // Check 24-hour reminder threshold
        if (!session.reminder24 && hoursLeft <= 24 && hoursLeft > 0) {
          remindersFound++;
          if (!recipientPhone) {
            skipped++;
          } else {
            const payload: ReminderPayload = {
              officeId,
              recipientPhone,
              sessionId: session.id,
              caseNumber: session.caseNumber,
              sessionDateHijri: session.sessionDateHijri,
              sessionTime: session.sessionTime,
              kind: "24h",
              remainingText,
              court: session.court,
              courtCircuit: session.courtCircuit,
              plaintiff: session.plaintiff,
              defendant: session.defendant,
              caseSubject: session.caseSubject,
            };

            const notifyResult = await notify(payload, officeId);
            const recipients = new Set([office.id]);
            const assignedLawyerId = "assignedLawyerId" in session ? session.assignedLawyerId : null;
            const assigned = allUsers.find((user) =>
              user.id === assignedLawyerId && user.role === "staff" &&
              user.status === "active" && (user.office_id || user.admin_id) === officeId,
            );
            if (assigned) recipients.add(assigned.id);

            if (!notifyResult?.whatsappSuccess) {
              failed++;
              logger.warn(
                { sessionId: session.id, officeId, error: notifyResult?.whatsappError },
                "WhatsApp reminder delivery failed",
              );
              try {
                for (const recipientId of recipients) {
                  await dispatchEventNotification({
                    officeId,
                    eventType: "reminder_failed",
                    recipientUserId: recipientId,
                    inAppOnly: true,
                    placeholderData: {
                      caseNumber: session.caseNumber || String(session.id),
                      sessionId: session.id,
                      error: notifyResult?.whatsappError || "تعذر إرسال التذكير عبر الواتساب",
                      directLink: `${env.frontendUrl}/sessions/${session.id}`,
                    },
                    relatedRecordType: "session",
                    relatedRecordId: session.id,
                  });
                }
              } catch { /* ignore notification failure */ }
            } else {
              try {
                for (const recipientId of recipients) {
                  await dispatchEventNotification({
                    officeId,
                    eventType: "session_upcoming_reminder",
                    recipientUserId: recipientId,
                    inAppOnly: true,
                    placeholderData: {
                      caseNumber: session.caseNumber || String(session.id),
                      sessionDate: session.sessionDateHijri || "",
                      sessionTime: session.sessionTime || "",
                      court: session.court || "المحكمة",
                      remainingText,
                      kind: "24h",
                      directLink: `${env.frontendUrl}/sessions/${session.id}`,
                    },
                    relatedRecordType: "session",
                    relatedRecordId: session.id,
                  });
                }
              } catch { /* ignore in-app notification failure */ }

              await markReminderSent(session.id, "24h", officeId);
              sent++;
            }
          }
        }

        // Check 6-hour reminder threshold
        if (!session.reminder6 && hoursLeft <= 6 && hoursLeft > 0) {
          remindersFound++;
          if (!recipientPhone) {
            skipped++;
          } else {
            const payload: ReminderPayload = {
              officeId,
              recipientPhone,
              sessionId: session.id,
              caseNumber: session.caseNumber,
              sessionDateHijri: session.sessionDateHijri,
              sessionTime: session.sessionTime,
              kind: "6h",
              remainingText,
              court: session.court,
              courtCircuit: session.courtCircuit,
              plaintiff: session.plaintiff,
              defendant: session.defendant,
              caseSubject: session.caseSubject,
            };

            const notifyResult = await notify(payload, officeId);
            const recipients = new Set([office.id]);
            const assignedLawyerId = "assignedLawyerId" in session ? session.assignedLawyerId : null;
            const assigned = allUsers.find((user) =>
              user.id === assignedLawyerId && user.role === "staff" &&
              user.status === "active" && (user.office_id || user.admin_id) === officeId,
            );
            if (assigned) recipients.add(assigned.id);

            if (!notifyResult?.whatsappSuccess) {
              failed++;
              logger.warn(
                { sessionId: session.id, officeId, error: notifyResult?.whatsappError },
                "WhatsApp reminder delivery failed",
              );
              try {
                for (const recipientId of recipients) {
                  await dispatchEventNotification({
                    officeId,
                    eventType: "reminder_failed",
                    recipientUserId: recipientId,
                    inAppOnly: true,
                    placeholderData: {
                      caseNumber: session.caseNumber || String(session.id),
                      sessionId: session.id,
                      error: notifyResult?.whatsappError || "تعذر إرسال التذكير عبر الواتساب",
                      directLink: `${env.frontendUrl}/sessions/${session.id}`,
                    },
                    relatedRecordType: "session",
                    relatedRecordId: session.id,
                  });
                }
              } catch { /* ignore notification failure */ }
            } else {
              try {
                for (const recipientId of recipients) {
                  await dispatchEventNotification({
                    officeId,
                    eventType: "session_upcoming_reminder",
                    recipientUserId: recipientId,
                    inAppOnly: true,
                    placeholderData: {
                      caseNumber: session.caseNumber || String(session.id),
                      sessionDate: session.sessionDateHijri || "",
                      sessionTime: session.sessionTime || "",
                      court: session.court || "المحكمة",
                      remainingText,
                      kind: "6h",
                      directLink: `${env.frontendUrl}/sessions/${session.id}`,
                    },
                    relatedRecordType: "session",
                    relatedRecordId: session.id,
                  });
                }
              } catch { /* ignore in-app notification failure */ }

              await markReminderSent(session.id, "6h", officeId);
              sent++;
            }
          }
        }
      }

      const officeResult: OfficeReminderResult = {
        officeId,
        remindersFound,
        sent,
        skipped,
        failed,
        ...(!recipientPhone
          ? { reason: "No authorized recipient phone registered for office" }
          : {}),
      };

      logger.info(
        {
          officeId,
          recipientPhone: maskPhone(recipientPhone),
          remindersFound,
          sent,
          skipped,
        },
        "Office reminder sweep completed",
      );

      results.push(officeResult);
    } catch (err: any) {
      logger.error(
        { officeId, err: err?.message || err },
        "Error processing reminders for office",
      );
      results.push({
        officeId,
        remindersFound: 0,
        sent: 0,
        skipped: 0,
        failed: 1,
        reason: "Office reminder processing failed",
      });
    }
  }

  return results;
}

let started = false;

/** Starts the recurring reminder scheduler. Runs every 1 minute or configured cron schedule. */
export function startReminderScheduler(): void {
  if (started) {
    return;
  }

  started = true;
  // Run an immediate sweep on server startup
  runReminderSweep().catch((err) => {
    logger.error({ err }, "Initial reminder sweep failed");
  });

  cron.schedule(env.reminderCronExpression, () => {
    runReminderSweep().catch((err) => {
      logger.error({ err }, "Reminder sweep failed");
    });
  });

  // Daily sweeps: POA expiry, Staff License expiry & Subscription expiry
  cron.schedule("0 2 * * *", () => {
    runPoaExpirySweep().catch((err) => {
      logger.error({ err }, "Daily POA expiry sweep failed");
    });
    runLicenseExpirySweep().catch((err) => {
      logger.error({ err }, "Daily license expiry sweep failed");
    });
    runSubscriptionExpirySweep().catch((err) => {
      logger.error({ err }, "Daily subscription expiry sweep failed");
    });
  });

  // Hourly sweep: Google Sheets auto-export for offices with configured frequency
  cron.schedule("0 * * * *", () => {
    runGoogleSheetsAutoExportSweep().catch((err) => {
      logger.error({ err }, "Hourly Google Sheets auto-export sweep failed");
    });
  });
  logger.info(
    { cron: env.reminderCronExpression },
    "Tenant-isolated reminder scheduler started successfully",
  );
}
