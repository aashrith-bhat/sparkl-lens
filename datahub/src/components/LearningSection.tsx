import { useState } from "react";
import {
  ACADEMIC_YEARS,
  SUBJECT_IDS,
  TASK3_ASSUMPTIONS,
  getLadder,
} from "../data/students";
import type { DatedLevel, Student, SubjectId } from "../types";
import { formatAcademicYear, formatDate, formatDateRange } from "../lib/format";
import { Icon } from "./Icon";
import { ProfileSection } from "./ProfileSection";

export function LearningSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const defaultYear = ACADEMIC_YEARS[0] ?? "2025-26";
  const [year, setYear] = useState(defaultYear);
  const progress = student.learningProgress.find((item) => item.academicYear === year);
  const academicRecord = student.academicRecords.find((item) => item.academicYear === year);

  const yearsWithProgress = ACADEMIC_YEARS.filter((item) =>
    student.learningProgress.some((progressItem) => progressItem.academicYear === item),
  );
  const otherYear = yearsWithProgress.find((item) => item !== year);
  const yearLabel = formatAcademicYear(year);

  return (
    <ProfileSection
      id="learning-progress"
      kicker="Earlier records · Learning levels"
      title="Starting/ending levels and periodic assessments"
      sub="Kannada, English and Maths are shown separately. Sample levels and periodic results; no skill grade is calculated here."
      pill={<span className="sample-pill">Simulated sample</span>}
      meta={`${yearsWithProgress.length} ${
        yearsWithProgress.length === 1 ? "year" : "years"
      } with learning-progress records · starting/ending levels + periodic assessments`}
      open={open}
      onToggle={onToggle}
      className="learning-panel"
    >
      <div className="task3-controls">
        <label className="compact-field">
          <span>Academic year</span>
          <select
            className="select"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            aria-label="Learning progress academic year"
          >
            {ACADEMIC_YEARS.map((item) => (
              <option key={item} value={item}>
                Academic year {formatAcademicYear(item)}
                {student.learningProgress.some((entry) => entry.academicYear === item)
                  ? ""
                  : " · no progress record"}
              </option>
            ))}
          </select>
        </label>
        <p className="year-context-line">
          <span>
            Viewing <strong>Academic year {yearLabel}</strong>
          </span>
          <span>
            School standard:{" "}
            {academicRecord ? (
              <strong>Std {academicRecord.standard}</strong>
            ) : (
              <em>not recorded for this year</em>
            )}{" "}
            <span className="muted">(school-grade context only, not a learning level)</span>
          </span>
        </p>
      </div>

      <div className="assumption-note" role="note">
        <Icon name="alert" size={15} />
        <p>
          <strong>Placeholder labels pending SparkL confirmation:</strong> level names come from the
          earlier SparkL Lens prototype, and Period 1 / Period 2 / Period 3 are sample period
          labels. They are not confirmed current SparkL assessment rules. Starting and ending
          levels and periodic results are explicit sample entries, not calculated from each other.
        </p>
      </div>

      {!progress ? (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="book" size={20} />
          </span>
          <div>
            <h3>No learning progress record for Academic year {yearLabel}</h3>
            <p>
              Starting and ending levels and periodic assessment results are not recorded for this
              academic year. Nothing has been estimated or filled in from other years.
            </p>
            {otherYear ? (
              <button type="button" className="btn btn-sm" onClick={() => setYear(otherYear)}>
                View Academic year {formatAcademicYear(otherYear)} progress
              </button>
            ) : (
              <p className="source-foot">
                No learning progress records are stored for this simulated student.
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="task3-subsection">
            <div className="task3-subsection-head">
              <h3 id="learning-levels-title">Starting and ending learning levels</h3>
              <p className="task3-subsection-note">
                Explicit sample values for Academic year {yearLabel}; shown separately from
                periodic assessment results below.
              </p>
            </div>
            <div className="level-compare-grid" aria-labelledby="learning-levels-title">
              {SUBJECT_IDS.map((subject) => (
                <SubjectLevelCard
                  key={subject}
                  subject={subject}
                  start={progress.startingLevels[subject]}
                  end={progress.endingLevels[subject]}
                />
              ))}
            </div>
          </div>

          <div className="task3-subsection">
            <div className="task3-subsection-head">
              <h3 id="periodic-assessments-title">Periodic assessment results</h3>
              <p className="task3-subsection-note">
                Each period has its own stored date and per-subject results. Period labels are
                placeholders pending confirmation.
              </p>
            </div>
            {progress.periodicAssessments.length ? (
              <div className="period-list" aria-labelledby="periodic-assessments-title">
                {progress.periodicAssessments.map((period) => (
                  <article className="period-card" key={period.periodId}>
                    <div className="period-head">
                      <div>
                        <div className="period-title">
                          <h4>{period.periodLabel}</h4>
                          <span className="placeholder-pill">Placeholder period label</span>
                        </div>
                        <p className="period-date">
                          <Icon name="calendar" size={12} /> Assessed {formatDate(period.assessedOn)}
                        </p>
                        <p className="period-window">
                          Sample window {formatDateRange(period.windowStart, period.windowEnd)}
                        </p>
                      </div>
                    </div>
                    <ul className="period-results">
                      {SUBJECT_IDS.map((subject) => {
                        const result = period.results[subject];
                        return (
                          <li className="period-result" key={subject}>
                            <span className="period-result-label">{getLadder(subject).label}</span>
                            {result ? (
                              <strong>
                                Level {result.level} · {result.levelName}
                              </strong>
                            ) : (
                              <span className="missing-level">No record for this period</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                ))}
              </div>
            ) : (
              <p className="task3-subsection-note">
                No periodic assessment results are recorded for Academic year {yearLabel}. Nothing
                has been inferred from the starting or ending levels.
              </p>
            )}
          </div>
        </>
      )}

      <p className="task3-footnote">
        Assumption: {TASK3_ASSUMPTIONS.learningLevels} {TASK3_ASSUMPTIONS.periodicAssessments}
      </p>
    </ProfileSection>
  );
}

function SubjectLevelCard({
  subject,
  start,
  end,
}: {
  subject: SubjectId;
  start: DatedLevel | null;
  end: DatedLevel | null;
}) {
  const label = getLadder(subject).label;
  return (
    <article className="level-card">
      <div className="level-card-head">
        <h4>{label}</h4>
        <span className="task3-subsection-note">Skill level</span>
      </div>
      <div className="level-pair">
        <LevelBox label="Starting level" level={start} />
        <span className="level-arrow" aria-hidden="true">
          <Icon name="arrow-right" size={14} />
        </span>
        <LevelBox label="Ending level" level={end} />
      </div>
    </article>
  );
}

function LevelBox({ label, level }: { label: string; level: DatedLevel | null }) {
  return (
    <div className="level-box">
      <span className="level-box-label">{label}</span>
      {level ? (
        <>
          <strong>
            Level {level.level} · {level.levelName}
          </strong>
          <span className="level-box-date">Recorded {formatDate(level.recordedOn)}</span>
        </>
      ) : (
        <span className="missing-level">No record</span>
      )}
    </div>
  );
}
