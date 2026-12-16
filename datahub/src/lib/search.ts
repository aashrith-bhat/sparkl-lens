import { CENTRES, CENTRE_BY_ID } from "../data/centres";
import type { Child, Database, Educator } from "../types";
import type { IconName } from "../components/Icon";

export interface SectionResult {
  label: string;
  description: string;
  href: string;
  icon: IconName;
  keywords: string;
}

export interface SearchResults {
  query: string;
  children: Child[];
  educators: Educator[];
  centres: typeof CENTRES;
  sections: SectionResult[];
  total: number;
}

export const SECTION_RESULTS: SectionResult[] = [
  {
    label: "Overview",
    description: "Programme summary, data health, children by centre and recent updates",
    href: "#/overview",
    icon: "overview",
    keywords: "home dashboard stats summary data health completeness recent activity programme",
  },
  {
    label: "Centres",
    description: "The six Need Base India homes, addresses, collaboration years and teams",
    href: "#/centres",
    icon: "centres",
    keywords: "homes partner centres where we work need base india bengaluru sites",
  },
  {
    label: "Children",
    description: "Child database with search, filters, add, edit, archive and CSV export",
    href: "#/children",
    icon: "children",
    keywords: "child students learners records database profiles intake review add child",
  },
  {
    label: "Educators",
    description: "Educator directory with tenure, subjects taught and SparkL journeys",
    href: "#/educators",
    icon: "educators",
    keywords: "teachers educators staff skills educator journey training tenure teach",
  },
  {
    label: "Sync & settings",
    description: "Supabase connection, offline behaviour, exports and demo reset",
    href: "#/settings",
    icon: "settings",
    keywords: "settings sync supabase cloud offline export backup csv json reset database connection",
  },
];

function tokens(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function matches(haystack: string, queryTokens: string[]): boolean {
  if (!queryTokens.length) return false;
  const text = haystack.toLowerCase();
  return queryTokens.every((token) => text.includes(token));
}

function childHaystack(child: Child): string {
  return [
    child.code,
    child.name,
    child.gender,
    child.standard !== undefined ? `std ${child.standard}` : "",
    child.school,
    CENTRE_BY_ID[child.centreId]?.name ?? "",
    CENTRE_BY_ID[child.centreId]?.shortName ?? "",
    CENTRE_BY_ID[child.centreId]?.area ?? "",
    child.homeLanguage,
    child.guardianName,
    child.guardianRelation,
    child.guardianPhone,
    child.addressArea,
    child.status,
    child.notes,
    child.dateOfBirth,
    child.joinedOn,
  ].join(" ");
}

function educatorHaystack(educator: Educator): string {
  const centres = educator.centreIds
    .map((id) => CENTRE_BY_ID[id]?.name ?? id)
    .join(" ");
  const teaching = educator.teaching
    .map((entry) => `${entry.subject} ${entry.levels.join(" ")} ${entry.focus}`)
    .join(" ");
  const journey = educator.journey.map((event) => `${event.title} ${event.detail}`).join(" ");
  return [
    educator.code,
    educator.name,
    educator.role,
    educator.qualification,
    educator.languages.join(" "),
    educator.status,
    educator.bio,
    centres,
    teaching,
    journey,
    educator.joinedOn,
    educator.phone,
    educator.email,
  ].join(" ");
}

function centreHaystack(centre: (typeof CENTRES)[number]): string {
  return [
    centre.name,
    centre.shortName,
    centre.code,
    centre.partner,
    centre.area,
    centre.address,
    centre.school,
    centre.focus,
    centre.description,
    `since ${centre.collaborationSince}`,
    centre.milestones.map((item) => `${item.label} ${item.detail}`).join(" "),
  ].join(" ");
}

export function searchAll(query: string, db: Database): SearchResults {
  const queryTokens = tokens(query);
  if (!queryTokens.length) {
    return { query, children: [], educators: [], centres: [], sections: [], total: 0 };
  }
  const children = db.children
    .filter((child) => matches(childHaystack(child), queryTokens))
    .sort((a, b) => a.name.localeCompare(b.name));
  const educators = db.educators
    .filter((educator) => matches(educatorHaystack(educator), queryTokens))
    .sort((a, b) => a.name.localeCompare(b.name));
  const centres = CENTRES.filter((centre) => matches(centreHaystack(centre), queryTokens));
  const sections = SECTION_RESULTS.filter((section) =>
    matches(`${section.label} ${section.description} ${section.keywords}`, queryTokens),
  );
  return {
    query,
    children,
    educators,
    centres,
    sections,
    total: children.length + educators.length + centres.length + sections.length,
  };
}
