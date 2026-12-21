import raw from "./students.json";
import type {
  CentreInfo,
  DonorPortalPlaceholder,
  Educator,
  EducatorMonitoringRecord,
  MonitoringFieldDefinition,
  MonitoringFieldKey,
  ObservationCategory,
  ProfileAssumptions,
  RoleModel,
  Student,
  StudentDataset,
  SubjectId,
  SubjectLadder,
  Task3Assumptions,
  Task4Assumptions,
} from "../types";

export const STUDENT_DATA = raw as unknown as StudentDataset;
export const STUDENTS: Student[] = STUDENT_DATA.students;
export const EDUCATORS: Educator[] = STUDENT_DATA.educators;
export const CENTRES: CentreInfo[] = STUDENT_DATA.centres;
export const ACADEMIC_YEARS: string[] = STUDENT_DATA.academicYears;
export const CURRENT_ACADEMIC_YEAR: string = STUDENT_DATA.currentAcademicYear;
export const DEFAULT_PROGRESS_RANGE = STUDENT_DATA.defaultProgressRange;
export const SUBJECT_IDS: SubjectId[] = ["kannada", "english", "maths"];
export const OBSERVATION_CATEGORIES: ObservationCategory[] = STUDENT_DATA.observationCategories;
export const TASK3_ASSUMPTIONS: Task3Assumptions = STUDENT_DATA.task3Assumptions;
export const PROFILE_ASSUMPTIONS: ProfileAssumptions = STUDENT_DATA.profileAssumptions;
export const MONITORING_FIELD_DEFINITIONS: MonitoringFieldDefinition[] = [
  ...STUDENT_DATA.monitoringFieldDefinitions,
].sort((a, b) => a.order - b.order);
export const EDUCATOR_MONITORING: EducatorMonitoringRecord[] = STUDENT_DATA.educatorMonitoring;
export const ROLE_MODEL: RoleModel = STUDENT_DATA.roleModel;
export const TASK4_ASSUMPTIONS: Task4Assumptions = STUDENT_DATA.task4Assumptions;
export const DONOR_PORTAL_PLACEHOLDER: DonorPortalPlaceholder =
  STUDENT_DATA.donorPortalPlaceholder;

export function getCentre(centreId: string): CentreInfo | undefined {
  const needle = centreId.trim().toLowerCase();
  return CENTRES.find((centre) => centre.id.toLowerCase() === needle);
}

export function getStudent(uid: string): Student | undefined {
  const needle = uid.trim().toLowerCase();
  return STUDENTS.find((student) => student.uid.toLowerCase() === needle);
}

export function getEducator(educatorId: string): Educator | undefined {
  const needle = educatorId.trim().toLowerCase();
  return EDUCATORS.find((educator) => educator.educatorId.toLowerCase() === needle);
}

export function getLadder(subject: SubjectId): SubjectLadder {
  return STUDENT_DATA.skillGradeMethod.subjects[subject];
}

export function totalSessionsForEducator(educator: Educator): number {
  return educator.caseload.reduce((total, item) => total + item.sessionsCount, 0);
}

export function recentSessionForEducator(educator: Educator) {
  if (!educator.sessions.length) return undefined;
  return [...educator.sessions].sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function getMonitoringRecord(educatorId: string): EducatorMonitoringRecord | undefined {
  const needle = educatorId.trim().toLowerCase();
  return EDUCATOR_MONITORING.find((record) => record.educatorId.toLowerCase() === needle);
}

export function getMonitoringFieldDefinition(key: MonitoringFieldKey): MonitoringFieldDefinition | undefined {
  return MONITORING_FIELD_DEFINITIONS.find((field) => field.key === key);
}
