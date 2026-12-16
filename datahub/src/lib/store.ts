import { useSyncExternalStore } from "react";
import { CENTRE_BY_ID } from "../data/centres";
import { makeSeedDatabase } from "../data/seed";
import type {
  CentreId,
  Child,
  ChildInput,
  Database,
  Educator,
  EducatorInput,
  JourneyEvent,
  JourneyType,
  Settings,
  SyncMeta,
  SyncStatus,
  TeachingAssignment,
} from "../types";

// Legacy storage key kept so existing local records survive the SparkL Lens rename.
const KEY = "sparkl-datahub-v1";
const VERSION = 1;

const listeners = new Set<() => void>();

function makeDeviceId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `device-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function newId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function load(): Database {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (
        parsed &&
        parsed.version === VERSION &&
        Array.isArray(parsed.children) &&
        Array.isArray(parsed.educators)
      ) {
        if (!parsed.deviceId) parsed.deviceId = makeDeviceId();
        parsed.settings = {
          syncUrl: parsed.settings?.syncUrl ?? "",
          syncKey: parsed.settings?.syncKey ?? "",
        };
        parsed.sync = {
          lastSyncedAt: parsed.sync?.lastSyncedAt ?? null,
          lastAttemptAt: parsed.sync?.lastAttemptAt ?? null,
          lastError: parsed.sync?.lastError ?? null,
        };
        return parsed;
      }
    }
  } catch {
    // Corrupt or blocked storage falls back to the seeded database.
  }
  const seeded = makeSeedDatabase();
  persist(seeded);
  return seeded;
}

function persist(database: Database): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(database));
  } catch {
    // If storage is full, the session still works in memory.
  }
}

let state: Database = load();

function emit(): void {
  for (const listener of listeners) listener();
}

export function getDB(): Database {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDB(): Database {
  return useSyncExternalStore(subscribe, getDB, getDB);
}

function update(mutator: (draft: Database) => void): void {
  const next = structuredClone(state) as Database;
  mutator(next);
  state = next;
  persist(state);
  emit();
}

function touch(): string {
  return new Date().toISOString();
}

export function updateSettings(patch: Partial<Settings>): void {
  update((draft) => {
    draft.settings = { ...draft.settings, ...patch };
  });
}

export function setSyncMeta(patch: Partial<SyncMeta>): void {
  update((draft) => {
    draft.sync = { ...draft.sync, ...patch };
  });
}

function nextChildCode(draft: Database, centreId: CentreId): string {
  const centre = CENTRE_BY_ID[centreId];
  const prefix = `SPK-${centre.code}-`;
  const highest = draft.children.reduce((max, child) => {
    if (!child.code.startsWith(prefix)) return max;
    const numeric = Number(child.code.slice(prefix.length));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 0);
  return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}

export function addChild(input: ChildInput): Child {
  let created: Child | null = null;
  update((draft) => {
    const centre = CENTRE_BY_ID[input.centreId];
    const now = touch();
    created = {
      id: newId("child"),
      code: nextChildCode(draft, input.centreId),
      name: input.name.trim(),
      gender: input.gender,
      dateOfBirth: input.dateOfBirth,
      standard: input.standard,
      school: centre.school,
      centreId: input.centreId,
      joinedOn: input.joinedOn,
      homeLanguage: input.homeLanguage.trim(),
      guardianName: input.guardianName.trim(),
      guardianRelation: input.guardianRelation.trim(),
      guardianPhone: input.guardianPhone.trim(),
      addressArea: input.addressArea.trim(),
      status: input.status,
      notes: input.notes.trim(),
      updatedAt: now,
      syncStatus: "local",
      isDemo: false,
    };
    draft.children.unshift(created);
  });
  if (!created) throw new Error("Child could not be created");
  return created;
}

export function updateChild(childId: string, input: ChildInput): void {
  update((draft) => {
    const child = draft.children.find((item) => item.id === childId);
    if (!child) return;
    const centre = CENTRE_BY_ID[input.centreId];
    Object.assign(child, {
      name: input.name.trim(),
      gender: input.gender,
      dateOfBirth: input.dateOfBirth,
      standard: input.standard,
      school: centre.school,
      centreId: input.centreId,
      joinedOn: input.joinedOn,
      homeLanguage: input.homeLanguage.trim(),
      guardianName: input.guardianName.trim(),
      guardianRelation: input.guardianRelation.trim(),
      guardianPhone: input.guardianPhone.trim(),
      addressArea: input.addressArea.trim(),
      status: input.status,
      notes: input.notes.trim(),
      updatedAt: touch(),
      syncStatus: "local",
    });
  });
}

export function setChildStatus(childId: string, status: Child["status"]): void {
  update((draft) => {
    const child = draft.children.find((item) => item.id === childId);
    if (!child) return;
    child.status = status;
    child.updatedAt = touch();
    child.syncStatus = "local";
  });
}

function nextEducatorCode(draft: Database): string {
  const highest = draft.educators.reduce((max, educator) => {
    const numeric = Number(educator.code.replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 0);
  return `EDU-${String(highest + 1).padStart(3, "0")}`;
}

function joinedEvent(role: string, centreIds: CentreId[], joinedOn: string): JourneyEvent {
  const names = centreIds.length
    ? centreIds.map((id) => CENTRE_BY_ID[id]?.shortName ?? id).join(", ")
    : "the programme team";
  return {
    id: newId("journey"),
    date: joinedOn,
    type: "joined",
    title: `Joined Project SparkL as ${role || "Educator"}`,
    detail: `Started working with ${names}.`,
  };
}

export function addEducator(input: EducatorInput): Educator {
  let created: Educator | null = null;
  update((draft) => {
    const now = touch();
    created = {
      id: newId("edu"),
      code: nextEducatorCode(draft),
      name: input.name.trim(),
      role: input.role.trim(),
      centreIds: input.centreIds,
      joinedOn: input.joinedOn,
      status: input.status,
      qualification: input.qualification.trim(),
      languages: input.languages,
      phone: input.phone.trim(),
      email: input.email.trim(),
      bio: input.bio.trim(),
      teaching: [],
      journey: [joinedEvent(input.role.trim(), input.centreIds, input.joinedOn)],
      updatedAt: now,
      syncStatus: "local",
      isDemo: false,
    };
    draft.educators.unshift(created);
  });
  if (!created) throw new Error("Educator could not be created");
  return created;
}

export function updateEducator(educatorId: string, input: EducatorInput): void {
  update((draft) => {
    const educator = draft.educators.find((item) => item.id === educatorId);
    if (!educator) return;
    Object.assign(educator, {
      name: input.name.trim(),
      role: input.role.trim(),
      centreIds: input.centreIds,
      joinedOn: input.joinedOn,
      status: input.status,
      qualification: input.qualification.trim(),
      languages: input.languages,
      phone: input.phone.trim(),
      email: input.email.trim(),
      bio: input.bio.trim(),
      updatedAt: touch(),
      syncStatus: "local",
    });
  });
}

export function setEducatorTeaching(educatorId: string, teaching: TeachingAssignment[]): void {
  update((draft) => {
    const educator = draft.educators.find((item) => item.id === educatorId);
    if (!educator) return;
    educator.teaching = teaching
      .filter((entry) => entry.levels.length > 0)
      .map((entry) => ({
        subject: entry.subject,
        levels: entry.levels,
        focus: entry.focus.trim(),
      }));
    educator.updatedAt = touch();
    educator.syncStatus = "local";
  });
}

export function addJourneyEvent(
  educatorId: string,
  input: { date: string; type: JourneyType; title: string; detail: string },
): void {
  update((draft) => {
    const educator = draft.educators.find((item) => item.id === educatorId);
    if (!educator) return;
    educator.journey.unshift({
      id: newId("journey"),
      date: input.date,
      type: input.type,
      title: input.title.trim(),
      detail: input.detail.trim(),
    });
    educator.journey.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    educator.updatedAt = touch();
    educator.syncStatus = "local";
  });
}

export function setEducatorStatus(educatorId: string, status: Educator["status"]): void {
  update((draft) => {
    const educator = draft.educators.find((item) => item.id === educatorId);
    if (!educator) return;
    educator.status = status;
    educator.updatedAt = touch();
    educator.syncStatus = "local";
  });
}

export function setSyncStatus(
  collection: "children" | "educators",
  ids: string[],
  status: SyncStatus,
  error?: string,
): void {
  if (!ids.length) return;
  const idSet = new Set(ids);
  update((draft) => {
    const list = draft[collection];
    for (const record of list) {
      if (!idSet.has(record.id)) continue;
      record.syncStatus = status;
      record.syncError = error;
    }
  });
}

export function mergeRemote(children: Child[], educators: Educator[]): number {
  let changed = 0;
  update((draft) => {
    const childMap = new Map(draft.children.map((item) => [item.id, item]));
    for (const remote of children) {
      if (!remote?.id) continue;
      const local = childMap.get(remote.id);
      if (!local) {
        draft.children.push({ ...remote, syncStatus: "synced", isDemo: Boolean(remote.isDemo) });
        changed += 1;
        continue;
      }
      if (new Date(remote.updatedAt).getTime() > new Date(local.updatedAt).getTime()) {
        Object.assign(local, {
          ...remote,
          syncStatus: "synced",
          isDemo: remote.isDemo ?? local.isDemo,
        });
        changed += 1;
      }
    }
    const educatorMap = new Map(draft.educators.map((item) => [item.id, item]));
    for (const remote of educators) {
      if (!remote?.id) continue;
      const local = educatorMap.get(remote.id);
      if (!local) {
        draft.educators.push({ ...remote, syncStatus: "synced", isDemo: Boolean(remote.isDemo) });
        changed += 1;
        continue;
      }
      if (new Date(remote.updatedAt).getTime() > new Date(local.updatedAt).getTime()) {
        Object.assign(local, {
          ...remote,
          syncStatus: "synced",
          isDemo: remote.isDemo ?? local.isDemo,
        });
        changed += 1;
      }
    }
  });
  return changed;
}

export function resetDemo(): void {
  const next = makeSeedDatabase();
  next.settings = state.settings;
  next.deviceId = state.deviceId || next.deviceId;
  state = next;
  persist(state);
  emit();
}

export function clearAll(): void {
  const deviceId = state.deviceId || makeDeviceId();
  state = {
    version: VERSION,
    seededAt: state.seededAt,
    deviceId,
    children: [],
    educators: [],
    settings: state.settings,
    sync: { lastSyncedAt: null, lastAttemptAt: null, lastError: null },
  };
  persist(state);
  emit();
}
