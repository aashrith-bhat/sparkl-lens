import type { Child, Educator, Settings } from "../types";
import { getDB, mergeRemote, setSyncMeta, setSyncStatus } from "./store";

interface SyncConfig {
  url: string;
  key: string;
}

export interface SyncOutcome {
  ok: boolean;
  pushed: number;
  pulled: number;
  message: string;
}

export function syncConfig(settings: Settings): SyncConfig | null {
  const url = settings.syncUrl.trim().replace(/\/+$/, "");
  const key = settings.syncKey.trim();
  if (!url || !key) return null;
  return { url, key };
}

export function isSyncConfigured(settings: Settings): boolean {
  return Boolean(syncConfig(settings));
}

function headers(config: SyncConfig, extra: Record<string, string> = {}) {
  return {
    apikey: config.key,
    Authorization: `Bearer ${config.key}`,
    ...extra,
  };
}

function explainError(status: number, body: string): string {
  const clean = body.replace(/\s+/g, " ").trim().slice(0, 180);
  if (status === 401 || status === 403) {
    return "Supabase rejected the key. Check the anon key and table policies.";
  }
  if (status === 404) {
    return "A sync table was not found. Run datahub/sql/schema.sql in Supabase.";
  }
  return clean ? `Sync failed (${status}): ${clean}` : `Sync failed (${status}).`;
}

export async function testConnection(
  settings: Settings,
): Promise<{ ok: boolean; message: string }> {
  const config = syncConfig(settings);
  if (!config) return { ok: false, message: "Add the Supabase URL and anon key first." };
  try {
    const response = await fetch(
      `${config.url}/rest/v1/children?select=id&limit=1`,
      { headers: headers(config) },
    );
    if (!response.ok) {
      return { ok: false, message: explainError(response.status, await response.text()) };
    }
    return { ok: true, message: "Connected. The children and educators tables are reachable." };
  } catch {
    return { ok: false, message: "Could not reach Supabase. Records stay on this device." };
  }
}

async function pushCollection<T extends Child | Educator>(
  config: SyncConfig,
  collection: "children" | "educators",
  records: T[],
): Promise<number> {
  if (!records.length) return 0;
  const body = records.map((record) => ({
    id: record.id,
    payload: record,
    updated_at: record.updatedAt,
  }));
  const response = await fetch(`${config.url}/rest/v1/${collection}?on_conflict=id`, {
    method: "POST",
    headers: headers(config, {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const message = explainError(response.status, await response.text());
    throw new Error(`${collection}: ${message}`);
  }
  return records.length;
}

async function pullCollection<T>(
  config: SyncConfig,
  collection: "children" | "educators",
): Promise<T[]> {
  const response = await fetch(
    `${config.url}/rest/v1/${collection}?select=payload,updated_at&order=updated_at.desc&limit=2000`,
    { headers: headers(config) },
  );
  if (!response.ok) {
    throw new Error(`${collection}: ${explainError(response.status, await response.text())}`);
  }
  const rows = (await response.json()) as Array<{ payload?: T; updated_at?: string }>;
  return rows
    .map((row) => row.payload)
    .filter((record): record is T => Boolean(record && (record as { id?: string }).id));
}

export async function syncAll(
  settings: Settings,
  options: { pullOnly?: boolean } = {},
): Promise<SyncOutcome> {
  const config = syncConfig(settings);
  if (!config) {
    return { ok: false, pushed: 0, pulled: 0, message: "Sync is not configured." };
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return {
      ok: false,
      pushed: 0,
      pulled: 0,
      message: "Offline. Changes are saved locally and will sync when a connection returns.",
    };
  }

  const startedAt = new Date().toISOString();
  setSyncMeta({ lastAttemptAt: startedAt });

  const snapshot = getDB();
  const dirtyChildren = options.pullOnly
    ? []
    : snapshot.children.filter((item) => item.syncStatus !== "synced");
  const dirtyEducators = options.pullOnly
    ? []
    : snapshot.educators.filter((item) => item.syncStatus !== "synced");

  try {
    let pushed = 0;
    if (dirtyChildren.length) {
      try {
        pushed += await pushCollection(config, "children", dirtyChildren);
        setSyncStatus(
          "children",
          dirtyChildren.map((item) => item.id),
          "synced",
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : "Children sync failed.";
        setSyncStatus(
          "children",
          dirtyChildren.map((item) => item.id),
          "error",
          message,
        );
        throw error;
      }
    }
    if (dirtyEducators.length) {
      try {
        pushed += await pushCollection(config, "educators", dirtyEducators);
        setSyncStatus(
          "educators",
          dirtyEducators.map((item) => item.id),
          "synced",
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : "Educators sync failed.";
        setSyncStatus(
          "educators",
          dirtyEducators.map((item) => item.id),
          "error",
          message,
        );
        throw error;
      }
    }

    const [remoteChildren, remoteEducators] = await Promise.all([
      pullCollection<Child>(config, "children"),
      pullCollection<Educator>(config, "educators"),
    ]);
    const normalizedChildren = remoteChildren.map((record) => ({
      ...record,
      syncStatus: "synced" as const,
      syncError: undefined,
    }));
    const normalizedEducators = remoteEducators.map((record) => ({
      ...record,
      syncStatus: "synced" as const,
      syncError: undefined,
    }));
    const pulled = mergeRemote(normalizedChildren, normalizedEducators);
    const finishedAt = new Date().toISOString();
    setSyncMeta({ lastSyncedAt: finishedAt, lastError: null });
    return {
      ok: true,
      pushed,
      pulled,
      message:
        pushed || pulled
          ? `Synced: ${pushed} uploaded, ${pulled} updated from the database.`
          : "Everything is up to date.",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed.";
    setSyncMeta({ lastError: message });
    return { ok: false, pushed: 0, pulled: 0, message };
  }
}
