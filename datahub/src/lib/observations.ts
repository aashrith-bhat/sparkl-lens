import { OBSERVATION_CATEGORIES } from "../data/students";
import type { Observation, ObservationCategoryId } from "../types";

const STORAGE_KEY = "sparkl-lens-task3-observations-v1";

export interface ObservationInput {
  date: string;
  category: ObservationCategoryId;
  note: string;
}

function isCategory(value: unknown): value is ObservationCategoryId {
  return OBSERVATION_CATEGORIES.some((category) => category.id === value);
}

export function observationCategoryLabel(category: ObservationCategoryId): string {
  return OBSERVATION_CATEGORIES.find((item) => item.id === category)?.label ?? category;
}

function isStoredObservation(value: unknown): value is Observation {
  if (!value || typeof value !== "object") return false;
  const item = value as Observation;
  return (
    typeof item.id === "string" &&
    typeof item.date === "string" &&
    isCategory(item.category) &&
    typeof item.note === "string"
  );
}

function readStore(): Record<string, Observation[]> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const next: Record<string, Observation[]> = {};
    for (const [uid, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) next[uid] = value.filter(isStoredObservation);
    }
    return next;
  } catch {
    return {};
  }
}

export function loadLocalObservations(uid: string): Observation[] {
  return readStore()[uid] ?? [];
}

export function saveLocalObservation(uid: string, input: ObservationInput): Observation {
  const observation: Observation = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? `obs-local-${crypto.randomUUID()}`
        : `obs-local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    date: input.date,
    category: input.category,
    note: input.note,
    recordedBy: "Added in this browser",
    isLocal: true,
  };
  const store = readStore();
  const existing = store[uid] ?? [];
  store[uid] = [...existing, observation];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // The entry still appears for this session if storage is unavailable.
  }
  return observation;
}

export function sortObservations(list: Observation[]): Observation[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.id.localeCompare(b.id);
  });
}
