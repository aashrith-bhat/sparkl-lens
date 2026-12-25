import { useSyncExternalStore } from "react";
import { EDUCATORS } from "../data/students";
import type { Educator } from "../types";
import { todayInput } from "./format";

/**
 * Browser-local demo educators added from the Educators directory.
 *
 * Stored only in this browser's localStorage so they survive reloads for
 * review. No server, upload or real staff data is involved.
 */
export const LOCAL_EDUCATORS_STORAGE_KEY = "sparkl-lens-added-educators-v1";
export const EDUCATOR_STORE_CHANGE_EVENT = "sparkl-lens-educators-change";
const EMPTY: Educator[] = [];
const listeners = new Set<() => void>();
let memoryRaw: string | null = null;
let cached: Educator[] | null = null;

export interface NewEducatorInput {
  displayName: string;
  role: string;
  centreId: string;
  centreName: string;
  joinedOn: string;
  currentFocus?: string;
}

function emit(): void {
  listeners.forEach((listener) => listener());
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EDUCATOR_STORE_CHANGE_EVENT));
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isLocalEducator(value: unknown): value is Educator {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Educator>;
  return (
    typeof item.educatorId === "string" &&
    item.educatorId.startsWith("SPK-EDU-") &&
    typeof item.displayName === "string" &&
    typeof item.role === "string" &&
    typeof item.centreId === "string" &&
    typeof item.centreName === "string" &&
    typeof item.joinedOn === "string" &&
    item.recordType === "local-demo" &&
    Array.isArray(item.phoneNumbers) &&
    Array.isArray(item.caseload) &&
    Array.isArray(item.sessions) &&
    Array.isArray(item.teachingMethods) &&
    isStringArray(item.languages) &&
    isStringArray(item.subjectLabels)
  );
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(LOCAL_EDUCATORS_STORAGE_KEY);
  } catch {
    return memoryRaw;
  }
}

function writeRaw(value: string | null): void {
  memoryRaw = value;
  try {
    if (value === null) window.localStorage.removeItem(LOCAL_EDUCATORS_STORAGE_KEY);
    else window.localStorage.setItem(LOCAL_EDUCATORS_STORAGE_KEY, value);
  } catch {
    // Storage unavailable: the in-memory list still works for this tab.
  }
}

export function getLocalEducators(): Educator[] {
  if (cached) return cached;
  const raw = readRaw();
  if (!raw) {
    cached = EMPTY;
    return cached;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    cached = Array.isArray(parsed) ? parsed.filter(isLocalEducator) : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function setLocalEducators(next: Educator[]): void {
  cached = next.length ? next : EMPTY;
  writeRaw(next.length ? JSON.stringify(next) : null);
  emit();
  if (cached.length === 0) {
    // Keep an empty array identity for useSyncExternalStore snapshots.
    cached = EMPTY;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === LOCAL_EDUCATORS_STORAGE_KEY) {
      cached = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getAllEducators(): Educator[] {
  return [...EDUCATORS, ...getLocalEducators()];
}

export function findEducator(educatorId: string): Educator | undefined {
  const needle = educatorId.trim().toLowerCase();
  return getAllEducators().find((educator) => educator.educatorId.toLowerCase() === needle);
}

export function addLocalEducator(input: NewEducatorInput): Educator {
  const existing = getAllEducators();
  const maxNumber = existing.reduce((max, educator) => {
    const match = /-(\d+)$/.exec(educator.educatorId);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  const nextNumber = maxNumber + 1;
  const educatorId = `SPK-EDU-${String(nextNumber).padStart(3, "0")}`;
  const educator: Educator = {
    educatorId,
    displayName: input.displayName.trim(),
    recordType: "local-demo",
    role: input.role.trim(),
    centreId: input.centreId,
    centreName: input.centreName,
    joinedOn: input.joinedOn || todayInput(),
    phoneNumbers: [
      {
        label: "Primary",
        number: `+91 00000 0${String(1000 + nextNumber)}`,
        simulated: true,
      },
    ],
    qualifications: "Not recorded — added locally",
    priorExperience: "Not recorded — added locally",
    languages: [],
    subjectLabels: [],
    background:
      "Added locally in this browser for prototype demonstration. Background details have not been entered yet.",
    teachingApproach: "Not recorded yet.",
    teachingMethods: [],
    currentFocus:
      input.currentFocus?.trim() || "Newly added educator — current focus to be confirmed.",
    caseload: [],
    sessions: [],
  };
  setLocalEducators([...getLocalEducators(), educator]);
  return educator;
}

export function removeLocalEducator(educatorId: string): void {
  setLocalEducators(
    getLocalEducators().filter((educator) => educator.educatorId !== educatorId),
  );
}

export function useLocalEducators(): Educator[] {
  return useSyncExternalStore(subscribe, getLocalEducators, () => EMPTY);
}

export function useAllEducators(): Educator[] {
  const local = useLocalEducators();
  return local.length ? [...EDUCATORS, ...local] : EDUCATORS;
}
