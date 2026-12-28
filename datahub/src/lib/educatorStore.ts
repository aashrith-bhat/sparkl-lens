import { useMemo, useSyncExternalStore } from "react";
import { ACADEMIC_YEARS, EDUCATORS } from "../data/students";
import type { Educator, SubjectId } from "../types";
import { todayInput } from "./format";
import { getImportedEducators, useImportVersion } from "./importStore";

/**
 * Browser-local demo educators added from the Educators directory.
 *
 * Stored only in this browser's localStorage so they survive reloads for
 * review. No server, upload or real staff data is involved.
 */
export const LOCAL_EDUCATORS_STORAGE_KEY = "sparkl-lens-added-educators-v1";
export const EDUCATOR_STORE_CHANGE_EVENT = "sparkl-lens-educators-change";
const EMPTY: Educator[] = [];
const VALID_SUBJECTS: SubjectId[] = ["kannada", "maths", "english"];
const LABEL_TO_SUBJECT: Record<string, SubjectId> = {
  Kannada: "kannada",
  Maths: "maths",
  English: "english",
};
const listeners = new Set<() => void>();
let memoryRaw: string | null = null;
let cached: Educator[] | null = null;

export interface NewEducatorInput {
  displayName: string;
  centreId: string;
  centreName: string;
  joinedOn: string;
  subjectIds: SubjectId[];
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

export function academicYearsForJoinedOn(joinedOn: string): string[] {
  if (!joinedOn) return ACADEMIC_YEARS.length ? [ACADEMIC_YEARS[0]] : [];
  const year = Number(joinedOn.slice(0, 4));
  const month = Number(joinedOn.slice(5, 7));
  if (!Number.isFinite(year) || !Number.isFinite(month)) return ACADEMIC_YEARS;
  const startYear = month >= 6 ? year : year - 1;
  const matching = ACADEMIC_YEARS.filter((item) => Number(item.slice(0, 4)) >= startYear);
  return matching.length ? matching : [ACADEMIC_YEARS[0] ?? "2025-26"];
}

function normalizeSubjectIds(raw: Partial<Educator> & { subjectLabels?: unknown }): SubjectId[] {
  let ids: string[] = [];
  if (Array.isArray(raw.subjectIds)) {
    ids = raw.subjectIds.filter((item) => typeof item === "string");
  } else if (isStringArray(raw.subjectLabels)) {
    ids = raw.subjectLabels
      .map((label) => LABEL_TO_SUBJECT[label])
      .filter((item): item is SubjectId => Boolean(item));
  }
  return VALID_SUBJECTS.filter((subject) => ids.includes(subject));
}

function normalizeLocalEducator(value: unknown): Educator | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<Educator> & { subjectLabels?: unknown; role?: unknown };
  if (
    typeof item.educatorId !== "string" ||
    !item.educatorId.startsWith("SPK-EDU-") ||
    typeof item.displayName !== "string" ||
    typeof item.centreId !== "string" ||
    typeof item.centreName !== "string" ||
    typeof item.joinedOn !== "string" ||
    item.recordType !== "local-demo"
  ) {
    return null;
  }
  const joinedOn = item.joinedOn || todayInput();
  const academicYears =
    isStringArray(item.academicYears) && item.academicYears.length
      ? ACADEMIC_YEARS.filter((year) => item.academicYears!.includes(year))
      : academicYearsForJoinedOn(joinedOn);
  const phoneNumbers = Array.isArray(item.phoneNumbers)
    ? item.phoneNumbers
        .filter(
          (phone): phone is { label: string; number: string } =>
            Boolean(phone) && typeof phone.label === "string" && typeof phone.number === "string",
        )
        .map((phone) => ({ label: phone.label, number: phone.number }))
    : [];
  const caseload = Array.isArray(item.caseload)
    ? item.caseload
        .filter(
          (entry): entry is { studentUid: string; focus: string } =>
            Boolean(entry) &&
            typeof entry.studentUid === "string" &&
            typeof entry.focus === "string",
        )
        .map((entry) => ({ studentUid: entry.studentUid, focus: entry.focus }))
    : [];

  return {
    educatorId: item.educatorId,
    displayName: item.displayName,
    recordType: "local-demo",
    centreId: item.centreId,
    centreName: item.centreName,
    joinedOn,
    academicYears,
    subjectIds: normalizeSubjectIds(item),
    phoneNumbers,
    qualifications: typeof item.qualifications === "string" ? item.qualifications : "Not recorded — added locally",
    priorExperience: typeof item.priorExperience === "string" ? item.priorExperience : "Not recorded — added locally",
    languages: isStringArray(item.languages) ? item.languages : [],
    background:
      typeof item.background === "string"
        ? item.background
        : "Added locally in this browser for prototype demonstration. Background details have not been entered yet.",
    teachingApproach:
      typeof item.teachingApproach === "string" ? item.teachingApproach : "Not recorded yet.",
    teachingMethods: isStringArray(item.teachingMethods) ? item.teachingMethods : [],
    currentFocus:
      typeof item.currentFocus === "string" && item.currentFocus.trim()
        ? item.currentFocus
        : "Newly added skill educator — current focus to be confirmed.",
    caseload,
  };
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
    cached = Array.isArray(parsed)
      ? parsed
          .map(normalizeLocalEducator)
          .filter((item): item is Educator => item !== null)
      : EMPTY;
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

function combineEducators(local: Educator[], imported: Educator[]): Educator[] {
  const map = new Map<string, Educator>();
  for (const educator of EDUCATORS) map.set(educator.educatorId.toLowerCase(), educator);
  for (const educator of local) map.set(educator.educatorId.toLowerCase(), educator);
  for (const educator of imported) map.set(educator.educatorId.toLowerCase(), educator);
  return [...map.values()];
}

export function getAllEducators(): Educator[] {
  return combineEducators(getLocalEducators(), getImportedEducators());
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
  const joinedOn = input.joinedOn || todayInput();
  const educator: Educator = {
    educatorId,
    displayName: input.displayName.trim(),
    recordType: "local-demo",
    centreId: input.centreId,
    centreName: input.centreName,
    joinedOn,
    academicYears: academicYearsForJoinedOn(joinedOn),
    subjectIds: VALID_SUBJECTS.filter((subject) => input.subjectIds.includes(subject)),
    phoneNumbers: [
      {
        label: "Primary",
        number: `+91 00000 0${String(1000 + nextNumber)}`,
      },
    ],
    qualifications: "Not recorded — added locally",
    priorExperience: "Not recorded — added locally",
    languages: [],
    background:
      "Added locally in this browser for prototype demonstration. Background details have not been entered yet.",
    teachingApproach: "Not recorded yet.",
    teachingMethods: [],
    currentFocus:
      input.currentFocus?.trim() || "Newly added skill educator — current focus to be confirmed.",
    caseload: [],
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
  const importVersion = useImportVersion();
  return useMemo(
    () => combineEducators(local, getImportedEducators()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [local, importVersion],
  );
}
