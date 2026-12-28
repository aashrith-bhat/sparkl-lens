import { useMemo } from "react";
import { ACADEMIC_YEARS, CENTRES, EDUCATORS, STUDENTS } from "../data/students";
import type {
  BackendDataset,
  CentreInfo,
  Educator,
  ImportLogEntry,
  QuarterlyReport,
  Section,
  Student,
} from "../types";
import { getBackendState, useBackendState } from "./backendStore";

function mergeByKey<T>(base: T[], incoming: T[], keyOf: (item: T) => string): T[] {
  const map = new Map<string, T>();
  for (const item of base) map.set(keyOf(item), item);
  for (const item of incoming) map.set(keyOf(item), item);
  return [...map.values()];
}

function overriddenCentreIds(dataset: BackendDataset): Set<string> {
  return new Set(dataset.centres.map((centre) => centre.id.toLowerCase()));
}

export function getEffectiveStudents(dataset: BackendDataset = getBackendState().dataset): Student[] {
  const overridden = overriddenCentreIds(dataset);
  const base = STUDENTS.filter((student) => !overridden.has(student.centreId.toLowerCase()));
  return mergeByKey(base, dataset.students, (student) => student.uid.toLowerCase());
}

export function getEffectiveCentres(dataset: BackendDataset = getBackendState().dataset): CentreInfo[] {
  return mergeByKey(CENTRES, dataset.centres, (centre) => centre.id.toLowerCase());
}

export function getEffectiveEducators(
  dataset: BackendDataset = getBackendState().dataset,
  local: Educator[] = [],
): Educator[] {
  const overridden = overriddenCentreIds(dataset);
  const base = EDUCATORS.filter((educator) => !overridden.has(educator.centreId.toLowerCase()));
  const localAllowed = local.filter((educator) => !overridden.has(educator.centreId.toLowerCase()));
  return mergeByKey(mergeByKey(base, dataset.educators, (item) => item.educatorId.toLowerCase()), localAllowed, (item) =>
    item.educatorId.toLowerCase(),
  );
}

export function getEffectiveStudent(uid: string, dataset: BackendDataset = getBackendState().dataset): Student | undefined {
  const needle = uid.trim().toLowerCase();
  return getEffectiveStudents(dataset).find((student) => student.uid.toLowerCase() === needle);
}

export function getEffectiveCentre(centreId: string, dataset: BackendDataset = getBackendState().dataset): CentreInfo | undefined {
  const needle = centreId.trim().toLowerCase();
  return getEffectiveCentres(dataset).find((centre) => centre.id.toLowerCase() === needle);
}

export function useAllStudents(): Student[] {
  const { dataset, loadedAt } = useBackendState();
  return useMemo(() => getEffectiveStudents(dataset), [dataset, loadedAt]);
}

export function useAllCentres(): CentreInfo[] {
  const { dataset, loadedAt } = useBackendState();
  return useMemo(() => getEffectiveCentres(dataset), [dataset, loadedAt]);
}

export function useAllSections(): Section[] {
  return useBackendState().dataset.sections;
}

export function useAllReports(): QuarterlyReport[] {
  return useBackendState().dataset.reports;
}

export function useImportLog(): ImportLogEntry[] {
  return useBackendState().dataset.importLog ?? [];
}

export function collectAcademicYears(
  students: Student[],
  educators: Educator[] = [],
  dataset: BackendDataset = getBackendState().dataset,
): string[] {
  const years = new Set<string>(ACADEMIC_YEARS);
  for (const student of students) {
    if (student.currentMarks?.academicYear) years.add(student.currentMarks.academicYear);
    if (student.baselineAcademicYear) years.add(student.baselineAcademicYear);
    for (const record of student.academicRecords ?? []) years.add(record.academicYear);
    for (const test of student.tests ?? []) years.add(test.academicYear);
  }
  for (const report of dataset.reports) years.add(report.academicYear);
  for (const section of dataset.sections) years.add(section.academicYear);
  for (const educator of educators) {
    for (const year of educator.academicYears ?? []) years.add(year);
  }
  return [...years].filter(Boolean).sort().reverse();
}

export function useAcademicYears(): string[] {
  const { dataset, loadedAt } = useBackendState();
  return useMemo(() => {
    return collectAcademicYears(getEffectiveStudents(dataset), getEffectiveEducators(dataset), dataset);
  }, [dataset, loadedAt]);
}

/** Newest academic year present in the workspace, so imported years become the default. */
export function useDefaultAcademicYear(): string {
  const years = useAcademicYears();
  return years[0] ?? ACADEMIC_YEARS[0] ?? "2026-27";
}
