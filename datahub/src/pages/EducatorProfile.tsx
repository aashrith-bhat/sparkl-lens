import {
  PROFILE_ASSUMPTIONS,
  getCentre,
  getEducator,
  getStudent,
  recentSessionForEducator,
  totalSessionsForEducator,
} from "../data/students";
import type { Educator, TeachingSession } from "../types";
import { formatDate, formatWeekday, plural } from "../lib/format";
import { safeFromPath, useHashRoute, withFrom } from "../lib/router";
import { Icon } from "../components/Icon";
import { Avatar, PageHeader, SimulatedBanner } from "../components/ui";

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

const EDUCATOR_JUMPS: Array<{ id: string; label: string }> = [
  { id: "educator-overview", label: "Overview" },
  { id: "educator-background", label: "Background" },
  { id: "teaching-approach", label: "Teaching approach" },
  { id: "students-taught", label: "Students taught" },
  { id: "sessions", label: "Sessions" },
];

export function EducatorProfilePage({ educatorId }: { educatorId: string }) {
  const route = useHashRoute();
  const educator = getEducator(educatorId);

  if (!educator) {
    return (
      <>
        <div className="crumb">
          <a href="#/educators">Educator directory</a>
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
            <h2>Educator ID not in the simulated directory</h2>
            <p>
              Check the Educator ID and try the lookup again. Educator IDs in this prototype look
              like SPK-EDU-001.
            </p>
            <div className="empty-actions">
              <a className="btn btn-primary" href="#/educators">
                <Icon name="arrow-left" size={14} /> Back to Educator ID lookup
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  const from = safeFromPath(route.query.get("from"));
  const backHref = from ? `#${from}` : "#/educators";
  const backLabel = from?.startsWith("/centres/")
    ? "Back to centre profile"
    : from && (from.includes("q=") || from.includes("centre="))
      ? "Back to results"
      : "Back to Educator directory";
  const totalSessions = totalSessionsForEducator(educator);
  const recentSession = recentSessionForEducator(educator);
  const educatorPath = `/educators/${educator.educatorId}`;
  const centre = getCentre(educator.centreId);

  return (
    <>
      <div className="crumb">
        <a href="#/educators">Educator directory</a>
        <span aria-hidden="true">/</span>
        <span>{educator.educatorId}</span>
      </div>

      <PageHeader
        eyebrow={`Educator profile · Simulated record · ${educator.centreName}`}
        title={educator.displayName}
        subline={
          <>
            Educator ID <span className="mono">{educator.educatorId}</span> · {educator.role} ·{" "}
            {educator.centreName} · Started with SparkL {formatDate(educator.joinedOn)}
          </>
        }
        actions={
          <a className="btn" href={backHref}>
            <Icon name="arrow-left" size={14} /> {backLabel}
          </a>
        }
      />

      <SimulatedBanner>
        Simulated educator record — the name, background, qualifications, caseload, sessions and
        phone numbers are fictional placeholders. Phone numbers are non-dialable sample strings;
        no real staff or child information is stored.
      </SimulatedBanner>

      <nav className="record-jump" aria-label="Educator profile sections">
        {EDUCATOR_JUMPS.map((item) => (
          <button key={item.id} type="button" onClick={() => scrollToSection(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="profile-stack">
        <section
          id="educator-overview"
          className="panel profile-panel educator-overview-panel"
          aria-labelledby="educator-overview-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Started, background &amp; now</p>
              <h2 id="educator-overview-title">Role snapshot and contact details</h2>
              <p className="section-sub">
                When this educator started working with SparkL, their current role, how many
                sessions they have completed and the most recent session.
              </p>
            </div>
            <span className="sample-pill">Simulated profile</span>
          </div>

          <div className="educator-overview-grid">
            <div className="educator-snapshot-col">
              <div className="snapshot-grid snapshot-grid--educator" aria-label="Educator snapshot">
                <article className="snapshot-tile">
                  <span className="snapshot-label">Started with SparkL</span>
                  <strong className="snapshot-value snapshot-value--date">
                    {formatDate(educator.joinedOn)}
                  </strong>
                  <span className="snapshot-sub">
                    Started working at {educator.centreName}
                  </span>
                </article>

                <article className="snapshot-tile">
                  <span className="snapshot-label">Current role</span>
                  <strong className="snapshot-value snapshot-value--text">{educator.role}</strong>
                  <span className="snapshot-sub">
                    {educator.centreName}
                    {centre ? ` · ${centre.area}` : ""}
                  </span>
                </article>

                <article className="snapshot-tile snapshot-tile--joined">
                  <span className="snapshot-label">Sessions completed</span>
                  <strong className="snapshot-value">{totalSessions}</strong>
                  <span className="snapshot-sub">
                    {totalSessions
                      ? "Sample total from caseload session counts"
                      : "No sessions completed yet — newly joined"}
                  </span>
                </article>

                <article className="snapshot-tile">
                  <span className="snapshot-label">Most recent session</span>
                  <strong className="snapshot-value snapshot-value--date">
                    {recentSession ? formatDate(recentSession.date) : "None yet"}
                  </strong>
                  <span className="snapshot-sub">
                    {recentSession
                      ? recentSession.focus
                      : "No session log recorded for this educator"}
                  </span>
                </article>
              </div>

              <div className="now-callout" role="note">
                <span className="now-callout-label">Current focus</span>
                <p>{educator.currentFocus}</p>
              </div>
            </div>

            <aside className="basic-card" aria-label="Educator basic information and phone numbers">
              <div className="basic-card-head">
                <h3>Basic information</h3>
                <span className="sim-chip">Simulated</span>
              </div>
              <dl className="basic-info-grid basic-info-grid--single">
                <div>
                  <dt>Educator name</dt>
                  <dd>{educator.displayName}</dd>
                </div>
                <div>
                  <dt>Educator ID</dt>
                  <dd className="mono">{educator.educatorId}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{educator.role}</dd>
                </div>
                <div>
                  <dt>Centre</dt>
                  <dd>
                    <a
                      className="centre-inline-link"
                      href={`#/centres/${encodeURIComponent(educator.centreId)}`}
                    >
                      {educator.centreName} <Icon name="arrow-right" size={11} />
                    </a>
                    {centre ? <span className="detail-sub">{centre.area}</span> : null}
                  </dd>
                </div>
                <div>
                  <dt>Started with SparkL</dt>
                  <dd>{formatDate(educator.joinedOn)}</dd>
                </div>
                <div>
                  <dt>Phone numbers</dt>
                  <dd>
                    <PhoneNumbers educator={educator} />
                  </dd>
                </div>
                <div>
                  <dt>Record type</dt>
                  <dd>Simulated demo record (fictional)</dd>
                </div>
              </dl>
            </aside>
          </div>

          <p className="panel-footnote">
            Start date, current role, current focus, session counts and phone numbers are simulated
            placeholders. Phone numbers are deliberately non-dialable sample strings and are not
            links.
          </p>
        </section>

        <section
          id="educator-background"
          className="panel profile-panel"
          aria-labelledby="educator-background-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Background</p>
              <h2 id="educator-background-title">Basic background &amp; experience</h2>
              <p className="section-sub">
                Simulated qualifications, prior experience, languages and subject focus for this
                educator.
              </p>
            </div>
            <span className="sample-pill">Simulated background</span>
          </div>

          <div className="educator-facts">
            <article className="fact-card">
              <span className="fact-label">Qualifications</span>
              <p>{educator.qualifications}</p>
            </article>
            <article className="fact-card">
              <span className="fact-label">Prior experience</span>
              <p>{educator.priorExperience}</p>
            </article>
            <article className="fact-card">
              <span className="fact-label">Languages</span>
              <ul className="inline-tags" aria-label="Languages spoken">
                {educator.languages.map((language) => (
                  <li className="method-tag" key={language}>
                    {language}
                  </li>
                ))}
              </ul>
            </article>
            <article className="fact-card">
              <span className="fact-label">Subjects &amp; teaching focus</span>
              <ul className="inline-tags" aria-label="Subjects and teaching focus">
                {educator.subjectLabels.map((subject) => (
                  <li className="method-tag" key={subject}>
                    {subject}
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <div className="bio-copy">
            <h3>About this simulated educator</h3>
            <p>{educator.background}</p>
          </div>

          <p className="panel-footnote">{PROFILE_ASSUMPTIONS.educators}</p>
        </section>

        <section
          id="teaching-approach"
          className="panel profile-panel"
          aria-labelledby="teaching-approach-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">How they teach</p>
              <h2 id="teaching-approach-title">Teaching approach &amp; methods</h2>
              <p className="section-sub">
                How this educator has taught sessions, the methods they use and their current
                teaching focus.
              </p>
            </div>
            <span className="sample-pill">Simulated approach</span>
          </div>

          <div className="approach-layout">
            <div className="approach-summary">
              <h3>How sessions are taught</h3>
              <p>{educator.teachingApproach}</p>
              <div className="approach-focus">
                <span className="fact-label">Current teaching focus</span>
                <p>{educator.currentFocus}</p>
              </div>
            </div>
            <div className="method-card">
              <h3>Teaching methods used</h3>
              <ul className="method-tags" aria-label="Teaching methods">
                {educator.teachingMethods.map((method) => (
                  <li className="method-tag" key={method}>
                    {method}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section
          id="students-taught"
          className="panel profile-panel"
          aria-labelledby="students-taught-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Who they have taught</p>
              <h2 id="students-taught-title">Students taught</h2>
              <p className="section-sub">
                Simulated student records linked from this educator’s caseload, with sample
                session counts, last session date and teaching focus.
              </p>
            </div>
            <span className="year-count">
              {plural(educator.caseload.length, "student")}
            </span>
          </div>

          {educator.caseload.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="children" size={20} />
              </span>
              <div>
                <h3>No students taught yet</h3>
                <p>
                  This simulated educator is newly joined and has no caseload recorded yet.
                  Nothing has been inferred from other educators at the centre.
                </p>
                <a className="btn btn-sm" href="#/educators">
                  Back to Educator directory
                </a>
              </div>
            </div>
          ) : (
            <div className="caseload-grid">
              {educator.caseload.map((item) => {
                const student = getStudent(item.studentUid);
                const studentHref = withFrom(
                  `#/students/${encodeURIComponent(item.studentUid)}`,
                  educatorPath,
                );
                return (
                  <article className="caseload-card" key={item.studentUid}>
                    <div className="caseload-head">
                      <Avatar
                        name={student?.displayName ?? item.studentUid}
                        size={40}
                      />
                      <div className="caseload-copy">
                        <a className="caseload-link" href={studentHref}>
                          {student?.displayName ?? item.studentUid}
                          <Icon name="arrow-right" size={13} />
                        </a>
                        <span className="mono caseload-uid">{item.studentUid}</span>
                        {student ? (
                          <span className="caseload-meta">
                            {student.centreName} · Std {student.currentStandard}
                          </span>
                        ) : (
                          <span className="caseload-meta">Student record not found</span>
                        )}
                      </div>
                    </div>

                    <dl className="caseload-stats">
                      <div>
                        <dt>Sessions taught</dt>
                        <dd>{item.sessionsCount}</dd>
                      </div>
                      <div>
                        <dt>Last session</dt>
                        <dd>{formatDate(item.lastSessionOn)}</dd>
                      </div>
                    </dl>

                    <p className="caseload-focus">
                      <span>Focus:</span> {item.focus}
                    </p>

                    <a className="caseload-open" href={studentHref}>
                      Open student profile <Icon name="arrow-right" size={13} />
                    </a>
                  </article>
                );
              })}
            </div>
          )}

          <p className="panel-footnote">
            Caseload links point to simulated student profiles. Session counts are sample totals
            recorded for this prototype and do not describe real children or staff.
          </p>
        </section>

        <section
          id="sessions"
          className="panel profile-panel sessions-panel"
          aria-labelledby="sessions-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Sessions</p>
              <h2 id="sessions-title">Recent session &amp; session history</h2>
              <p className="section-sub">
                How many sessions this educator has completed, who they taught and how the most
                recent session was run.
              </p>
            </div>
            <span className="sample-pill">Simulated sessions</span>
          </div>

          <div className="session-stats" aria-label="Session summary">
            <div className="session-stat">
              <span className="attendance-tile-label">Sessions completed</span>
              <strong className="attendance-tile-value num">{totalSessions}</strong>
              <span className="attendance-tile-sub">Sample total from caseload counts</span>
            </div>
            <div className="session-stat">
              <span className="attendance-tile-label">Students taught</span>
              <strong className="attendance-tile-value num">{educator.caseload.length}</strong>
              <span className="attendance-tile-sub">Linked in caseload</span>
            </div>
            <div className="session-stat">
              <span className="attendance-tile-label">Recent session log</span>
              <strong className="attendance-tile-value num">
                {educator.sessions.length}
              </strong>
              <span className="attendance-tile-sub">Latest sample entries, not exhaustive</span>
            </div>
            <div className="session-stat">
              <span className="attendance-tile-label">Most recent session</span>
              <strong className="attendance-tile-value attendance-tile-value--date">
                {recentSession ? formatDate(recentSession.date) : "None yet"}
              </strong>
              <span className="attendance-tile-sub">
                {recentSession ? recentSession.subjectLabel : "No session recorded"}
              </span>
            </div>
          </div>

          {!recentSession ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="clock" size={20} />
              </span>
              <div>
                <h3>No sessions recorded yet</h3>
                <p>
                  This simulated educator joined recently and has not led a recorded session yet.
                  The session count is zero and no recent session exists; nothing has been
                  invented.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="recent-session">
                <div className="recent-session-head">
                  <div>
                    <p className="section-kicker">Most recent session</p>
                    <h3>{recentSession.focus}</h3>
                  </div>
                  <time className="recent-session-date" dateTime={recentSession.date}>
                    <Icon name="calendar" size={13} /> {formatWeekday(recentSession.date)},{" "}
                    {formatDate(recentSession.date)}
                  </time>
                </div>
                <div className="session-meta">
                  <span className="category-pill">{recentSession.subjectLabel}</span>
                  <span className="category-pill">{recentSession.groupLabel}</span>
                  <span className="category-pill">
                    <Icon name="clock" size={11} /> {recentSession.durationMinutes} min
                  </span>
                </div>
                <StudentLinks
                  studentUids={recentSession.studentUids}
                  fromPath={educatorPath}
                  label="Students in this session"
                />
                <div className="session-detail-grid">
                  <div>
                    <span className="fact-label">How it was taught</span>
                    <p>{recentSession.approach}</p>
                  </div>
                  <div>
                    <span className="fact-label">Session note</span>
                    <p>{recentSession.note}</p>
                  </div>
                </div>
              </div>

              <div className="task3-subsection">
                <div className="task3-subsection-head">
                  <h3>Recent sample session log</h3>
                  <p className="task3-subsection-note">
                    {educator.sessions.length} latest sample{" "}
                    {educator.sessions.length === 1 ? "entry" : "entries"} · newest first · not a
                    complete list of all {totalSessions} completed sessions
                  </p>
                </div>
                <ol className="session-log">
                  {educator.sessions.map((session) => (
                    <SessionLogItem
                      key={session.id}
                      session={session}
                      fromPath={educatorPath}
                    />
                  ))}
                </ol>
              </div>
            </>
          )}

          <p className="panel-footnote">
            {PROFILE_ASSUMPTIONS.educators} Caseload counts sum to the sessions completed figure;
            the sample log shows only the most recent entries.
          </p>
        </section>
      </div>
    </>
  );
}

function PhoneNumbers({ educator }: { educator: Educator }) {
  const hasAlternate = educator.phoneNumbers.some((phone) =>
    phone.label.toLowerCase().includes("alternate"),
  );

  return (
    <div className="phone-list">
      {educator.phoneNumbers.map((phone) => (
        <div className="phone-row" key={`${phone.label}-${phone.number}`}>
          <span className="phone-label">
            {phone.label} · Simulated
          </span>
          <span className="phone-number mono">{phone.number}</span>
        </div>
      ))}
      {!hasAlternate ? (
        <div className="phone-row phone-row--missing">
          <span className="phone-label">Alternate · Not recorded</span>
          <span className="phone-missing">No alternate number on file</span>
        </div>
      ) : null}
      <p className="phone-note">
        <Icon name="alert" size={12} /> Placeholder strings only — not dialable and not linked.
        No real phone number is stored.
      </p>
    </div>
  );
}

function StudentLinks({
  studentUids,
  fromPath,
  label,
}: {
  studentUids: string[];
  fromPath: string;
  label: string;
}) {
  return (
    <div className="session-students">
      <span className="fact-label">{label}</span>
      <div className="session-student-links">
        {studentUids.map((uid) => {
          const student = getStudent(uid);
          const href = withFrom(`#/students/${encodeURIComponent(uid)}`, fromPath);
          return (
            <a className="student-chip" href={href} key={uid}>
              <Avatar name={student?.displayName ?? uid} size={22} />
              <span>{student?.displayName ?? uid}</span>
              <span className="mono">{uid}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function SessionLogItem({
  session,
  fromPath,
}: {
  session: TeachingSession;
  fromPath: string;
}) {
  return (
    <li className="session-log-item">
      <time className="session-log-date" dateTime={session.date}>
        <strong>{formatDate(session.date)}</strong>
        <span>{formatWeekday(session.date)}</span>
      </time>
      <div className="session-log-body">
        <div className="session-log-head">
          <h4>{session.focus}</h4>
          <div className="session-meta">
            <span className="category-pill">{session.subjectLabel}</span>
            <span className="category-pill">{session.groupLabel}</span>
            <span className="category-pill">{session.durationMinutes} min</span>
          </div>
        </div>
        <p className="session-log-approach">
          <strong>Approach:</strong> {session.approach}
        </p>
        <p className="session-log-note">{session.note}</p>
        <StudentLinks
          studentUids={session.studentUids}
          fromPath={fromPath}
          label="Students"
        />
      </div>
    </li>
  );
}
