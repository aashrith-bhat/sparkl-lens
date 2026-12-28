import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { Student } from "../types";
import { formatAcademicYear } from "../lib/format";
import { useAcademicYears, useAllCentres, useAllStudents } from "../lib/dataStore";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { useAllEducators } from "../lib/educatorStore";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { Avatar, PageHeader } from "../components/ui";

const SAMPLE_UIDS = ["SPK-RB-001", "SPK-SN-002", "SPK-FB-002"];

export function DirectoryPage() {
  const route = useHashRoute();
  const roleSession = useRoleSession();
  const educators = useAllEducators();
  const students = useAllStudents();
  const centres = useAllCentres();
  const academicYears = useAcademicYears();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const [uidQuery, setUidQuery] = useState(() => route.query.get("uid") ?? "");
  const [uidError, setUidError] = useState("");
  const [search, setSearch] = useState(() => route.query.get("q") ?? "");
  const [centre, setCentre] = useState(() => {
    const value = route.query.get("centre");
    return value && centres.some((item) => item.id === value) ? value : "all";
  });
  const [academicYear, setAcademicYear] = useState(() => {
    const value = route.query.get("year");
    return value && academicYears.includes(value) ? value : "all";
  });

  useEffect(() => {
    const query = route.query;
    setUidQuery(query.get("uid") ?? "");
    setUidError("");
    setSearch(query.get("q") ?? "");
    const nextCentre = query.get("centre");
    setCentre(nextCentre && centres.some((item) => item.id === nextCentre) ? nextCentre : "all");
    const nextYear = query.get("year");
    setAcademicYear(nextYear && academicYears.includes(nextYear) ? nextYear : "all");
  }, [route.hash]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (uidQuery) params.set("uid", uidQuery);
    if (search) params.set("q", search);
    if (centre !== "all") params.set("centre", centre);
    if (academicYear !== "all") params.set("year", academicYear);
    return params.toString();
  }, [uidQuery, search, centre, academicYear]);

  const lastQueryRef = useRef(queryString);
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const current = new URLSearchParams(route.query.toString());
    current.delete("from");
    if (current.toString() !== queryString) {
      navigate(`/students${queryString ? `?${queryString}` : ""}`, { replace: true });
    }
  }, [queryString, route.query]);

  const directoryPath = `/students${queryString ? `?${queryString}` : ""}`;
  const studentHref = (uid: string) =>
    withFrom(`#/students/${encodeURIComponent(uid)}`, directoryPath);

  const trimmedUid = uidQuery.trim();
  const normalizedUid = trimmedUid.toLowerCase();
  const exactMatch = normalizedUid
    ? students.find((student) => student.uid.toLowerCase() === normalizedUid)
    : undefined;
  const uidMatches = useMemo(() => {
    if (!normalizedUid) return [];
    return students
      .filter((student) => student.uid.toLowerCase().includes(normalizedUid))
      .sort((a, b) => a.uid.localeCompare(b.uid));
  }, [normalizedUid, students]);

  const handleUidSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedUid) {
      setUidError(
        "Enter a student UID to open a profile. Sample UID: SPK-RB-001. Looking for a student by name? Use “Filter list by name” in the secondary browse section below.",
      );
      return;
    }
    if (exactMatch) {
      setUidError("");
      navigate(studentHref(exactMatch.uid).replace(/^#/, ""));
      return;
    }
    if (uidMatches.length > 0) {
      setUidError(
        `“${trimmedUid}” is not a complete UID. Choose a matching student below, enter the full UID, or use “Filter list by name” below.`,
      );
      return;
    }
    setUidError(
      `No student matches UID “${trimmedUid}”. Check the UID from the record, try a sample UID, or use “Filter list by name” in the secondary browse section below.`,
    );
  };

  const setSampleUid = (uid: string) => {
    setUidQuery(uid);
    setUidError("");
  };

  const trimmedSearch = search.trim();
  const centreName =
    centre === "all" ? "" : (centres.find((item) => item.id === centre)?.name ?? centre);
  const yearLabel = academicYear === "all" ? "" : formatAcademicYear(academicYear);
  const hasFilters = Boolean(trimmedSearch || centre !== "all" || academicYear !== "all");
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return students
      .filter((student) => {
        const matchesName = !needle || student.displayName.toLowerCase().includes(needle);
        const matchesCentre = centre === "all" || student.centreId === centre;
        const matchesYear =
          academicYear === "all" ||
          student.academicRecords.some((record) => record.academicYear === academicYear);
        return matchesName && matchesCentre && matchesYear;
      })
      .sort((a, b) => a.uid.localeCompare(b.uid));
  }, [search, centre, academicYear, students]);

  const clearSearch = () => setSearch("");
  const clearFilters = () => {
    setSearch("");
    setCentre("all");
    setAcademicYear("all");
  };

  const filterNote = [
    trimmedSearch ? `Name contains “${trimmedSearch}”` : null,
    centre !== "all" ? `Centre: ${centreName}` : null,
    academicYear !== "all" ? `Academic year: ${yearLabel}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <PageHeader
        eyebrow="Authorised staff workspace"
        title="Student directory"
        subline="UID is the primary way to find a student record. Enter a full UID to open the profile straight away, or use the secondary browse list below to filter by name, centre and academic year."
        actions={
          <>
            {canOpenEducatorDirectory ? (
              <a className="btn" href="#/educators">
                <Icon name="educators" size={14} /> Skill Educator directory
              </a>
            ) : null}
          </>
        }
      />

      <section className="uid-lookup" aria-labelledby="uid-lookup-title">
        <div className="uid-lookup-head">
          <div>
            <p className="uid-kicker">
              <Icon name="search" size={13} /> UID-first student lookup
            </p>
            <h2 id="uid-lookup-title">Find a student by UID</h2>
            <p className="uid-intro">
              Every student profile opens from its UID. Type the full UID to go straight to that
              student record, or start typing to narrow the matches.
            </p>
          </div>
          <span className="uid-panel-badge">Primary lookup</span>
        </div>

        <form
          className="uid-lookup-form"
          role="search"
          aria-label="Find a student by UID"
          onSubmit={handleUidSubmit}
          noValidate
        >
          <label className="uid-field" htmlFor="student-uid">
            <span className="uid-field-label">Student UID</span>
            <span className="uid-input-row">
              <span className="uid-input-icon" aria-hidden="true">
                <Icon name="search" size={19} />
              </span>
              <input
                id="student-uid"
                className="uid-input"
                type="search"
                value={uidQuery}
                onChange={(event) => {
                  setUidQuery(event.target.value);
                  setUidError("");
                }}
                placeholder="Enter UID, e.g. SPK-RB-001"
                aria-label="Student UID"
                aria-describedby="uid-help"
                aria-invalid={uidError ? true : undefined}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
              <button type="submit" className="btn uid-submit">
                Open profile <Icon name="arrow-right" size={15} />
              </button>
            </span>
          </label>
          <p className="uid-help" id="uid-help">
            UIDs are short codes such as SPK-RB-001. UID lookup ignores the browse filters below.
            Looking for a student by name? Use “Filter list by name” in the secondary browse section below.
          </p>
        </form>

        {uidError ? (
          <p className="uid-error" role="alert">
            <Icon name="alert" size={14} /> {uidError}
          </p>
        ) : null}

        <div className="uid-results" aria-live="polite">
          {!trimmedUid ? (
            <div className="uid-samples">
              <span className="uid-samples-label">Sample UIDs to try</span>
              <div className="uid-sample-list">
                {SAMPLE_UIDS.map((sampleUid) => {
                  const sample = students.find((student) => student.uid === sampleUid);
                  return (
                    <button
                      key={sampleUid}
                      type="button"
                      className="uid-sample"
                      onClick={() => setSampleUid(sampleUid)}
                    >
                      <span className="mono">{sampleUid}</span>
                      {sample ? <span>{sample.displayName}</span> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : exactMatch ? (
            <div className="uid-match uid-match--exact">
              <div className="uid-match-main">
                <Avatar name={exactMatch.displayName} size={42} />
                <div className="uid-match-copy">
                  <span className="uid-match-eyebrow">
                    <Icon name="check" size={12} /> UID matched
                  </span>
                  <span className="uid-match-id mono">{exactMatch.uid}</span>
                  <strong>{exactMatch.displayName}</strong>
                  <span className="uid-match-meta">
                    {exactMatch.centreName} · Std {exactMatch.currentStandard} · Quarter{" "}
                    {exactMatch.currentMarks.quarter} · Joined Project SparkL{" "}
                    {formatAcademicYear(exactMatch.joinedAcademicYear)}
                  </span>
                </div>
              </div>
              <a className="btn btn-on-dark" href={studentHref(exactMatch.uid)}>
                Open profile <Icon name="arrow-right" size={14} />
              </a>
            </div>
          ) : uidMatches.length > 0 ? (
            <div className="uid-matches">
              <p className="uid-matches-label">
                No exact UID match yet — {uidMatches.length} matching{" "}
                {uidMatches.length === 1 ? "student" : "students"}:
              </p>
              <div className="uid-match-list">
                {uidMatches.map((student) => (
                  <a
                    key={student.uid}
                    className="uid-match uid-match--link"
                    href={studentHref(student.uid)}
                  >
                    <span className="uid-match-id mono">{student.uid}</span>
                    <span className="uid-match-meta">
                      {student.displayName} · {student.centreName} · Std{" "}
                      {student.currentStandard}
                    </span>
                    <span className="uid-match-open">
                      Open <Icon name="arrow-right" size={13} />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div className="uid-no-match">
              {!uidError ? (
                <p className="uid-live-note" role="status">
                  No UID matches “{trimmedUid}” yet. Check the code or press Open profile for the
                  full error message. Looking for a student by name? Use “Filter list by name” in
                  the secondary browse section below.
                </p>
              ) : null}
              <div className="uid-samples">
                <span className="uid-samples-label">Or try a sample UID</span>
                <div className="uid-sample-list">
                  {SAMPLE_UIDS.map((sampleUid) => {
                    const sample = students.find((student) => student.uid === sampleUid);
                    return (
                      <button
                        key={sampleUid}
                        type="button"
                        className="uid-sample"
                        onClick={() => setSampleUid(sampleUid)}
                      >
                        <span className="mono">{sampleUid}</span>
                        {sample ? <span>{sample.displayName}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <p className="section-kicker" style={{ marginBottom: "1mm" }}>
        Directory totals · unfiltered (all centres)
      </p>
      <section className="summary-grid" aria-label="Student directory summary — directory totals, unfiltered">
        <div className="summary-tile">
          <span className="summary-label">Students</span>
          <span className="summary-value num">{students.length}</span>
          <span className="summary-sub">all centres · not affected by list filters</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Skill Educators</span>
          <span className="summary-value num">{educators.length}</span>
          <span className="summary-sub">all centres · unfiltered</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Centres represented</span>
          <span className="summary-value num">{centres.length}</span>
          <span className="summary-sub">Partner homes</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Academic years</span>
          <span className="summary-value num">{academicYears.length}</span>
          <span className="summary-sub">
            {academicYears.map(formatAcademicYear).join(" · ")}
          </span>
        </div>
      </section>

      <div className="browse-head">
        <div>
          <p className="section-kicker">Secondary browse</p>
          <h2>Browse the student directory</h2>
          <p className="section-sub">
            Filter the full list by name, centre or academic year, or open any row. UID lookup
            above remains the primary route to a student record.
          </p>
        </div>
      </div>

      <form
        className="filter-panel filter-panel--students"
        role="search"
        aria-label="Filter student directory list"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="search-box">
          <span className="field-label">Filter list by name</span>
          <span className="search-box-control">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="e.g. Ananya"
              aria-label="Filter students by name"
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
            {centres.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="centre-field">
          <span className="field-label">Academic year</span>
          <select
            className="select"
            value={academicYear}
            onChange={(event) => setAcademicYear(event.target.value)}
            aria-label="Filter by academic year"
          >
            <option value="all">All academic years</option>
            {academicYears.map((item) => (
              <option key={item} value={item}>
                Academic year {formatAcademicYear(item)}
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
          <strong>{filtered.length}</strong> of {students.length} students · sorted by UID
        </span>
        <span className="results-filter-note">
          {hasFilters ? filterNote : "No list filters applied · use UID lookup for the direct route"}
        </span>
      </div>

      {filtered.length ? (
        <>
          <div className="panel table-panel">
            <div className="table-scroll">
              <table className="student-table">
                <thead>
                  <tr>
                    <th scope="col">Student UID &amp; name</th>
                    <th scope="col">Centre</th>
                    <th scope="col">Standard</th>
                    <th scope="col">Quarter</th>
                    <th scope="col">Joined Project SparkL</th>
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
            <h2>No students match</h2>
            <p>
              {trimmedSearch ? (
                <>
                  No student name contains “{trimmedSearch}”
                  {centre !== "all" ? ` at ${centreName}` : ""}
                  {academicYear !== "all" ? ` in Academic year ${yearLabel}` : ""}.
                </>
              ) : centre !== "all" && academicYear !== "all" ? (
                <>
                  No students are recorded at {centreName} in Academic year {yearLabel}.
                </>
              ) : centre !== "all" ? (
                <>No students are recorded at {centreName}.</>
              ) : academicYear !== "all" ? (
                <>No students are recorded in Academic year {yearLabel}.</>
              ) : (
                <>No student records match.</>
              )}{" "}
              Try a shorter name or check the UID in the lookup above, or clear your browse
              filters to see all {students.length} students.
            </p>
            <div className="empty-actions">
              {trimmedSearch ? (
                <button type="button" className="btn" onClick={clearSearch}>
                  Clear name filter
                </button>
              ) : null}
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Show all {students.length} students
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
            <span className="student-uid-line">
              <span className="mono uid-primary">{student.uid}</span>
            </span>
            <span className="student-name">{student.displayName}</span>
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
        <span className="cell-main">Quarter {student.currentMarks.quarter}</span>
      </td>
      <td className="nowrap">
        <span className="cell-main">{formatAcademicYear(student.joinedAcademicYear)}</span>
        <span className="cell-sub">Joined year</span>
      </td>
      <td className="row-actions">
        <a className="row-open" href={href} aria-label={`Open profile for ${student.displayName} (${student.uid})`}>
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
          <span className="student-card-uid mono">{student.uid}</span>
          <strong>{student.displayName}</strong>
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
          <dt>Quarter</dt>
          <dd>Quarter {student.currentMarks.quarter}</dd>
        </div>
        <div>
          <dt>Joined Project SparkL</dt>
          <dd>{formatAcademicYear(student.joinedAcademicYear)}</dd>
        </div>
      </dl>
      <span className="student-card-foot">
        Open profile <Icon name="arrow-right" size={13} />
      </span>
    </a>
  );
}
