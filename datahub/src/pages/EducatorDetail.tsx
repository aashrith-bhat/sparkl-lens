import { useState, type FormEvent } from "react";
import { CENTRE_BY_ID } from "../data/centres";
import type { JourneyType } from "../types";
import { educatorCompleteness } from "../lib/analytics";
import { formatDate, relativeDate, tenureLabel, todayInput } from "../lib/format";
import {
  addJourneyEvent,
  setEducatorStatus,
  useDB,
} from "../lib/store";
import { useHashRoute } from "../lib/router";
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

const JOURNEY_LABEL: Record<JourneyType, string> = {
  joined: "Joined",
  training: "Training",
  milestone: "Milestone",
  promotion: "Role change",
};

export function EducatorDetailPage() {
  const db = useDB();
  const route = useHashRoute();
  const toast = useToast();
  const educator = db.educators.find((item) => item.id === route.segments[1]);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [journeyDate, setJourneyDate] = useState(todayInput());
  const [journeyType, setJourneyType] = useState<JourneyType>("milestone");
  const [journeyTitle, setJourneyTitle] = useState("");
  const [journeyDetail, setJourneyDetail] = useState("");
  const [journeyError, setJourneyError] = useState("");

  if (!educator) {
    return (
      <>
        <PageHeader title="Educator not found" subline="This educator record is not on this device." />
        <div className="panel">
          <EmptyState
            icon="educators"
            title="Educator record missing"
            body="It may belong to another device or have been cleared."
            action={
              <a className="btn btn-primary" href="#/educators">
                Back to educators
              </a>
            }
          />
        </div>
      </>
    );
  }

  const centres = educator.centreIds.map((id) => CENTRE_BY_ID[id]).filter(Boolean);
  const isProgrammeTeam = educator.centreIds.length > 1;
  const completeness = educatorCompleteness(educator);
  const archived = educator.status === "archived";
  const subjects = Array.from(new Set(educator.teaching.map((entry) => entry.subject)));

  const openJourneyModal = () => {
    setJourneyDate(todayInput());
    setJourneyType("milestone");
    setJourneyTitle("");
    setJourneyDetail("");
    setJourneyError("");
    setJourneyOpen(true);
  };

  const saveJourney = (event: FormEvent) => {
    event.preventDefault();
    if (!journeyTitle.trim()) {
      setJourneyError("Add a short title for the journey entry.");
      return;
    }
    if (!journeyDate) {
      setJourneyError("Choose a date.");
      return;
    }
    addJourneyEvent(educator.id, {
      date: journeyDate,
      type: journeyType,
      title: journeyTitle,
      detail: journeyDetail,
    });
    setJourneyOpen(false);
    toast("Journey entry added", "positive");
  };

  const toggleArchive = () => {
    const next = archived ? "active" : "archived";
    setEducatorStatus(educator.id, next);
    setArchiveOpen(false);
    toast(archived ? `${educator.name} restored` : `${educator.name} archived`, "positive");
  };

  return (
    <>
      <div className="crumb">
        <a href="#/educators">Educators</a>
        <span>/</span>
        <span>{educator.code}</span>
      </div>

      <PageHeader
        eyebrow={`${educator.role} · ${isProgrammeTeam ? "Programme team" : centres[0]?.name}`}
        title={educator.name}
        subline={
          <>
            With SparkL since {formatDate(educator.joinedOn)} · {tenureLabel(educator.joinedOn)} ·{" "}
            {educator.languages.join(", ")}
          </>
        }
        actions={
          <>
            <a className="btn" href="#/educators">
              <Icon name="arrow-left" size={14} /> All educators
            </a>
            <button type="button" className="btn" onClick={() => setArchiveOpen(true)}>
              <Icon name={archived ? "refresh" : "archive"} size={14} /> {archived ? "Restore" : "Archive"}
            </button>
            <a className="btn btn-primary" href={`#/educators/${educator.id}/edit`}>
              <Icon name="edit" size={14} /> Edit record
            </a>
          </>
        }
      />

      {educator.isDemo ? (
        <div className="form-notice">
          <InfoNote tone="warning">
            Simulated demo educator. The journey, trainings and contact details are fictional.
          </InfoNote>
        </div>
      ) : null}

      <div className="grid-12 profile-grid">
        <div className="col-8 profile-main">
          <section className="panel profile-card educator-profile-card" aria-labelledby="educator-profile-title">
            <div className="profile-head">
              <Avatar name={educator.name} size={66} />
              <div className="profile-head-copy">
                <p className="page-eyebrow">Educator profile · {educator.code}</p>
                <h2 id="educator-profile-title">{educator.name}</h2>
                <div className="profile-tags">
                  <StatusPill status={educator.status} />
                  <span className="tag-chip">{educator.role}</span>
                  <span className="tag-chip">{isProgrammeTeam ? "All six centres" : centres[0]?.shortName}</span>
                </div>
              </div>
              <div className="tenure-hero">
                <span className="tenure-hero-value">{tenureLabel(educator.joinedOn)}</span>
                <span className="tenure-hero-label">at Project SparkL</span>
              </div>
            </div>

            <div className="educator-facts">
              <div>
                <span className="fact-label">Based at</span>
                <span className="fact-value">
                  {isProgrammeTeam ? (
                    "Programme team · supports all six centres"
                  ) : (
                    <a href={`#/centres/${centres[0]?.id}`}>{centres[0]?.name}</a>
                  )}
                </span>
              </div>
              <div>
                <span className="fact-label">Joined</span>
                <span className="fact-value">{formatDate(educator.joinedOn)}</span>
              </div>
              <div>
                <span className="fact-label">Qualification</span>
                <span className="fact-value">{educator.qualification || <span className="missing-value">Not recorded</span>}</span>
              </div>
              <div>
                <span className="fact-label">Languages</span>
                <span className="fact-value">{educator.languages.join(" · ")}</span>
              </div>
              <div>
                <span className="fact-label">
                  <Icon name="phone" size={13} /> Phone
                </span>
                <span className="fact-value">{educator.phone || <span className="missing-value">Not recorded</span>}</span>
              </div>
              <div>
                <span className="fact-label">
                  <Icon name="mail" size={13} /> Email
                </span>
                <span className="fact-value">{educator.email || <span className="missing-value">Not recorded</span>}</span>
              </div>
            </div>

            {educator.bio ? <p className="educator-bio">{educator.bio}</p> : null}
            <div className="educator-completeness">
              <span>Profile completeness</span>
              <CompletenessBar percent={completeness.percent} />
            </div>
          </section>

          <section className="panel" aria-labelledby="taught-title">
            <div className="section-head">
              <div>
                <h2 id="taught-title">What {educator.name.split(" ")[0]} has taught</h2>
                <p className="section-sub">Subjects, levels and teaching focus recorded for this educator.</p>
              </div>
              <div className="profile-tags">
                {subjects.map((subject) => (
                  <span className="tag-chip tag-chip--accent" key={subject}>
                    {subject}
                  </span>
                ))}
              </div>
            </div>
            {educator.teaching.length ? (
              <div className="teaching-list">
                {educator.teaching.map((entry) => (
                  <div className="teaching-item" key={entry.subject}>
                    <div className="teaching-item-head">
                      <span className="teaching-subject">{entry.subject}</span>
                      <div className="profile-tags">
                        {entry.levels.map((level) => (
                          <span className="level-chip" key={level}>
                            {level}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p>{entry.focus || "No focus note recorded."}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small muted">
                No teaching areas recorded yet.{" "}
                <a className="text-link" href={`#/educators/${educator.id}/edit`}>
                  Add them in Edit record
                </a>
                .
              </p>
            )}
          </section>

          <section className="panel" aria-labelledby="journey-title">
            <div className="section-head">
              <div>
                <h2 id="journey-title">Journey in SparkL</h2>
                <p className="section-sub">
                  {educator.journey.length} entries · joined {formatDate(educator.joinedOn)} ·{" "}
                  {tenureLabel(educator.joinedOn)} with SparkL
                </p>
              </div>
              <button type="button" className="btn btn-sm" onClick={openJourneyModal}>
                <Icon name="plus" size={13} /> Add entry
              </button>
            </div>
            {educator.journey.length ? (
              <ol className="journey-list">
                {educator.journey.map((event) => (
                  <li className={`journey-item journey-item--${event.type}`} key={event.id}>
                    <span className="journey-marker">
                      <Icon
                        name={
                          event.type === "joined"
                            ? "spark"
                            : event.type === "training"
                              ? "book"
                              : event.type === "promotion"
                                ? "chart"
                                : "check"
                        }
                        size={13}
                      />
                    </span>
                    <div className="journey-copy">
                      <div className="journey-meta">
                        <span className="journey-type">{JOURNEY_LABEL[event.type]}</span>
                        <span className="journey-date">{formatDate(event.date)}</span>
                      </div>
                      <strong>{event.title}</strong>
                      {event.detail ? <p>{event.detail}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="small muted">No journey entries yet.</p>
            )}
          </section>
        </div>

        <aside className="col-4 profile-side">
          <section className="panel" aria-labelledby="educator-centres-title">
            <div className="section-head">
              <div>
                <h2 id="educator-centres-title">Centres</h2>
                <p className="section-sub">
                  {isProgrammeTeam ? "Works across the programme" : "Assigned to one home"}
                </p>
              </div>
            </div>
            <div className="people-list">
              {(isProgrammeTeam ? centres : centres.slice(0, 1)).map((centre) => (
                <a className="person-row" href={`#/centres/${centre!.id}`} key={centre!.id}>
                  <span
                    className="centre-monogram"
                    style={{ background: centre!.accent, color: "#fff" }}
                  >
                    {centre!.code}
                  </span>
                  <span className="person-copy">
                    <span className="person-name">{centre!.name}</span>
                    <span className="person-sub">
                      {centre!.area} · since {centre!.collaborationSince}
                    </span>
                  </span>
                  <Icon name="chevron-right" size={14} />
                </a>
              ))}
            </div>
            <p className="source-foot">
              Centre facts from projectsparkl.org, accessed December 2026.
            </p>
          </section>

          <section className="panel" aria-labelledby="educator-record-title">
            <h2 id="educator-record-title" className="aside-title">
              Record details
            </h2>
            <dl className="mini-kv">
              <div>
                <dt>Record ID</dt>
                <dd className="mono small">{educator.id}</dd>
              </div>
              <div>
                <dt>Journey entries</dt>
                <dd className="num">{educator.journey.length}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{relativeDate(educator.updatedAt)}</dd>
              </div>
              <div>
                <dt>Sync</dt>
                <dd>
                  <SyncPill status={educator.syncStatus} />
                </dd>
              </div>
            </dl>
            {educator.syncError ? <p className="sync-error-text">{educator.syncError}</p> : null}
          </section>

          <section className="panel panel--tint">
            <h2 className="aside-title">Quick actions</h2>
            <div className="quick-links">
              <a href={`#/educators/${educator.id}/edit`}>
                <Icon name="edit" size={14} /> Edit profile or teaching areas
              </a>
              <button type="button" onClick={openJourneyModal}>
                <Icon name="plus" size={14} /> Add a journey entry
              </button>
              {!isProgrammeTeam && centres[0] ? (
                <a href={`#/centres/${centres[0].id}`}>
                  <Icon name="centres" size={14} /> View {centres[0].shortName} centre
                </a>
              ) : null}
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        title={archived ? `Restore ${educator.name}?` : `Archive ${educator.name}?`}
        description={
          archived
            ? "The record becomes active again and syncs with the database."
            : "Archived educators stay in the database and sync, but are hidden from active staff counts."
        }
        footer={
          <>
            <button type="button" className="btn" onClick={() => setArchiveOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={`btn ${archived ? "btn-primary" : "btn-danger"}`}
              onClick={toggleArchive}
            >
              {archived ? "Restore record" : "Archive record"}
            </button>
          </>
        }
      >
        <p className="small muted">Records are not permanently deleted, so they remain recoverable.</p>
      </Modal>

      <Modal
        open={journeyOpen}
        onClose={() => setJourneyOpen(false)}
        title="Add a journey entry"
        description="A training, milestone, role change or centre move."
        footer={
          <>
            <button type="button" className="btn" onClick={() => setJourneyOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="journey-form" className="btn btn-primary">
              Add to journey
            </button>
          </>
        }
      >
        <form id="journey-form" className="modal-form" onSubmit={saveJourney}>
          <div className="form-grid form-grid--modal">
            <label className="field">
              <span>Date</span>
              <input
                className="input"
                type="date"
                value={journeyDate}
                onChange={(event) => setJourneyDate(event.target.value)}
                max={todayInput()}
              />
            </label>
            <label className="field">
              <span>Type</span>
              <select
                className="select"
                value={journeyType}
                onChange={(event) => setJourneyType(event.target.value as JourneyType)}
              >
                <option value="milestone">Milestone</option>
                <option value="training">Training</option>
                <option value="promotion">Role change</option>
                <option value="joined">Joined</option>
              </select>
            </label>
            <label className="field field--full">
              <span>Title</span>
              <input
                className="input"
                value={journeyTitle}
                onChange={(event) => setJourneyTitle(event.target.value)}
                placeholder="For example: Led the first Grade 3–5 group"
              />
            </label>
            <label className="field field--full">
              <span>Detail <em>Optional</em></span>
              <textarea
                className="textarea"
                rows={3}
                value={journeyDetail}
                onChange={(event) => setJourneyDetail(event.target.value)}
                placeholder="What changed, what they taught or what they completed."
              />
            </label>
          </div>
          {journeyError ? <p className="form-error">{journeyError}</p> : null}
        </form>
      </Modal>
    </>
  );
}
