import { useMemo, useState } from "react";
import { PROFILE_ASSUMPTIONS, SUBJECT_IDS, getLadder } from "../data/students";
import type { ExamRecord, Student, SubjectId } from "../types";
import {
  formatAcademicYear,
  formatDate,
  formatDateRange,
  formatWeekday,
  plural,
} from "../lib/format";
import {
  allSubjectPerformance,
  examsInRange,
  fullRangeForStudent,
  isValidDateRange,
  sortExamsNewestFirst,
  sortTrackerNewestFirst,
  trackerInRange,
  type SubjectPerformanceSummary,
} from "../lib/progress";
import { Icon } from "./Icon";

function gradeTone(grade: string | null): "above" | "at" | "below" {
  if (grade === "A+" || grade === "A") return "above";
  if (grade === "B") return "at";
  return "below";
}

export function StudentProgressSection({ student }: { student: Student }) {
  const fullRange = useMemo(() => fullRangeForStudent(student), [student]);
  const [start, setStart] = useState(fullRange.start);
  const [end, setEnd] = useState(fullRange.end);

  const validRange = isValidDateRange(start, end);
  const rangeText = validRange ? formatDateRange(start, end) : "the selected dates";
  const hasNarrowed = start !== fullRange.start || end !== fullRange.end;

  const rangedExams = useMemo(
    () => sortExamsNewestFirst(examsInRange(student.exams, start, end)),
    [student.exams, start, end],
  );
  const performance = useMemo(() => allSubjectPerformance(rangedExams), [rangedExams]);
  const rangedTracker = useMemo(
    () => sortTrackerNewestFirst(trackerInRange(student.trackerEntries, start, end)),
    [student.trackerEntries, start, end],
  );

  const resetRange = () => {
    setStart(fullRange.start);
    setEnd(fullRange.end);
  };

  const rangeSummary = !validRange
    ? "Check the date range: choose a beginning date and an end date, with the beginning on or before the end."
    : `Showing progress from ${rangeText}. ${rangedExams.length} of ${plural(student.exams.length, "exam")} and ${rangedTracker.length} of ${plural(student.trackerEntries.length, "tracker remark")} fall in this range.`;

  return (
    <>
      <section
        id="progress-range"
        className="panel profile-panel range-panel"
        aria-labelledby="progress-range-title"
      >
        <div className="range-layout">
          <div className="range-copy">
            <p className="section-kicker">Examiner / admin control</p>
            <h2 id="progress-range-title">Progress date range</h2>
            <p className="section-sub">
              Set the beginning and end dates to filter the exam subject performance and tracker
              remarks below. This changes the view only — it does not edit any record.
            </p>
          </div>

          <div className="range-controls" role="group" aria-label="Progress date range controls">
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
              <span>End date</span>
              <input
                id="progress-end"
                className="input"
                type="date"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                aria-label="Progress end date"
              />
            </label>
            <button
              type="button"
              className="btn range-reset"
              onClick={resetRange}
              disabled={!hasNarrowed && validRange}
            >
              <Icon name="refresh" size={14} /> Reset to full range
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

      <section
        id="exam-performance"
        className="panel profile-panel exam-panel"
        aria-labelledby="exam-title"
      >
        <div className="section-head">
          <div>
            <p className="section-kicker">Recent exam performance</p>
            <h2 id="exam-title">Subject performance across all exams</h2>
            <p className="section-sub">
              All simulated exams for this student, filtered by the progress date range. Compare
              recent subject performance, then open each exam below for marks and remarks.
            </p>
          </div>
          <span className="sample-pill">Simulated exams</span>
        </div>

        <p className="range-applied">
          <Icon name="calendar" size={13} />
          {validRange ? (
            <span>
              Progress date range: <strong>{rangeText}</strong>
            </span>
          ) : (
            <span>Waiting for a valid date range above.</span>
          )}
        </p>

        {!validRange ? (
          <div className="task3-empty" role="status">
            <span className="empty-mark">
              <Icon name="alert" size={20} />
            </span>
            <div>
              <h3>Date range needs checking</h3>
              <p>
                The beginning date must be on or before the end date. Correct the dates above or
                reset to the full range to see exam performance.
              </p>
              <button type="button" className="btn btn-sm" onClick={resetRange}>
                Reset to full range
              </button>
            </div>
          </div>
        ) : student.exams.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="book" size={20} />
            </span>
            <div>
              <h3>No exam results recorded yet</h3>
              <p>
                No simulated exams are stored for {student.displayName}. Nothing has been inferred
                from current marks or other records.
              </p>
            </div>
          </div>
        ) : rangedExams.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="calendar" size={20} />
            </span>
            <div>
              <h3>No exams in the selected range</h3>
              <p>
                No sample exam dates fall between {rangeText}. Change the dates above or reset to
                see all {student.exams.length} exams on file.
              </p>
              <button type="button" className="btn btn-sm" onClick={resetRange}>
                Reset to full range
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="task3-subsection exam-perf-block">
              <div className="task3-subsection-head">
                <h3 id="subject-performance-title">Subject performance in this range</h3>
                <p className="task3-subsection-note">
                  Latest score, range average, best result and every recorded subject score.
                  Missing results are skipped, never estimated.
                </p>
              </div>
              <div className="subject-performance-grid" aria-labelledby="subject-performance-title">
                {performance.map((summary) => (
                  <PerformanceCard key={summary.subject} summary={summary} />
                ))}
              </div>
            </div>

            <div className="task3-subsection">
              <div className="task3-subsection-head">
                <h3>All exams in this range</h3>
                <p className="task3-subsection-note">
                  {rangedExams.length} of {student.exams.length}{" "}
                  {plural(student.exams.length, "exam")} shown · newest first
                </p>
              </div>
              <div className="exam-list">
                {rangedExams.map((exam) => (
                  <ExamCard key={exam.id} exam={exam} />
                ))}
              </div>
            </div>
          </>
        )}

        <p className="panel-footnote">
          {PROFILE_ASSUMPTIONS.exams} {PROFILE_ASSUMPTIONS.progressDateRange} Range average and
          change are simple summaries of the recorded marks shown and are not skill grades.
        </p>
      </section>

      <section
        id="tracker"
        className="panel profile-panel tracker-panel"
        aria-labelledby="tracker-title"
      >
        <div className="section-head">
          <div>
            <p className="section-kicker">Tracker</p>
            <h2 id="tracker-title">Date-wise tracker remarks</h2>
            <p className="section-sub">
              Dated remarks from SparkL’s tracker will appear here. Sample entries below are
              simulated placeholders; no live tracker connection exists in this prototype.
            </p>
          </div>
          <span className="sample-pill">Simulated tracker sample</span>
        </div>

        <p className="range-applied">
          <Icon name="calendar" size={13} />
          {validRange ? (
            <span>
              Filtered to progress date range: <strong>{rangeText}</strong>
            </span>
          ) : (
            <span>Waiting for a valid date range above.</span>
          )}
        </p>

        {!validRange ? (
          <div className="task3-empty" role="status">
            <span className="empty-mark">
              <Icon name="alert" size={20} />
            </span>
            <div>
              <h3>Date range needs checking</h3>
              <p>
                The beginning date must be on or before the end date. Correct the dates in the
                progress date range panel or reset to the full range.
              </p>
              <button type="button" className="btn btn-sm" onClick={resetRange}>
                Reset to full range
              </button>
            </div>
          </div>
        ) : student.trackerEntries.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="calendar" size={20} />
            </span>
            <div>
              <h3>No tracker remarks recorded yet</h3>
              <p>
                No simulated tracker data is stored for {student.displayName}. In production this
                section is intended to receive dated remarks from SparkL’s tracker once connected.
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
                No simulated tracker rows fall between {rangeText}. Change the dates above or reset
                to see all {student.trackerEntries.length} tracker remarks on file.
              </p>
              <button type="button" className="btn btn-sm" onClick={resetRange}>
                Reset to full range
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="tracker-count-line" role="status">
              Showing <strong>{rangedTracker.length}</strong> of{" "}
              {student.trackerEntries.length} simulated tracker remarks in this range · newest date
              first
            </p>
            <ol className="tracker-list">
              {rangedTracker.map((entry) => (
                <li className="tracker-item" key={entry.id}>
                  <time className="tracker-date" dateTime={entry.date}>
                    <strong>{formatDate(entry.date)}</strong>
                    <span>{formatWeekday(entry.date)}</span>
                  </time>
                  <div className="tracker-body">
                    <div className="tracker-head">
                      <span className="tracker-focus">{entry.focus}</span>
                      <span className="sample-pill">Simulated tracker</span>
                    </div>
                    <p>{entry.remark}</p>
                    <span className="tracker-source">Source: {entry.source}</span>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}

        <p className="panel-footnote">{PROFILE_ASSUMPTIONS.tracker}</p>
      </section>
    </>
  );
}

function PerformanceCard({ summary }: { summary: SubjectPerformanceSummary }) {
  const {
    subject,
    label,
    entries,
    latest,
    change,
    averagePercent,
    bestPercent,
    missingCount,
  } = summary;

  const changeLabel =
    change === null
      ? entries.length > 1
        ? "No earlier recorded result to compare"
        : "First recorded result in this range"
      : change === 0
        ? "No change from previous result"
        : `${change > 0 ? "▲" : "▼"} ${Math.abs(change)} pts vs previous result`;

  return (
    <article className="performance-card" data-subject={subject}>
      <div className="performance-card-head">
        <h4>{label}</h4>
        <span className="performance-count">
          {entries.length} recorded {entries.length === 1 ? "result" : "results"}
        </span>
      </div>

      {!latest ? (
        <div className="performance-empty">
          <p>
            No {getLadder(subject).label} result is recorded in the selected range
            {missingCount ? ` (${missingCount} ${missingCount === 1 ? "exam has" : "exams have"} no ${getLadder(subject).label} result)` : ""}.
          </p>
          <span>Nothing has been estimated.</span>
        </div>
      ) : (
        <>
          <div className="performance-top">
            <div>
              <span className="performance-latest-label">
                Latest · {latest.examName} · {formatDate(latest.examDate)}
              </span>
              <span className="performance-score">
                <strong>{latest.marksObtained}</strong>
                <span>/ {latest.maxMarks}</span>
              </span>
            </div>
            <div className="performance-side">
              {latest.grade ? (
                <span className={`grade-pill grade-pill--${gradeTone(latest.grade)}`}>
                  Grade {latest.grade}
                </span>
              ) : null}
              <span className={`performance-change ${change !== null && change < 0 ? "is-down" : ""}`}>
                {changeLabel}
              </span>
            </div>
          </div>

          <dl className="performance-facts">
            <div>
              <dt>Range average</dt>
              <dd>{averagePercent === null ? "—" : `${averagePercent}%`}</dd>
            </div>
            <div>
              <dt>Best in range</dt>
              <dd>{bestPercent === null ? "—" : `${bestPercent}%`}</dd>
            </div>
            <div>
              <dt>Missing results</dt>
              <dd>{missingCount ? `${missingCount} not recorded` : "None"}</dd>
            </div>
          </dl>

          <div
            className="performance-history"
            role="list"
            aria-label={`${label} recorded results in this range, oldest first`}
          >
            {entries.map((entry) => (
              <div className="performance-row" role="listitem" key={entry.examId}>
                <span className="performance-row-copy">
                  <strong>{entry.examName}</strong>
                  <span>{formatDate(entry.examDate)}</span>
                </span>
                <span className="performance-row-score">
                  <strong>{entry.marksObtained}</strong>/{entry.maxMarks}{" "}
                  <em>{entry.grade ?? "—"}</em>
                </span>
                <span className="performance-row-track" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, entry.percent)}%` }} />
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </article>
  );
}

function ExamCard({ exam }: { exam: ExamRecord }) {
  const missingSubjects = SUBJECT_IDS.filter((subject) => !exam.results[subject]).map(
    (subject) => getLadder(subject).label,
  );

  return (
    <article className="exam-card">
      <div className="exam-head">
        <div>
          <div className="exam-title-row">
            <h4>{exam.examName}</h4>
            <span className="sim-chip">Simulated exam</span>
          </div>
          <p className="exam-meta">
            <Icon name="calendar" size={12} /> {formatDate(exam.examDate)} · Academic year{" "}
            {formatAcademicYear(exam.academicYear)} · {exam.examType}
          </p>
        </div>
        <div className="exam-overall">
          <span className="exam-overall-label">
            {exam.recordedSubjects === SUBJECT_IDS.length
              ? "Overall"
              : "Overall · recorded subjects"}
          </span>
          <span className="exam-overall-value">
            {exam.overallPercent === null ? (
              "—"
            ) : (
              <>
                <strong>{exam.overallPercent}%</strong>
                {exam.overallGrade ? (
                  <span className={`grade-pill grade-pill--${gradeTone(exam.overallGrade)}`}>
                    Grade {exam.overallGrade}
                  </span>
                ) : null}
              </>
            )}
          </span>
          <span className="exam-overall-sub">
            {exam.recordedSubjects} of {SUBJECT_IDS.length} subjects recorded
          </span>
        </div>
      </div>

      {missingSubjects.length ? (
        <p className="exam-missing-line">
          <Icon name="alert" size={12} /> No result recorded for{" "}
          {missingSubjects.join(", ")} in this exam. Missing results are not included in the
          overall percentage.
        </p>
      ) : null}

      <div className="exam-subject-grid">
        {SUBJECT_IDS.map((subject) => (
          <ExamSubject key={subject} subject={subject} exam={exam} />
        ))}
      </div>

      <p className="exam-overall-remark">
        <strong>Exam remark:</strong> {exam.remark}
      </p>
    </article>
  );
}

function ExamSubject({ subject, exam }: { subject: SubjectId; exam: ExamRecord }) {
  const result = exam.results[subject];
  const label = getLadder(subject).label;

  if (!result) {
    return (
      <div className="exam-subject exam-subject--missing">
        <div className="exam-subject-head">
          <span className="exam-subject-label">{label}</span>
          <span className="missing-mark">No result</span>
        </div>
        <p className="exam-missing">
          No {label} result recorded for this exam. Nothing has been estimated.
        </p>
      </div>
    );
  }

  return (
    <div className="exam-subject">
      <div className="exam-subject-head">
        <span className="exam-subject-label">{label}</span>
        {result.grade ? (
          <span className={`grade-pill grade-pill--${gradeTone(result.grade)}`}>
            Grade {result.grade}
          </span>
        ) : null}
      </div>
      {result.marksObtained === null ? (
        <p className="exam-missing">No {label} mark is recorded for this exam.</p>
      ) : (
        <p className="exam-mark">
          <strong>{result.marksObtained}</strong>
          <span>/ {result.maxMarks}</span>
        </p>
      )}
      <p className="exam-remark">{result.remark ?? "No remark is recorded for this subject."}</p>
    </div>
  );
}
