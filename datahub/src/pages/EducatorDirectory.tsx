import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { SUBJECT_IDS, getLadder } from "../data/students";
import type { Educator, SubjectId } from "../types";
import { formatAcademicYear, plural } from "../lib/format";
import { useAllEducators } from "../lib/educatorStore";
import { useAcademicYears, useAllCentres } from "../lib/dataStore";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { AddEducatorDialog } from "../components/AddEducatorDialog";
import { Icon } from "../components/Icon";
import { Avatar, PageHeader } from "../components/ui";

function subjectLabelsFor(educator: Educator): string[] {
  return SUBJECT_IDS.filter((subject) => educator.subjectIds.includes(subject)).map(
    (subject) => getLadder(subject).label,
  );
}

export function EducatorDirectoryPage() {
  const route = useHashRoute();
  const educators = useAllEducators();
  const allCentres = useAllCentres();
  const academicYears = useAcademicYears();
  const sampleIds = useMemo(
    () =>
      [...educators]
        .sort((a, b) => a.educatorId.localeCompare(b.educatorId))
        .slice(0, 3)
        .map((educator) => educator.educatorId),
    [educators],
  );
  const [addOpen, setAddOpen] = useState(false);
  const [addedNotice, setAddedNotice] = useState<{ id: string; name: string } | null>(null);
  const [idQuery, setIdQuery] = useState(() => route.query.get("eid") ?? "");
  const [idError, setIdError] = useState("");
  const [search, setSearch] = useState(() => route.query.get("q") ?? "");
  const [centre, setCentre] = useState(() => {
    const value = route.query.get("centre");
    return value && allCentres.some((item) => item.id === value) ? value : "all";
  });
  const [year, setYear] = useState(() => {
    const value = route.query.get("year");
    return value && academicYears.includes(value) ? value : "all";
  });
  const [subject, setSubject] = useState(() => {
    const value = route.query.get("subject");
    return value && (SUBJECT_IDS as readonly string[]).includes(value) ? value : "all";
  });

  useEffect(() => {
    const query = route.query;
    setIdQuery(query.get("eid") ?? "");
    setIdError("");
    setSearch(query.get("q") ?? "");
    const nextCentre = query.get("centre");
    setCentre(nextCentre && allCentres.some((item) => item.id === nextCentre) ? nextCentre : "all");
    const nextYear = query.get("year");
    setYear(nextYear && academicYears.includes(nextYear) ? nextYear : "all");
    const nextSubject = query.get("subject");
    setSubject(nextSubject && (SUBJECT_IDS as readonly string[]).includes(nextSubject) ? nextSubject : "all");
  }, [route.hash]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (idQuery) params.set("eid", idQuery);
    if (search) params.set("q", search);
    if (centre !== "all") params.set("centre", centre);
    if (year !== "all") params.set("year", year);
    if (subject !== "all") params.set("subject", subject);
    return params.toString();
  }, [idQuery, search, centre, year, subject]);

  const lastQueryRef = useRef(queryString);
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const current = new URLSearchParams(route.query.toString());
    current.delete("from");
    if (current.toString() !== queryString) {
      navigate(`/educators${queryString ? `?${queryString}` : ""}`, { replace: true });
    }
  }, [queryString, route.query]);

  const directoryPath = `/educators${queryString ? `?${queryString}` : ""}`;
  const educatorHref = (educatorId: string) =>
    withFrom(`#/educators/${encodeURIComponent(educatorId)}`, directoryPath);

  const trimmedId = idQuery.trim();
  const normalizedId = trimmedId.toLowerCase();
  const exactMatch = normalizedId
    ? educators.find((educator) => educator.educatorId.toLowerCase() === normalizedId)
    : undefined;
  const idMatches = useMemo(() => {
    if (!normalizedId) return [];
    return educators
      .filter((educator) => educator.educatorId.toLowerCase().includes(normalizedId))
      .sort((a, b) => a.educatorId.localeCompare(b.educatorId));
  }, [normalizedId, educators]);

  const handleIdSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedId) {
      setIdError("Enter an Skill Educator ID to open a profile. Choose one of the sample IDs below.");
      return;
    }
    if (exactMatch) {
      setIdError("");
      navigate(educatorHref(exactMatch.educatorId).replace(/^#/, ""));
      return;
    }
    if (idMatches.length > 0) {
      setIdError(
        `“${trimmedId}” is not a complete Skill Educator ID. Choose a matching skill educator below or enter the full ID.`,
      );
      return;
    }
    setIdError(
      `No skill educator matches “${trimmedId}”. Check the Skill Educator ID or try a sample ID.`,
    );
  };

  const trimmedSearch = search.trim();
  const centreName =
    centre === "all" ? "" : (allCentres.find((item) => item.id === centre)?.name ?? centre);
  const yearLabel = year === "all" ? "" : formatAcademicYear(year);
  const subjectLabel =
    subject === "all" ? "" : getLadder(subject as SubjectId).label;
  const hasFilters = Boolean(trimmedSearch || centre !== "all" || year !== "all" || subject !== "all");
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return educators
      .filter((educator) => {
        const matchesName = !needle || educator.displayName.toLowerCase().includes(needle);
        const matchesCentre = centre === "all" || educator.centreId === centre;
        const matchesYear = year === "all" || educator.academicYears.includes(year);
        const matchesSubject =
          subject === "all" || educator.subjectIds.includes(subject as SubjectId);
        return matchesName && matchesCentre && matchesYear && matchesSubject;
      })
      .sort((a, b) => a.educatorId.localeCompare(b.educatorId));
  }, [search, centre, year, subject, educators]);

  const centresWithEducators = new Set(educators.map((educator) => educator.centreId)).size;
  const localCount = educators.filter((educator) => educator.recordType === "local-demo").length;
  const importedCount = educators.filter((educator) => educator.recordType === "imported").length;

  const clearFilters = () => {
    setSearch("");
    setCentre("all");
    setYear("all");
    setSubject("all");
  };
  const filterNote = [
    trimmedSearch ? `Name contains “${trimmedSearch}”` : null,
    centre !== "all" ? `Centre: ${centreName}` : null,
    year !== "all" ? `Academic year: ${yearLabel}` : null,
    subject !== "all" ? `Subject: ${subjectLabel}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <PageHeader
        eyebrow="Authorised staff workspace"
        title="Skill Educator directory"
        subline="Find a skill educator by Skill Educator ID to open their profile: start date, background, academic years, centre, subjects and teaching approach."
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <Icon name="plus" size={14} /> Add skill educator
            </button>
            <a className="btn" href="#/students">
              <Icon name="children" size={14} /> Student directory
            </a>
          </>
        }
      />

      {addedNotice ? (
        <div className="action-success" role="status">
          <span>
            <Icon name="check" size={15} /> <strong>{addedNotice.name}</strong> ({addedNotice.id})
            was added locally in this browser.
          </span>
          <span className="action-success-actions">
            <a className="btn btn-sm" href={educatorHref(addedNotice.id)}>
              Open profile <Icon name="arrow-right" size={13} />
            </a>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setAddedNotice(null)}
            >
              Dismiss
            </button>
          </span>
        </div>
      ) : null}

      <section className="uid-lookup uid-lookup--educators" aria-labelledby="educator-lookup-title">
        <div className="uid-lookup-head">
          <div>
            <p className="uid-kicker">
              <Icon name="educators" size={13} /> Skill Educator ID lookup
            </p>
            <h2 id="educator-lookup-title">Find a skill educator by Skill Educator ID</h2>
            <p className="uid-intro">
              Skill Educator profiles use a separate ID from students. Enter the full Skill Educator ID to open
              the record directly, or start typing to narrow the matches.
            </p>
          </div>
          <span className="uid-panel-badge">Primary lookup</span>
        </div>

        <form
          className="uid-lookup-form"
          role="search"
          aria-label="Find a skill educator by Skill Educator ID"
          onSubmit={handleIdSubmit}
          noValidate
        >
          <label className="uid-field" htmlFor="educator-id">
            <span className="uid-field-label">Skill Educator ID</span>
            <span className="uid-input-row">
              <span className="uid-input-icon" aria-hidden="true">
                <Icon name="search" size={19} />
              </span>
              <input
                id="educator-id"
                className="uid-input"
                type="search"
                value={idQuery}
                onChange={(event) => {
                  setIdQuery(event.target.value);
                  setIdError("");
                }}
                placeholder="Enter Skill Educator ID, e.g. SH-EDU-001"
                aria-label="Skill Educator ID"
                aria-describedby="educator-id-help"
                aria-invalid={idError ? true : undefined}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
              <button type="submit" className="btn uid-submit">
                Open profile <Icon name="arrow-right" size={15} />
              </button>
            </span>
          </label>
          <p className="uid-help" id="educator-id-help">
            Skill Educator IDs look like SH-EDU-001 for imported Shankara staff or SPK-EDU-001 for simulated records. Profiles show academic years, centre, subjects and
            teaching background.
          </p>
        </form>

        {idError ? (
          <p className="uid-error" role="alert">
            <Icon name="alert" size={14} /> {idError}
          </p>
        ) : null}

        <div className="uid-results" aria-live="polite">
          {!trimmedId ? (
            <div className="uid-samples">
              <span className="uid-samples-label">Sample Skill Educator IDs to try</span>
              <div className="uid-sample-list">
                {sampleIds.map((sampleId) => {
                  const sample = educators.find((educator) => educator.educatorId === sampleId);
                  return (
                    <button
                      key={sampleId}
                      type="button"
                      className="uid-sample"
                      onClick={() => {
                        setIdQuery(sampleId);
                        setIdError("");
                      }}
                    >
                      <span className="mono">{sampleId}</span>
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
                    <Icon name="check" size={12} /> Skill Educator ID matched
                  </span>
                  <span className="uid-match-id mono">{exactMatch.educatorId}</span>
                  <strong>{exactMatch.displayName}</strong>
                  <span className="uid-match-meta">
                    {exactMatch.centreName} ·{" "}
                    {exactMatch.academicYears.map(formatAcademicYear).join(" / ")} ·{" "}
                    {subjectLabelsFor(exactMatch).join(", ") || "Subjects not recorded"}
                  </span>
                </div>
              </div>
              <a className="btn btn-on-dark" href={educatorHref(exactMatch.educatorId)}>
                Open profile <Icon name="arrow-right" size={14} />
              </a>
            </div>
          ) : idMatches.length > 0 ? (
            <div className="uid-matches">
              <p className="uid-matches-label">
                No exact Skill Educator ID match yet — {idMatches.length} matching{" "}
                {idMatches.length === 1 ? "skill educator" : "skill educators"}:
              </p>
              <div className="uid-match-list">
                {idMatches.map((educator) => (
                  <a
                    key={educator.educatorId}
                    className="uid-match uid-match--link"
                    href={educatorHref(educator.educatorId)}
                  >
                    <span className="uid-match-id mono">{educator.educatorId}</span>
                    <span className="uid-match-meta">
                      {educator.displayName} · {educator.centreName} ·{" "}
                      {subjectLabelsFor(educator).join(", ") || "Subjects not recorded"}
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
              {!idError ? (
                <p className="uid-live-note" role="status">
                  No Skill Educator ID matches “{trimmedId}” yet. Check the code or press Open profile for
                  the full error message.
                </p>
              ) : null}
              <div className="uid-samples">
                <span className="uid-samples-label">Or try a sample Skill Educator ID</span>
                <div className="uid-sample-list">
                  {sampleIds.map((sampleId) => {
                    const sample = educators.find(
                      (educator) => educator.educatorId === sampleId,
                    );
                    return (
                      <button
                        key={sampleId}
                        type="button"
                        className="uid-sample"
                        onClick={() => {
                          setIdQuery(sampleId);
                          setIdError("");
                        }}
                      >
                        <span className="mono">{sampleId}</span>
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

      <section className="summary-grid summary-grid--three" aria-label="Skill Educator directory summary">
        <div className="summary-tile">
          <span className="summary-label">Skill Educators</span>
          <span className="summary-value num">{educators.length}</span>
          <span className="summary-sub">
            {localCount || importedCount
              ? [
                  localCount ? `${localCount} added locally` : null,
                  importedCount ? `${importedCount} imported` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")
              : "across partner centres"}
          </span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Centres with skill educators</span>
          <span className="summary-value num">{centresWithEducators}</span>
          <span className="summary-sub">Need Base India homes</span>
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
          <h2>Browse the skill educator directory</h2>
          <p className="section-sub">
            Filter the list by name, academic year, centre and subject, or open an skill educator row.
            Skill Educator ID lookup above is the primary route.
          </p>
        </div>
      </div>

      <form
        className="filter-panel filter-panel--educators"
        role="search"
        aria-label="Filter skill educator directory list"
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
              placeholder="e.g. Meera"
              aria-label="Filter skill educators by name"
              autoComplete="off"
              spellCheck={false}
            />
          </span>
        </label>

        <label className="centre-field">
          <span className="field-label">Academic year</span>
          <select
            className="select"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            aria-label="Filter skill educators by academic year"
          >
            <option value="all">All academic years</option>
            {academicYears.map((item) => (
              <option key={item} value={item}>
                Academic year {formatAcademicYear(item)}
              </option>
            ))}
          </select>
        </label>

        <label className="centre-field">
          <span className="field-label">Centre</span>
          <select
            className="select"
            value={centre}
            onChange={(event) => setCentre(event.target.value)}
            aria-label="Filter skill educators by centre"
          >
            <option value="all">All centres</option>
            {allCentres.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="centre-field">
          <span className="field-label">Subject</span>
          <select
            className="select"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            aria-label="Filter skill educators by subject"
          >
            <option value="all">All subjects</option>
            {SUBJECT_IDS.map((item) => (
              <option key={item} value={item}>
                {getLadder(item).label}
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
          <strong>{filtered.length}</strong> of {educators.length} skill educators · sorted by Skill Educator ID
        </span>
        <span className="results-filter-note">
          {hasFilters ? filterNote : "No list filters applied · use Skill Educator ID lookup for the direct route"}
        </span>
      </div>

      {filtered.length ? (
        <>
          <div className="panel table-panel">
            <div className="table-scroll">
              <table className="student-table educator-table">
                <thead>
                  <tr>
                    <th scope="col">Skill Educator ID &amp; name</th>
                    <th scope="col">Centre</th>
                    <th scope="col">Academic year</th>
                    <th scope="col">Subjects</th>
                    <th scope="col">
                      <span className="sr-only">Open profile</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((educator) => (
                    <EducatorRow
                      key={educator.educatorId}
                      educator={educator}
                      href={educatorHref(educator.educatorId)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="student-cards">
            {filtered.map((educator) => (
              <EducatorCard
                key={educator.educatorId}
                educator={educator}
                href={educatorHref(educator.educatorId)}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="educators" size={24} />
            </span>
            <h2>No skill educators match</h2>
            <p>
              {trimmedSearch ? (
                <>
                  No skill educator name contains “{trimmedSearch}”
                  {centre !== "all" ? ` at ${centreName}` : ""}.
                </>
              ) : (
                <>No skill educators match the selected year, centre and subject.</>
              )}{" "}
              Try a shorter name or check the Skill Educator ID in the lookup above, or clear your browse
              filters to see all {educators.length} skill educators.
            </p>
            <div className="empty-actions">
              {trimmedSearch ? (
                <button type="button" className="btn" onClick={() => setSearch("")}>
                  Clear name filter
                </button>
              ) : null}
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Show all {educators.length} skill educators
              </button>
            </div>
          </div>
        </div>
      )}

      {addOpen ? (
        <AddEducatorDialog
          onClose={() => setAddOpen(false)}
          onAdded={(educator) => {
            setAddOpen(false);
            setAddedNotice({ id: educator.educatorId, name: educator.displayName });
            clearFilters();
            setIdQuery("");
            setIdError("");
          }}
        />
      ) : null}
    </>
  );
}

function EducatorRow({ educator, href }: { educator: Educator; href: string }) {
  const subjects = subjectLabelsFor(educator);
  const latestYear = educator.academicYears[0];
  return (
    <tr
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a, button")) return;
        navigate(href.replace(/^#/, ""));
      }}
    >
      <td>
        <a className="student-link" href={href}>
          <Avatar name={educator.displayName} size={34} />
          <span className="student-link-copy">
            <span className="student-uid-line">
              <span className="mono uid-primary">{educator.educatorId}</span>
              {educator.recordType === "local-demo" ? (
                <span className="local-pill">Added locally</span>
              ) : educator.recordType === "imported" ? (
                <span className="local-pill">Imported</span>
              ) : null}
            </span>
            <span className="student-name">{educator.displayName}</span>
          </span>
        </a>
      </td>
      <td>
        <span className="cell-main">{educator.centreName}</span>
      </td>
      <td className="nowrap">
        <span className="cell-main">{latestYear ? formatAcademicYear(latestYear) : "—"}</span>
        <span className="cell-sub">
          {plural(educator.academicYears.length, "academic year")}
        </span>
      </td>
      <td>
        <span className="cell-main">{subjects.length ? subjects.join(", ") : "Not recorded"}</span>
      </td>
      <td className="row-actions">
        <a
          className="row-open"
          href={href}
          aria-label={`Open skill educator profile for ${educator.displayName} (${educator.educatorId})`}
        >
          <Icon name="chevron-right" size={16} />
        </a>
      </td>
    </tr>
  );
}

function EducatorCard({ educator, href }: { educator: Educator; href: string }) {
  const subjects = subjectLabelsFor(educator);
  return (
    <a className="student-card" href={href}>
      <div className="student-card-head">
        <Avatar name={educator.displayName} size={42} />
        <div className="student-card-title">
          <span className="student-card-uid mono">{educator.educatorId}</span>
          <strong>{educator.displayName}</strong>
          {educator.recordType === "local-demo" || educator.recordType === "imported" ? (
            <span className="student-id-row">
              <span className="local-pill">
                {educator.recordType === "imported" ? "Imported" : "Added locally"}
              </span>
            </span>
          ) : null}
        </div>
      </div>
      <dl className="student-card-meta">
        <div>
          <dt>Centre</dt>
          <dd>{educator.centreName}</dd>
        </div>
        <div>
          <dt>Academic years</dt>
          <dd>
            {educator.academicYears.length
              ? educator.academicYears.map(formatAcademicYear).join(" · ")
              : "Not recorded"}
          </dd>
        </div>
        <div>
          <dt>Subjects</dt>
          <dd>{subjects.length ? subjects.join(", ") : "Not recorded"}</dd>
        </div>
      </dl>
      <span className="student-card-foot">
        Open profile <Icon name="arrow-right" size={13} />
      </span>
    </a>
  );
}
