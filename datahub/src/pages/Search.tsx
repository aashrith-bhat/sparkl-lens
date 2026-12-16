import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { CENTRE_BY_ID, CENTRES } from "../data/centres";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { searchAll, SECTION_RESULTS } from "../lib/search";
import { useDB } from "../lib/store";
import { tenureLabel } from "../lib/format";
import { Icon, type IconName } from "../components/Icon";
import { Avatar, EmptyState, PageHeader, StatusPill } from "../components/ui";

const SUGGESTIONS = ["Snehghar", "Kannada", "Maths", "Shanthinagar", "Grade 3-5"];

function ResultGroup({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="panel search-result-panel" aria-label={title}>
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          <p className="section-sub">
            {count} match{count === 1 ? "" : "es"}
          </p>
        </div>
      </div>
      <div className="search-page-list">{children}</div>
    </section>
  );
}

export function SearchPage() {
  const db = useDB();
  const route = useHashRoute();
  const urlQuery = route.query.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setQuery(route.query.get("q") ?? "");
  }, [route.hash]);

  const trimmed = query.trim();
  const results = useMemo(() => searchAll(query, db), [query, db]);
  const fromPath = trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search", { replace: true });
  };

  const runQuery = (value: string) => {
    setQuery(value);
    navigate(value.trim() ? `/search?q=${encodeURIComponent(value.trim())}` : "/search", {
      replace: true,
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Search all records"
        subline="Find any child, educator, centre or section, then jump straight to a profile and its connected records."
      />

      <form className="search-page-form" role="search" onSubmit={submit}>
        <label className="search-field search-field--page">
          <Icon name="search" size={17} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, record code, guardian, school, centre, subject or qualification…"
            aria-label="Search all records"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        {trimmed ? (
          <button type="button" className="btn btn-ghost" onClick={() => runQuery("")}>
            Clear
          </button>
        ) : null}
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {trimmed ? (
        <>
          <div className="list-summary">
            <span>
              <strong>{results.total}</strong> result{results.total === 1 ? "" : "s"} for “{trimmed}”
            </span>
            <span className="list-summary-split">
              Children {results.children.length} · Educators {results.educators.length} · Centres{" "}
              {results.centres.length} · Sections {results.sections.length}
            </span>
          </div>

          {results.total ? (
            <div className="search-groups">
              {results.centres.length ? (
                <ResultGroup title="Centres" count={results.centres.length}>
                  {results.centres.map((centre) => (
                    <a
                      className="search-page-row"
                      href={withFrom(`#/centres/${centre.id}`, fromPath)}
                      key={centre.id}
                    >
                      <span
                        className="search-result-monogram"
                        style={{ background: centre.accent }}
                        aria-hidden="true"
                      >
                        {centre.code}
                      </span>
                      <span className="search-page-copy">
                        <strong>{centre.name}</strong>
                        <span>
                          {centre.area} · Since {centre.collaborationSince} · {centre.school}
                        </span>
                      </span>
                      <span className="search-page-meta">{centre.shortName}</span>
                      <Icon name="chevron-right" size={14} />
                    </a>
                  ))}
                </ResultGroup>
              ) : null}

              {results.children.length ? (
                <ResultGroup title="Children" count={results.children.length}>
                  {results.children.map((child) => {
                    const centre = CENTRE_BY_ID[child.centreId];
                    return (
                      <a
                        className="search-page-row"
                        href={withFrom(`#/children/${child.id}`, fromPath)}
                        key={child.id}
                      >
                        <Avatar name={child.name} size={34} />
                        <span className="search-page-copy">
                          <strong>
                            {child.name}
                            <span className="search-page-code">{child.code}</span>
                          </strong>
                          <span>
                            Std {child.standard} · {centre?.shortName} ·{" "}
                            {child.guardianName || "Guardian not recorded"}
                            {child.homeLanguage ? ` · ${child.homeLanguage}` : ""}
                          </span>
                        </span>
                        <StatusPill status={child.status} />
                        <Icon name="chevron-right" size={14} />
                      </a>
                    );
                  })}
                </ResultGroup>
              ) : null}

              {results.educators.length ? (
                <ResultGroup title="Educators" count={results.educators.length}>
                  {results.educators.map((educator) => {
                    const subjects = Array.from(
                      new Set(educator.teaching.map((entry) => entry.subject)),
                    );
                    return (
                      <a
                        className="search-page-row"
                        href={withFrom(`#/educators/${educator.id}`, fromPath)}
                        key={educator.id}
                      >
                        <Avatar name={educator.name} size={34} />
                        <span className="search-page-copy">
                          <strong>
                            {educator.name}
                            <span className="search-page-code">{educator.code}</span>
                          </strong>
                          <span>
                            {educator.role} ·{" "}
                            {educator.centreIds.length > 1
                              ? "All six centres"
                              : CENTRE_BY_ID[educator.centreIds[0]]?.shortName}{" "}
                            · {tenureLabel(educator.joinedOn)}
                          </span>
                        </span>
                        <span className="search-page-tags">
                          {subjects.map((subject) => (
                            <span className="tag-chip" key={subject}>
                              {subject}
                            </span>
                          ))}
                        </span>
                        <Icon name="chevron-right" size={14} />
                      </a>
                    );
                  })}
                </ResultGroup>
              ) : null}

              {results.sections.length ? (
                <ResultGroup title="Sections" count={results.sections.length}>
                  {results.sections.map((section) => (
                    <a className="search-page-row" href={section.href} key={section.href}>
                      <span className="search-result-icon" aria-hidden="true">
                        <Icon name={section.icon as IconName} size={16} />
                      </span>
                      <span className="search-page-copy">
                        <strong>{section.label}</strong>
                        <span>{section.description}</span>
                      </span>
                      <Icon name="chevron-right" size={14} />
                    </a>
                  ))}
                </ResultGroup>
              ) : null}
            </div>
          ) : (
            <div className="panel">
              <EmptyState
                icon="search"
                title={`No matches for “${trimmed}”`}
                body="Try a name, record code, centre, area, school, guardian, subject or qualification. The top-bar search works from any page too."
                action={
                  <button type="button" className="btn" onClick={() => runQuery("")}>
                    Clear search
                  </button>
                }
              />
            </div>
          )}
        </>
      ) : (
        <>
          <section className="panel search-intro" aria-labelledby="search-intro-title">
            <div className="section-head">
              <div>
                <h2 id="search-intro-title">One search across every record</h2>
                <p className="section-sub">
                  Search children by name, code, guardian, school or centre; educators by role,
                  subject, qualification or journey; and centres by name, area, school or history.
                </p>
              </div>
              <span className="health-score">All records</span>
            </div>
            <div className="search-suggestions">
              <span className="small muted">Try a search:</span>
              {SUGGESTIONS.map((term) => (
                <button
                  type="button"
                  className="search-suggestion"
                  key={term}
                  onClick={() => runQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
            <div className="search-scope-grid">
              <a className="search-scope-card" href="#/children">
                <span className="search-result-icon">
                  <Icon name="children" size={17} />
                </span>
                <strong className="num">{db.children.length}</strong>
                <span>Children records</span>
                <Icon name="arrow-right" size={14} />
              </a>
              <a className="search-scope-card" href="#/educators">
                <span className="search-result-icon">
                  <Icon name="educators" size={17} />
                </span>
                <strong className="num">{db.educators.length}</strong>
                <span>Educator records</span>
                <Icon name="arrow-right" size={14} />
              </a>
              <a className="search-scope-card" href="#/centres">
                <span className="search-result-icon">
                  <Icon name="centres" size={17} />
                </span>
                <strong className="num">{CENTRES.length}</strong>
                <span>Partner centres</span>
                <Icon name="arrow-right" size={14} />
              </a>
            </div>
          </section>

          <div className="section-head section-head--spaced">
            <div>
              <p className="page-eyebrow">Jump to</p>
              <h2 className="section-title">Sections in SparkL Lens</h2>
              <p className="section-sub">Open any area directly, or use the top-bar search from any page.</p>
            </div>
          </div>
          <div className="search-section-grid">
            {SECTION_RESULTS.map((section) => (
              <a className="search-section-card" href={section.href} key={section.href}>
                <span className="search-result-icon">
                  <Icon name={section.icon} size={18} />
                </span>
                <strong>{section.label}</strong>
                <p>{section.description}</p>
                <span className="text-link">
                  Open <Icon name="arrow-right" size={12} />
                </span>
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );
}
