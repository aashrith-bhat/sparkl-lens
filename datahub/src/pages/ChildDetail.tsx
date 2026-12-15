import { useState } from "react";
import { CENTRE_BY_ID } from "../data/centres";
import { childCompleteness } from "../lib/analytics";
import { ageFromDob, formatDate, relativeDate } from "../lib/format";
import { setChildStatus, useDB } from "../lib/store";
import { navigate, useHashRoute } from "../lib/router";
import { Icon } from "../components/Icon";
import {
  Avatar,
  CompletenessBar,
  EmptyState,
  InfoNote,
  Modal,
  PageHeader,
  StatusPill,
  SyncPill,
} from "../components/ui";
import { useToast } from "../components/Toast";

export function ChildDetailPage() {
  const db = useDB();
  const route = useHashRoute();
  const toast = useToast();
  const child = db.children.find((item) => item.id === route.segments[1]);
  const [archiveOpen, setArchiveOpen] = useState(false);

  if (!child) {
    return (
      <>
        <PageHeader title="Child not found" subline="This child record is not stored on this device." />
        <div className="panel">
          <EmptyState
            icon="children"
            title="Child record missing"
            body="It may belong to another device or have been cleared."
            action={
              <a className="btn btn-primary" href="#/children">
                Back to children
              </a>
            }
          />
        </div>
      </>
    );
  }

  const centre = CENTRE_BY_ID[child.centreId];
  const age = ageFromDob(child.dateOfBirth);
  const completeness = childCompleteness(child);
  const archived = child.status === "archived";

  const changeStatus = (next: "active" | "follow-up" | "archived") => {
    setChildStatus(child.id, next);
    setArchiveOpen(false);
    toast(next === "archived" ? `${child.name} archived` : `${child.name} restored`, "positive");
  };

  return (
    <>
      <div className="crumb">
        <a href="#/children">Children</a>
        <span>/</span>
        <span>{child.code}</span>
      </div>

      <PageHeader
        eyebrow={`${centre?.name ?? "Centre"} · ${child.code}`}
        title={child.name}
        subline={
          <>
            Std {child.standard} · {age !== null ? `Age ${age}` : "Age not recorded"} ·{" "}
            {child.homeLanguage || "Language not recorded"} · joined {formatDate(child.joinedOn)}
          </>
        }
        actions={
          <>
            <a className="btn" href="#/children">
              <Icon name="arrow-left" size={14} /> All children
            </a>
            <button type="button" className="btn" onClick={() => setArchiveOpen(true)}>
              <Icon name={archived ? "refresh" : "archive"} size={14} /> {archived ? "Restore" : "Archive"}
            </button>
            <a className="btn btn-primary" href={`#/children/${child.id}/edit`}>
              <Icon name="edit" size={14} /> Edit record
            </a>
          </>
        }
      />

      {child.isDemo ? (
        <div className="form-notice">
          <InfoNote tone="warning">
            Simulated demo record. Names, dates and contact details are fictional and must not be used
            as real child data.
          </InfoNote>
        </div>
      ) : null}

      <div className="grid-12 profile-grid">
        <div className="col-8 profile-main">
          <section className="panel profile-card" aria-labelledby="child-profile-title">
            <div className="profile-head">
              <Avatar name={child.name} size={62} />
              <div className="profile-head-copy">
                <p className="page-eyebrow">Child profile</p>
                <h2 id="child-profile-title">{child.name}</h2>
                <div className="profile-tags">
                  <StatusPill status={child.status} />
                  <span className="code-chip">{child.code}</span>
                  <span className="tag-chip">{centre?.shortName}</span>
                </div>
              </div>
              <div className="profile-score">
                <span className="profile-score-value num">{completeness.percent}%</span>
                <span className="profile-score-label">Profile complete</span>
                <CompletenessBar percent={completeness.percent} showLabel={false} compact />
              </div>
            </div>

            <dl className="detail-grid">
              <div>
                <dt>Date of birth</dt>
                <dd>{child.dateOfBirth ? formatDate(child.dateOfBirth) : <span className="missing-value">Not recorded</span>}</dd>
              </div>
              <div>
                <dt>Age</dt>
                <dd>{age !== null ? `${age} years` : <span className="missing-value">Not recorded</span>}</dd>
              </div>
              <div>
                <dt>Gender</dt>
                <dd>{child.gender === "girl" ? "Girl" : "Boy"}</dd>
              </div>
              <div>
                <dt>Standard</dt>
                <dd>Std {child.standard}</dd>
              </div>
              <div>
                <dt>Centre</dt>
                <dd>{centre?.name}</dd>
              </div>
              <div>
                <dt>School</dt>
                <dd>{child.school}</dd>
              </div>
              <div>
                <dt>Joined programme</dt>
                <dd>{formatDate(child.joinedOn)}</dd>
              </div>
              <div>
                <dt>Home language</dt>
                <dd>{child.homeLanguage || <span className="missing-value">Not recorded</span>}</dd>
              </div>
              <div>
                <dt>Area</dt>
                <dd>{child.addressArea || <span className="missing-value">Not recorded</span>}</dd>
              </div>
              <div>
                <dt>Guardian</dt>
                <dd>
                  {child.guardianName || <span className="missing-value">Not recorded</span>}
                  {child.guardianRelation ? ` · ${child.guardianRelation}` : ""}
                </dd>
              </div>
              <div>
                <dt>Guardian phone</dt>
                <dd>{child.guardianPhone || <span className="missing-value">Not recorded</span>}</dd>
              </div>
              <div>
                <dt>Record type</dt>
                <dd>{child.isDemo ? "Simulated demo" : "NGO record"}</dd>
              </div>
            </dl>

            {child.notes ? (
              <div className="profile-note">
                <span className="profile-note-label">Notes</span>
                <p>{child.notes}</p>
              </div>
            ) : null}
          </section>

          {completeness.missing.length ? (
            <section className="panel" aria-labelledby="missing-title">
              <div className="section-head">
                <div>
                  <h2 id="missing-title">Details still missing</h2>
                  <p className="section-sub">
                    Fill these before the next visit so the record is usable offline and online.
                  </p>
                </div>
                <a className="section-action" href={`#/children/${child.id}/edit`}>
                  Edit record <Icon name="arrow-right" size={13} />
                </a>
              </div>
              <div className="missing-chips">
                {completeness.missing.map((label) => (
                  <span className="missing-chip" key={label}>
                    <Icon name="alert" size={12} /> {label}
                  </span>
                ))}
              </div>
            </section>
          ) : (
            <div className="complete-strip">
              <Icon name="check" size={15} /> All required profile fields are filled.
            </div>
          )}
        </div>

        <aside className="col-4 profile-side">
          <section
            className="panel centre-mini"
            style={{ ["--centre-accent" as string]: centre?.accent }}
          >
            <div className="centre-mini-head">
              <span className="centre-monogram">{centre?.code}</span>
              <div>
                <span className="page-eyebrow">Centre</span>
                <h2>{centre?.name}</h2>
              </div>
            </div>
            <p className="side-copy">{centre?.description}</p>
            <dl className="mini-facts">
              <div>
                <dt>Area</dt>
                <dd>{centre?.area}</dd>
              </div>
              <div>
                <dt>Partner</dt>
                <dd>{centre?.partner}</dd>
              </div>
              <div>
                <dt>Collaborating since</dt>
                <dd>{centre?.collaborationSince}</dd>
              </div>
            </dl>
            <a className="text-link" href={`#/centres/${centre?.id}`}>
              Open centre profile <Icon name="arrow-right" size={13} />
            </a>
          </section>

          <section className="panel" aria-labelledby="child-record-title">
            <h2 id="child-record-title" className="aside-title">
              Record details
            </h2>
            <dl className="mini-kv">
              <div>
                <dt>Record ID</dt>
                <dd className="mono small">{child.id}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{relativeDate(child.updatedAt)}</dd>
              </div>
              <div>
                <dt>Sync</dt>
                <dd>
                  <SyncPill status={child.syncStatus} />
                </dd>
              </div>
            </dl>
            {child.syncError ? <p className="sync-error-text">{child.syncError}</p> : null}
          </section>

          <section className="panel panel--tint">
            <h2 className="aside-title">Quick actions</h2>
            <div className="quick-links">
              <a href={`#/children/${child.id}/edit`}>
                <Icon name="edit" size={14} /> Edit this record
              </a>
              <a href={`#/children/new?centre=${child.centreId}`}>
                <Icon name="plus" size={14} /> Add another child at {centre?.shortName}
              </a>
              <button type="button" onClick={() => navigate(`/centres/${child.centreId}`)}>
                <Icon name="centres" size={14} /> View {centre?.shortName} centre
              </button>
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        title={archived ? `Restore ${child.name}?` : `Archive ${child.name}?`}
        description={
          archived
            ? "The record becomes active again and syncs with the database."
            : "Archived records stay in the database and sync, but are hidden from active counts."
        }
        footer={
          <>
            <button type="button" className="btn" onClick={() => setArchiveOpen(false)}>
              Cancel
            </button>
            {archived ? (
              <button type="button" className="btn btn-primary" onClick={() => changeStatus("active")}>
                Restore record
              </button>
            ) : (
              <>
                <button type="button" className="btn" onClick={() => changeStatus("follow-up")}>
                  Mark follow-up
                </button>
                <button type="button" className="btn btn-danger" onClick={() => changeStatus("archived")}>
                  Archive record
                </button>
              </>
            )}
          </>
        }
      >
        <p className="small muted">
          {archived
            ? "Use restore when a child returns to the programme."
            : "Records are never hard-deleted here, so they remain recoverable and sync cleanly."}
        </p>
      </Modal>
    </>
  );
}
