import { useEffect, useMemo, useRef, useState } from "react";
import { ACADEMIC_YEARS, CENTRES, STUDENTS, getCentre } from "../data/students";
import type { Student } from "../types";
import { formatAcademicYear, plural } from "../lib/format";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { academicYearRange } from "../lib/skillGrades";
import { Icon } from "../components/Icon";
import { Avatar, MissingValue, PageHeader, SimulatedBanner } from "../components/ui";

export function DirectoryPage() {
  const route = useHashRoute();
  const [search, setSearch] = useState(() => route.query.get("q") ?? "");
  const [centre, setCentre] = useState(() => {
    const value = route.query.get("centre");
    return value && CENTRES.some((item) => item.id === value) ? value : "all";
  });

  useEffect(() => {
    const query = route.query;
    setSearch(query.get("q") ?? "");
    const nextCentre = query.get("centre");
    setCentre(nextCentre && CENTRES.some((item) => item.id === nextCentre) ? nextCentre : "all");
  }, [route.hash]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (centre !== "all") params.set("centre", centre);
    return params.toString();
  }, [search, centre]);

  const lastQueryRef = useRef(queryString);
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const current = new URLSearchParams(route.query.toString());
    current.delete("from");
    if (current.toString() !== queryString) {
      navigate(`/students${queryString ? `?${queryString}` : ""}`, { replace: true });
    }
  }, [queryString]);

  const trimmedSearch = search.trim();
  const centreName = centre === "all" ? "" : (getCentre(centre)?.name ?? centre);
  const hasFilters = Boolean(trimmedSearch || centre !== "all");

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return STUDENTS.filter((student) => {
      const matchesSearch =
        !needle ||
        student.displayName.toLowerCase().includes(needle) ||
        student.uid.toLowerCase().includes(needle);
      const matchesCentre = centre === "all" || student.centreId === centre;
      return matchesSearch && matchesCentre;
    }).sort((a, b) => a.displayName.localeCompare(b.displayName));
  }, [search, centre]);

  const listPath = `/students${queryString ? `?${queryString}` : ""}`;
  const studentHref = (uid: string) =>
    withFrom(`#/students/${encodeURIComponent(uid)}`, listPath);

  const clearSearch = () => setSearch("");
  const clearFilters = () => {
    setSearch("");
    setCentre("all");
  };

  const filterNote = [
    trimmedSearch ? `Search “${trimmedSearch}”` : null,
    centre !== "all" ? `Centre: ${centreName}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <PageHeader
        eyebrow="Task 2 · Authorised staff prototype"
        title="Student directory"
        subline="Find a student by name or UID, narrow the list by centre, then open their profile to see personal information and academic records grouped by academic year."
        actions={
          <a className="btn" href="#/about">
            <Icon name="book" size={14} /> Data notes
          </a>
        }
      />

      <SimulatedBanner />

      <section className="summary-grid" aria-label="Simulated dataset summary">
        <div className="summary-tile">
          <span className="summary-label">Simulated students</span>
          <span className="summary-value num">{STUDENTS.length}</span>
          <span className="summary-sub">clearly labelled fictional records</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Centres represented</span>
          <span className="summary-value num">{CENTRES.length}</span>
          <span className="summary-sub">Need Base India homes</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Academic years</span>
          <span className="summary-value num">{ACADEMIC_YEARS.length}</span>
          <span className="summary-sub">
            {ACADEMIC_YEARS.map(formatAcademicYear).join(" · ")}
          </span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Skill-grade subjects</span>
          <span className="summary-value num">3</span>
          <span className="summary-sub">Kannada · English · Maths</span>
        </div>
      </section>

      <form
        className="filter-panel"
        role="search"
        aria-label="Search and filter students"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="search-box">
          <span className="field-label">Search by name or UID</span>
          <span className="search-box-control">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="e.g. Ananya or SPK-RB-001"
              aria-label="Search students by name or UID"
              autoComplete="off"
              spellCheck={false}
            />
          </span>
        </label>

        <label className="centre-field">
          <span className="field-label">Centre</span>
          <select
            className="select"
            value={centre}
            onChange={(event) => setCentre(event.target.value)}
            aria-label="Filter by centre"
          >
            <option value="all">All centres</option>
            {CENTRES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        {hasFilters ? (
          <button type="button" className="btn btn-ghost clear-filters" onClick={clearFilters}>
            Clear filters
          </button>
        ) : null}
      </form>

      <div className="results-meta" aria-live="polite">
        <span>
          <strong>{filtered.length}</strong> of {STUDENTS.length} simulated students
        </span>
        <span className="results-filter-note">
          {hasFilters ? filterNote : "Search by name or UID and filter by centre"}
        </span>
      </div>

      {filtered.length ? (
        <>
          <div className="panel table-panel">
            <div className="table-scroll">
              <table className="student-table">
                <thead>
                  <tr>
                    <th scope="col">Student</th>
                    <th scope="col">Centre</th>
                    <th scope="col">Standard</th>
                    <th scope="col">Home language</th>
                    <th scope="col">Academic years on file</th>
                    <th scope="col">
                      <span className="sr-only">Open profile</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((student) => (
                    <StudentRow
                      key={student.uid}
                      student={student}
                      href={studentHref(student.uid)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="student-cards">
            {filtered.map((student) => (
              <StudentCard key={student.uid} student={student} href={studentHref(student.uid)} />
            ))}
          </div>
        </>
      ) : (
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="search" size={24} />
            </span>
            <h2>No simulated students match</h2>
            <p>
              {trimmedSearch ? (
                <>
                  No student name or UID matches “{trimmedSearch}”
                  {centre !== "all" ? ` at ${centreName}` : ""}.
                </>
              ) : (
                <>No simulated students are recorded at {centreName}.</>
              )}{" "}
              Try a shorter name or check the UID, or clear your filters to see all{" "}
              {STUDENTS.length} simulated students.
            </p>
            <div className="empty-actions">
              {trimmedSearch ? (
                <button type="button" className="btn" onClick={clearSearch}>
                  Clear search
                </button>
              ) : null}
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Show all {STUDENTS.length} students
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function StudentRow({ student, href }: { student: Student; href: string }) {
  return (
    <tr
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a, button")) return;
        navigate(href.replace(/^#/, ""));
      }}
    >
      <td>
        <a className="student-link" href={href}>
          <Avatar name={student.displayName} size={34} />
          <span className="student-link-copy">
            <span className="student-name">{student.displayName}</span>
            <span className="student-id-row">
              <span className="mono uid-text">{student.uid}</span>
              <span className="sim-chip">Simulated</span>
            </span>
          </span>
        </a>
      </td>
      <td>
        <span className="cell-main">{student.centreName}</span>
      </td>
      <td className="nowrap">
        <span className="cell-main">Std {student.currentStandard}</span>
      </td>
      <td>
        {student.homeLanguage ? (
          <span className="cell-main">{student.homeLanguage}</span>
        ) : (
          <MissingValue />
        )}
      </td>
      <td>
        <span className="cell-main">{academicYearRange(student.academicRecords)}</span>
        <span className="cell-sub">
          {student.academicRecords.length
            ? `${plural(student.academicRecords.length, "year")} on file`
            : "No academic records on file"}
        </span>
      </td>
      <td className="row-actions">
        <a className="row-open" href={href} aria-label={`Open profile for ${student.displayName}`}>
          <Icon name="chevron-right" size={16} />
        </a>
      </td>
    </tr>
  );
}

function StudentCard({ student, href }: { student: Student; href: string }) {
  return (
    <a className="student-card" href={href}>
      <div className="student-card-head">
        <Avatar name={student.displayName} size={42} />
        <div className="student-card-title">
          <strong>{student.displayName}</strong>
          <span className="student-id-row">
            <span className="mono uid-text">{student.uid}</span>
            <span className="sim-chip">Simulated</span>
          </span>
        </div>
      </div>
      <dl className="student-card-meta">
        <div>
          <dt>Centre</dt>
          <dd>{student.centreName}</dd>
        </div>
        <div>
          <dt>Standard</dt>
          <dd>Std {student.currentStandard}</dd>
        </div>
        <div>
          <dt>Home language</dt>
          <dd>{student.homeLanguage ?? <MissingValue />}</dd>
        </div>
        <div>
          <dt>Academic years</dt>
          <dd>
            {academicYearRange(student.academicRecords)}
            <span className="cell-sub">
              {student.academicRecords.length
                ? `${plural(student.academicRecords.length, "year")} on file`
                : "No academic records on file"}
            </span>
          </dd>
        </div>
      </dl>
      <span className="student-card-foot">
        Open profile <Icon name="arrow-right" size={13} />
      </span>
    </a>
  );
}
