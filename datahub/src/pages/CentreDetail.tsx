import { CENTRE_BY_ID, CENTRES } from "../data/centres";
import type { CentreId } from "../types";
import {
  centreChildren,
  centreEducators,
  childCompleteness,
  centreStats,
} from "../lib/analytics";
import { exportChildrenCsv } from "../lib/export";
import { ageFromDob, formatDate, tenureLabel } from "../lib/format";
import { useDB } from "../lib/store";
import { returnLink, useHashRoute, withFrom } from "../lib/router";
import { Icon } from "../components/Icon";
import { Avatar, CompletenessBar, EmptyState, PageHeader, StatusPill } from "../components/ui";

export function CentreDetailPage() {
  const db = useDB();
  const route = useHashRoute();
  const centre = CENTRE_BY_ID[route.segments[1] as CentreId];

  if (!centre) {
    return (
      <>
        <PageHeader title="Centre not found" subline="This centre is not part of the six SparkL homes." />
        <EmptyState
          icon="centres"
          title="Unknown centre"
          body="Return to the centre directory to open one of the six Need Base India homes."
          action={
            <a className="btn btn-primary" href="#/centres">
              Back to centres
            </a>
          }
        />
      </>
    );
  }

  const stat = centreStats(centre.id, db.children, db.educators);
  const children = centreChildren(db.children, centre.id, true);
  const activeChildren = children.filter((child) => child.status !== "archived");
  const educators = centreEducators(db.educators, centre.id);
  const centreTeam = educators.filter((educator) => educator.centreIds.length === 1);
  const programmeTeam = educators.filter((educator) => educator.centreIds.length > 1);
  const nextCentre = CENTRES[(CENTRES.findIndex((item) => item.id === centre.id) + 1) % CENTRES.length];
  const back = returnLink(route, "/centres", "Centres");
  const centrePath = `/centres/${centre.id}`;
  const childHref = (childId: string) => withFrom(`#/children/${childId}`, centrePath);
  const educatorHref = (educatorId: string) => withFrom(`#/educators/${educatorId}`, centrePath);

  return (
    <>
      <div className="crumb">
        <a href={back.href}>{back.label}</a>
        <span>/</span>
        <span>{centre.shortName}</span>
      </div>

      <PageHeader
        eyebrow={`Need Base India · Since ${centre.collaborationSince}`}
        title={centre.name}
        subline={
          <>
            {centre.area}, Bengaluru · {centre.focus}
          </>
        }
        actions={
          <>
            <button
              type="button"
              className="btn"
              onClick={() => exportChildrenCsv(children)}
            >
              <Icon name="download" size={14} /> Export children CSV
            </button>
            <a className="btn btn-primary" href={`#/children/new?centre=${centre.id}`}>
              <Icon name="plus" size={14} /> Add child here
            </a>
          </>
        }
      />

      <section
        className="centre-hero"
        style={{ ["--centre-accent" as string]: centre.accent }}
        aria-labelledby="centre-about-title"
      >
        <div className="centre-hero-main">
          <span className="centre-monogram centre-monogram--xl">{centre.code}</span>
          <div>
            <h2 id="centre-about-title">About this centre</h2>
            <p>{centre.description}</p>
            <dl className="centre-facts">
              <div>
                <dt>
                  <Icon name="pin" size={13} /> Address
                </dt>
                <dd>{centre.address}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="book" size={13} /> School link
                </dt>
                <dd>{centre.school}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="centres" size={13} /> Partner
                </dt>
                <dd>{centre.partner}</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="centre-hero-side">
          <div className="stat-tile">
            <span className="stat-value num">{stat.totalChildren}</span>
            <span className="stat-label">Children on record</span>
            <span className="stat-sub">{stat.activeChildren} active</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value num">{stat.centreEducators}</span>
            <span className="stat-label">Centre educators</span>
            <span className="stat-sub">{programmeTeam.length} programme support</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value num">{stat.averageCompleteness}%</span>
            <span className="stat-label">Profile completeness</span>
            <CompletenessBar percent={stat.averageCompleteness} showLabel={false} compact />
          </div>
        </div>
      </section>

      <div className="grid-12 centre-detail-grid">
        <div className="col-8 centre-detail-main">
          <section className="panel panel--flush" aria-labelledby="centre-children-title">
            <div className="panel-pad section-head">
              <div>
                <h2 id="centre-children-title">Children at {centre.shortName}</h2>
                <p className="section-sub">
                  {activeChildren.length} active · {children.length - activeChildren.length} archived
                </p>
              </div>
              <a className="section-action" href={`#/children?centre=${centre.id}`}>
                Open in Children <Icon name="arrow-right" size={13} />
              </a>
            </div>
            {children.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Child</th>
                      <th>Code</th>
                      <th>Standard</th>
                      <th>Age</th>
                      <th>Language</th>
                      <th>Status</th>
                      <th className="num">Profile</th>
                    </tr>
                  </thead>
                  <tbody>
                    {children.map((child) => {
                      const completeness = childCompleteness(child);
                      return (
                        <tr
                          key={child.id}
                          onClick={(event) => {
                            if ((event.target as HTMLElement).closest("a, button")) return;
                            window.location.hash = childHref(child.id);
                          }}
                        >
                          <td>
                            <a className="table-person" href={childHref(child.id)}>
                              <Avatar name={child.name} size={28} />
                              <span>
                                <span className="cell-main">{child.name}</span>
                                <span className="cell-sub">
                                  {child.guardianRelation || "Guardian not set"}
                                </span>
                              </span>
                            </a>
                          </td>
                          <td className="mono muted">{child.code}</td>
                          <td>Std {child.standard}</td>
                          <td>{ageFromDob(child.dateOfBirth) ?? "—"}</td>
                          <td>{child.homeLanguage || "—"}</td>
                          <td>
                            <StatusPill status={child.status} />
                          </td>
                          <td className="num">
                            <CompletenessBar percent={completeness.percent} compact />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="panel-pad">
                <EmptyState
                  icon="children"
                  title="No children at this centre yet"
                  body="Add a child record to start building this centre's database."
                />
              </div>
            )}
          </section>

          <section className="panel" aria-labelledby="centre-journey-title">
            <div className="section-head">
              <div>
                <h2 id="centre-journey-title">Collaboration journey</h2>
                <p className="section-sub">
                  Researched from Project SparkL's public centre page.
                </p>
              </div>
              <a
                className="section-action"
                href={centre.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                Source <Icon name="arrow-right" size={13} />
              </a>
            </div>
            <ol className="milestone-list">
              {centre.milestones.map((milestone) => (
                <li key={`${milestone.year}-${milestone.label}`}>
                  <span className="milestone-year">{milestone.year}</span>
                  <span className="milestone-dot" style={{ background: centre.accent }} />
                  <div>
                    <strong>{milestone.label}</strong>
                    <p>{milestone.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="col-4 centre-detail-side">
          <section className="panel" aria-labelledby="centre-team-title">
            <div className="section-head">
              <div>
                <h2 id="centre-team-title">Centre team</h2>
                <p className="section-sub">{centreTeam.length} centre-based educators</p>
              </div>
              <a className="section-action" href={`#/educators?centre=${centre.id}`}>
                All <Icon name="arrow-right" size={12} />
              </a>
            </div>
            {centreTeam.length ? (
              <div className="people-list">
                {centreTeam.map((educator) => (
                  <a className="person-row" href={educatorHref(educator.id)} key={educator.id}>
                    <Avatar name={educator.name} size={34} />
                    <span className="person-copy">
                      <span className="person-name">{educator.name}</span>
                      <span className="person-sub">
                        {educator.role} · {tenureLabel(educator.joinedOn)}
                      </span>
                    </span>
                    <Icon name="chevron-right" size={14} />
                  </a>
                ))}
              </div>
            ) : (
              <p className="small muted">No centre-based educators recorded.</p>
            )}
            {programmeTeam.length ? (
              <>
                <p className="side-section-label">Programme support</p>
                <div className="people-list">
                  {programmeTeam.map((educator) => (
                    <a className="person-row" href={educatorHref(educator.id)} key={educator.id}>
                      <Avatar name={educator.name} size={30} />
                      <span className="person-copy">
                        <span className="person-name">{educator.name}</span>
                        <span className="person-sub">{educator.role}</span>
                      </span>
                      <Icon name="chevron-right" size={14} />
                    </a>
                  ))}
                </div>
              </>
            ) : null}
          </section>

          <section className="panel panel--tint">
            <h2 className="aside-title">Data check</h2>
            <dl className="mini-kv">
              <div>
                <dt>Records with a gap</dt>
                <dd className="num">{stat.recordsToReview}</dd>
              </div>
              <div>
                <dt>Follow-ups</dt>
                <dd className="num">{stat.followUpChildren}</dd>
              </div>
              <div>
                <dt>Last record update</dt>
                <dd>
                  {activeChildren.length
                    ? formatDate(
                        activeChildren
                          .map((child) => child.updatedAt)
                          .sort()
                          .reverse()[0],
                        false,
                      )
                    : "—"}
                </dd>
              </div>
            </dl>
            <a className="text-link mt-8" href={`#/children?centre=${centre.id}&review=1`}>
              Review incomplete profiles <Icon name="arrow-right" size={13} />
            </a>
          </section>

          <a className="next-centre" href={`#/centres/${nextCentre.id}`}>
            <span>Next centre</span>
            <strong>{nextCentre.name}</strong>
            <Icon name="arrow-right" size={15} />
          </a>
        </aside>
      </div>
    </>
  );
}
