import { useEffect, useMemo, useRef, useState } from "react";
import {
  CENTRES,
  MONITORING_FIELD_DEFINITIONS,
  getCentre,
  getMonitoringRecord,
} from "../data/students";
import type { MonitoringFieldDefinition } from "../types";
import { formatDate, plural } from "../lib/format";
import { useAllEducators } from "../lib/educatorStore";
import { navigate, safeFromPath, useHashRoute, withFrom } from "../lib/router";
import { Icon } from "../components/Icon";
import { Avatar, PageHeader, SimulatedBanner } from "../components/ui";

function MonitoringStatus({ educatorId }: { educatorId: string }) {
  const record = getMonitoringRecord(educatorId);
  if (!record) {
    return (
      <>
        <span className="mon-chip mon-chip--none">No record yet</span>
        <span className="rec-sub">No monitoring record in the sample</span>
      </>
    );
  }
  const missingCount = MONITORING_FIELD_DEFINITIONS.filter(
    (field) => record.fields[field.key]?.state !== "recorded",
  ).length;
  return (
    <>
      <span className="mon-chip mon-chip--sim">Simulated record</span>
      <span className="rec-sub">
        {record.monitoringRecordId}
        {missingCount ? ` · ${plural(missingCount, "field")} Not recorded` : ""}
      </span>
    </>
  );
}

/* ── Educator view list (head-only route) ───────────────────────────────── */

export function EducatorViewPage() {
  const route = useHashRoute();
  const educators = useAllEducators();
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
  }, [search, centre, educators]);

  const lastQueryRef = useRef(queryString);
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const current = new URLSearchParams(route.query.toString());
    current.delete("from");
    if (current.toString() !== queryString) {
      navigate(`/educator-view${queryString ? `?${queryString}` : ""}`, { replace: true });
    }
  }, [queryString, route.query]);

  const listPath = `/educator-view${queryString ? `?${queryString}` : ""}`;
  const profileHref = (educatorId: string) =>
    withFrom(`#/educator-view/${encodeURIComponent(educatorId)}`, listPath);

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

  const recordCount = educators.filter((educator) => getMonitoringRecord(educator.educatorId)).length;
  const withoutRecordCount = educators.length - recordCount;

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
        eyebrow="Authorised head · Simulated monitoring records"
        title="Educator view"
        subline="Educator profiles with the five stated monitoring fields: attendance, language proficiency, teaching creativity, quality of documentation, and achievement of learning targets. Simulated records only."
        actions={
          <>
            <a className="btn" href="#/sign-in?next=%2Feducator-view">
              <Icon name="settings" size={14} /> Session &amp; role
            </a>
            <a className="btn" href="#/about">
              <Icon name="book" size={14} /> Data notes
            </a>
          </>
        }
      />

      <SimulatedBanner>
        Simulated monitoring records — all five field values are fictional placeholders for testing
        the layout. They are not SparkL findings, appraisals or judgements about any real educator.
      </SimulatedBanner>

      <div className="head-only-strip" role="note">
        <span className="lock" aria-hidden="true">
          <Icon name="lock" size={14} />
        </span>
        <span>
          <strong>Head-only view.</strong> The Educator view is available only when the signed-in
          staff role is <strong>Authorised head</strong>; the role is checked on the page itself, not
          only in the navigation.
        </span>
        <span className="tail">Prototype staff login — not production security</span>
      </div>

      <section className="summary-grid" aria-label="Simulated monitoring dataset summary">
        <div className="summary-tile">
          <span className="summary-label">Educators</span>
          <span className="summary-value num">{educators.length}</span>
          <span className="summary-sub">simulated and locally added profiles</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Monitoring records</span>
          <span className="summary-value num">{recordCount}</span>
          <span className="summary-sub">fictional sample records</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">No record yet</span>
          <span className="summary-value num">{withoutRecordCount}</span>
          <span className="summary-sub">newly joined example · empty state</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Stated monitoring fields</span>
          <span className="summary-value num">{MONITORING_FIELD_DEFINITIONS.length}</span>
          <span className="summary-sub">attendance · language · creativity · documentation · targets</span>
        </div>
      </section>

      <div className="browse-head">
        <div>
          <p className="section-kicker">Educator monitoring list</p>
          <h2>Choose an educator</h2>
          <p className="section-sub">
            Open a row to view the five monitoring fields. The list is sorted by Educator ID — no
            rankings, scores or comparisons are shown.
          </p>
        </div>
      </div>

      <form
        className="filter-panel"
        role="search"
        aria-label="Filter educator monitoring list"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="search-box">
          <span className="field-label">Filter by name</span>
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
          <strong>{filtered.length}</strong> of {educators.length} educators · sorted by
          Educator ID
        </span>
        <span className="results-filter-note">
          {hasFilters
            ? filterNote
            : "Simulated monitoring records — placeholder field set pending SparkL confirmation"}
        </span>
      </div>

      {filtered.length ? (
        <>
          <div className="panel table-panel">
            <div className="table-scroll">
              <table className="student-table educator-table mon-table">
                <thead>
                  <tr>
                    <th scope="col">Educator ID &amp; name</th>
                    <th scope="col">Centre</th>
                    <th scope="col">Role</th>
                    <th scope="col">Monitoring record</th>
                    <th scope="col">Recorded on</th>
                    <th scope="col">
                      <span className="sr-only">Open monitoring profile</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((educator) => (
                    <tr
                      key={educator.educatorId}
                      onClick={(event) => {
                        if ((event.target as HTMLElement).closest("a, button")) return;
                        navigate(profileHref(educator.educatorId).replace(/^#/, ""));
                      }}
                    >
                      <td>
                        <a className="student-link" href={profileHref(educator.educatorId)}>
                          <Avatar name={educator.displayName} size={34} />
                          <span className="student-link-copy">
                            <span className="cell-main">
                              <span className="student-name">{educator.displayName}</span>{" "}
                              <span className="sim-chip">Simulated</span>
                            </span>
                            <span className="cell-sub">
                              <span className="mono">{educator.educatorId}</span>
                            </span>
                          </span>
                        </a>
                      </td>
                      <td>
                        <span className="cell-main">{educator.centreName}</span>
                      </td>
                      <td>
                        <span className="cell-main">{educator.role}</span>
                      </td>
                      <td>
                        <MonitoringStatus educatorId={educator.educatorId} />
                      </td>
                      <td className="nowrap">
                        {getMonitoringRecord(educator.educatorId) ? (
                          <span className="cell-main">
                            {formatDate(getMonitoringRecord(educator.educatorId)!.recordedOn)}
                          </span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="row-actions">
                        <a
                          className="row-open"
                          href={profileHref(educator.educatorId)}
                          aria-label={`Open monitoring profile for ${educator.displayName} (${educator.educatorId})`}
                        >
                          <Icon name="chevron-right" size={16} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="student-cards">
            {filtered.map((educator) => (
              <a
                className="student-card"
                key={educator.educatorId}
                href={profileHref(educator.educatorId)}
              >
                <div className="student-card-head">
                  <Avatar name={educator.displayName} size={42} />
                  <div className="student-card-title">
                    <span className="student-card-uid mono">{educator.educatorId}</span>
                    <strong>{educator.displayName}</strong>
                    <span className="student-id-row">
                      <span className="sim-chip">Simulated</span>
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
                    <dt>Monitoring record</dt>
                    <dd>
                      <MonitoringStatus educatorId={educator.educatorId} />
                    </dd>
                  </div>
                  <div>
                    <dt>Recorded on</dt>
                    <dd>
                      {getMonitoringRecord(educator.educatorId)
                        ? formatDate(getMonitoringRecord(educator.educatorId)!.recordedOn)
                        : "—"}
                    </dd>
                  </div>
                </dl>
                <span className="student-card-foot">
                  Open monitoring profile <Icon name="chevron-right" size={13} />
                </span>
              </a>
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
              Try a shorter name or clear your filters to see all {educators.length}
              educators.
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

      <div className="mon-footnote">
        Field definitions are placeholder wording pending SparkL confirmation. No scores, ratings,
        rankings or recommendations are calculated from these records. The newly joined example
        (SPK-EDU-007) has no monitoring record and is shown with an explicit empty state, never
        zeroes.
      </div>
    </>
  );
}

/* ── Monitoring profile (head-only route) ───────────────────────────────── */

function periodShortLabel(periodLabel: string): string {
  return periodLabel
    .replace(/^Sample monitoring period\s*·\s*/i, "")
    .replace(/\s*\(placeholder\)\s*$/i, "")
    .trim();
}

function MonitoringFieldCard({
  field,
  isWide,
  entry,
}: {
  field: MonitoringFieldDefinition;
  isWide: boolean;
  entry: { state: "recorded" | "not-recorded"; value: string | null; detail: string } | undefined;
}) {
  const missing = !entry || entry.state !== "recorded";
  const number = String(field.order).padStart(2, "0");
  return (
    <article
      className={`mon-field${isWide ? " mon-field--wide" : ""}${missing ? " mon-field--missing" : ""}`}
      id={`monitoring-field-${field.key}`}
    >
      <div className="mon-field-head">
        <span className="mon-field-num">{number}</span>
        <span className="mon-field-label">{field.label}</span>
        <span className="sim-chip">Simulated</span>
      </div>
      {missing ? (
        <div className="missing-box" role="note">
          <Icon name="alert" size={15} />
          <div>
            <strong>Not recorded</strong>
            {entry?.detail || "No sample entry for this field in this monitoring record."}
          </div>
        </div>
      ) : (
        <>
          <div className="mon-field-value">{entry.value}</div>
          <div className="mon-field-detail">{entry.detail}</div>
        </>
      )}
      <div className="mon-field-note">{field.placeholderNote}</div>
    </article>
  );
}

export function EducatorMonitoringProfilePage({ educatorId }: { educatorId: string }) {
  const route = useHashRoute();
  const educators = useAllEducators();
  const needle = educatorId.trim().toLowerCase();
  const educator = educators.find((item) => item.educatorId.toLowerCase() === needle);
  const from = safeFromPath(route.query.get("from"));
  const backHref = from ? `#${from}` : "#/educator-view";

  if (!educator) {
    return (
      <>
        <div className="crumb">
          <a href="#/educator-view">Educator view</a>
          <span aria-hidden="true">/</span>
          <span>{educatorId}</span>
        </div>
        <PageHeader
          title="Educator not found"
          subline={`No simulated educator record matches the Educator ID “${educatorId}”.`}
        />
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="educators" size={24} />
            </span>
            <h2>Educator ID not in the simulated monitoring view</h2>
            <p>
              Check the Educator ID and try again. Simulated Educator IDs look like SPK-EDU-001.
            </p>
            <div className="empty-actions">
              <a className="btn btn-primary" href={backHref}>
                <Icon name="arrow-left" size={14} /> Back to Educator view
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  const record = getMonitoringRecord(educator.educatorId);
  const staffProfileHref = `#/educators/${encodeURIComponent(educator.educatorId)}`;

  return (
    <>
      <div className="crumb">
        <a href={backHref}>Educator view</a>
        <span aria-hidden="true">/</span>
        <span>{educator.educatorId}</span>
      </div>

      <PageHeader
        eyebrow={`Educator monitoring · Simulated record · ${educator.centreName}`}
        title={educator.displayName}
        subline={
          <>
            Educator ID <span className="mono">{educator.educatorId}</span> · {educator.role} ·{" "}
            {educator.centreName} · Started with SparkL {formatDate(educator.joinedOn)}
          </>
        }
        actions={
          <>
            <a className="btn" href={backHref}>
              <Icon name="arrow-left" size={14} /> Back to Educator view
            </a>
            <a className="btn" href={staffProfileHref}>
              Open staff profile <Icon name="arrow-right" size={14} />
            </a>
          </>
        }
      />

      <SimulatedBanner>
        Simulated monitoring record — all five field values are fictional placeholders for layout
        testing only. Not SparkL findings, not a performance judgement, and no real educator data is
        used.
      </SimulatedBanner>

      {record ? (
        <div className="profile-stack">
          <section className="panel profile-panel" aria-labelledby="monitoring-record-title">
            <div className="section-head">
              <div>
                <p className="section-kicker">Monitoring record</p>
                <h2 id="monitoring-record-title">Sample monitoring record &amp; period</h2>
                <p className="section-sub">
                  The record identity and placeholder period for this simulated educator. Every
                  value below is fictional.
                </p>
              </div>
              <div className="mon-pills">
                <span className="sample-pill">Simulated record</span>
                <span className="mon-chip mon-chip--count">Head-only · role checked</span>
              </div>
            </div>
            <div className="mon-snapshot-grid">
              <div className="mon-snapshot-tile">
                <span className="lbl">Monitoring record</span>
                <span className="val">{record.monitoringRecordId}</span>
                <span className="sub">Simulated demo record (fictional)</span>
              </div>
              <div className="mon-snapshot-tile">
                <span className="lbl">Monitoring period</span>
                <span className="val">{periodShortLabel(record.periodLabel)}</span>
                <span className="sub">Sample period label — placeholder</span>
              </div>
              <div className="mon-snapshot-tile">
                <span className="lbl">Recorded on</span>
                <span className="val">{formatDate(record.recordedOn)}</span>
                <span className="sub">Sample date — placeholder</span>
              </div>
              <div className="mon-snapshot-tile">
                <span className="lbl">Field set</span>
                <span className="val">Five stated fields</span>
                <span className="sub">Placeholder definitions pending SparkL confirmation</span>
              </div>
            </div>
            <div className="now-callout" role="note">
              <span className="now-callout-label">Placeholder field set</span>
              Field meanings, evidence and SparkL&rsquo;s monitoring cycle are not yet confirmed. No
              scores, ratings, rankings or judgements are calculated from this record.
            </div>
          </section>

          <div className="mon-section-head">
            <div>
              <p className="section-kicker">Five monitoring fields</p>
              <h2>Monitoring fields</h2>
              <p className="sub">
                Each field shows a fictional sample value and detail note. Missing entries show
                “Not recorded” — never a zero or an estimate.
              </p>
            </div>
            <span className="sim-chip">Simulated values</span>
          </div>
          <div className="mon-field-grid">
            {MONITORING_FIELD_DEFINITIONS.map((field, index) => (
              <MonitoringFieldCard
                key={field.key}
                field={field}
                isWide={index === MONITORING_FIELD_DEFINITIONS.length - 1}
                entry={record.fields[field.key]}
              />
            ))}
          </div>

          <div className="mon-footnote">
            Field definitions are placeholder wording pending SparkL confirmation. No scores,
            ratings, rankings or recommendations are calculated from these records. Every value
            shown is a fictional simulated placeholder; no real educator data is used.
          </div>
        </div>
      ) : (
        <div className="profile-stack">
          <section className="panel" aria-labelledby="no-monitoring-title">
            <div className="empty-state">
              <span className="empty-mark">
                <Icon name="calendar" size={24} />
              </span>
              <h2 id="no-monitoring-title">No monitoring record yet</h2>
              <p>
                {educator.displayName} ({educator.educatorId}, simulated) joined on{" "}
                {formatDate(educator.joinedOn)} and has no monitoring record in the sample dataset.
                No values, zeroes or placeholder evaluation are shown. The five field labels are
                listed below as “Not recorded”.
              </p>
            </div>
            <div className="mon-state-list" aria-label="Monitoring fields without a record">
              {MONITORING_FIELD_DEFINITIONS.map((field) => (
                <div className="mon-state-row" key={field.key}>
                  <span>
                    {String(field.order).padStart(2, "0")} {field.label}
                  </span>
                  <span className="no">
                    <Icon name="alert" size={11} /> Not recorded
                  </span>
                </div>
              ))}
            </div>
          </section>
          <div className="mon-footnote">
            No monitoring record is invented for this newly joined simulated educator. The five
            stated field labels are still listed, each with an explicit “Not recorded” state.
          </div>
        </div>
      )}
    </>
  );
}
