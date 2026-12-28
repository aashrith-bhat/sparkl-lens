import { useState, type FormEvent } from "react";
import { SUBJECT_IDS, getLadder } from "../data/students";
import { useAllCentres } from "../lib/dataStore";
import type { Educator, SubjectId } from "../types";
import { formatAcademicYear, todayInput } from "../lib/format";
import { academicYearsForJoinedOn, addLocalEducator } from "../lib/educatorStore";
import { Icon } from "./Icon";
import { Modal } from "./Modal";

export function AddEducatorDialog({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (educator: Educator) => void;
}) {
  const centres = useAllCentres();
  const [name, setName] = useState("");
  const [centreId, setCentreId] = useState(centres[0]?.id ?? "snehghar");
  const [joinedOn, setJoinedOn] = useState(todayInput());
  const [subjectIds, setSubjectIds] = useState<SubjectId[]>([]);
  const [focus, setFocus] = useState("");
  const [error, setError] = useState("");

  const toggleSubject = (subject: SubjectId) => {
    setSubjectIds((current) =>
      current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject],
    );
    if (error) setError("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const centre = centres.find((item) => item.id === centreId) ?? centres[0];
    if (!trimmedName) {
      setError("Enter the skill educator’s name.");
      return;
    }
    if (!centre) {
      setError("Choose a centre.");
      return;
    }
    if (!joinedOn) {
      setError("Choose the date they started with Project SparkL.");
      return;
    }
    if (joinedOn > todayInput()) {
      setError("The start date must be today or earlier.");
      return;
    }
    const educator = addLocalEducator({
      displayName: trimmedName,
      centreId: centre.id,
      centreName: centre.name,
      joinedOn,
      subjectIds,
      currentFocus: focus,
    });
    onAdded(educator);
  };

  const academicYears = academicYearsForJoinedOn(joinedOn);

  return (
    <Modal labelledBy="add-educator-title" onClose={onClose} size="lg" className="add-educator-modal">
      <div className="add-educator-head">
        <p className="section-kicker">Skill Educators · Add profile</p>
        <h2 id="add-educator-title">Add a new skill educator</h2>
        <p className="section-sub">
          Create a local profile for an educator joining a Project SparkL centre.
        </p>
      </div>

      <form className="add-educator-form" onSubmit={submit} noValidate>
        <div className="add-educator-grid">
          <label className="field">
            <span>Full name</span>
            <input
              className="input"
              id="new-educator-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Meera Krishnan"
              autoComplete="off"
              autoFocus
              data-autofocus
            />
          </label>
          <label className="field">
            <span>Centre</span>
            <select
              className="select"
              id="new-educator-centre"
              value={centreId}
              onChange={(event) => {
                setCentreId(event.target.value);
                if (error) setError("");
              }}
            >
              {centres.map((centre) => (
                <option key={centre.id} value={centre.id}>
                  {centre.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Started with Project SparkL</span>
            <input
              className="input"
              id="new-educator-joined"
              type="date"
              value={joinedOn}
              max={todayInput()}
              onChange={(event) => {
                setJoinedOn(event.target.value);
                if (error) setError("");
              }}
            />
          </label>
          <div className="field add-educator-subjects">
            <span>Subjects</span>
            <div className="subject-check-list" role="group" aria-label="Subjects taught">
              {SUBJECT_IDS.map((subject) => {
                const checked = subjectIds.includes(subject);
                return (
                  <label
                    key={subject}
                    className={`subject-check${checked ? " is-selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSubject(subject)}
                    />
                    <span>{getLadder(subject).label}</span>
                  </label>
                );
              })}
            </div>
          </div>
          <label className="field field--full">
            <span>Current focus (optional)</span>
            <input
              className="input"
              id="new-educator-focus"
              value={focus}
              onChange={(event) => setFocus(event.target.value)}
              placeholder="e.g. Early literacy and picture-card routines"
              maxLength={120}
              autoComplete="off"
            />
          </label>
        </div>

        <p className="add-educator-years">
          Academic years: {academicYears.map(formatAcademicYear).join(", ")}
        </p>

        <div className="add-educator-note" role="note">
          <Icon name="alert" size={14} />
          <span>
            <strong>Saved in this browser only.</strong> The new educator gets the next Skill Educator ID
            and a placeholder phone number. No real staff data is uploaded.
          </span>
        </div>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="add-educator-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <Icon name="plus" size={14} /> Add skill educator
          </button>
        </div>
      </form>
    </Modal>
  );
}
