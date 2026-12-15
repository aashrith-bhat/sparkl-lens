export type CentreId =
  | "snehghar"
  | "shankara"
  | "lakshya"
  | "champion"
  | "rainbow"
  | "free-basics";

export type Gender = "girl" | "boy";
export type ChildStatus = "active" | "follow-up" | "archived";
export type EducatorStatus = "active" | "on-leave" | "archived";
export type SyncStatus = "local" | "synced" | "error";
export type SubjectName = "Kannada" | "English" | "Maths";
export type JourneyType = "joined" | "training" | "milestone" | "promotion";

export interface CentreMilestone {
  year: number;
  label: string;
  detail: string;
}

export interface Centre {
  id: CentreId;
  name: string;
  shortName: string;
  code: string;
  partner: string;
  collaborationSince: number;
  address: string;
  school: string;
  area: string;
  description: string;
  focus: string;
  milestones: CentreMilestone[];
  sourceUrl: string;
  order: number;
  accent: string;
}

export interface BaseRecord {
  id: string;
  updatedAt: string;
  syncStatus: SyncStatus;
  syncError?: string;
  isDemo: boolean;
}

export interface Child extends BaseRecord {
  code: string;
  name: string;
  gender: Gender;
  dateOfBirth: string;
  standard: number;
  school: string;
  centreId: CentreId;
  joinedOn: string;
  homeLanguage: string;
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  addressArea: string;
  status: ChildStatus;
  notes: string;
}

export interface TeachingAssignment {
  subject: SubjectName;
  levels: string[];
  focus: string;
}

export interface JourneyEvent {
  id: string;
  date: string;
  type: JourneyType;
  title: string;
  detail: string;
}

export interface Educator extends BaseRecord {
  code: string;
  name: string;
  role: string;
  centreIds: CentreId[];
  joinedOn: string;
  status: EducatorStatus;
  qualification: string;
  languages: string[];
  phone: string;
  email: string;
  bio: string;
  teaching: TeachingAssignment[];
  journey: JourneyEvent[];
}

export interface SyncMeta {
  lastSyncedAt: string | null;
  lastAttemptAt: string | null;
  lastError: string | null;
}

export interface Settings {
  syncUrl: string;
  syncKey: string;
}

export interface Database {
  version: number;
  seededAt: string;
  deviceId: string;
  children: Child[];
  educators: Educator[];
  settings: Settings;
  sync: SyncMeta;
}

export interface ChildInput {
  name: string;
  gender: Gender;
  dateOfBirth: string;
  standard: number;
  centreId: CentreId;
  joinedOn: string;
  homeLanguage: string;
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  addressArea: string;
  status: ChildStatus;
  notes: string;
}

export interface EducatorInput {
  name: string;
  role: string;
  centreIds: CentreId[];
  joinedOn: string;
  status: EducatorStatus;
  qualification: string;
  languages: string[];
  phone: string;
  email: string;
  bio: string;
}
