import { useEffect } from "react";
import { getStudent } from "../data/students";
import { formatAcademicYear } from "../lib/format";
import { safeFromPath, useHashRoute } from "../lib/router";
import { Icon } from "../components/Icon";
import { PageHeader, SimulatedBanner } from "../components/ui";
import { StudentOverviewSection } from "../components/StudentOverview";
import { StudentMediaSection } from "../components/StudentMediaSection";
import { StudentProgressSection } from "../components/StudentProgressSection";
import { AcademicYearsSection } from "../components/AcademicYearsSection";
import { AttendanceSection } from "../components/AttendanceSection";
import { LearningSection } from "../components/LearningSection";
import { ObservationsSection } from "../components/ObservationsSection";

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

const SECTION_JUMPS: Array<{ id: string; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "photos-videos", label: "Photos & videos" },
  { id: "marks-remarks", label: "Marks & remarks" },
  { id: "exam-performance", label: "Exams" },
  { id: "tracker", label: "Tracker" },
  { id: "academic-years", label: "Academic years" },
  { id: "attendance", label: "Attendance" },
  { id: "learning-progress", label: "Learning levels" },
  { id: "observations", label: "Observations" },
];

export function StudentProfilePage({ uid }: { uid: string }) {
  const route = useHashRoute();
  const student = getStudent(uid);

  useEffect(() => {
    const routeUid =
      route.segments[0] === "students" && route.segments[1]
        ? decodeURIComponent(route.segments[1])
        : "";
    if (routeUid.toUpperCase() !== uid.toUpperCase()) return;
    const requested = route.query.get("section");
    if (!requested || !SECTION_JUMPS.some((item) => item.id === requested)) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(requested);
      if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
    }, 90);
    return () => window.clearTimeout(timer);
  }, [route.hash, route.query, route.segments, uid]);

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
          subline={`No simulated student record matches the UID “${uid}”.`}
        />
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="search" size={24} />
            </span>
            <h2>UID not in the simulated directory</h2>
            <p>
              Check the UID and try the UID lookup again. UIDs in this prototype look like
              SPK-RB-001, and a valid UID opens the simulated student profile directly.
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
      ? "Back to educator profile"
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
        eyebrow={`Student profile · Simulated record · ${student.centreName}`}
        title={student.displayName}
        subline={
          <>
            UID <span className="mono">{student.uid}</span> · Std {student.currentStandard} ·{" "}
            {student.centreName} · Joined SparkL{" "}
            {formatAcademicYear(student.joinedAcademicYear)}
          </>
        }
        actions={
          <a className="btn" href={backHref}>
            <Icon name="arrow-left" size={14} /> {backLabel}
          </a>
        }
      />

      <SimulatedBanner>
        Simulated student record — started-school year, current stage, marks, remarks, exams and
        tracker entries are fictional sample data. No real child names, photos, videos, phone
        numbers or contact details are stored.
      </SimulatedBanner>

      <nav className="record-jump" aria-label="Student record sections">
        {SECTION_JUMPS.map((item) => (
          <button key={item.id} type="button" onClick={() => scrollToSection(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="profile-stack">
        <StudentOverviewSection student={student} />
        <StudentMediaSection student={student} />
        <StudentProgressSection student={student} />
        <AcademicYearsSection student={student} />
        <AttendanceSection student={student} />
        <LearningSection student={student} />
        <ObservationsSection student={student} />
      </div>
    </>
  );
}
