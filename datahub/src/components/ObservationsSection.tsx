import { useState, type FormEvent } from "react";
import { OBSERVATION_CATEGORIES, TASK3_ASSUMPTIONS } from "../data/students";
import type { Observation, ObservationCategoryId, Student } from "../types";
import { formatDate, todayInput } from "../lib/format";
import {
  loadLocalObservations,
  observationCategoryLabel,
  saveLocalObservation,
  sortObservations,
} from "../lib/observations";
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
  const [localObservations, setLocalObservations] = useState<Observation[]>(() =>
    loadLocalObservations(student.uid),
  );
  const [category, setCategory] = useState<ObservationCategoryId>(
    OBSERVATION_CATEGORIES[0]?.id ?? "general-development",
  );
  const [date, setDate] = useState(todayInput());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  const allObservations = sortObservations([
    ...student.observations.map((observation) => ({ ...observation, isLocal: false })),
    ...localObservations,
  ]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = note.trim();
    const validCategory = OBSERVATION_CATEGORIES.some((item) => item.id === category);
    if (!validCategory) {
      setError("Choose an observation category.");
      setSavedMessage("");
      return;
    }
    if (!date) {
      setError("Choose a date for the observation.");
      setSavedMessage("");
      return;
    }
    if (date > todayInput()) {
      setError("Choose a date that is today or earlier.");
      setSavedMessage("");
      return;
    }
    if (!trimmed) {
      setError("Write a short observation note before saving.");
      setSavedMessage("");
      return;
    }
    try {
      const saved = saveLocalObservation(student.uid, {
        date,
        category,
        note: trimmed,
      });
      setLocalObservations((current) => sortObservations([...current, saved]));
      setNote("");
      setError("");
      setSavedMessage(
        `Observation saved for ${formatDate(date)} · ${observationCategoryLabel(category)}.`,
      );
    } catch {
      setError("Could not save the observation in this browser. Please try again.");
      setSavedMessage("");
    }
  };

  const count = allObservations.length;

  return (
    <ProfileSection
      id="observations"
      kicker="Observations"
      title="Structured observations"
      sub="Add a dated, plain-language note under one of six categories."
      pill={<span className="sample-pill">Simulated sample</span>}
      meta={`${count} recorded ${count === 1 ? "observation" : "observations"} · add a new note`}
      open={open}
      onToggle={onToggle}
      className="observations-panel"
    >
      <form className="observation-form observation-form--compact" onSubmit={submit} noValidate>
        <div className="observation-form-title">
          <h3>Add an observation</h3>
          <span className="source-foot">Saved in this browser only</span>
        </div>
        <div className="form-grid">
          <label className="field">
            <span>Category</span>
            <select
              className="select"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value as ObservationCategoryId);
                setSavedMessage("");
              }}
              aria-label="Observation category"
            >
              {OBSERVATION_CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Date</span>
            <input
              className="input"
              type="date"
              value={date}
              max={todayInput()}
              onChange={(event) => {
                setDate(event.target.value);
                setSavedMessage("");
              }}
              aria-label="Observation date"
            />
          </label>
          <label className="field field--full">
            <span>Observation note</span>
            <textarea
              className="textarea"
              rows={2}
              value={note}
              maxLength={600}
              onChange={(event) => {
                setNote(event.target.value);
                setSavedMessage("");
              }}
              placeholder="Plain-language note, for example: Uses picture cards to recall letter sounds with one prompt."
              aria-label="Observation note"
            />
          </label>
        </div>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        {savedMessage ? (
          <p className="form-success" role="status">
            {savedMessage}
          </p>
        ) : null}
        <div className="observation-form-foot">
          <span className="source-foot">
            No student names, photographs, contact details or sensitive case notes.
          </span>
          <button type="submit" className="btn btn-primary">
            <Icon name="plus" size={14} /> Save observation
          </button>
        </div>
      </form>

      <div className="observation-list-head">
        <h3>
          Recorded observations
          <span className="count-pill" aria-label={`${count} observations`}>
            {count}
          </span>
        </h3>
        <p className="task3-subsection-note">Newest date first</p>
      </div>

      {count ? (
        <div className="observation-list">
          {allObservations.map((observation) => (
            <article
              className={`observation-item ${observation.isLocal ? "is-local" : ""}`}
              key={observation.id}
              data-category={observation.category}
            >
              <div className="observation-meta">
                <span className={`category-pill category-pill--${observation.category}`}>
                  {observationCategoryLabel(observation.category)}
                </span>
                <time dateTime={observation.date}>{formatDate(observation.date)}</time>
                {observation.isLocal ? (
                  <span className="local-pill">Added in this browser</span>
                ) : (
                  <span className="sample-pill">Sample</span>
                )}
              </div>
              <p>{observation.note}</p>
              <span className="source-foot">
                {observation.isLocal
                  ? "Saved locally on this device · simulated record"
                  : observation.recordedBy ?? "Simulated educator"}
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
            <h3>No observations recorded yet</h3>
            <p>Use the form above to add the first sample observation for this student.</p>
          </div>
        </div>
      )}

      <p className="task3-footnote">{TASK3_ASSUMPTIONS.observations}</p>
    </ProfileSection>
  );
}
