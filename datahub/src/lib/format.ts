export function formatAcademicYear(value: string): string {
  return value.replace("-", "–");
}

export function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function todayInput(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatWeekday(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(date);
}

export function formatDateRange(start: string, end: string): string {
  const first = formatDate(start);
  const last = formatDate(end);
  return first === last ? first : `${first} – ${last}`;
}

/** Score bars are green at or above 35 and red below 35. */
export const SCORE_THRESHOLD = 35;

export function scoreTone(percent: number): "good" | "low" {
  return percent < SCORE_THRESHOLD ? "low" : "good";
}
