import { CENTRES, PROGRAMME_NOTES } from "../data/centres";
import { useDB } from "../lib/store";
import { navigate } from "../lib/router";
import {
  allCentreStats,
  childCompleteness,
  childrenNeedingReview,
  overallCompleteness,
  recentActivity,
  syncCounts,
} from "../lib/analytics";
import { relativeDate } from "../lib/format";
import { isSyncConfigured } from "../lib/sync";
import { Icon } from "../components/Icon";
import { PageHeader, Avatar, CompletenessBar } from "../components/ui";

export function OverviewPage() {
  const db = useDB();
  const activeChildren = db.children.filter((child) => child.status !== "archived");
  const activeEducators = db.educators.filter((educator) => educator.status !== "archived");
  const stats = allCentreStats(db.children, db.educators);
  const maxChildren = Math.max(1, ...stats.map((item) => item.totalChildren));
  const completeness = overallCompleteness(db.children);
  const review = childrenNeedingReview(db.children);
  const missingCounts = new Map<string, number>();
  for (const child of review) {
    const missing = childCompleteness(child).missing;
    for (const label of missing) missingCounts.set(label, (missingCounts.get(label) ?? 0) + 1);
  }
  const topGaps = Array.from(missingCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const pending = syncCounts(db);
  const configured = isSyncConfigured(db.settings);
  const activity = recentActivity(db.children, db.educators, 7);
  const programmeTeam = db.educators.filter((educator) => educator.centreIds.length > 1).length;
  const followUps = activeChildren.filter((child) => child.status === "follow-up").length;

  return (
    <>
      <PageHeader
        eyebrow="Project SparkL · Data overview"
        title="Six homes. One clear record."
        subline="A shared, offline-ready view of children, educators and the six Need Base India homes where SparkL works across Bengaluru."
        actions={
          <>
            <a className="btn" href="#/search">
              <Icon name="search" size={14} /> Search records
            </a>
            <a className="btn" href="#/educators/new">
              <Icon name="plus" size={14} /> Add educator
            </a>
            <a className="btn btn-primary" href="#/children/new">
              <Icon name="plus" size={14} /> Add child
            </a>
          </>
        }
      />

      <div className="demo-strip">
        <span className="demo-strip-badge">Simulated data</span>
        <span>
          {activeChildren.length} children and {activeEducators.length} educators are fictional demo
          records. Centre names, addresses and collaboration years are researched from{" "}
          <a href="https://www.projectsparkl.org/centres" target="_blank" rel="noreferrer">
            projectsparkl.org
          </a>
          .
        </span>
      </div>

      <section className="kpi-grid" aria-label="Programme at a glance">
        <a className="kpi-card" href="#/children">
          <span className="kpi-icon kpi-icon--amber">
            <Icon name="children" size={20} />
          </span>
          <span className="kpi-copy">
            <span className="kpi-label">Active children</span>
            <span className="kpi-value num">{activeChildren.length}</span>
            <span className="kpi-sub">
              {followUps} to follow up · {db.children.length - activeChildren.length} archived
            </span>
          </span>
          <Icon name="arrow-right" size={15} className="kpi-arrow" />
        </a>
        <a className="kpi-card" href="#/centres">
          <span className="kpi-icon kpi-icon--forest">
            <Icon name="centres" size={20} />
          </span>
          <span className="kpi-copy">
            <span className="kpi-label">Partner centres</span>
            <span className="kpi-value num">{CENTRES.length}</span>
            <span className="kpi-sub">Need Base India homes · Bengaluru</span>
          </span>
          <Icon name="arrow-right" size={15} className="kpi-arrow" />
        </a>
        <a className="kpi-card" href="#/educators">
          <span className="kpi-icon kpi-icon--blue">
            <Icon name="educators" size={20} />
          </span>
          <span className="kpi-copy">
            <span className="kpi-label">Educators</span>
            <span className="kpi-value num">{activeEducators.length}</span>
            <span className="kpi-sub">
              {activeEducators.length - programmeTeam} centre-based · {programmeTeam} programme team
            </span>
          </span>
          <Icon name="arrow-right" size={15} className="kpi-arrow" />
        </a>
        <a className="kpi-card" href="#/children?review=1">
          <span className="kpi-icon kpi-icon--rose">
            <Icon name="chart" size={20} />
          </span>
          <span className="kpi-copy">
            <span className="kpi-label">Profile completeness</span>
            <span className="kpi-value num">{completeness}%</span>
            <span className="kpi-sub">{review.length} records need a detail check</span>
          </span>
          <Icon name="arrow-right" size={15} className="kpi-arrow" />
        </a>
      </section>

      <div className="grid-12 overview-grid">
        <section className="col-8 panel" aria-labelledby="children-chart-title">
          <div className="section-head">
            <div>
              <h2 id="children-chart-title">Children by centre</h2>
              <p className="section-sub">Active and archived records across the six homes.</p>
            </div>
            <span className="section-action">Total {db.children.length}</span>
          </div>
          <div className="bar-chart">
            {CENTRES.map((centre) => {
              const stat = stats.find((item) => item.centreId === centre.id)!;
              return (
                <a className="bar-row" href={`#/centres/${centre.id}`} key={centre.id}>
                  <span className="bar-label">
                    <span className="bar-dot" style={{ background: centre.accent }} />
                    {centre.shortName}
                  </span>
                  <span className="bar-track">
                    <span
                      className="bar-fill"
                      style={{
                        width: `${Math.max(6, (stat.totalChildren / maxChildren) * 100)}%`,
                        background: centre.accent,
                      }}
                    />
                  </span>
                  <span className="bar-value num">
                    {stat.totalChildren}
                    <span className="bar-value-sub">{stat.centreEducators} ed.</span>
                  </span>
                </a>
              );
            })}
          </div>
          <p className="chart-foot">
            SparkL operates in 6 of the 10 shelter homes run by Need Base India. The largest cohort is
            at Lakshya Udaan Home, which began with 40 children in 2023.
          </p>
        </section>

        <div className="col-4 overview-side">
          <section className="panel data-health" aria-labelledby="health-title">
            <div className="section-head">
              <div>
                <h2 id="health-title">Data health</h2>
                <p className="section-sub">Before a visit, check the gaps.</p>
              </div>
              <span className="health-score">{completeness}%</span>
            </div>
            <CompletenessBar percent={completeness} showLabel={false} />
            <div className="health-row">
              <span>Records missing a field</span>
              <strong>{review.length}</strong>
            </div>
            {topGaps.length ? (
              <div className="health-gaps">
                <span className="health-gaps-label">Most common gaps</span>
                {topGaps.map(([label, count]) => (
                  <span className="health-gap" key={label}>
                    {label} <strong>{count}</strong>
                  </span>
                ))}
              </div>
            ) : null}
            <a className="text-link" href="#/children?review=1">
              Review incomplete records <Icon name="arrow-right" size={13} />
            </a>
          </section>

          <section className="panel sync-summary" aria-labelledby="sync-summary-title">
            <div className="section-head">
              <div>
                <h2 id="sync-summary-title">Online database</h2>
                <p className="section-sub">
                  {configured ? "Supabase sync is configured." : "Local-first until you connect Supabase."}
                </p>
              </div>
              <span className={`status-badge ${configured ? (db.sync.lastError ? "is-error" : "is-ok") : "is-local"}`}>
                {configured ? (db.sync.lastError ? "Sync issue" : "Connected") : "Local only"}
              </span>
            </div>
            <dl className="mini-kv">
              <div>
                <dt>{configured ? "Waiting to sync" : "Stored on this device"}</dt>
                <dd className="num">
                  {configured ? pending.total : db.children.length + db.educators.length}
                </dd>
              </div>
              <div>
                <dt>Last synced</dt>
                <dd>{db.sync.lastSyncedAt ? relativeDate(db.sync.lastSyncedAt) : "Not yet"}</dd>
              </div>
            </dl>
            <a className="text-link" href="#/settings">
              {configured ? "Open sync settings" : "Connect Supabase"} <Icon name="arrow-right" size={13} />
            </a>
          </section>
        </div>
      </div>

      <div className="section-head section-head--spaced">
        <div>
          <p className="page-eyebrow">Where we work</p>
          <h2 className="section-title">The six SparkL centres</h2>
          <p className="section-sub">
            Partner homes under Need Base India. Open a centre to see its children, educators and
            collaboration journey.
          </p>
        </div>
        <a className="section-action" href="#/centres">
          Compare all centres <Icon name="arrow-right" size={13} />
        </a>
      </div>
      <div className="centre-grid">
        {CENTRES.map((centre) => {
          const stat = stats.find((item) => item.centreId === centre.id)!;
          return (
            <a
              className="centre-card"
              href={`#/centres/${centre.id}`}
              key={centre.id}
              style={{ ["--centre-accent" as string]: centre.accent }}
            >
              <span className="centre-card-top">
                <span className="centre-monogram">{centre.code}</span>
                <span className="centre-since">Since {centre.collaborationSince}</span>
              </span>
              <span className="centre-card-name">{centre.name}</span>
              <span className="centre-card-area">
                <Icon name="pin" size={13} /> {centre.area}
              </span>
              <span className="centre-card-stats">
                <span>
                  <strong className="num">{stat.totalChildren}</strong> children
                </span>
                <span>
                  <strong className="num">{stat.centreEducators}</strong> educators
                </span>
              </span>
              <span className="centre-card-foot">
                <CompletenessBar percent={stat.averageCompleteness} compact />
                <span className="centre-card-link">
                  Open <Icon name="arrow-right" size={12} />
                </span>
              </span>
            </a>
          );
        })}
      </div>

      <div className="grid-12 overview-bottom">
        <section className="col-7 panel" aria-labelledby="activity-title">
          <div className="section-head">
            <div>
              <h2 id="activity-title">Recent record updates</h2>
              <p className="section-sub">Last edited profiles across children and educators.</p>
            </div>
          </div>
          <div className="activity-list">
            {activity.map((item) => (
              <a className="activity-row" href={item.href} key={item.id}>
                <Avatar name={item.title} size={30} />
                <span className="activity-copy">
                  <span className="activity-name">{item.title}</span>
                  <span className="activity-detail">{item.detail}</span>
                </span>
                <span className="activity-time">{relativeDate(item.updatedAt)}</span>
                <Icon name="chevron-right" size={13} className="activity-chevron" />
              </a>
            ))}
          </div>
        </section>

        <section className="col-5 panel panel--tint" aria-labelledby="programme-title">
          <div className="section-head">
            <div>
              <h2 id="programme-title">How SparkL works</h2>
              <p className="section-sub">Programme context from the NGO's public programme page.</p>
            </div>
          </div>
          <div className="programme-list">
            {PROGRAMME_NOTES.map((note, index) => (
              <div className="programme-row" key={note.label}>
                <span className="programme-index">0{index + 1}</span>
                <span>
                  <strong>{note.label}</strong>
                  <p>{note.detail}</p>
                </span>
              </div>
            ))}
          </div>
          <div className="programme-footer">
            <span>After-school FLN classes · Kannada, English and Maths · ages 6–11</span>
            <button
              type="button"
              className="text-link text-link--button"
              onClick={() => navigate("/settings")}
            >
              Data sources &amp; sync <Icon name="arrow-right" size={13} />
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
