import { useEffect, useMemo, useRef, useState } from "react";
import { CENTRES, CENTRE_BY_ID } from "../data/centres";
import type { CentreId } from "../types";
import { exportEducatorsCsv } from "../lib/export";
import { relativeDate, tenureLabel } from "../lib/format";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { useDB } from "../lib/store";
import { Icon } from "../components/Icon";
import { Avatar, EmptyState, PageHeader, StatusPill } from "../components/ui";

export function EducatorsPage() {
  const db = useDB();
  const route = useHashRoute();
  const [search, setSearch] = useState(() => route.query.get("q") ?? "");
  const [centre, setCentre] = useState<"all" | CentreId>(() => {
    const value = route.query.get("centre");
    return value && CENTRE_BY_ID[value as CentreId] ? (value as CentreId) : "all";
  });
  const [role, setRole] = useState(() => route.query.get("role") ?? "all");
  const [subject, setSubject] = useState(() => {
    const value = route.query.get("subject");
    return value === "Kannada" || value === "English" || value === "Maths" ? value : "all";
  });
  const [status, setStatus] = useState(() => {
    const value = route.query.get("status");
    return value === "active" || value === "on-leave" || value === "archived" ? value : "all";
  });

  useEffect(() => {
    const query = route.query;
    setSearch(query.get("q") ?? "");
    const nextCentre = query.get("centre");
    setCentre(nextCentre && CENTRE_BY_ID[nextCentre as CentreId] ? (nextCentre as CentreId) : "all");
    setRole(query.get("role") ?? "all");
    const nextSubject = query.get("subject");
    setSubject(nextSubject === "Kannada" || nextSubject === "English" || nextSubject === "Maths" ? nextSubject : "all");
    const nextStatus = query.get("status");
    setStatus(
      nextStatus === "active" || nextStatus === "on-leave" || nextStatus === "archived"
        ? nextStatus
        : "all",
    );
  }, [route.hash]);

  const roles = useMemo(
    () => Array.from(new Set(db.educators.map((educator) => educator.role))).sort(),
    [db.educators],
  );
  const subjects = ["Kannada", "English", "Maths"];

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (centre !== "all") params.set("centre", centre);
    if (role !== "all") params.set("role", role);
    if (subject !== "all") params.set("subject", subject);
    if (status !== "all") params.set("status", status);
    return params.toString();
  }, [search, centre, role, subject, status]);

  const lastQueryRef = useRef(queryString);
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const current = new URLSearchParams(route.query.toString());
    current.delete("from");
    if (current.toString() !== queryString) {
      navigate(`/educators${queryString ? `?${queryString}` : ""}`, { replace: true });
    }
  }, [queryString]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return db.educators
      .filter((educator) => {
        if (centre !== "all" && !educator.centreIds.includes(centre)) return false;
        if (role !== "all" && educator.role !== role) return false;
        if (status !== "all" && educator.status !== status) return false;
        if (subject !== "all" && !educator.teaching.some((entry) => entry.subject === subject)) return false;
        if (!needle) return true;
        return [
          educator.name,
          educator.code,
          educator.role,
          educator.qualification,
          ...educator.centreIds.map((id) => CENTRE_BY_ID[id]?.name ?? ""),
          ...educator.teaching.map((entry) => `${entry.subject} ${entry.focus}`),
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [db.educators, search, centre, role, subject, status]);

  const active = db.educators.filter((educator) => educator.status !== "archived");
  const centreBased = active.filter((educator) => educator.centreIds.length === 1).length;
  const programmeTeam = active.filter((educator) => educator.centreIds.length > 1).length;
  const onLeave = active.filter((educator) => educator.status === "on-leave").length;
  const hasFilters = Boolean(search || centre !== "all" || role !== "all" || subject !== "all" || status !== "all");
  const listPath = `/educators${queryString ? `?${queryString}` : ""}`;
  const educatorHref = (educatorId: string) => withFrom(`#/educators/${educatorId}`, listPath);

  const clearFilters = () => {
    setSearch("");
    setCentre("all");
    setRole("all");
    setSubject("all");
    setStatus("all");
  };

  return (
    <>
      <PageHeader
        eyebrow="Educator database"
        title="Educators"
        subline="Who teaches where, how long they have been with SparkL and what they have taught."
        actions={
          <>
            <button
              type="button"
              className="btn"
              onClick={() => exportEducatorsCsv(filtered)}
              disabled={!filtered.length}
            >
              <Icon name="download" size={14} /> Export CSV
            </button>
            <a className="btn btn-primary" href="#/educators/new">
              <Icon name="plus" size={14} /> Add educator
            </a>
          </>
        }
      />

      <div className="centre-summary educator-summary">
        <div className="summary-tile">
          <span className="summary-label">Active educators</span>
          <span className="summary-value num">{active.length}</span>
          <span className="summary-sub">{onLeave} on leave</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Centre-based</span>
          <span className="summary-value num">{centreBased}</span>
          <span className="summary-sub">assigned to one home</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Programme team</span>
          <span className="summary-value num">{programmeTeam}</span>
          <span className="summary-sub">support across all six</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Earliest joined</span>
          <span className="summary-value num">
            {active.length
              ? Math.min(...active.map((educator) => new Date(`${educator.joinedOn}T00:00:00`).getFullYear()))
              : "—"}
          </span>
          <span className="summary-sub">journey records included</span>
        </div>
      </div>

      <div className="filter-bar">
        <label className="search-field">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, role, subject or qualification"
            aria-label="Search educators"
          />
        </label>
        <select
          className="select filter-control"
          value={centre}
          onChange={(event) => setCentre(event.target.value as "all" | CentreId)}
          aria-label="Filter by centre"
        >
          <option value="all">All centres</option>
          {CENTRES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.shortName}
            </option>
          ))}
        </select>
        <select
          className="select filter-control"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          aria-label="Filter by role"
        >
          <option value="all">All roles</option>
          {roles.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          className="select filter-control filter-control--sm"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          aria-label="Filter by subject"
        >
          <option value="all">All subjects</option>
          {subjects.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          className="select filter-control filter-control--sm"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="on-leave">On leave</option>
          <option value="archived">Archived</option>
        </select>
        {hasFilters ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
            Clear
          </button>
        ) : null}
      </div>

      <div className="list-summary">
        <span>
          <strong>{filtered.length}</strong> of {db.educators.length} educators
        </span>
        <span className="list-summary-split">Subjects: Kannada · English · Maths</span>
      </div>

      {filtered.length ? (
        <div className="educator-grid">
          {filtered.map((educator) => {
            const subjectsTaught = Array.from(new Set(educator.teaching.map((entry) => entry.subject)));
            const centres = educator.centreIds.map((id) => CENTRE_BY_ID[id]).filter(Boolean);
            return (
              <article className="educator-card" key={educator.id}>
                <div className="educator-card-top">
                  <Avatar name={educator.name} size={46} />
                  <div className="educator-card-title">
                    <strong>
                      <a href={educatorHref(educator.id)}>{educator.name}</a>
                    </strong>
                    <span>{educator.role}</span>
                  </div>
                  <StatusPill status={educator.status} />
                </div>
                <div className="educator-card-tenure">
                  <span className="tenure-chip">
                    <Icon name="clock" size={13} /> {tenureLabel(educator.joinedOn)} at SparkL
                  </span>
                  <span className="muted small">since {educator.joinedOn.slice(0, 7)}</span>
                </div>
                <div className="educator-card-centres">
                  {centres.length > 1 ? (
                    <span className="centre-chip">All six centres</span>
                  ) : (
                    centres.map((centre) => (
                      <a
                        className="centre-chip centre-chip--link"
                        href={`#/centres/${centre!.id}`}
                        key={centre!.id}
                        title={`Open ${centre!.name}`}
                      >
                        <span className="centre-chip-dot" style={{ background: centre!.accent }} />
                        {centre!.shortName}
                      </a>
                    ))
                  )}
                </div>
                <div className="educator-card-subjects">
                  {subjectsTaught.length ? (
                    subjectsTaught.map((item) => (
                      <a
                        className="tag-chip tag-chip--link"
                        href={`#/educators?subject=${encodeURIComponent(item)}`}
                        key={item}
                        title={`Show educators teaching ${item}`}
                      >
                        {item}
                      </a>
                    ))
                  ) : (
                    <span className="muted small">No teaching areas recorded</span>
                  )}
                  <span className="educator-card-lessons">
                    {educator.journey.length} journey entr{educator.journey.length === 1 ? "y" : "ies"}
                  </span>
                </div>
                <div className="educator-card-foot">
                  <span className="muted small">Updated {relativeDate(educator.updatedAt)}</span>
                  <span className="educator-card-open">
                    View journey <Icon name="arrow-right" size={12} />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            icon="educators"
            title="No educators match these filters"
            body="Try a different centre, subject or role, or add a new educator."
            action={
              <button type="button" className="btn" onClick={clearFilters}>
                Clear filters
              </button>
            }
          />
        </div>
      )}
    </>
  );
}
