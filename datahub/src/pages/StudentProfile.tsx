import { useEffect, useState } from "react";
import { formatAcademicYear, formatDate } from "../lib/format";
import { actualGradeOf, dateEnrolledOf } from "../lib/reports";
import { useAllStudents } from "../lib/dataStore";
import { safeFromPath, useHashRoute } from "../lib/router";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";
import { StudentOverviewSection, StudentMarksSection } from "../components/StudentOverview";
import {
  StudentQuarterlyReportsSection,
  StudentRemarksSection,
} from "../components/StudentQuarterlyReports";
import { StudentMediaSection } from "../components/StudentMediaSection";
import { StudentProgressSection } from "../components/StudentProgressSection";
import { AcademicYearsSection } from "../components/AcademicYearsSection";

const COLLAPSIBLE_IDS = [
  "quarterly-reports",
  "remarks",
  "marks-remarks",
  "tests",
  "tracker",
  "academic-years",
  "photos-videos",
] as const;

type CollapsibleId = (typeof COLLAPSIBLE_IDS)[number];

const INITIAL_OPEN: Record<CollapsibleId, boolean> = {
  "quarterly-reports": true,
  remarks: true,
  "marks-remarks": true,
  tests: false,
  tracker: false,
  "academic-years": false,
  "photos-videos": true,
};

const IMPORTED_SECTION_JUMPS: Array<{ id: string; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "quarterly-reports", label: "Quarterly reports" },
  { id: "remarks", label: "Remarks" },
  { id: "photos-videos", label: "Photos & videos" },
];

const LEGACY_SECTION_JUMPS: Array<{ id: string; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "marks-remarks", label: "Marks & remarks" },
  { id: "progress-range", label: "Progress" },
  { id: "tests", label: "Tests" },
  { id: "tracker", label: "Date-wise remarks" },
  { id: "academic-years", label: "Academic years" },
  { id: "photos-videos", label: "Photos & videos" },
];

function isCollapsibleId(value: string): value is CollapsibleId {
  return (COLLAPSIBLE_IDS as readonly string[]).includes(value);
}

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

export function StudentProfilePage({ uid }: { uid: string }) {
  const route = useHashRoute();
  const students = useAllStudents();
  const student = students.find(
    (item) => item.uid.toLowerCase() === uid.trim().toLowerCase(),
  );
  const [openSections, setOpenSections] = useState<Record<CollapsibleId, boolean>>(INITIAL_OPEN);
  const [activeJump, setActiveJump] = useState("overview");
  const isImported = student?.recordType === "imported";
  const jumps = isImported ? IMPORTED_SECTION_JUMPS : LEGACY_SECTION_JUMPS;

  const toggleSection = (id: CollapsibleId) => {
    setOpenSections((current) => ({ ...current, [id]: !current[id] }));
  };

  const jumpTo = (id: string) => {
    setActiveJump(id);
    if (isCollapsibleId(id)) {
      setOpenSections((current) => (current[id] ? current : { ...current, [id]: true }));
      window.setTimeout(() => scrollToSection(id), 60);
    } else {
      scrollToSection(id);
    }
  };

  useEffect(() => {
    const routeUid =
      route.segments[0] === "students" && route.segments[1]
        ? decodeURIComponent(route.segments[1])
        : "";
    if (routeUid.toUpperCase() !== uid.toUpperCase()) return;
    const requested = route.query.get("section");
    if (!requested || !jumps.some((item) => item.id === requested)) return;
    if (isCollapsibleId(requested)) {
      setOpenSections((current) => (current[requested] ? current : { ...current, [requested]: true }));
    }
    setActiveJump(requested);
    const timer = window.setTimeout(() => scrollToSection(requested), 120);
    return () => window.clearTimeout(timer);
  }, [route.hash, route.query, route.segments, uid, jumps]);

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

  if (!student) {
    return (
      <>
        <div className="crumb">
          <a href="#/students">Directory</a>
          <span aria-hidden="true">/</span>
          <span>{uid}</span>
        </div>
        <PageHeader
          title="Student not found"
          subline={`No student record matches the UID “${uid}”.`}
        />
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="search" size={24} />
            </span>
            <h2>UID not in the directory</h2>
            <p>
              Check the UID and try the UID lookup again. NGO UIDs in this workspace look like
              SPK-SH-001, and a valid UID opens the student profile directly.
            </p>
            <div className="empty-actions">
              <a className="btn btn-primary" href="#/students">
                <Icon name="arrow-left" size={14} /> Back to UID lookup
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  const from = safeFromPath(route.query.get("from"));
  const backHref = from ? `#${from}` : "#/students";
  const backLabel = from?.startsWith("/centres/")
    ? "Back to centre profile"
    : from?.startsWith("/educators/")
      ? "Back to skill educator profile"
      : from && (from.includes("q=") || from.includes("centre="))
        ? "Back to results"
        : "Back to directory";

  return (
    <>
      <div className="crumb">
        <a href="#/students">Directory</a>
        <span aria-hidden="true">/</span>
        <span>{student.uid}</span>
      </div>

      <PageHeader
        eyebrow={`Student profile · ${student.centreName}`}
        title={student.displayName}
        subline={
          <>
            UID <span className="mono">{student.uid}</span> | Actual Grade {actualGradeOf(student)} |{" "}
            {student.centreName} | Enrolled {formatDate(dateEnrolledOf(student))}
          </>
        }
        actions={
          <a className="btn" href={backHref}>
            <Icon name="arrow-left" size={14} /> {backLabel}
          </a>
        }
      />

      <nav className="record-jump" aria-label="Student record sections">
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
        <StudentOverviewSection student={student} />

        <div className="profile-section-bar">
          <span>Profile sections</span>
          <span className="profile-section-bar-hint">Tap Show / Hide to open a section</span>
        </div>

        {isImported ? (
          <>
            <StudentQuarterlyReportsSection
              student={student}
              open={openSections["quarterly-reports"]}
              onToggle={() => toggleSection("quarterly-reports")}
            />
            <StudentRemarksSection
              student={student}
              open={openSections.remarks}
              onToggle={() => toggleSection("remarks")}
            />
          </>
        ) : (
          <>
            <StudentMarksSection
              student={student}
              open={openSections["marks-remarks"]}
              onToggle={() => toggleSection("marks-remarks")}
            />

            <StudentProgressSection
              student={student}
              openSections={openSections}
              onToggle={toggleSection}
            />

            <AcademicYearsSection
              student={student}
              open={openSections["academic-years"]}
              onToggle={() => toggleSection("academic-years")}
            />
          </>
        )}
        <StudentMediaSection
          student={student}
          open={openSections["photos-videos"]}
          onToggle={() => toggleSection("photos-videos")}
        />
      </div>
    </>
  );
}
