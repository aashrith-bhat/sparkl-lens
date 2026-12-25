import { useEffect, useState } from "react";
import { PROFILE_ASSUMPTIONS, getCentre, getStudent, totalSessionsForEducator } from "../data/students";
import type { Educator, TeachingSession } from "../types";
import { formatDate, formatWeekday, plural } from "../lib/format";
import { removeLocalEducator, useAllEducators } from "../lib/educatorStore";
import { navigate, safeFromPath, useHashRoute, withFrom } from "../lib/router";
import { Icon } from "../components/Icon";
import { ProfileSection } from "../components/ProfileSection";
import { Avatar, PageHeader, SimulatedBanner } from "../components/ui";

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

const EDUCATOR_JUMPS: Array<{ id: string; label: string }> = [
  { id: "educator-overview", label: "Overview" },
  { id: "educator-background", label: "Background & approach" },
  { id: "students-taught", label: "Students taught" },
  { id: "sessions", label: "Sessions" },
];

type EducatorSectionId = "educator-overview" | "educator-background" | "students-taught" | "sessions";

const INITIAL_OPEN: Record<EducatorSectionId, boolean> = {
  "educator-overview": true,
  "educator-background": false,
  "students-taught": false,
  sessions: false,
};

export function EducatorProfilePage({ educatorId }: { educatorId: string }) {
  const route = useHashRoute();
  const allEducators = useAllEducators();
  const needle = educatorId.trim().toLowerCase();
  const educator = allEducators.find((item) => item.educatorId.toLowerCase() === needle);
  const [openSections, setOpenSections] = useState<Record<EducatorSectionId, boolean>>(INITIAL_OPEN);
  const [activeJump, setActiveJump] = useState("educator-overview");

  const toggleSection = (id: EducatorSectionId) => {
    setOpenSections((current) => ({ ...current, [id]: !current[id] }));
  };

  const jumpTo = (id: string) => {
    if (!EDUCATOR_JUMPS.some((item) => item.id === id)) return;
    const key = id as EducatorSectionId;
    setActiveJump(key);
    setOpenSections((current) => (current[key] ? current : { ...current, [key]: true }));
    window.setTimeout(() => scrollToSection(key), 60);
  };

  useEffect(() => {
    const updateActive = () => {
      const offset = (window.innerWidth <= 760 ? 56 : 64) + 74;
      let current = EDUCATOR_JUMPS[0].id;
      for (const item of EDUCATOR_JUMPS) {
        const target = document.getElementById(item.id);
        if (target && target.getBoundingClientRect().top <= offset) current = item.id;
      }
      setActiveJump((previous) => (previous === current ? previous : current));
    };
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    updateActive();
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, [openSections]);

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
  const recentSession = educator.sessions.length
    ? [...educator.sessions].sort((a, b) => b.date.localeCompare(a.date))[0]
    : undefined;
  const earlierSessions = recentSession
    ? [...educator.sessions]
        .filter((session) => session.id !== recentSession.id)
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const educatorPath = `/educators/${educator.educatorId}`;
  const centre = getCentre(educator.centreId);
  const isLocal = educator.recordType === "local-demo";

  const removeLocal = () => {
    if (!isLocal) return;
    if (window.confirm(`Remove ${educator.displayName} (${educator.educatorId}) from this browser?`)) {
      removeLocalEducator(educator.educatorId);
      navigate("/educators", { replace: true });
    }
  };

  return (
    <>
      <div className="crumb">
        <a href="#/educators">Educator directory</a>
        <span aria-hidden="true">/</span>
        <span>{educator.educatorId}</span>
      </div>

      <PageHeader
        eyebrow={`Educator profile · ${
          isLocal ? "Added locally" : "Simulated record"
        } · ${educator.centreName}`}
        title={educator.displayName}
        subline={
          <>
            Educator ID <span className="mono">{educator.educatorId}</span> · {educator.role} ·{" "}
            {educator.centreName} · Started {formatDate(educator.joinedOn)}
          </>
        }
        actions={
          <>
            {isLocal ? (
              <button type="button" className="btn btn-ghost" onClick={removeLocal}>
                Remove local educator
              </button>
            ) : null}
            <a className="btn" href={backHref}>
              <Icon name="arrow-left" size={14} /> {backLabel}
            </a>
          </>
        }
      />

      <SimulatedBanner>
        {isLocal
          ? "Added locally in this browser as a demo profile — background, phone number, caseload and sessions are placeholders. No real staff or child data is stored."
          : "Simulated educator record — name, background, qualifications, caseload, sessions and phone numbers are fictional placeholders. Phone numbers are non-dialable sample strings; no real staff or child information is stored."}
      </SimulatedBanner>

      <nav className="record-jump" aria-label="Educator profile sections">
        {EDUCATOR_JUMPS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={activeJump === item.id ? "is-active" : ""}
            aria-current={activeJump === item.id ? "location" : undefined}
            onClick={(event) => {
              event.currentTarget.scrollIntoView({ inline: "center", block: "nearest" });
              jumpTo(item.id);
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="profile-stack">
        <ProfileSection
          id="educator-overview"
          kicker="Educator summary"
          title="Role snapshot and contact"
          sub="Start date, current role, sessions, students taught and the most recent session."
          pill={
            <span className={isLocal ? "local-pill" : "sample-pill"}>
              {isLocal ? "Added locally" : "Simulated profile"}
            </span>
          }
          meta={`${plural(totalSessions, "session")} · ${plural(
            educator.caseload.length,
            "student",
          )} taught · ${educator.role}`}
          open={openSections["educator-overview"]}
          onToggle={() => toggleSection("educator-overview")}
          className="educator-overview-panel"
        >
          <div className="educator-overview-grid">
            <div className="educator-snapshot-col">
              <div className="snapshot-grid snapshot-grid--educator" aria-label="Educator snapshot">
                <article className="snapshot-tile">
                  <span className="snapshot-label">Started with SparkL</span>
                  <strong className="snapshot-value snapshot-value--date">
                    {formatDate(educator.joinedOn)}
                  </strong>
                  <span className="snapshot-sub">At {educator.centreName}</span>
                </article>

                <article className="snapshot-tile snapshot-tile--joined">
                  <span className="snapshot-label">Sessions completed</span>
                  <strong className="snapshot-value">{totalSessions}</strong>
                  <span className="snapshot-sub">
                    {totalSessions ? "Sample caseload total" : "No sessions completed yet"}
                  </span>
                </article>

                <article className="snapshot-tile">
                  <span className="snapshot-label">Students taught</span>
                  <strong className="snapshot-value">{educator.caseload.length}</strong>
                  <span className="snapshot-sub">
                    {educator.caseload.length ? "Linked in caseload" : "No students linked yet"}
                  </span>
                </article>

                <article className="snapshot-tile">
                  <span className="snapshot-label">Most recent session</span>
                  <strong className="snapshot-value snapshot-value--date">
                    {recentSession ? formatDate(recentSession.date) : "None yet"}
                  </strong>
                  <span className="snapshot-sub">
                    {recentSession ? recentSession.focus : "No session log recorded"}
                  </span>
                </article>
              </div>

              <div className="now-callout" role="note">
                <span className="now-callout-label">Current focus</span>
                <p>{educator.currentFocus}</p>
              </div>
            </div>

            <aside className="basic-card basic-card--contact" aria-label="Centre and simulated phone numbers">
              <div className="basic-card-head">
                <h3>Centre &amp; phone</h3>
                <span className={isLocal ? "local-pill" : "sim-chip"}>
                  {isLocal ? "Local demo" : "Simulated"}
                </span>
              </div>
              <dl className="basic-info-grid basic-info-grid--single">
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
                  <dt>Phone (simulated)</dt>
                  <dd>
                    <PhoneNumbers educator={educator} />
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          <p className="panel-footnote">
            Dates, focus, session counts and phone strings are simulated placeholders; phone numbers
            are not dialable links.
          </p>
        </ProfileSection>

        <ProfileSection
          id="educator-background"
          kicker="Background & approach"
          title="Background, approach & methods"
          sub="Qualifications, experience, languages, subject focus and how this educator teaches."
          pill={<span className="sample-pill">Simulated background</span>}
          meta={`${educator.qualifications} · ${educator.languages.length ? educator.languages.join(", ") : "Languages not recorded"}`}
          open={openSections["educator-background"]}
          onToggle={() => toggleSection("educator-background")}
        >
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
              {educator.languages.length ? (
                <ul className="inline-tags" aria-label="Languages spoken">
                  {educator.languages.map((language) => (
                    <li className="method-tag" key={language}>
                      {language}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Not recorded yet.</p>
              )}
            </article>
            <article className="fact-card">
              <span className="fact-label">Subjects &amp; focus</span>
              {educator.subjectLabels.length ? (
                <ul className="inline-tags" aria-label="Subjects and teaching focus">
                  {educator.subjectLabels.map((subject) => (
                    <li className="method-tag" key={subject}>
                      {subject}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Not recorded yet.</p>
              )}
            </article>
          </div>

          <div className="bio-copy">
            <h3>About this educator</h3>
            <p>{educator.background}</p>
          </div>

          <div className="approach-layout">
            <div className="approach-summary">
              <h3>How sessions are taught</h3>
              <p>{educator.teachingApproach}</p>
            </div>
            <div className="method-card">
              <h3>Teaching methods</h3>
              {educator.teachingMethods.length ? (
                <ul className="method-tags" aria-label="Teaching methods">
                  {educator.teachingMethods.map((method) => (
                    <li className="method-tag" key={method}>
                      {method}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Not recorded yet.</p>
              )}
            </div>
          </div>

          <p className="panel-footnote">{PROFILE_ASSUMPTIONS.educators}</p>
        </ProfileSection>

        <ProfileSection
          id="students-taught"
          kicker="Caseload"
          title="Students taught"
          sub="Simulated student records linked from this educator’s caseload."
          pill={<span className="year-count">{plural(educator.caseload.length, "student")}</span>}
          meta={
            educator.caseload.length
              ? `${plural(educator.caseload.length, "student")} · sample session counts and focus`
              : "No students taught yet"
          }
          open={openSections["students-taught"]}
          onToggle={() => toggleSection("students-taught")}
          className="caseload-panel"
        >
          {educator.caseload.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="children" size={20} />
              </span>
              <div>
                <h3>No students taught yet</h3>
                <p>
                  This {isLocal ? "added" : "simulated"} educator has no caseload recorded yet.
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
                      <Avatar name={student?.displayName ?? item.studentUid} size={40} />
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
            Caseload links point to simulated student profiles; session counts are sample totals.
          </p>
        </ProfileSection>

        <ProfileSection
          id="sessions"
          kicker="Sessions"
          title="Recent session & previous log"
          sub="The latest session in detail, with earlier sample log entries folded below."
          pill={<span className="sample-pill">Simulated sessions</span>}
          meta={
            recentSession
              ? `Most recent ${formatDate(recentSession.date)} · ${earlierSessions.length} earlier log ${
                  earlierSessions.length === 1 ? "entry" : "entries"
                }`
              : "No sessions recorded yet"
          }
          open={openSections.sessions}
          onToggle={() => toggleSection("sessions")}
          className="sessions-panel"
        >
          {!recentSession ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="clock" size={20} />
              </span>
              <div>
                <h3>No sessions recorded yet</h3>
                <p>
                  This {isLocal ? "added" : "simulated"} educator has not led a recorded session
                  yet. No recent session exists and nothing has been invented.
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
                  <h3>Earlier sample sessions</h3>
                  <p className="task3-subsection-note">
                    {earlierSessions.length
                      ? `${earlierSessions.length} of ${totalSessions} completed sessions shown as a sample log · newest first`
                      : "No earlier sample entries in the log"}
                  </p>
                </div>
                {earlierSessions.length ? (
                  <ol className="session-log session-log--accordion">
                    {earlierSessions.map((session) => (
                      <SessionLogItem key={session.id} session={session} fromPath={educatorPath} />
                    ))}
                  </ol>
                ) : null}
              </div>
            </>
          )}

          <p className="panel-footnote">
            Caseload counts sum to the sessions completed total; the log is a recent sample, not a
            full history.
          </p>
        </ProfileSection>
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
          <span className="phone-label">{phone.label} · Simulated</span>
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
        <Icon name="alert" size={12} /> Placeholder string only — not dialable.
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
    <li className="session-log-item session-log-details">
      <details>
        <summary className="session-log-summary">
          <time className="session-log-date" dateTime={session.date}>
            <strong>{formatDate(session.date)}</strong>
            <span>{formatWeekday(session.date)}</span>
          </time>
          <span className="session-log-summary-main">
            <span className="session-log-summary-title">{session.focus}</span>
            <span className="session-meta">
              <span className="category-pill">{session.subjectLabel}</span>
              <span className="category-pill">{session.groupLabel}</span>
              <span className="category-pill">{session.durationMinutes} min</span>
            </span>
          </span>
          <span className="session-log-chevron" aria-hidden="true">
            <Icon name="chevron-down" size={16} />
          </span>
        </summary>
        <div className="session-log-body">
          <p className="session-log-approach">
            <strong>Approach:</strong> {session.approach}
          </p>
          <p className="session-log-note">{session.note}</p>
          <StudentLinks studentUids={session.studentUids} fromPath={fromPath} label="Students" />
        </div>
      </details>
    </li>
  );
}
