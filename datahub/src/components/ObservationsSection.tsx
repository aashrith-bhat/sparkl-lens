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

export function ObservationsSection({ student }: { student: Student }) {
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

  return (
    <section
      id="observations"
      className="panel task3-panel"
      aria-labelledby="observations-title"
    >
      <div className="section-head">
        <div>
          <p className="section-kicker">Task 3 · Educator observations</p>
          <h2 id="observations-title">Structured observations</h2>
          <p className="section-sub">
            Observations are tied to a date, this simulated student and one of the six categories
            named in the brief. Use plain language and no identifying or sensitive details.
          </p>
        </div>
        <span className="sample-pill">Simulated sample</span>
      </div>

      <form className="observation-form" onSubmit={submit} noValidate>
        <h3>Add an observation</h3>
        <p>
          Choose a category, keep the date visible and save a short note. The category is shown
          alongside every saved observation below.
        </p>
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
              rows={3}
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
            No student names, photographs, contact details or sensitive case notes. Saved
            observations stay only in this browser’s local storage for the prototype.
          </span>
          <button type="submit" className="btn btn-primary">
            <Icon name="plus" size={14} /> Save observation
          </button>
        </div>
      </form>

      <div className="observation-list-head">
        <h3>
          Recorded observations
          <span className="count-pill" aria-label={`${allObservations.length} observations`}>
            {allObservations.length}
          </span>
        </h3>
        <p className="task3-subsection-note">Newest date first · category shown on every entry</p>
      </div>

      {allObservations.length ? (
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
                  <span className="sample-pill">Sample observation</span>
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
            <h3>No observations recorded for this simulated student yet</h3>
            <p>
              No sample observations are stored for this record. Add one with the form above; it
              will appear here under its chosen category and date.
            </p>
          </div>
        </div>
      )}

      <p className="task3-footnote">{TASK3_ASSUMPTIONS.observations}</p>
    </section>
  );
}
