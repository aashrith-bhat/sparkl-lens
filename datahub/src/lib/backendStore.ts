import { useSyncExternalStore } from "react";
import type { BackendDataset, Student } from "../types";
import { ApiError, apiRequest } from "./api";
import { getStaffSession, signOutStaff } from "./auth";

export const EMPTY_BACKEND_DATASET: BackendDataset = {
  students: [],
  centres: [],
  educators: [],
  sections: [],
  reports: [],
  rubrics: [],
  meta: {},
  importLog: [],
};

export type BackendStatus = "idle" | "loading" | "ready" | "error";

export interface BackendState {
  dataset: BackendDataset;
  status: BackendStatus;
  error: string | null;
  loadedAt: number;
}

const INITIAL_STATE: BackendState = {
  dataset: EMPTY_BACKEND_DATASET,
  status: "idle",
  error: null,
  loadedAt: 0,
};

let state: BackendState = INITIAL_STATE;
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): BackendState {
  return state;
}

/**
 * The backend returns imported workbook rows. Fill only view-compatibility
 * defaults (never report values) so shared directory components can render
 * both simulated records and imported records safely.
 */
function normalizeStudent(raw: Student): Student {
  const fallbackGrade = raw.actualGrade ?? raw.currentStandard ?? 1;
  const fallbackYear = raw.baselineAcademicYear || raw.joinedAcademicYear || "2026-27";
  const fallbackMarks =
    raw.currentMarks ??
    ({
      academicYear: fallbackYear,
      quarter: 0,
      quarterLabel: "Quarterly reports below",
      updatedOn: "",
      subjects: { kannada: null, maths: null, english: null },
      recordedSubjectCount: 0,
      totalMarksObtained: null,
      totalMaxMarks: null,
      overallPercent: null,
    } as Student["currentMarks"]);
  return {
    ...raw,
    currentStandard: fallbackGrade,
    actualGrade: fallbackGrade,
    dateEnrolled: raw.dateEnrolled ?? raw.joinedOn,
    joinedOn: raw.joinedOn ?? raw.dateEnrolled ?? "",
    joinedAcademicYear: raw.joinedAcademicYear ?? fallbackYear,
    currentMarks: fallbackMarks,
    tests: raw.tests ?? [],
    trackerEntries: raw.trackerEntries ?? [],
    academicRecords:
      raw.academicRecords && raw.academicRecords.length
        ? raw.academicRecords.map((record) => ({
            ...record,
            standard: record.standard ?? fallbackGrade,
            subjects: record.subjects ?? { kannada: null, maths: null, english: null },
          }))
        : [
            {
              academicYear: fallbackYear,
              standard: fallbackGrade,
              subjects: { kannada: null, maths: null, english: null },
            },
          ],
    observations: raw.observations ?? [],
  };
}

function normalizeDataset(raw: BackendDataset): BackendDataset {
  return {
    ...EMPTY_BACKEND_DATASET,
    ...raw,
    students: (raw.students ?? []).map(normalizeStudent),
    centres: raw.centres ?? [],
    educators: raw.educators ?? [],
    sections: raw.sections ?? [],
    reports: raw.reports ?? [],
    rubrics: raw.rubrics ?? [],
    meta: raw.meta ?? {},
    importLog: raw.importLog ?? [],
  };
}

export async function loadBackendData(): Promise<void> {
  const session = getStaffSession();
  if (!session?.token) {
    state = INITIAL_STATE;
    emit();
    return;
  }
  if (inFlight) return inFlight;
  state = { ...state, status: "loading", error: null };
  emit();
  inFlight = (async () => {
    try {
      const data = await apiRequest<BackendDataset>("/dataset", { token: session.token });
      state = {
        dataset: normalizeDataset(data),
        status: "ready",
        error: null,
        loadedAt: Date.now(),
      };
      emit();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        signOutStaff();
        state = INITIAL_STATE;
        emit();
        return;
      }
      state = {
        ...state,
        status: "error",
        error:
          error instanceof Error
            ? error.message
            : "Could not load the private Project SparkL dataset.",
      };
      emit();
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

export async function refreshBackendData(): Promise<void> {
  if (inFlight) await inFlight;
  return loadBackendData();
}

export function clearBackendData(): void {
  state = INITIAL_STATE;
  inFlight = null;
  emit();
}

export function getBackendState(): BackendState {
  return state;
}

export function useBackendState(): BackendState {
  return useSyncExternalStore(subscribe, getSnapshot, () => INITIAL_STATE);
}

export function useBackendDataset(): BackendDataset {
  return useBackendState().dataset;
}
