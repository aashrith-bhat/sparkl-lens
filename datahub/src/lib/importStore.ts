import { useSyncExternalStore } from "react";
import type { CentreInfo, Educator, Student } from "../types";

/**
 * Browser-local records imported by the Authorised head from the Import data
 * section. Stored only in this browser's localStorage so they survive reloads
 * and appear alongside the built-in records. Nothing is uploaded to a server.
 */
export const IMPORT_STORAGE_KEYS = {
  students: "sparkl-lens-imported-students-v1",
  educators: "sparkl-lens-imported-educators-v1",
  centres: "sparkl-lens-imported-centres-v1",
} as const;

type ImportCategory = keyof typeof IMPORT_STORAGE_KEYS;
const CATEGORIES: ImportCategory[] = ["students", "educators", "centres"];
const EMPTY_STUDENTS: Student[] = [];
const EMPTY_EDUCATORS: Educator[] = [];
const EMPTY_CENTRES: CentreInfo[] = [];
const listeners = new Set<() => void>();
let version = 0;

const cache: {
  students: Student[] | null;
  educators: Educator[] | null;
  centres: CentreInfo[] | null;
} = {
  students: null,
  educators: null,
  centres: null,
};

function emit(): void {
  version += 1;
  listeners.forEach((listener) => listener());
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("sparkl-lens-import-change"));
  }
}

function readList<T>(key: string): T[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, records: T[]): void {
  try {
    if (typeof window === "undefined") return;
    if (records.length === 0) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(records));
  } catch {
    // Storage unavailable: the in-memory cache still works for this tab.
  }
}

export function getImportedStudents(): Student[] {
  if (!cache.students) cache.students = readList<Student>(IMPORT_STORAGE_KEYS.students);
  return cache.students;
}

export function getImportedEducators(): Educator[] {
  if (!cache.educators) cache.educators = readList<Educator>(IMPORT_STORAGE_KEYS.educators);
  return cache.educators;
}

export function getImportedCentres(): CentreInfo[] {
  if (!cache.centres) cache.centres = readList<CentreInfo>(IMPORT_STORAGE_KEYS.centres);
  return cache.centres;
}

function upsert<T>(
  existing: T[],
  incoming: T[],
  keyOf: (item: T) => string,
): { records: T[]; added: number; updated: number } {
  const map = new Map(existing.map((item) => [keyOf(item), item]));
  let added = 0;
  let updated = 0;
  for (const item of incoming) {
    const key = keyOf(item);
    if (map.has(key)) updated += 1;
    else added += 1;
    map.set(key, item);
  }
  return { records: [...map.values()], added, updated };
}

export function upsertImportedStudents(records: Student[]) {
  const result = upsert(getImportedStudents(), records, (item) => item.uid.toLowerCase());
  cache.students = result.records;
  writeList(IMPORT_STORAGE_KEYS.students, result.records);
  emit();
  return result;
}

export function upsertImportedEducators(records: Educator[]) {
  const result = upsert(getImportedEducators(), records, (item) =>
    item.educatorId.toLowerCase(),
  );
  cache.educators = result.records;
  writeList(IMPORT_STORAGE_KEYS.educators, result.records);
  emit();
  return result;
}

export function upsertImportedCentres(records: CentreInfo[]) {
  const result = upsert(getImportedCentres(), records, (item) => item.id.toLowerCase());
  cache.centres = result.records;
  writeList(IMPORT_STORAGE_KEYS.centres, result.records);
  emit();
  return result;
}

export function clearImportedCategory(category: ImportCategory): void {
  if (category === "students") cache.students = [];
  if (category === "educators") cache.educators = [];
  if (category === "centres") cache.centres = [];
  writeList(IMPORT_STORAGE_KEYS[category], []);
  emit();
}

export function useImportVersion(): number {
  return useSyncExternalStore(subscribe, () => version, () => 0);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key && (Object.values(IMPORT_STORAGE_KEYS) as string[]).includes(event.key)) {
      cache.students = null;
      cache.educators = null;
      cache.centres = null;
      version += 1;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export type { ImportCategory };
export { CATEGORIES as IMPORT_CATEGORIES, EMPTY_CENTRES, EMPTY_EDUCATORS, EMPTY_STUDENTS };
