export type SubjectId = "kannada" | "english" | "maths";

export interface SubjectGrade {
  level: number;
  levelName: string;
  assessedOn: string;
}

export interface AcademicYearRecord {
  academicYear: string;
  standard: number;
  subjects: Record<SubjectId, SubjectGrade | null>;
}

export type AttendanceStatus = "attended" | "missed";

export interface AttendanceSession {
  date: string;
  status: AttendanceStatus;
}

export type ObservationCategoryId =
  | "general-development"
  | "behaviour"
  | "memory"
  | "language-proficiency"
  | "comprehension"
  | "conceptual-understanding";

export interface ObservationCategory {
  id: ObservationCategoryId;
  label: string;
}

export interface Observation {
  id: string;
  date: string;
  category: ObservationCategoryId;
  note: string;
  recordedBy?: string;
  /** Set in the browser for observations added locally through the form. */
  isLocal?: boolean;
}

export interface StoredLevel {
  level: number;
  levelName: string;
}

export interface DatedLevel extends StoredLevel {
  recordedOn: string;
}

export interface PeriodicAssessment {
  periodId: string;
  periodLabel: string;
  placeholder: boolean;
  windowStart: string;
  windowEnd: string;
  assessedOn: string;
  results: Record<SubjectId, StoredLevel | null>;
}

export interface LearningProgressRecord {
  academicYear: string;
  startingLevels: Record<SubjectId, DatedLevel | null>;
  endingLevels: Record<SubjectId, DatedLevel | null>;
  periodicAssessments: PeriodicAssessment[];
}

export interface Task3Assumptions {
  status: string;
  attendance: string;
  learningLevels: string;
  periodicAssessments: string;
  observations: string;
  schoolStandard: string;
}

/* ── Student snapshot, marks, exams and tracker ────────────────────── */

export interface SubjectMark {
  marksObtained: number | null;
  maxMarks: number;
  grade: string | null;
  remark: string | null;
}

export interface CurrentMarks {
  academicYear: string;
  termLabel: string;
  placeholder: boolean;
  updatedOn: string;
  subjects: Record<SubjectId, SubjectMark | null>;
  recordedSubjectCount: number;
  totalMarksObtained: number | null;
  totalMaxMarks: number | null;
  overallPercent: number | null;
  overallGrade: string | null;
  overallRemark: string;
}

export interface CurrentStage {
  id: string;
  label: string;
  description: string;
  placeholder: boolean;
}

export interface ExamSubjectResult {
  marksObtained: number | null;
  maxMarks: number;
  grade: string | null;
  remark: string | null;
}

export interface ExamRecord {
  id: string;
  examName: string;
  examType: string;
  academicYear: string;
  examDate: string;
  placeholder: boolean;
  results: Record<SubjectId, ExamSubjectResult | null>;
  recordedSubjects: number;
  totalMarksObtained: number | null;
  totalMaxMarks: number | null;
  overallPercent: number | null;
  overallGrade: string | null;
  remark: string;
}

export interface TrackerEntry {
  id: string;
  date: string;
  focus: string;
  remark: string;
  source: string;
}

export interface Student {
  uid: string;
  displayName: string;
  recordType: "simulated";
  centreId: string;
  centreName: string;
  homeLanguage: string | null;
  currentStandard: number;
  /** Sample academic year when the student began Std 1 (derived placeholder). */
  startedSchoolYear: string;
  /** Sample date the student joined SparkL at their current centre. */
  joinedOn: string;
  joinedAcademicYear: string;
  currentStatus: string;
  currentStage: CurrentStage;
  currentMarks: CurrentMarks;
  exams: ExamRecord[];
  trackerEntries: TrackerEntry[];
  academicRecords: AcademicYearRecord[];
  attendanceSessions: AttendanceSession[];
  learningProgress: LearningProgressRecord[];
  observations: Observation[];
}

/* ── Educators ─────────────────────────────────────────────────────── */

export interface EducatorPhone {
  label: string;
  number: string;
  simulated: true;
}

export interface CaseloadStudent {
  studentUid: string;
  sessionsCount: number;
  lastSessionOn: string;
  focus: string;
}

export interface TeachingSession {
  id: string;
  date: string;
  focus: string;
  subjectLabel: string;
  groupLabel: string;
  studentUids: string[];
  durationMinutes: number;
  approach: string;
  note: string;
}

export interface Educator {
  educatorId: string;
  displayName: string;
  recordType: "simulated";
  role: string;
  centreId: string;
  centreName: string;
  joinedOn: string;
  phoneNumbers: EducatorPhone[];
  qualifications: string;
  priorExperience: string;
  languages: string[];
  subjectLabels: string[];
  background: string;
  teachingApproach: string;
  teachingMethods: string[];
  currentFocus: string;
  caseload: CaseloadStudent[];
  sessions: TeachingSession[];
}

/* ── Task 4: educator monitoring & simulated role model ──────────── */

export type RoleId = "head" | "educator" | "viewer";

export interface RoleDefinition {
  id: RoleId;
  label: string;
  summary: string;
  canOpenEducatorDirectory: boolean;
  canOpenEducatorView: boolean;
  accessChip: string;
}

export interface DeniedPageCopy {
  eyebrow: string;
  title: string;
  lead: string;
  why: string;
  actions: string[];
  caveat: string;
}

export interface RoleModel {
  defaultRole: RoleId;
  notSignedInLabel: string;
  signInRoute: string;
  storageKey: string;
  protectedRoutes: string[];
  educatorsProtectedRoutes: string[];
  deniedPage: DeniedPageCopy;
  educatorsDeniedPage: DeniedPageCopy;
  securityCaveat: string;
  roles: RoleDefinition[];
}

export type MonitoringFieldKey =
  | "attendance"
  | "languageProficiency"
  | "teachingCreativity"
  | "qualityOfDocumentation"
  | "achievementOfLearningTargets";

export interface MonitoringFieldDefinition {
  key: MonitoringFieldKey;
  order: number;
  label: string;
  summary: string;
  sampleFormat: string;
  placeholderNote: string;
  notShown: string;
}

export interface MonitoringFieldEntry {
  state: "recorded" | "not-recorded";
  value: string | null;
  detail: string;
  simulated: true;
}

export interface EducatorMonitoringRecord {
  monitoringRecordId: string;
  educatorId: string;
  educatorName: string;
  recordType: "simulated";
  periodLabel: string;
  placeholderPeriod: true;
  recordedOn: string;
  fields: Record<MonitoringFieldKey, MonitoringFieldEntry>;
}

export interface Task4Assumptions {
  status: string;
  fieldDefinitions: string;
  sampleValues: string;
  monitoringPeriod: string;
  roleModel: string;
  accessRule: string;
  security: string;
  existingRecords: string;
  scopeNote: string;
}

/* ── Task 4: donor portal placeholder (no donor data) ───────────── */

export interface DonorPortalPlaceholder {
  status: "placeholder-not-defined";
  route: string;
  placement: string;
  navLabel: string;
  navBadge: string;
  eyebrow: string;
  title: string;
  lead: string;
  notice: string;
  panelHeadline: string;
  panelBody: string;
  needsInput: string[];
  notIncluded: string[];
  closingNote: string;
  boundaryNote: string;
  records: [];
  actions: [];
}

/* ── Dataset metadata ──────────────────────────────────────────────── */

export interface CentreInfo {
  id: string;
  name: string;
  shortName: string;
  area: string;
}

export interface LevelDefinition {
  level: number;
  name: string;
  benchmarkStandard: number;
}

export interface SubjectLadder {
  label: string;
  description: string;
  levels: LevelDefinition[];
}

export interface FieldDefinition {
  key: string;
  group: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ProfileAssumptions {
  status: string;
  uidLookup: string;
  centres: string;
  studentProfile: string;
  marksAndStage: string;
  progressDateRange: string;
  exams: string;
  tracker: string;
  educators: string;
  phoneNumbers: string;
}

export interface StudentDataset {
  schemaVersion: string;
  title: string;
  task: string;
  generatedOn: string;
  dataStatus: string;
  notice: string;
  sourceNotes: string[];
  scope: string;
  currentAcademicYear: string;
  defaultProgressRange: {
    start: string;
    end: string;
  };
  academicYears: string[];
  centres: CentreInfo[];
  fieldList: FieldDefinition[];
  skillGradeMethod: {
    summary: string;
    subjects: Record<SubjectId, SubjectLadder>;
  };
  observationCategories: ObservationCategory[];
  task3Assumptions: Task3Assumptions;
  profileAssumptions: ProfileAssumptions;
  monitoringFieldDefinitions: MonitoringFieldDefinition[];
  educatorMonitoring: EducatorMonitoringRecord[];
  roleModel: RoleModel;
  task4Assumptions: Task4Assumptions;
  donorPortalPlaceholder: DonorPortalPlaceholder;
  students: Student[];
  educators: Educator[];
}
