import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  CENTRES,
  getCentre,
  totalSessionsForEducator,
} from "../data/students";
import type { Educator } from "../types";
import { formatDate, plural } from "../lib/format";
import { useAllEducators } from "../lib/educatorStore";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { AddEducatorDialog } from "../components/AddEducatorDialog";
import { Icon } from "../components/Icon";
import { Avatar, PageHeader, SimulatedBanner } from "../components/ui";

const SAMPLE_EDUCATOR_IDS = ["SPK-EDU-001", "SPK-EDU-002", "SPK-EDU-007"];

export function EducatorDirectoryPage() {
  const route = useHashRoute();
  const educators = useAllEducators();
  const [addOpen, setAddOpen] = useState(false);
  const [addedNotice, setAddedNotice] = useState<{ id: string; name: string } | null>(null);
  const [idQuery, setIdQuery] = useState(() => route.query.get("eid") ?? "");
  const [idError, setIdError] = useState("");
  const [search, setSearch] = useState(() => route.query.get("q") ?? "");
  const [centre, setCentre] = useState(() => {
    const value = route.query.get("centre");
    return value && CENTRES.some((item) => item.id === value) ? value : "all";
  });

  useEffect(() => {
    const query = route.query;
    setIdQuery(query.get("eid") ?? "");
    setIdError("");
    setSearch(query.get("q") ?? "");
    const nextCentre = query.get("centre");
    setCentre(nextCentre && CENTRES.some((item) => item.id === nextCentre) ? nextCentre : "all");
  }, [route.hash]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (idQuery) params.set("eid", idQuery);
    if (search) params.set("q", search);
    if (centre !== "all") params.set("centre", centre);
    return params.toString();
  }, [idQuery, search, centre]);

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
    return educators.filter((educator) =>
      educator.educatorId.toLowerCase().includes(normalizedId),
    ).sort((a, b) => a.educatorId.localeCompare(b.educatorId));
  }, [normalizedId, educators]);

  const handleIdSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedId) {
      setIdError("Enter an Educator ID to open a profile. Sample ID: SPK-EDU-001.");
      return;
    }
    if (exactMatch) {
      setIdError("");
      navigate(educatorHref(exactMatch.educatorId).replace(/^#/, ""));
      return;
    }
    if (idMatches.length > 0) {
      setIdError(
        `“${trimmedId}” is not a complete Educator ID. Choose a matching educator below or enter the full ID.`,
      );
      return;
    }
    setIdError(
      `No simulated educator matches “${trimmedId}”. Check the Educator ID or try a sample ID.`,
    );
  };

  const trimmedSearch = search.trim();
  const centreName = centre === "all" ? "" : (getCentre(centre)?.name ?? centre);
  const hasFilters = Boolean(trimmedSearch || centre !== "all");
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return educators.filter((educator) => {
      const matchesName = !needle || educator.displayName.toLowerCase().includes(needle);
      const matchesCentre = centre === "all" || educator.centreId === centre;
      return matchesName && matchesCentre;
    }).sort((a, b) => a.educatorId.localeCompare(b.educatorId));
  }, [search, centre, educators]);

  const totalSessions = educators.reduce(
    (total, educator) => total + totalSessionsForEducator(educator),
    0,
  );
  const distinctStudents = new Set(
    educators.flatMap((educator) => educator.caseload.map((item) => item.studentUid)),
  ).size;
  const centresWithEducators = new Set(educators.map((educator) => educator.centreId)).size;

  const clearSearch = () => setSearch("");
  const clearFilters = () => {
    setSearch("");
    setCentre("all");
  };
  const filterNote = [
    trimmedSearch ? `Name contains “${trimmedSearch}”` : null,
    centre !== "all" ? `Centre: ${centreName}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <PageHeader
        eyebrow="Authorised staff prototype"
        title="Educator directory"
        subline="Find an educator by Educator ID to open their profile: start date, background, simulated phone numbers, teaching approach, students taught, sessions completed and the most recent session."
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <Icon name="plus" size={14} /> Add educator
            </button>
            <a className="btn" href="#/students">
              <Icon name="children" size={14} /> Student directory
            </a>
            <a className="btn" href="#/about">
              <Icon name="book" size={14} /> Data notes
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

      <SimulatedBanner>
        Simulated educator records — fictional names, backgrounds, caseloads, session logs and
        non-dialable phone numbers. Educators you add here are demo profiles saved only in this
        browser; no real staff or child information is uploaded.
      </SimulatedBanner>

      <section className="uid-lookup uid-lookup--educators" aria-labelledby="educator-lookup-title">
        <div className="uid-lookup-head">
          <div>
            <p className="uid-kicker">
              <Icon name="educators" size={13} /> Educator ID lookup
            </p>
            <h2 id="educator-lookup-title">Find an educator by Educator ID</h2>
            <p className="uid-intro">
              Educator profiles use a separate ID from students. Enter the full Educator ID to open
              the record directly, or start typing to see simulated matches.
            </p>
          </div>
          <span className="uid-panel-badge">Primary lookup</span>
        </div>

        <form
          className="uid-lookup-form"
          role="search"
          aria-label="Find an educator by Educator ID"
          onSubmit={handleIdSubmit}
          noValidate
        >
          <label className="uid-field" htmlFor="educator-id">
            <span className="uid-field-label">Educator ID</span>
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
                placeholder="Enter Educator ID, e.g. SPK-EDU-001"
                aria-label="Educator ID"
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
            Educator IDs look like SPK-EDU-001. Profiles and phone numbers are simulated
            placeholders.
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
              <span className="uid-samples-label">Sample Educator IDs to try</span>
              <div className="uid-sample-list">
                {SAMPLE_EDUCATOR_IDS.map((sampleId) => {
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
                    <Icon name="check" size={12} /> Educator ID matched
                  </span>
                  <span className="uid-match-id mono">{exactMatch.educatorId}</span>
                  <strong>{exactMatch.displayName}</strong>
                  <span className="uid-match-meta">
                    {exactMatch.role} · {exactMatch.centreName} · Joined{" "}
                    {formatDate(exactMatch.joinedOn)} ·{" "}
                    {plural(totalSessionsForEducator(exactMatch), "session")}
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
                No exact Educator ID match yet — {idMatches.length} matching{" "}
                {idMatches.length === 1 ? "educator" : "educators"}:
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
                      {educator.displayName} · {educator.role} · {educator.centreName}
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
                  No Educator ID matches “{trimmedId}” yet. Check the code or press Open profile
                  for the full error message.
                </p>
              ) : null}
              <div className="uid-samples">
                <span className="uid-samples-label">Or try a sample Educator ID</span>
                <div className="uid-sample-list">
                  {SAMPLE_EDUCATOR_IDS.map((sampleId) => {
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

      <section className="summary-grid" aria-label="Educator dataset summary">
        <div className="summary-tile">
          <span className="summary-label">Educators</span>
          <span className="summary-value num">{educators.length}</span>
          <span className="summary-sub">
            {educators.some((educator) => educator.recordType === "local-demo")
              ? `${educators.filter((educator) => educator.recordType === "local-demo").length} added locally in this browser`
              : "fictional profiles & session histories"}
          </span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Centres with educators</span>
          <span className="summary-value num">{centresWithEducators}</span>
          <span className="summary-sub">Need Base India homes</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Sessions completed</span>
          <span className="summary-value num">{totalSessions}</span>
          <span className="summary-sub">sum of sample caseload counts</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Students taught</span>
          <span className="summary-value num">{distinctStudents}</span>
          <span className="summary-sub">linked simulated student records</span>
        </div>
      </section>

      <div className="browse-head">
        <div>
          <p className="section-kicker">Secondary browse</p>
          <h2>Browse the educator directory</h2>
          <p className="section-sub">
            Filter the list by name or centre, or open an educator row. Educator ID lookup above is
            the primary route.
          </p>
        </div>
      </div>

      <form
        className="filter-panel"
        role="search"
        aria-label="Filter educator directory list"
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
              placeholder="e.g. Kavya"
              aria-label="Filter educators by name"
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
            aria-label="Filter educators by centre"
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
          <strong>{filtered.length}</strong> of {educators.length} educators · sorted by Educator ID
        </span>
        <span className="results-filter-note">
          {hasFilters ? filterNote : "No list filters applied · use Educator ID lookup for the direct route"}
        </span>
      </div>

      {filtered.length ? (
        <>
          <div className="panel table-panel">
            <div className="table-scroll">
              <table className="student-table educator-table">
                <thead>
                  <tr>
                    <th scope="col">Educator ID &amp; name</th>
                    <th scope="col">Centre</th>
                    <th scope="col">Role</th>
                    <th scope="col">Started with SparkL</th>
                    <th scope="col">Sessions</th>
                    <th scope="col">Students taught</th>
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
            <h2>No simulated educators match</h2>
            <p>
              {trimmedSearch ? (
                <>
                  No educator name contains “{trimmedSearch}”
                  {centre !== "all" ? ` at ${centreName}` : ""}.
                </>
              ) : (
                <>No simulated educators are recorded at {centreName}.</>
              )}{" "}
              Try a shorter name or check the Educator ID in the lookup above, or clear your browse
              filters to see all {educators.length} educators.
            </p>
            <div className="empty-actions">
              {trimmedSearch ? (
                <button type="button" className="btn" onClick={clearSearch}>
                  Clear name filter
                </button>
              ) : null}
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Show all {educators.length} educators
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
            setSearch("");
            setCentre("all");
            setIdQuery("");
            setIdError("");
          }}
        />
      ) : null}
    </>
  );
}

function EducatorRow({ educator, href }: { educator: Educator; href: string }) {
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
              ) : (
                <span className="sim-chip">Simulated</span>
              )}
            </span>
            <span className="student-name">{educator.displayName}</span>
          </span>
        </a>
      </td>
      <td>
        <span className="cell-main">{educator.centreName}</span>
      </td>
      <td>
        <span className="cell-main">{educator.role}</span>
      </td>
      <td className="nowrap">
        <span className="cell-main">{formatDate(educator.joinedOn)}</span>
        <span className="cell-sub">Sample start date</span>
      </td>
      <td className="nowrap">
        <span className="cell-main">{totalSessionsForEducator(educator)}</span>
        <span className="cell-sub">sample total</span>
      </td>
      <td className="nowrap">
        <span className="cell-main">{educator.caseload.length}</span>
        <span className="cell-sub">
          {educator.caseload.length ? "linked records" : "No caseload yet"}
        </span>
      </td>
      <td className="row-actions">
        <a
          className="row-open"
          href={href}
          aria-label={`Open educator profile for ${educator.displayName} (${educator.educatorId})`}
        >
          <Icon name="chevron-right" size={16} />
        </a>
      </td>
    </tr>
  );
}

function EducatorCard({ educator, href }: { educator: Educator; href: string }) {
  return (
    <a className="student-card" href={href}>
      <div className="student-card-head">
        <Avatar name={educator.displayName} size={42} />
        <div className="student-card-title">
          <span className="student-card-uid mono">{educator.educatorId}</span>
          <strong>{educator.displayName}</strong>
          <span className="student-id-row">
            {educator.recordType === "local-demo" ? (
              <span className="local-pill">Added locally</span>
            ) : (
              <span className="sim-chip">Simulated</span>
            )}
          </span>
        </div>
      </div>
      <dl className="student-card-meta">
        <div>
          <dt>Centre</dt>
          <dd>{educator.centreName}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{educator.role}</dd>
        </div>
        <div>
          <dt>Started with SparkL</dt>
          <dd>{formatDate(educator.joinedOn)}</dd>
        </div>
        <div>
          <dt>Sessions &amp; students</dt>
          <dd>
            {plural(totalSessionsForEducator(educator), "session")} ·{" "}
            {plural(educator.caseload.length, "student")}
          </dd>
        </div>
      </dl>
      <span className="student-card-foot">
        Open profile <Icon name="arrow-right" size={13} />
      </span>
    </a>
  );
}
