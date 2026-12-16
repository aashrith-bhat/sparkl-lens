import { useEffect, useMemo, useRef, useState } from "react";
import { CENTRES, CENTRE_BY_ID } from "../data/centres";
import type { CentreId, Child, ChildStatus } from "../types";
import { childCompleteness } from "../lib/analytics";
import { exportChildrenCsv } from "../lib/export";
import { ageFromDob, relativeDate } from "../lib/format";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { useDB } from "../lib/store";
import { Icon } from "../components/Icon";
import { Avatar, CompletenessBar, EmptyState, PageHeader, StatusPill } from "../components/ui";

const PAGE_SIZE = 25;

type CentreFilter = "all" | CentreId;
type StandardFilter = "all" | string;
type StatusFilter = "all" | ChildStatus;

export function ChildrenPage() {
  const db = useDB();
  const route = useHashRoute();
  const [search, setSearch] = useState(() => route.query.get("q") ?? "");
  const [centre, setCentre] = useState<CentreFilter>(() => {
    const value = route.query.get("centre");
    return value && CENTRE_BY_ID[value as CentreId] ? (value as CentreId) : "all";
  });
  const [standard, setStandard] = useState<StandardFilter>(() => {
    const value = route.query.get("standard");
    return value && !Number.isNaN(Number(value)) ? value : "all";
  });
  const [status, setStatus] = useState<StatusFilter>(() => {
    const value = route.query.get("status");
    return value === "active" || value === "follow-up" || value === "archived" ? value : "all";
  });
  const [reviewOnly, setReviewOnly] = useState(() => route.query.get("review") === "1");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const query = route.query;
    setSearch(query.get("q") ?? "");
    const nextCentre = query.get("centre");
    setCentre(nextCentre && CENTRE_BY_ID[nextCentre as CentreId] ? (nextCentre as CentreId) : "all");
    const nextStandard = query.get("standard");
    setStandard(nextStandard && !Number.isNaN(Number(nextStandard)) ? nextStandard : "all");
    const nextStatus = query.get("status");
    setStatus(
      nextStatus === "active" || nextStatus === "follow-up" || nextStatus === "archived"
        ? nextStatus
        : "all",
    );
    setReviewOnly(query.get("review") === "1");
    setPage(1);
  }, [route.hash]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (centre !== "all") params.set("centre", centre);
    if (standard !== "all") params.set("standard", standard);
    if (status !== "all") params.set("status", status);
    if (reviewOnly) params.set("review", "1");
    return params.toString();
  }, [search, centre, standard, status, reviewOnly]);

  const lastQueryRef = useRef(queryString);
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const current = new URLSearchParams(route.query.toString());
    current.delete("from");
    if (current.toString() !== queryString) {
      navigate(`/children${queryString ? `?${queryString}` : ""}`, { replace: true });
    }
  }, [queryString]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return db.children
      .filter((child) => {
        if (centre !== "all" && child.centreId !== centre) return false;
        if (standard !== "all" && child.standard !== Number(standard)) return false;
        if (status !== "all" && child.status !== status) return false;
        if (reviewOnly && (child.status === "archived" || childCompleteness(child).percent === 100)) {
          return false;
        }
        if (!needle) return true;
        return [
          child.name,
          child.code,
          child.guardianName,
          child.homeLanguage,
          child.school,
          CENTRE_BY_ID[child.centreId]?.name ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [db.children, search, centre, standard, status, reviewOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const standards = Array.from(new Set(db.children.map((child) => child.standard))).sort((a, b) => a - b);
  const activeCount = filtered.filter((child) => child.status === "active").length;
  const archivedCount = filtered.filter((child) => child.status === "archived").length;
  const hasFilters = Boolean(search || centre !== "all" || standard !== "all" || status !== "all" || reviewOnly);
  const listPath = `/children${queryString ? `?${queryString}` : ""}`;
  const childHref = (childId: string) => withFrom(`#/children/${childId}`, listPath);

  const resetFilters = () => {
    setSearch("");
    setCentre("all");
    setStandard("all");
    setStatus("all");
    setReviewOnly(false);
    setPage(1);
  };

  const updateFilter = (setter: () => void) => {
    setter();
    setPage(1);
  };

  return (
    <>
      <PageHeader
        eyebrow="Child database"
        title="Children"
        subline="Every child on record across the six centres. Search, filter, open a profile or add a new record."
        actions={
          <>
            <button
              type="button"
              className="btn"
              onClick={() => exportChildrenCsv(filtered)}
              disabled={!filtered.length}
            >
              <Icon name="download" size={14} /> Export CSV
            </button>
            <a
              className="btn btn-primary"
              href={`#/children/new${centre !== "all" ? `?centre=${centre}` : ""}`}
            >
              <Icon name="plus" size={14} /> Add child
            </a>
          </>
        }
      />

      <div className="filter-bar">
        <label className="search-field">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, code, guardian or school"
            aria-label="Search children"
          />
        </label>
        <select
          className="select filter-control"
          value={centre}
          onChange={(event) =>
            updateFilter(() => setCentre(event.target.value as CentreFilter))
          }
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
          className="select filter-control filter-control--sm"
          value={standard}
          onChange={(event) => updateFilter(() => setStandard(event.target.value))}
          aria-label="Filter by standard"
        >
          <option value="all">All standards</option>
          {standards.map((item) => (
            <option key={item} value={item}>
              Std {item}
            </option>
          ))}
        </select>
        <select
          className="select filter-control filter-control--sm"
          value={status}
          onChange={(event) => updateFilter(() => setStatus(event.target.value as StatusFilter))}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="follow-up">Follow up</option>
          <option value="archived">Archived</option>
        </select>
        <label className="check-chip">
          <input
            type="checkbox"
            checked={reviewOnly}
            onChange={(event) => updateFilter(() => setReviewOnly(event.target.checked))}
          />
          Needs review
        </label>
        {hasFilters ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
            Clear
          </button>
        ) : null}
      </div>

      <div className="list-summary">
        <span>
          <strong>{filtered.length}</strong> of {db.children.length} children
        </span>
        <span className="list-summary-split">
          {activeCount} active · {archivedCount} archived · {filtered.length - activeCount - archivedCount} follow-up
        </span>
      </div>

      {visible.length ? (
        <>
          <div className="panel panel--flush data-table-wrap">
            <div className="table-wrap">
              <table className="data-table children-table">
                <thead>
                  <tr>
                    <th>Child</th>
                    <th>Centre</th>
                    <th>Standard</th>
                    <th>Home language</th>
                    <th>Guardian</th>
                    <th>Status</th>
                    <th>Profile</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((child) => (
                    <ChildRow child={child} href={childHref(child.id)} key={child.id} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="child-cards">
            {visible.map((child) => (
              <ChildCard child={child} href={childHref(child.id)} key={child.id} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="pager">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={currentPage === 1}
              >
                <Icon name="arrow-left" size={13} /> Previous
              </button>
              <span className="pager-label">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                disabled={currentPage === totalPages}
              >
                Next <Icon name="arrow-right" size={13} />
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="panel">
          <EmptyState
            icon="search"
            title="No children match these filters"
            body="Try clearing the search or filters, or add a new child record."
            action={
              <button type="button" className="btn" onClick={resetFilters}>
                Clear filters
              </button>
            }
          />
        </div>
      )}
    </>
  );
}

function ChildRow({ child, href }: { child: Child; href: string }) {
  const centre = CENTRE_BY_ID[child.centreId];
  const completeness = childCompleteness(child);
  const age = ageFromDob(child.dateOfBirth);
  return (
    <tr>
      <td>
        <a className="table-person" href={href}>
          <Avatar name={child.name} size={30} />
          <span>
            <span className="cell-main">{child.name}</span>
            <span className="cell-sub">
              {child.code} · {child.gender === "girl" ? "Girl" : "Boy"}
            </span>
          </span>
        </a>
      </td>
      <td>
        <a
          className="centre-chip centre-chip--link"
          href={`#/centres/${child.centreId}`}
          title={`Open ${centre?.name ?? "centre"}`}
        >
          <span className="centre-chip-dot" style={{ background: centre?.accent }} />
          {centre?.shortName ?? child.centreId}
        </a>
      </td>
      <td>
        <span className="cell-main">Std {child.standard}</span>
        <span className="cell-sub">{age !== null ? `Age ${age}` : "Age not set"}</span>
      </td>
      <td>{child.homeLanguage || <span className="muted">—</span>}</td>
      <td>
        <span className="cell-main">{child.guardianName || "—"}</span>
        <span className="cell-sub">{child.guardianPhone || "No phone on file"}</span>
      </td>
      <td>
        <StatusPill status={child.status} />
      </td>
      <td>
        <CompletenessBar percent={completeness.percent} />
      </td>
      <td className="muted nowrap">{relativeDate(child.updatedAt)}</td>
    </tr>
  );
}

function ChildCard({ child, href }: { child: Child; href: string }) {
  const centre = CENTRE_BY_ID[child.centreId];
  const completeness = childCompleteness(child);
  const age = ageFromDob(child.dateOfBirth);
  return (
    <article className="child-card">
      <div className="child-card-head">
        <Avatar name={child.name} size={38} />
        <div className="child-card-title">
          <strong>
            <a href={href}>{child.name}</a>
          </strong>
          <span>
            {child.code} · Std {child.standard}
            {age !== null ? ` · Age ${age}` : ""}
          </span>
        </div>
        <StatusPill status={child.status} />
      </div>
      <div className="child-card-meta">
        <a
          className="centre-chip centre-chip--link"
          href={`#/centres/${child.centreId}`}
          title={`Open ${centre?.name ?? "centre"}`}
        >
          <span className="centre-chip-dot" style={{ background: centre?.accent }} />
          {centre?.shortName}
        </a>
        <span>{child.homeLanguage || "Language not set"}</span>
      </div>
      <div className="child-card-foot">
        <CompletenessBar percent={completeness.percent} />
        <span className="child-card-link">
          Open <Icon name="arrow-right" size={12} />
        </span>
      </div>
    </article>
  );
}
