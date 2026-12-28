import { useMemo } from "react";
import { ACADEMIC_YEARS, CENTRES, EDUCATORS, STUDENTS } from "../data/students";
import type { CentreInfo, Educator, Student } from "../types";
import {
  getImportedCentres,
  getImportedEducators,
  getImportedStudents,
  useImportVersion,
} from "./importStore";

function mergeByKey<T>(base: T[], imported: T[], keyOf: (item: T) => string): T[] {
  const map = new Map<string, T>();
  for (const item of base) map.set(keyOf(item), item);
  for (const item of imported) map.set(keyOf(item), item);
  return [...map.values()];
}

export function getEffectiveStudents(): Student[] {
  return mergeByKey(STUDENTS, getImportedStudents(), (student) => student.uid.toLowerCase());
}

export function getEffectiveCentres(): CentreInfo[] {
  return mergeByKey(CENTRES, getImportedCentres(), (centre) => centre.id.toLowerCase());
}

export function getEffectiveStudent(uid: string): Student | undefined {
  const needle = uid.trim().toLowerCase();
  return getEffectiveStudents().find((student) => student.uid.toLowerCase() === needle);
}

export function getEffectiveCentre(centreId: string): CentreInfo | undefined {
  const needle = centreId.trim().toLowerCase();
  return getEffectiveCentres().find((centre) => centre.id.toLowerCase() === needle);
}

export function useAllStudents(): Student[] {
  const version = useImportVersion();
  return useMemo(
    () => mergeByKey(STUDENTS, getImportedStudents(), (student) => student.uid.toLowerCase()),
    [version],
  );
}

export function useAllCentres(): CentreInfo[] {
  const version = useImportVersion();
  return useMemo(
    () => mergeByKey(CENTRES, getImportedCentres(), (centre) => centre.id.toLowerCase()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version],
  );
}

export function collectAcademicYears(
  students: Student[],
  educators: Educator[] = [],
): string[] {
  const years = new Set<string>(ACADEMIC_YEARS);
  for (const student of students) {
    if (student.currentMarks?.academicYear) years.add(student.currentMarks.academicYear);
    for (const record of student.academicRecords ?? []) years.add(record.academicYear);
    for (const test of student.tests ?? []) years.add(test.academicYear);
  }
  for (const educator of educators) {
    for (const year of educator.academicYears ?? []) years.add(year);
  }
  return [...years].filter(Boolean).sort().reverse();
}

export function useAcademicYears(): string[] {
  const version = useImportVersion();
  return useMemo(() => {
    const students = mergeByKey(
      STUDENTS,
      getImportedStudents(),
      (student) => student.uid.toLowerCase(),
    );
    const educators = mergeByKey(
      EDUCATORS,
      getImportedEducators(),
      (educator) => educator.educatorId.toLowerCase(),
    );
    return collectAcademicYears(students, educators);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);
}
