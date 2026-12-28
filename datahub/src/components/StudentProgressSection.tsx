import { useMemo, useState } from "react";
import { PROFILE_ASSUMPTIONS, SUBJECT_IDS } from "../data/students";
import type { Student, TestRecord } from "../types";
import { useAcademicYears } from "../lib/dataStore";
import {
  formatAcademicYear,
  formatDate,
  formatDateRange,
  formatWeekday,
  plural,
} from "../lib/format";
import {
  fullRangeForStudent,
  isValidDateRange,
  sortTrackerNewestFirst,
  testInPeriod,
  testsInRange,
  trackerInPeriod,
  trackerInRange,
} from "../lib/progress";
import { Icon } from "./Icon";
import { ProfileSection } from "./ProfileSection";

const QUARTER_OPTIONS = [1, 2, 3, 4];

export function StudentProgressSection({
  student,
  openSections,
  onToggle,
}: {
  student: Student;
  openSections: Record<string, boolean>;
  onToggle: (id: "tests" | "tracker") => void;
}) {
  const academicYears = useAcademicYears();
  const fullRange = useMemo(() => fullRangeForStudent(student), [student]);
  const [start, setStart] = useState(fullRange.start);
  const [end, setEnd] = useState(fullRange.end);
  const [academicYear, setAcademicYear] = useState("all");
  const [quarter, setQuarter] = useState("all");
  const [showAllTracker, setShowAllTracker] = useState(false);

  const validRange = isValidDateRange(start, end);
  const rangeText = validRange ? formatDateRange(start, end) : "the selected dates";
  const periodBits = [
    academicYear !== "all" ? `Academic year ${formatAcademicYear(academicYear)}` : null,
    quarter !== "all" ? `Quarter ${quarter}` : null,
  ].filter(Boolean);
  const periodText = periodBits.length ? ` · ${periodBits.join(" · ")}` : "";
  const hasNarrowed =
    start !== fullRange.start ||
    end !== fullRange.end ||
    academicYear !== "all" ||
    quarter !== "all";

  const rangedTests = useMemo(
    () =>
      testsInRange(student.tests, start, end)
        .filter((test) => testInPeriod(test, academicYear, quarter))
        .sort((a, b) => {
          if (a.academicYear !== b.academicYear) {
            return b.academicYear.localeCompare(a.academicYear);
          }
          if (a.quarter !== b.quarter) return a.quarter - b.quarter;
          return a.id.localeCompare(b.id);
        }),
    [student.tests, start, end, academicYear, quarter],
  );
  const testsByYear = useMemo(() => {
    const groups = new Map<string, TestRecord[]>();
    for (const test of rangedTests) {
      const existing = groups.get(test.academicYear);
      if (existing) existing.push(test);
      else groups.set(test.academicYear, [test]);
    }
    return [...groups.entries()];
  }, [rangedTests]);
  const rangedTracker = useMemo(
    () =>
      sortTrackerNewestFirst(
        trackerInRange(student.trackerEntries, start, end).filter((entry) =>
          trackerInPeriod(entry, academicYear, quarter),
        ),
      ),
    [student.trackerEntries, start, end, academicYear, quarter],
  );

  const resetRange = () => {
    setStart(fullRange.start);
    setEnd(fullRange.end);
    setAcademicYear("all");
    setQuarter("all");
  };

  const rangeSummary = !validRange
    ? "Check the date range: the beginning date must be on or before the ending date."
    : `${rangeText}${periodText} · ${rangedTests.length} of ${plural(student.tests.length, "test")} and ${rangedTracker.length} of ${plural(student.trackerEntries.length, "tracker remark")} in range.`;

  const noRangeState = (label: string) => (
    <div className="task3-empty" role="status">
      <span className="empty-mark">
        <Icon name="alert" size={20} />
      </span>
      <div>
        <h3>Date range needs checking</h3>
        <p>
          Fix the dates in the Progress date range above or reset to the full range to see {label}.
        </p>
        <button type="button" className="btn btn-sm" onClick={resetRange}>
          Reset filters
        </button>
      </div>
    </div>
  );

  const visibleTracker = showAllTracker ? rangedTracker : rangedTracker.slice(0, 3);

  return (
    <>
      <section
        id="progress-range"
        className="panel profile-panel range-panel range-panel--compact"
        aria-labelledby="progress-range-title"
      >
        <div className="range-layout">
          <div className="range-copy">
            <p className="section-kicker">Progress</p>
            <h2 id="progress-range-title">Progress date range</h2>
            <p className="section-sub">
              Filter tests and date-wise remarks by dates, academic year and quarter. View only.
            </p>
          </div>

          <div className="range-controls" role="group" aria-label="Progress filters">
            <label className="field range-field">
              <span>Beginning date</span>
              <input
                id="progress-start"
                className="input"
                type="date"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                aria-label="Progress beginning date"
              />
            </label>
            <label className="field range-field">
              <span>Ending date</span>
              <input
                id="progress-end"
                className="input"
                type="date"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                aria-label="Progress ending date"
              />
            </label>
            <label className="field range-field">
              <span>Academic year</span>
              <select
                className="select"
                value={academicYear}
                onChange={(event) => setAcademicYear(event.target.value)}
                aria-label="Progress academic year"
              >
                <option value="all">All academic years</option>
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    Academic year {formatAcademicYear(year)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field range-field">
              <span>Quarter</span>
              <select
                className="select"
                value={quarter}
                onChange={(event) => setQuarter(event.target.value)}
                aria-label="Progress quarter"
              >
                <option value="all">All quarters</option>
                {QUARTER_OPTIONS.map((item) => (
                  <option key={item} value={String(item)}>
                    Quarter {item}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn range-reset"
              onClick={resetRange}
              disabled={!hasNarrowed && validRange}
            >
              <Icon name="refresh" size={14} /> Reset
            </button>
          </div>
        </div>

        <p
          className={`range-summary ${validRange ? "" : "range-summary--error"}`}
          id="range-summary"
          role={validRange ? "status" : "alert"}
        >
          <Icon name={validRange ? "calendar" : "alert"} size={14} />
          <span>{rangeSummary}</span>
        </p>
      </section>

      <ProfileSection
        id="tests"
        kicker="Progress · Tests"
        title="Tests"
        sub="Grouped by academic year; within each year, Test 1 to Test 4 are shown in quarter order. Open a test to see the overall score and remark."
        meta={
          validRange
            ? `${rangedTests.length} of ${plural(student.tests.length, "test")} in range · ${rangeText}${periodText}`
            : "Fix the progress date range to view tests"
        }
        open={openSections.tests}
        onToggle={() => onToggle("tests")}
        className="exam-panel"
      >
        {!validRange ? (
          noRangeState("tests")
        ) : student.tests.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="book" size={20} />
            </span>
            <div>
              <h3>No tests recorded yet</h3>
              <p>
                No tests are stored for {student.displayName}. Nothing has been inferred from
                current marks or other records.
              </p>
            </div>
          </div>
        ) : rangedTests.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="calendar" size={20} />
            </span>
            <div>
              <h3>No tests in the selected range</h3>
              <p>
                No test dates match {rangeText}
                {periodText}. Change the filters or reset to see all {student.tests.length} tests
                on file.
              </p>
              <button type="button" className="btn btn-sm" onClick={resetRange}>
                Reset filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="test-year-groups">
              {testsByYear.map(([year, tests], yearIndex) => (
                <section
                  className="test-year-group"
                  key={year}
                  aria-labelledby={`tests-year-${year}`}
                >
                  <div className="test-year-head">
                    <h3 id={`tests-year-${year}`}>Academic year {formatAcademicYear(year)}</h3>
                    <span className="year-count">
                      {plural(tests.length, "test")} · Quarter 1–4
                    </span>
                  </div>
                  <div className="exam-list exam-list--accordion">
                    {tests.map((test, index) => (
                      <TestCard
                        key={test.id}
                        test={test}
                        defaultOpen={yearIndex === 0 && index === 0}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <p className="panel-footnote">
              {PROFILE_ASSUMPTIONS.progressDateRange} {PROFILE_ASSUMPTIONS.exams}
            </p>
          </>
        )}
      </ProfileSection>

      <ProfileSection
        id="tracker"
        kicker="Progress · Date-wise remarks"
        title="Date-wise tracker remarks"
        sub="Dated remarks from Project SparkL’s tracker, filtered by the same dates, academic year and quarter."
        meta={
          validRange
            ? `${rangedTracker.length} of ${plural(student.trackerEntries.length, "remark")} in range · ${rangeText}${periodText}`
            : "Fix the progress date range to view remarks"
        }
        open={openSections.tracker}
        onToggle={() => onToggle("tracker")}
        className="tracker-panel"
      >
        {!validRange ? (
          noRangeState("date-wise remarks")
        ) : student.trackerEntries.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="calendar" size={20} />
            </span>
            <div>
              <h3>No tracker remarks recorded yet</h3>
              <p>
                No tracker data is stored for {student.displayName}. In production this section is
                intended to receive dated remarks once a tracker is connected.
              </p>
            </div>
          </div>
        ) : rangedTracker.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="calendar" size={20} />
            </span>
            <div>
              <h3>No tracker remarks in the selected range</h3>
              <p>
                No tracker rows match {rangeText}
                {periodText}. Change the filters or reset to see all{" "}
                {student.trackerEntries.length} remarks on file.
              </p>
              <button type="button" className="btn btn-sm" onClick={resetRange}>
                Reset filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <ol className="tracker-list">
              {visibleTracker.map((entry) => (
                <li className="tracker-item" key={entry.id}>
                  <time className="tracker-date" dateTime={entry.date}>
                    <strong>{formatDate(entry.date)}</strong>
                    <span>{formatWeekday(entry.date)}</span>
                  </time>
                  <div className="tracker-body">
                    <div className="tracker-head">
                      <span className="tracker-focus">{entry.focus}</span>
                    </div>
                    <p>{entry.remark}</p>
                    <span className="tracker-source">Source: {entry.source}</span>
                  </div>
                </li>
              ))}
            </ol>
            {rangedTracker.length > 3 ? (
              <button
                type="button"
                className="btn btn-sm profile-show-more"
                onClick={() => setShowAllTracker((current) => !current)}
                aria-expanded={showAllTracker}
              >
                {showAllTracker
                  ? "Show fewer remarks"
                  : `Show all ${rangedTracker.length} remarks`}
                <Icon name={showAllTracker ? "chevron-down" : "chevron-right"} size={14} />
              </button>
            ) : null}
            <p className="panel-footnote">{PROFILE_ASSUMPTIONS.tracker}</p>
          </>
        )}
      </ProfileSection>
    </>
  );
}

function TestCard({ test, defaultOpen }: { test: TestRecord; defaultOpen?: boolean }) {
  return (
    <details className="exam-card exam-card--details" open={defaultOpen || undefined}>
      <summary className="exam-summary">
        <div className="exam-summary-main">
          <span className="exam-summary-title">{test.testName}</span>
          <span className="exam-meta">
            <Icon name="calendar" size={12} /> {formatDate(test.testDate)} · Quarter {test.quarter}
          </span>
        </div>
        <div className="exam-summary-side">
          <span className="exam-overall-value">
            {test.overallPercent === null ? (
              "—"
            ) : (
              <strong>{test.overallPercent}%</strong>
            )}
          </span>
          <span className="exam-overall-sub">
            {test.recordedSubjects} of {SUBJECT_IDS.length} subjects recorded
          </span>
          <span className="exam-summary-chevron" aria-hidden="true">
            <Icon name="chevron-down" size={16} />
          </span>
        </div>
      </summary>

      <div className="exam-details-body">
        <p className="exam-overall-remark">
          <strong>Test remark:</strong> {test.remark}
        </p>
      </div>
    </details>
  );
}
