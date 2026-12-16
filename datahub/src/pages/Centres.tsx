import { useEffect, useMemo, useRef, useState } from "react";
import { CENTRES, CENTRE_FACTS_SOURCE } from "../data/centres";
import { allCentreStats } from "../lib/analytics";
import { exportCentresCsv } from "../lib/export";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { useDB } from "../lib/store";
import { Icon } from "../components/Icon";
import { CompletenessBar, EmptyState, PageHeader } from "../components/ui";

export function CentresPage() {
  const db = useDB();
  const route = useHashRoute();
  const [search, setSearch] = useState(() => route.query.get("q") ?? "");
  const stats = allCentreStats(db.children, db.educators);

  useEffect(() => {
    setSearch(route.query.get("q") ?? "");
  }, [route.hash]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    return params.toString();
  }, [search]);

  const lastQueryRef = useRef(queryString);
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const current = new URLSearchParams(route.query.toString());
    current.delete("from");
    if (current.toString() !== queryString) {
      navigate(`/centres${queryString ? `?${queryString}` : ""}`, { replace: true });
    }
  }, [queryString]);

  const filtered = useMemo(() => {
    const tokens = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return CENTRES;
    return CENTRES.filter((centre) => {
      const haystack = [
        centre.name,
        centre.shortName,
        centre.code,
        centre.partner,
        centre.area,
        centre.address,
        centre.school,
        centre.focus,
        centre.description,
        String(centre.collaborationSince),
        ...centre.milestones.map((item) => `${item.year} ${item.label} ${item.detail}`),
      ]
        .join(" ")
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [search]);

  const listPath = `/centres${queryString ? `?${queryString}` : ""}`;
  const centreHref = (centreId: string) => withFrom(`#/centres/${centreId}`, listPath);
  const totalChildren = stats.reduce((sum, item) => sum + item.totalChildren, 0);
  const totalEducators = db.educators.filter(
    (educator) => educator.centreIds.length === 1 && educator.status !== "archived",
  ).length;
  const byYear = new Map<number, typeof CENTRES>();
  for (const centre of CENTRES) {
    const list = byYear.get(centre.collaborationSince) ?? [];
    list.push(centre);
    byYear.set(centre.collaborationSince, list);
  }
  const years = Array.from(byYear.entries()).sort(([a], [b]) => a - b);

  return (
    <>
      <PageHeader
        eyebrow="Need Base India partnership"
        title="Six centres, one programme"
        subline="Project SparkL runs foundational learning programmes in six of the ten shelter homes operated by Need Base India across Bengaluru."
        actions={
          <button type="button" className="btn" onClick={() => exportCentresCsv()}>
            <Icon name="download" size={14} /> Export centres CSV
          </button>
        }
      />

      <div className="centre-summary">
        <div className="summary-tile">
          <span className="summary-label">Partner homes</span>
          <span className="summary-value num">6</span>
          <span className="summary-sub">of 10 Need Base India homes</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Children on record</span>
          <span className="summary-value num">{totalChildren}</span>
          <span className="summary-sub">simulated demo records</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Centre educators</span>
          <span className="summary-value num">{totalEducators}</span>
          <span className="summary-sub">plus programme team support</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">First collaboration</span>
          <span className="summary-value num">2020</span>
          <span className="summary-sub">Snehghar Home · newest 2024</span>
        </div>
      </div>

      <div className="filter-bar">
        <label className="search-field">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search centres by name, area, school or focus"
            aria-label="Search centres"
          />
        </label>
        {search ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSearch("")}>
            Clear
          </button>
        ) : null}
      </div>

      <div className="list-summary">
        <span>
          <strong>{filtered.length}</strong> of {CENTRES.length} centres
          {search.trim() ? ` matching “${search.trim()}”` : ""}
        </span>
        <span className="list-summary-split">
          Open a centre or jump straight to its children and educators
        </span>
      </div>

      <div className="grid-12 centres-layout">
        <div className="col-8 centre-list">
          {filtered.length ? (
            filtered.map((centre) => {
              const stat = stats.find((item) => item.centreId === centre.id)!;
              return (
                <article
                  className="centre-row-card"
                  key={centre.id}
                  style={{ ["--centre-accent" as string]: centre.accent }}
                >
                  <div className="centre-row-head">
                    <span className="centre-monogram centre-monogram--lg">{centre.code}</span>
                    <div className="centre-row-title">
                      <h2>
                        <a href={centreHref(centre.id)}>{centre.name}</a>
                      </h2>
                      <p>
                        <Icon name="pin" size={13} /> {centre.area} · Since {centre.collaborationSince}
                      </p>
                    </div>
                    <span className="centre-row-open">
                      Open <Icon name="arrow-right" size={13} />
                    </span>
                  </div>
                  <p className="centre-row-desc">{centre.description}</p>
                  <div className="centre-row-meta">
                    <a className="centre-row-link" href={`#/children?centre=${centre.id}`}>
                      <strong className="num">{stat.totalChildren}</strong> children
                    </a>
                    <a className="centre-row-link" href={`#/educators?centre=${centre.id}`}>
                      <strong className="num">{stat.centreEducators}</strong> centre educators
                    </a>
                    <span>
                      <strong className="num">{stat.followUpChildren}</strong>{" "}
                      {stat.followUpChildren === 1 ? "follow-up" : "follow-ups"}
                    </span>
                    <span className="centre-row-complete">
                      <CompletenessBar percent={stat.averageCompleteness} compact showLabel={false} />
                      <span>{stat.averageCompleteness}% complete</span>
                    </span>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="panel">
              <EmptyState
                icon="centres"
                title="No centres match this search"
                body="Try an area, school, collaboration year or centre name, or clear the search."
                action={
                  <button type="button" className="btn" onClick={() => setSearch("")}>
                    Clear search
                  </button>
                }
              />
            </div>
          )}
        </div>

        <aside className="col-4 centres-side">
          <section className="panel" aria-labelledby="timeline-title">
            <div className="section-head">
              <div>
                <h2 id="timeline-title">Collaboration timeline</h2>
                <p className="section-sub">When each home joined the programme.</p>
              </div>
            </div>
            <ol className="timeline">
              {years.map(([year, centres]) => (
                <li key={year}>
                  <span className="timeline-year">{year}</span>
                  <div className="timeline-body">
                    {centres.map((centre) => (
                      <a href={`#/centres/${centre.id}`} key={centre.id}>
                        <span className="timeline-dot" style={{ background: centre.accent }} />
                        {centre.shortName}
                      </a>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="panel panel--tint" aria-labelledby="partner-title">
            <h2 id="partner-title">About Need Base India</h2>
            <p className="side-copy">
              Need Base India was established in 2009 and provides shelter, education, healthcare and
              rehabilitation for street children, orphans and vulnerable youth. It runs 10 shelter homes
              across Bengaluru supporting close to 550 children.
            </p>
            <p className="side-copy">
              Project SparkL operates in six of those homes, delivering after-school foundational
              literacy and numeracy in Kannada, English and Maths.
            </p>
            <a
              className="text-link"
              href={CENTRE_FACTS_SOURCE.url}
              target="_blank"
              rel="noreferrer"
            >
              Project SparkL — Where We Work <Icon name="arrow-right" size={13} />
            </a>
            <p className="source-foot">
              Centre names, addresses, collaboration years and history researched from the public
              Project SparkL website, accessed {CENTRE_FACTS_SOURCE.accessed}.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
