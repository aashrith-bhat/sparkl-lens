import type { Student } from "../types";
import { formatDate } from "../lib/format";
import { observationCategoryLabel, sortObservations } from "../lib/observations";
import { Icon } from "./Icon";
import { ProfileSection } from "./ProfileSection";

export function ObservationsSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const allObservations = sortObservations(student.observations ?? []);
  const count = allObservations.length;

  return (
    <ProfileSection
      id="observations"
      kicker="Observations"
      title="Recorded observations"
      sub="Read-only observations recorded for this child. New observations cannot be added from the student profile."
      pill={<span className="year-count">{count}</span>}
      meta={`${count} recorded ${count === 1 ? "observation" : "observations"} · view only`}
      open={open}
      onToggle={onToggle}
      className="observations-panel"
    >
      {count ? (
        <div className="observation-list">
          {allObservations.map((observation) => (
            <article
              className="observation-item"
              key={observation.id}
              data-category={observation.category}
            >
              <div className="observation-meta">
                <span className={`category-pill category-pill--${observation.category}`}>
                  {observationCategoryLabel(observation.category)}
                </span>
                <time dateTime={observation.date}>{formatDate(observation.date)}</time>
              </div>
              <p>{observation.note}</p>
              <span className="source-foot">
                {observation.recordedBy ?? "Skill Educator"}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="book" size={20} />
          </span>
          <div>
            <h3>No observations recorded</h3>
            <p>
              No observations are stored for {student.displayName}. Observations are view-only here;
              there is no option to add a new observation from the student profile.
            </p>
          </div>
        </div>
      )}

      <p className="task3-footnote">
        Observations are view-only in this workspace. New observations are not added from the
        student profile.
      </p>
    </ProfileSection>
  );
}
