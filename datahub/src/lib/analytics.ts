import { CENTRES, CENTRE_BY_ID } from "../data/centres";
import type { CentreId, Child, Database, Educator } from "../types";

export const CHILD_REQUIRED_FIELDS: Array<{ key: keyof Child; label: string }> = [
  { key: "name", label: "Name" },
  { key: "dateOfBirth", label: "Date of birth" },
  { key: "gender", label: "Gender" },
  { key: "standard", label: "Standard" },
  { key: "school", label: "School" },
  { key: "joinedOn", label: "Joined date" },
  { key: "homeLanguage", label: "Home language" },
  { key: "guardianName", label: "Guardian name" },
  { key: "guardianRelation", label: "Guardian relation" },
  { key: "guardianPhone", label: "Guardian phone" },
  { key: "addressArea", label: "Area" },
];

export interface Completeness {
  filled: number;
  total: number;
  percent: number;
  missing: string[];
}

export function childCompleteness(child: Child): Completeness {
  const missing: string[] = [];
  let filled = 0;
  for (const field of CHILD_REQUIRED_FIELDS) {
    const value = child[field.key];
    const hasValue = typeof value === "string" ? value.trim().length > 0 : value !== null && value !== undefined;
    if (hasValue) filled += 1;
    else missing.push(field.label);
  }
  return {
    filled,
    total: CHILD_REQUIRED_FIELDS.length,
    percent: Math.round((filled / CHILD_REQUIRED_FIELDS.length) * 100),
    missing,
  };
}

export function educatorCompleteness(educator: Educator): Completeness {
  const checks: Array<[string, boolean]> = [
    ["Name", Boolean(educator.name.trim())],
    ["Role", Boolean(educator.role.trim())],
    ["Centres", educator.centreIds.length > 0],
    ["Joined date", Boolean(educator.joinedOn)],
    ["Qualification", Boolean(educator.qualification.trim())],
    ["Languages", educator.languages.length > 0],
    ["Phone", Boolean(educator.phone.trim())],
    ["Email", Boolean(educator.email.trim())],
    ["Bio", Boolean(educator.bio.trim())],
    ["Teaching areas", educator.teaching.length > 0],
    ["Journey events", educator.journey.length > 0],
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
  const filled = checks.length - missing.length;
  return {
    filled,
    total: checks.length,
    percent: Math.round((filled / checks.length) * 100),
    missing,
  };
}

export interface CentreStats {
  centreId: CentreId;
  totalChildren: number;
  activeChildren: number;
  followUpChildren: number;
  centreEducators: number;
  averageCompleteness: number;
  recordsToReview: number;
}

export function centreStats(centreId: CentreId, children: Child[], educators: Educator[]): CentreStats {
  const centreChildren = children.filter((child) => child.centreId === centreId);
  const completeness = centreChildren.map((child) => childCompleteness(child).percent);
  return {
    centreId,
    totalChildren: centreChildren.length,
    activeChildren: centreChildren.filter((child) => child.status === "active").length,
    followUpChildren: centreChildren.filter((child) => child.status === "follow-up").length,
    centreEducators: educators.filter(
      (educator) => educator.centreIds.length === 1 && educator.centreIds[0] === centreId && educator.status !== "archived",
    ).length,
    averageCompleteness: completeness.length
      ? Math.round(completeness.reduce((sum, value) => sum + value, 0) / completeness.length)
      : 100,
    recordsToReview: centreChildren.filter((child) => childCompleteness(child).percent < 100).length,
  };
}

export function allCentreStats(children: Child[], educators: Educator[]): CentreStats[] {
  return CENTRES.map((centre) => centreStats(centre.id, children, educators));
}

export function overallCompleteness(children: Child[]): number {
  const active = children.filter((child) => child.status !== "archived");
  if (!active.length) return 100;
  return Math.round(
    active.reduce((sum, child) => sum + childCompleteness(child).percent, 0) / active.length,
  );
}

export function childrenNeedingReview(children: Child[]): Child[] {
  return children
    .filter((child) => child.status !== "archived" && childCompleteness(child).percent < 100)
    .sort((a, b) => childCompleteness(a).percent - childCompleteness(b).percent);
}

export function childrenByStandard(children: Child[]): Array<{ standard: number; count: number }> {
  const counts = new Map<number, number>();
  for (const child of children) {
    if (child.status === "archived") continue;
    counts.set(child.standard, (counts.get(child.standard) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort(([a], [b]) => a - b)
    .map(([standard, count]) => ({ standard, count }));
}

export interface ActivityItem {
  id: string;
  kind: "child" | "educator";
  title: string;
  detail: string;
  updatedAt: string;
  href: string;
}

export function recentActivity(children: Child[], educators: Educator[], limit = 8): ActivityItem[] {
  const childItems: ActivityItem[] = children.map((child) => ({
    id: `child-${child.id}`,
    kind: "child",
    title: child.name,
    detail: `${child.code} · ${CENTRE_BY_ID[child.centreId]?.shortName ?? child.centreId}`,
    updatedAt: child.updatedAt,
    href: `#/children/${child.id}`,
  }));
  const educatorItems: ActivityItem[] = educators.map((educator) => ({
    id: `educator-${educator.id}`,
    kind: "educator",
    title: educator.name,
    detail: `${educator.role} · ${educator.centreIds.length > 1 ? "All centres" : CENTRE_BY_ID[educator.centreIds[0]]?.shortName ?? "Programme team"}`,
    updatedAt: educator.updatedAt,
    href: `#/educators/${educator.id}`,
  }));
  return [...childItems, ...educatorItems]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, limit);
}

export function centreChildren(
  children: Child[],
  centreId: CentreId,
  includeArchived = false,
): Child[] {
  return children
    .filter((child) => child.centreId === centreId && (includeArchived || child.status !== "archived"))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function centreEducators(educators: Educator[], centreId: CentreId): Educator[] {
  return educators
    .filter((educator) => educator.centreIds.includes(centreId))
    .sort((a, b) => {
      const aHome = a.centreIds.length === 1 ? 0 : 1;
      const bHome = b.centreIds.length === 1 ? 0 : 1;
      return aHome - bHome || a.name.localeCompare(b.name);
    });
}

export function syncCounts(db: Database): {
  pendingChildren: number;
  pendingEducators: number;
  errors: number;
  total: number;
} {
  const pendingChildren = db.children.filter((item) => item.syncStatus !== "synced").length;
  const pendingEducators = db.educators.filter((item) => item.syncStatus !== "synced").length;
  const errors =
    db.children.filter((item) => item.syncStatus === "error").length +
    db.educators.filter((item) => item.syncStatus === "error").length;
  return {
    pendingChildren,
    pendingEducators,
    errors,
    total: pendingChildren + pendingEducators,
  };
}

export const SUBJECT_OPTIONS = ["Kannada", "English", "Maths"] as const;
export const LEVEL_OPTIONS = ["Foundational", "Grade 1–2", "Grade 3–5"] as const;
