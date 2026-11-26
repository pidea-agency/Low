/**
 * settings-store.ts
 *
 * Persists runtime application settings to Supabase table `platform_settings` (key: 'app_settings'),
 * with sensitive secrets (tokens, API keys, instance IDs) encrypted at rest using AES-256-GCM
 * with the SETTINGS_ENCRYPTION_KEY pattern.
 *
 * Falls back to disk (/tmp/settings.json or <cwd>/settings.json) and process.env when Supabase
 * is offline or not configured.
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { logger } from "../lib/logger";
import { getSupabaseClient } from "../services/supabase.service";
import { encryptSecret, decryptSecret, isEncrypted } from "../lib/encryption";

const currentDirname = typeof __dirname !== "undefined" ? __dirname : fileURLToPath(new URL(".", import.meta.url));

export interface AppSettings {
  /** AI Provider API key (e.g. OpenRouter, OpenAI, Groq) */
  aiApiKey?: string;
  /** AI Provider Base URL */
  aiBaseUrl?: string;
  /** AI Model identifier */
  aiModel?: string;
  /** Google Spreadsheet ID (from the Sheet URL) */
  googleSpreadsheetId?: string;
  /** Tab/sheet name inside the spreadsheet (defaults to "Sessions") */
  googleSheetName?: string;
  /** Hugging Face API Token */
  hfApiToken?: string;
  /** Hugging Face Model */
  hfModel?: string;
  /** WhatsApp Phone Number to receive reminders */
  whatsappNumber?: string;
  /** Optional WhatsApp API Gateway URL (base URL) */
  whatsappApiUrl?: string;
  /** Optional WhatsApp API Token/Key */
  whatsappToken?: string;
  /** Green API Instance ID (e.g. 7107XXXXXXXXX) */
  whatsappInstanceId?: string;
  /** Whether WhatsApp instance was verified and connected */
  whatsappConnected?: boolean;
  /** Dedicated Super Admin Green API Instance ID (isolated from offices) */
  superAdminWhatsappInstanceId?: string;
  /** Dedicated Super Admin Green API Token (isolated from offices) */
  superAdminWhatsappToken?: string;
  /** Dedicated Super Admin Green API URL */
  superAdminWhatsappApiUrl?: string;
  /** Dedicated Super Admin WhatsApp Phone Number */
  superAdminWhatsappNumber?: string;
  /** Whether Super Admin WhatsApp instance is verified and connected */
  superAdminWhatsappConnected?: boolean;
  /** Dedicated Super Admin Google Spreadsheet ID for central offices & subscriptions sync */
  superAdminGoogleSpreadsheetId?: string;
  /** Dedicated Super Admin Sheet tab name (e.g. "مكاتب المحاماة والاشتراكات") */
  superAdminGoogleSheetName?: string;
  /** Dedicated Super Admin Google Service Account JSON (optional override) */
  superAdminGoogleServiceAccountJson?: string;
  /** Timestamp of last successful Super Admin Google Sheets sync */
  superAdminGoogleLastSyncAt?: string;
}

const SENSITIVE_KEYS: (keyof AppSettings)[] = [
  "whatsappToken",
  "whatsappInstanceId",
  "whatsappApiUrl",
  "superAdminWhatsappToken",
  "superAdminWhatsappInstanceId",
  "superAdminWhatsappApiUrl",
  "superAdminGoogleServiceAccountJson",
  "aiApiKey",
  "hfApiToken",
];

/**
 * On Vercel, the filesystem is read-only except for /tmp.
 * Priority order: in-memory _cache > Supabase platform_settings > /tmp/settings.json > process.env
 */
const TMP_SETTINGS_PATH = resolve("/tmp", "settings.json");
const LOCAL_SETTINGS_PATH = resolve(process.cwd(), "settings.json");
const ALT_SETTINGS_PATH = resolve(process.cwd(), "artifacts", "api-server", "settings.json");

function loadFromDisk(): AppSettings {
  const pathsToTry = [
    LOCAL_SETTINGS_PATH,
    ALT_SETTINGS_PATH,
    resolve(currentDirname, "..", "..", "settings.json"),
    resolve(currentDirname, "..", "..", "..", "settings.json"),
    TMP_SETTINGS_PATH,
  ];
  let result: AppSettings = {};
  for (const p of pathsToTry) {
    try {
      if (existsSync(p)) {
        const raw = readFileSync(p, "utf-8");
        const parsed = JSON.parse(raw) as Record<string, any>;
        if (parsed && typeof parsed === "object") {
          // Decrypt any encrypted fields that might be stored locally
          const decrypted = decryptSettings(parsed);
          result = { ...decrypted, ...result };
        }
      }
    } catch {
      // ignore & try next path
    }
  }
  return result;
}

function saveToDisk(settings: AppSettings): void {
  const encrypted = encryptSettings(settings);
  const content = JSON.stringify(encrypted, null, 2);
  // Try /tmp first (always writable on Vercel)
  try {
    writeFileSync(TMP_SETTINGS_PATH, content, "utf-8");
    return;
  } catch {
    // /tmp failed, try local path
  }
  try {
    writeFileSync(LOCAL_SETTINGS_PATH, content, "utf-8");
  } catch (err) {
    logger.warn({ err }, "Failed to persist settings.json to any path");
  }
}

/**
 * Decrypts any fields stored with enc:v1 format
 */
function decryptSettings(raw: Record<string, any>): Partial<AppSettings> {
  const result: Partial<AppSettings> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && v) {
      if (isEncrypted(v)) {
        try {
          (result as any)[k] = decryptSecret(v);
        } catch (err) {
          logger.warn({ key: k, err }, "Failed to decrypt setting value, keeping raw");
          (result as any)[k] = v;
        }
      } else {
        (result as any)[k] = v;
      }
    } else if (v !== undefined) {
      (result as any)[k] = v;
    }
  }
  return result;
}

/**
 * Encrypts sensitive fields with AES-256-GCM using SETTINGS_ENCRYPTION_KEY
 */
function encryptSettings(settings: AppSettings): Record<string, any> {
  const payload: Record<string, any> = {};
  for (const [k, v] of Object.entries(settings) as [keyof AppSettings, string | undefined][]) {
    if (v !== undefined && v !== "") {
      if (SENSITIVE_KEYS.includes(k)) {
        payload[k] = encryptSecret(v);
      } else {
        payload[k] = v;
      }
    }
  }
  return payload;
}

// In-memory cache — loaded once at module init, updated on every save/refresh.
let _cache: AppSettings = loadFromDisk();
let _loadedFromSupabase = false;

const SYSTEM_SETTINGS_USER_ID = "00000000-0000-0000-0000-000000000001";
const SYSTEM_SETTINGS_USERNAME = "__platform_settings__";

/**
 * Ensures settings are loaded from Supabase at least once before reading.
 * Guarantees that cold starts or fresh deployments will not read empty cache.
 */
export async function ensureSettingsLoaded(): Promise<AppSettings> {
  if (!_loadedFromSupabase) {
    await refreshSettingsFromSupabase();
  }
  return getSettings();
}

/**
 * Asynchronously refreshes in-memory settings from Supabase (authoritative permanent store).
 * Prioritizes dedicated storage in subscription_notes and normalized columns on the system record,
 * with automatic fallback and migration from legacy google_service_account_json.
 */
export async function refreshSettingsFromSupabase(): Promise<AppSettings> {
  const client = getSupabaseClient();
  if (client) {
    try {
      // 1. Primary permanent store: app_users system row
      const { data: userRow, error: userErr } = await client
        .from("app_users")
        .select("subscription_notes, google_service_account_json, phone, google_sheet_name, google_spreadsheet_id, updated_at")
        .eq("id", SYSTEM_SETTINGS_USER_ID)
        .maybeSingle();

      if (!userErr && userRow) {
        // Dedicated storage column takes precedence, then legacy blob
        const settingsBlob = userRow.subscription_notes || userRow.google_service_account_json;
        if (settingsBlob) {
          try {
            const parsed = JSON.parse(settingsBlob);
            if (parsed && typeof parsed === "object") {
              const decrypted = decryptSettings(parsed);

              // Merge normalized columns if present on record
              if (userRow.phone && !decrypted.whatsappNumber) {
                decrypted.whatsappNumber = userRow.phone;
              }
              if (userRow.google_sheet_name && !decrypted.googleSheetName) {
                decrypted.googleSheetName = userRow.google_sheet_name;
              }
              if (userRow.google_spreadsheet_id && !decrypted.googleSpreadsheetId) {
                decrypted.googleSpreadsheetId = userRow.google_spreadsheet_id;
              }

              _cache = { ..._cache, ...decrypted };
              _loadedFromSupabase = true;
              logger.info("Loaded persistent AppSettings from Supabase app_users permanent storage");
              return getSettings();
            }
          } catch (e) {
            logger.warn({ err: e }, "Failed to parse system settings JSON from app_users");
          }
        }
      }

      // 2. Secondary fallback store: platform_settings table (if provisioned)
      const { data, error } = await client
        .from("platform_settings")
        .select("value, updated_at")
        .eq("key", "app_settings")
        .single();

      if (!error && data?.value && typeof data.value === "object") {
        const decrypted = decryptSettings(data.value);
        _cache = { ..._cache, ...decrypted };
        _loadedFromSupabase = true;
        return getSettings();
      }
    } catch (err) {
      logger.warn({ err }, "Exception fetching settings from Supabase");
    }
  }

  return getSettings();
}

/**
 * Persists settings permanently to Supabase with true read-modify-write merging.
 * Never overwrites existing unmentioned keys.
 * Uses dedicated subscription_notes storage and normalized columns on the system record.
 */
async function saveToSupabase(settings: AppSettings): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  let saved = false;

  try {
    // 1. Read existing row to perform safe read-modify-write
    const { data: existingRow } = await client
      .from("app_users")
      .select("subscription_notes, google_service_account_json, phone, google_sheet_name, google_spreadsheet_id")
      .eq("id", SYSTEM_SETTINGS_USER_ID)
      .maybeSingle();

    let existingDecrypted: Partial<AppSettings> = {};
    const existingBlob = existingRow?.subscription_notes || existingRow?.google_service_account_json;
    if (existingBlob) {
      try {
        const parsed = JSON.parse(existingBlob);
        if (parsed && typeof parsed === "object") {
          existingDecrypted = decryptSettings(parsed);
        }
      } catch {}
    }

    if (existingRow?.phone && !existingDecrypted.whatsappNumber) {
      existingDecrypted.whatsappNumber = existingRow.phone;
    }
    if (existingRow?.google_sheet_name && !existingDecrypted.googleSheetName) {
      existingDecrypted.googleSheetName = existingRow.google_sheet_name;
    }
    if (existingRow?.google_spreadsheet_id && !existingDecrypted.googleSpreadsheetId) {
      existingDecrypted.googleSpreadsheetId = existingRow.google_spreadsheet_id;
    }

    // Merge: incoming settings on top of existing stored settings
    const mergedSettings: AppSettings = {
      ...existingDecrypted,
      ...settings,
    };

    // Clean out deleted keys (empty strings)
    for (const [k, v] of Object.entries(settings) as [keyof AppSettings, string | undefined][]) {
      if (v === "") {
        delete mergedSettings[k];
      }
    }

    const encrypted = encryptSettings(mergedSettings);
    const encryptedBlob = JSON.stringify(encrypted);

    const { error: userErr } = await client.from("app_users").upsert({
      id: SYSTEM_SETTINGS_USER_ID,
      username: SYSTEM_SETTINGS_USERNAME,
      role: "super_admin",
      status: "active",
      plan_tier: "pro",
      billing_cycle: "annual",
      password_hash: "SYSTEM_INTERNAL_KEY",
      // Dedicated storage column (never used for google service accounts)
      subscription_notes: encryptedBlob,
      // Normalized columns
      phone: mergedSettings.whatsappNumber || null,
      google_sheet_name: mergedSettings.googleSheetName || null,
      google_spreadsheet_id: mergedSettings.googleSpreadsheetId || null,
      // Legacy column mirrored for backward compatibility
      google_service_account_json: encryptedBlob,
      updated_at: new Date().toISOString(),
    });

    if (!userErr) {
      logger.info("Encrypted AppSettings safely persisted permanently to Supabase (read-modify-write)");
      saved = true;
    } else {
      logger.warn({ code: userErr.code, message: userErr.message }, "Failed to upsert settings to app_users");
    }

    // 2. Secondary fallback: platform_settings table if it exists
    try {
      await client.from("platform_settings").upsert({
        key: "app_settings",
        value: encrypted,
        updated_at: new Date().toISOString(),
      });
    } catch {}
  } catch (err) {
    logger.warn({ err }, "Exception persisting app_settings to Supabase");
  }

  return saved;
}

/**
 * Return the current settings.
 * Priority: in-memory _cache (synced with Supabase) > /tmp disk > process.env
 */
export function getSettings(): AppSettings {
  return {
    hfApiToken:          _cache.hfApiToken          || process.env.HF_API_TOKEN          || process.env.HF_TOKEN             || undefined,
    hfModel:             _cache.hfModel              || process.env.HF_MODEL               || undefined,
    whatsappNumber:      _cache.whatsappNumber       || process.env.WHATSAPP_NUMBER        || undefined,
    whatsappApiUrl:      _cache.whatsappApiUrl       || process.env.WHATSAPP_API_URL       || undefined,
    whatsappToken:       _cache.whatsappToken        || process.env.WHATSAPP_TOKEN         || undefined,
    whatsappInstanceId:  _cache.whatsappInstanceId   || process.env.WHATSAPP_INSTANCE_ID   || undefined,
    aiApiKey:            _cache.aiApiKey             || process.env.AI_API_KEY             || process.env.OPENAI_API_KEY      || undefined,
    aiBaseUrl:           _cache.aiBaseUrl            || process.env.AI_BASE_URL            || undefined,
    aiModel:             _cache.aiModel              || process.env.AI_MODEL               || undefined,
    googleSpreadsheetId: _cache.googleSpreadsheetId  || process.env.GOOGLE_SPREADSHEET_ID  || undefined,
    googleSheetName:     _cache.googleSheetName      || process.env.GOOGLE_SHEET_NAME      || undefined,
    superAdminWhatsappInstanceId: _cache.superAdminWhatsappInstanceId || process.env.SUPERADMIN_WHATSAPP_INSTANCE_ID || undefined,
    superAdminWhatsappToken:      _cache.superAdminWhatsappToken      || process.env.SUPERADMIN_WHATSAPP_TOKEN       || undefined,
    superAdminWhatsappApiUrl:     _cache.superAdminWhatsappApiUrl     || process.env.SUPERADMIN_WHATSAPP_API_URL     || undefined,
    superAdminWhatsappNumber:     _cache.superAdminWhatsappNumber     || process.env.SUPERADMIN_WHATSAPP_NUMBER     || undefined,
    superAdminWhatsappConnected:  _cache.superAdminWhatsappConnected  || undefined,
    superAdminGoogleSpreadsheetId: _cache.superAdminGoogleSpreadsheetId || process.env.SUPERADMIN_GOOGLE_SPREADSHEET_ID || undefined,
    superAdminGoogleSheetName:    _cache.superAdminGoogleSheetName     || process.env.SUPERADMIN_GOOGLE_SHEET_NAME    || undefined,
    superAdminGoogleServiceAccountJson: _cache.superAdminGoogleServiceAccountJson || undefined,
    superAdminGoogleLastSyncAt:   _cache.superAdminGoogleLastSyncAt   || undefined,
  };
}

/**
 * Merge `patch` into the current settings, persist encrypted to Supabase (and local disk fallback),
 * and update the in-memory cache.
 */
export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  // Ensure authoritative persistent store is loaded before applying patch
  await ensureSettingsLoaded();

  // Strip empty strings so they don't shadow env var fallbacks
  const cleaned: Partial<AppSettings> = {};
  for (const [k, v] of Object.entries(patch) as [keyof AppSettings, string | undefined][]) {
    if (v !== undefined && v !== "") {
      (cleaned as Record<string, string>)[k] = v as string;
    }
  }

  _cache = { ..._cache, ...cleaned };

  // If the user explicitly set a value to "" we should delete that key
  if (patch.aiApiKey === "") delete _cache.aiApiKey;
  if (patch.aiBaseUrl === "") delete _cache.aiBaseUrl;
  if (patch.aiModel === "") delete _cache.aiModel;
  if (patch.googleSpreadsheetId === "") delete _cache.googleSpreadsheetId;
  if (patch.googleSheetName === "") delete _cache.googleSheetName;
  if (patch.hfApiToken === "") delete _cache.hfApiToken;
  if (patch.hfModel === "") delete _cache.hfModel;
  if (patch.whatsappNumber === "") delete _cache.whatsappNumber;
  if (patch.whatsappApiUrl === "") delete _cache.whatsappApiUrl;
  if (patch.whatsappToken === "") delete _cache.whatsappToken;
  if (patch.whatsappInstanceId === "") delete _cache.whatsappInstanceId;
  if (patch.superAdminWhatsappNumber === "") delete _cache.superAdminWhatsappNumber;
  if (patch.superAdminWhatsappApiUrl === "") delete _cache.superAdminWhatsappApiUrl;
  if (patch.superAdminWhatsappToken === "") delete _cache.superAdminWhatsappToken;
  if (patch.superAdminWhatsappInstanceId === "") delete _cache.superAdminWhatsappInstanceId;
  if (patch.superAdminGoogleSpreadsheetId === "") delete _cache.superAdminGoogleSpreadsheetId;
  if (patch.superAdminGoogleSheetName === "") delete _cache.superAdminGoogleSheetName;
  if (patch.superAdminGoogleServiceAccountJson === "") delete _cache.superAdminGoogleServiceAccountJson;

  // 1. Persist encrypted to Supabase platform_settings
  await saveToSupabase(_cache);

  // 2. Persist to disk fallback
  saveToDisk(_cache);

  return getSettings();
}

/**
 * Synchronous variant of saveSettings for non-async callers.
 */
export function saveSettingsSync(patch: Partial<AppSettings>): AppSettings {
  void saveSettings(patch);
  return getSettings();
}
