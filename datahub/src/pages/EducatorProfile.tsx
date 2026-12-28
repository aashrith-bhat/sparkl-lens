import { useEffect, useState } from "react";
import {
  PROFILE_ASSUMPTIONS,
  SUBJECT_IDS,
  getLadder,
} from "../data/students";
import type { Educator, Student } from "../types";
import { formatAcademicYear, formatDate, plural } from "../lib/format";
import { removeLocalEducator, useAllEducators } from "../lib/educatorStore";
import {
  useAllCentres,
  useAllReports,
  useAllSections,
  useAllStudents,
} from "../lib/dataStore";
import {
  actualGradeOf,
  dateEnrolledOf,
  latestReportQuarter,
  quarterLabel,
} from "../lib/reports";
import { navigate, safeFromPath, useHashRoute, withFrom } from "../lib/router";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { ProfileSection } from "../components/ProfileSection";
import { Avatar, PageHeader } from "../components/ui";

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

const EDUCATOR_JUMPS: Array<{ id: string; label: string }> = [
  { id: "educator-overview", label: "Overview" },
  { id: "assigned-sections", label: "Assigned sections" },
  { id: "educator-background", label: "Background & approach" },
  { id: "students-taught", label: "Students taught" },
];

type EducatorSectionId =
  | "educator-overview"
  | "assigned-sections"
  | "educator-background"
  | "students-taught";

const INITIAL_OPEN: Record<EducatorSectionId, boolean> = {
  "educator-overview": true,
  "assigned-sections": true,
  "educator-background": false,
  "students-taught": false,
};

export function EducatorProfilePage({ educatorId }: { educatorId: string }) {
  const route = useHashRoute();
  const roleSession = useRoleSession();
  const canOpenEducatorView = roleSession.roleDef.canOpenEducatorView;
  const allEducators = useAllEducators();
  const allStudents = useAllStudents();
  const allCentres = useAllCentres();
  const allSections = useAllSections();
  const allReports = useAllReports();
  const needle = educatorId.trim().toLowerCase();
  const educator = allEducators.find((item) => item.educatorId.toLowerCase() === needle);
  const educatorSections = allSections.filter(
    (section) => section.educatorId.toLowerCase() === needle,
  );
  const jumps = educatorSections.length
    ? EDUCATOR_JUMPS
    : EDUCATOR_JUMPS.filter((item) => item.id !== "assigned-sections");
  const [openSections, setOpenSections] = useState<Record<EducatorSectionId, boolean>>(INITIAL_OPEN);
  const [activeJump, setActiveJump] = useState("educator-overview");

  const toggleSection = (id: EducatorSectionId) => {
    setOpenSections((current) => ({ ...current, [id]: !current[id] }));
  };

  const jumpTo = (id: string) => {
    if (!jumps.some((item) => item.id === id)) return;
    const key = id as EducatorSectionId;
    setActiveJump(key);
    setOpenSections((current) => (current[key] ? current : { ...current, [key]: true }));
    window.setTimeout(() => scrollToSection(key), 60);
  };

  useEffect(() => {
    const updateActive = () => {
      const offset = (window.innerWidth <= 760 ? 56 : 64) + 74;
      let current = jumps[0].id;
      for (const item of jumps) {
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
  }, [openSections, jumps]);

  if (!educator) {
    return (
      <>
        <div className="crumb">
          <a href="#/educators">Skill Educator directory</a>
          <span aria-hidden="true">/</span>
          <span>{educatorId}</span>
        </div>
        <PageHeader
          title="Skill Educator not found"
          subline={`No skill educator record matches the Skill Educator ID “${educatorId}”.`}
        />
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="educators" size={24} />
            </span>
            <h2>Skill Educator ID not in the directory</h2>
            <p>
              Check the Skill Educator ID and try the lookup again. Skill Educator IDs look like SPK-EDU-001.
            </p>
            <div className="empty-actions">
              <a className="btn btn-primary" href="#/educators">
                <Icon name="arrow-left" size={14} /> Back to Skill Educator ID lookup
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
    : from && (from.includes("q=") || from.includes("centre=") || from.includes("year=") || from.includes("subject="))
      ? "Back to results"
      : "Back to Skill Educator directory";
  const educatorPath = `/educators/${educator.educatorId}`;
  const centre = allCentres.find(
    (item) => item.id.toLowerCase() === educator.centreId.toLowerCase(),
  );
  const isLocal = educator.recordType === "local-demo";
  const isImported = educator.recordType === "imported";
  const subjectLabels = SUBJECT_IDS.filter((subject) =>
    educator.subjectIds.includes(subject),
  ).map((subject) => getLadder(subject).label);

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
        <a href="#/educators">Skill Educator directory</a>
        <span aria-hidden="true">/</span>
        <span>{educator.educatorId}</span>
      </div>

      <PageHeader
        eyebrow={`Skill Educator profile · ${
          isLocal ? "Added locally" : isImported ? "Imported" : educator.centreName
        }`}
        title={educator.displayName}
        subline={
          <>
            Skill Educator ID <span className="mono">{educator.educatorId}</span> |{" "}
            {educator.centreName} |{" "}
            {educator.joinedOn ? `Joined Project SparkL ${formatDate(educator.joinedOn)}` : "Profile from Sections sheet"} |{" "}
            {subjectLabels.length ? subjectLabels.join(", ") : "Subjects not recorded"}
          </>
        }
        actions={
          <>
            {canOpenEducatorView ? (
              <a
                className="btn btn-primary"
                href={`#/educator-view/${encodeURIComponent(educator.educatorId)}`}
              >
                <Icon name="eye" size={14} /> Open monitoring record
              </a>
            ) : null}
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

      <nav className="record-jump" aria-label="Skill Educator profile sections">
        {jumps.map((item) => (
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
          kicker="Skill Educator summary"
          title="Skill Educator snapshot and contact"
          sub="Start date, academic years, centre, subjects, students taught and contact."
          pill={
            isLocal ? (
              <span className="local-pill">Added locally</span>
            ) : isImported ? (
              <span className="local-pill">Imported</span>
            ) : undefined
          }
          meta={`${plural(educator.caseload.length, "student")} taught · ${
            subjectLabels.length ? subjectLabels.join(", ") : "Subjects not recorded"
          }`}
          open={openSections["educator-overview"]}
          onToggle={() => toggleSection("educator-overview")}
          className="educator-overview-panel"
        >
          <div className="educator-overview-grid">
            <div className="educator-snapshot-col">
              <div className="snapshot-grid snapshot-grid--educator" aria-label="Skill Educator snapshot">
                <article className="snapshot-tile">
                  <span className="snapshot-label">Started with Project SparkL</span>
                  <strong className="snapshot-value snapshot-value--date">
                    {educator.joinedOn ? formatDate(educator.joinedOn) : "Not recorded"}
                  </strong>
                  <span className="snapshot-sub">At {educator.centreName}</span>
                </article>

                <article className="snapshot-tile snapshot-tile--joined">
                  <span className="snapshot-label">Academic years</span>
                  <strong className="snapshot-value">{educator.academicYears.length}</strong>
                  <span className="snapshot-sub">
                    {educator.academicYears.length
                      ? educator.academicYears.map(formatAcademicYear).join(" · ")
                      : "Not recorded"}
                  </span>
                </article>

                <article className="snapshot-tile">
                  <span className="snapshot-label">Centre</span>
                  <strong className="snapshot-value snapshot-value--text">
                    {educator.centreName}
                  </strong>
                  <span className="snapshot-sub">
                    {centre ? centre.area : "Area not recorded"}
                  </span>
                </article>

                <article className="snapshot-tile">
                  <span className="snapshot-label">Subjects</span>
                  <strong className="snapshot-value snapshot-value--text">
                    {subjectLabels.length ? subjectLabels.join(" · ") : "Not recorded"}
                  </strong>
                  <span className="snapshot-sub">
                    {plural(educator.caseload.length, "student")} taught
                  </span>
                </article>
              </div>

              <div className="now-callout" role="note">
                <span className="now-callout-label">Current focus</span>
                <p>{educator.currentFocus}</p>
              </div>
            </div>

            <aside className="basic-card basic-card--contact" aria-label="Centre and phone numbers">
              <div className="basic-card-head">
                <h3>Centre &amp; phone</h3>
                {isLocal ? <span className="local-pill">Local</span> : null}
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
                  <dt>Subjects</dt>
                  <dd>
                    {subjectLabels.length ? (
                      <ul className="inline-tags" aria-label="Subjects taught">
                        {subjectLabels.map((subject) => (
                          <li className="method-tag" key={subject}>
                            {subject}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="muted">Not recorded</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <PhoneNumbers educator={educator} />
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          <p className="panel-footnote">
            {isImported
              ? "Imported from the Sections sheet. Only the Skill Educator name and section assignments were supplied; phone, background and date fields are not recorded."
              : "Dates, focus and phone strings are placeholders; phone numbers are not dialable links."}
          </p>
        </ProfileSection>

        {educatorSections.length ? (
          <ProfileSection
            id="assigned-sections"
            kicker="Assigned teaching sections"
            title="Subject sections assigned to this Skill Educator"
            sub="Sections are formed by Skill Grade & Stage; each section has one Skill Educator."
            pill={<span className="year-count">{plural(educatorSections.length, "section")}</span>}
            meta={`${plural(educatorSections.length, "section")} from the imported Sections sheet`}
            open={openSections["assigned-sections"]}
            onToggle={() => toggleSection("assigned-sections")}
            className="educator-sections-panel"
          >
            <div className="section-card-grid">
              {educatorSections.map((section) => (
                <article className="section-card" key={section.id}>
                  <div className="section-card-head">
                    <div>
                      <span className="fact-label">{section.subjectLabel}</span>
                      <h4>{section.label || section.baselineSkill}</h4>
                    </div>
                    <span className="skill-code skill-code--badge">{section.baselineSkill}</span>
                  </div>
                  <dl className="caseload-stats">
                    <div>
                      <dt>Academic year</dt>
                      <dd>{formatAcademicYear(section.academicYear)}</dd>
                    </div>
                    <div>
                      <dt>Students</dt>
                      <dd>{section.studentUids.length}</dd>
                    </div>
                  </dl>
                  <div className="section-members">
                    {section.studentUids.map((uid) => {
                      const student = allStudents.find(
                        (entry) => entry.uid.toLowerCase() === uid.toLowerCase(),
                      );
                      return (
                        <a className="section-member" href={`#/students/${encodeURIComponent(uid)}`} key={uid}>
                          <span>{student?.displayName ?? uid}</span>
                          <small>Grade {student ? actualGradeOf(student) : "-"}</small>
                        </a>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
            <p className="panel-footnote">
              Section membership, baseline skill level and Skill Educator assignment come directly
              from the Sections sheet.
            </p>
          </ProfileSection>
        ) : null}

        <ProfileSection
          id="educator-background"
          kicker="Background & approach"
          title="Background, approach & methods"
          sub="Qualifications, experience, languages, subject focus and how this skill educator teaches."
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
              {subjectLabels.length ? (
                <ul className="inline-tags" aria-label="Subjects and teaching focus">
                  {subjectLabels.map((subject) => (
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
            <h3>About this skill educator</h3>
            <p>{educator.background}</p>
          </div>

          <div className="approach-layout">
            <div className="approach-summary">
              <h3>How classes are taught</h3>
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
          sub="Student records linked from this skill educator’s caseload."
          pill={<span className="year-count">{plural(educator.caseload.length, "student")}</span>}
          meta={
            educator.caseload.length
              ? `${plural(educator.caseload.length, "student")} · teaching focus`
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
                  This {isLocal ? "added" : isImported ? "imported" : "newly joined"} Skill
                  Educator has no caseload recorded yet. Nothing has been inferred from other
                  skill educators at the centre.
                </p>
                <a className="btn btn-sm" href="#/educators">
                  Back to Skill Educator directory
                </a>
              </div>
            </div>
          ) : (
            <div className="caseload-grid">
              {educator.caseload.map((item) => {
                const student = allStudents.find(
                  (entry) => entry.uid.toLowerCase() === item.studentUid.toLowerCase(),
                );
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

                    {student ? (
                      <dl className="caseload-stats">
                        <div>
                          <dt>Latest report</dt>
                          <dd>
                            {latestReportQuarter(allReports, student.uid) !== null
                              ? quarterLabel(latestReportQuarter(allReports, student.uid)!)
                              : "Not reported"}
                          </dd>
                        </div>
                        <div>
                          <dt>Enrolled</dt>
                          <dd>{formatDate(dateEnrolledOf(student))}</dd>
                        </div>
                      </dl>
                    ) : null}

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
            Caseload links point to student profiles. Each student card shows their Actual Grade
            and latest quarterly report. Unique student counts are shown; section subjects are
            listed in Focus.
          </p>
        </ProfileSection>
      </div>
    </>
  );
}

function PhoneNumbers({ educator }: { educator: Educator }) {
  if (educator.phoneNumbers.length === 0) {
    return (
      <div className="phone-list">
        <div className="phone-row phone-row--missing">
          <span className="phone-label">Phone not recorded</span>
          <span className="phone-missing">Not supplied in the imported sheet</span>
        </div>
      </div>
    );
  }
  const hasAlternate = educator.phoneNumbers.some((phone) =>
    phone.label.toLowerCase().includes("alternate"),
  );

  return (
    <div className="phone-list">
      {educator.phoneNumbers.map((phone) => (
        <div className="phone-row" key={`${phone.label}-${phone.number}`}>
          <span className="phone-label">{phone.label}</span>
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
        <Icon name="alert" size={12} /> {educator.recordType === "imported" ? "As supplied in import." : "Placeholder string only — not dialable."}
      </p>
    </div>
  );
}
