export type SubjectId = "kannada" | "maths" | "english";

export interface SkillLevelEntry {
  skillLevel: number;
  recordedOn: string;
}

export type TestSkillKey = "test1" | "test2" | "test3" | "test4";

export interface AcademicYearSubjectSkills {
  startSkill: SkillLevelEntry | null;
  testSkills: Record<TestSkillKey, SkillLevelEntry | null>;
  endSkill: SkillLevelEntry | null;
}

export interface AcademicYearRecord {
  academicYear: string;
  standard: number;
  subjects: Record<SubjectId, AcademicYearSubjectSkills | null>;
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

export interface Task3Assumptions {
  status: string;
  attendance: string;
  learningLevels: string;
  periodicAssessments: string;
  observations: string;
  schoolStandard: string;
}

/* ── Student snapshot, marks, tests and tracker ────────────────────── */

export interface SubjectMark {
  marksObtained: number | null;
  maxMarks: number;
  remark: string | null;
}

export interface CurrentMarks {
  academicYear: string;
  quarter: number;
  quarterLabel: string;
  updatedOn: string;
  subjects: Record<SubjectId, SubjectMark | null>;
  recordedSubjectCount: number;
  totalMarksObtained: number | null;
  totalMaxMarks: number | null;
  overallPercent: number | null;
}

export interface TestSubjectResult {
  marksObtained: number | null;
  maxMarks: number;
  remark: string | null;
}

export interface TestRecord {
  id: string;
  testName: string;
  quarter: number;
  academicYear: string;
  testDate: string;
  results: Record<SubjectId, TestSubjectResult | null>;
  recordedSubjects: number;
  totalMarksObtained: number | null;
  totalMaxMarks: number | null;
  overallPercent: number | null;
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
  recordType: "simulated" | "imported";
  centreId: string;
  centreName: string;
  currentStandard: number;
  /** Actual Grade / school grade from the NGO Children Details workbook. */
  actualGrade?: number;
  /** ISO date (YYYY-MM-DD) when supplied by the NGO workbook. */
  dateOfBirth?: string | null;
  gender?: string | null;
  /** Date enrolled in Project SparkL (ISO YYYY-MM-DD). */
  dateEnrolled?: string;
  exitDate?: string | null;
  baselineAcademicYear?: string;
  /** Annual baseline Skill Grade & Stage per subject, e.g. { kannada: "G2 S4" }. */
  assignedSkills?: Partial<Record<SubjectId, string>>;
  /** Academic year when the student began Std 1. */
  startedSchoolYear: string;
  /** Date the student joined Project SparkL at their current centre. */
  joinedOn: string;
  joinedAcademicYear: string;
  currentStatus: string;
  currentMarks: CurrentMarks;
  tests: TestRecord[];
  trackerEntries: TrackerEntry[];
  academicRecords: AcademicYearRecord[];
  observations: Observation[];
}

/* ── NGO quarterly academic reports, sections and skill stages ───── */

export interface QuarterlyReport {
  id: string;
  studentUid: string;
  studentName: string;
  centreId: string;
  centreName: string;
  academicYear: string;
  quarter: number;
  subject: SubjectId;
  actualGrade: number;
  /** Annual baseline recorded at the start of the academic year. */
  startSkill: string;
  /** Skill Grade & Stage recorded at the end of this quarter. */
  testedSkill: string;
  performancePercent: number | null;
  isAbsent: boolean;
  remarks: string;
  rowOrder?: number;
  sectionId?: string | null;
  educatorId?: string | null;
  educatorName?: string | null;
  sourceFile?: string;
}

export interface Section {
  id: string;
  centreId: string;
  centreName: string;
  academicYear: string;
  subject: SubjectId;
  subjectLabel: string;
  label: string;
  baselineSkill: string;
  educatorId: string;
  educatorName: string;
  studentUids: string[];
}

export interface ImportChange {
  level: "info" | "warning" | "drastic";
  entity: string;
  message: string;
  before?: unknown;
  after?: unknown;
}

export interface ImportWarning {
  level?: "info" | "warning" | "drastic" | "error" | string;
  entity?: string;
  message: string;
}

export interface ImportAssessment {
  level: "good" | "attention" | "drastic" | "error";
  summary: string;
}

export interface ImportPreview {
  kind: "children-details" | "quarter-report" | string;
  ok: boolean;
  applied?: boolean;
  filename?: string;
  centre?: CentreInfo | null;
  academicYear?: string;
  quarter?: number | null;
  summary?: Record<string, unknown>;
  changes?: ImportChange[];
  warnings?: ImportWarning[];
  errors?: string[];
  assessment?: ImportAssessment;
}

export interface ImportLogEntry {
  id: number;
  imported_at: string;
  kind: string;
  filename: string;
  academic_year?: string | null;
  quarter?: number | null;
  centre_id?: string | null;
  summary?: Record<string, unknown>;
}

export interface BackendDataset {
  students: Student[];
  centres: CentreInfo[];
  educators: Educator[];
  sections: Section[];
  reports: QuarterlyReport[];
  rubrics: unknown[];
  meta: Record<string, unknown>;
  updatedAt?: string;
  importLog?: ImportLogEntry[];
  role?: RoleId;
}

/* ── Educators ─────────────────────────────────────────────────────── */

export interface EducatorPhone {
  label: string;
  number: string;
}

export interface CaseloadStudent {
  studentUid: string;
  focus: string;
}

export interface Educator {
  educatorId: string;
  displayName: string;
  recordType: "simulated" | "local-demo" | "imported";
  centreId: string;
  centreName: string;
  joinedOn: string;
  academicYears: string[];
  subjectIds: SubjectId[];
  phoneNumbers: EducatorPhone[];
  qualifications: string;
  priorExperience: string;
  languages: string[];
  background: string;
  teachingApproach: string;
  teachingMethods: string[];
  currentFocus: string;
  caseload: CaseloadStudent[];
}

/* ── Staff access & role model ─────────────────────────────────────── */

export type RoleId = "head" | "educator";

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
  signInRoute: string;
  storageKey: string;
  sessionTtlMinutes: number;
  protectedRoutes: string[];
  educatorsProtectedRoutes: string[];
  deniedPage: DeniedPageCopy;
  educatorsDeniedPage: DeniedPageCopy;
  securityCaveat: string;
  roles: RoleDefinition[];
}

/* ── Skill Educator monitoring ───────────────────────────────────────────── */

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

/* ── Photos & videos (samples + browser-local demo uploads) ────────── */

export type MediaKind = "photo" | "video";

export type SimulatedScene =
  | "reading"
  | "classroom"
  | "art"
  | "play"
  | "music"
  | "garden"
  | "numbers"
  | "story";

export type SimulatedPalette = "rose" | "sage" | "gold" | "sky" | "plum" | "terracotta";

export interface SimulatedMediaItem {
  id: string;
  kind: MediaKind;
  caption: string;
  date: string;
  uploadedBy: string;
  recordType: "simulated";
  scene: SimulatedScene;
  palette: SimulatedPalette;
  subject: SubjectId;
  academicYear: string;
  centreId: string;
  centreName: string;
  /** Present for videos, in seconds. */
  durationSeconds?: number;
}

export interface LocalDemoMediaItem {
  id: string;
  kind: MediaKind;
  caption: string;
  date: string;
  uploadedBy: string;
  recordType: "local-demo";
  subject: SubjectId;
  academicYear: string;
  centreId: string;
  centreName: string;
  /** Browser object URL for this tab only — never uploaded or persisted. */
  objectUrl: string;
  fileName: string;
  fileSize: number;
  durationSeconds?: number;
}

export type MediaItem = SimulatedMediaItem | LocalDemoMediaItem;

/* ── Dataset metadata ──────────────────────────────────────────────── */

export interface CentreInfo {
  id: string;
  name: string;
  shortName: string;
  area: string;
}

export interface LevelDefinition {
  level: number;
}

export interface SubjectLadder {
  label: string;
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
  students: Student[];
  educators: Educator[];
}
