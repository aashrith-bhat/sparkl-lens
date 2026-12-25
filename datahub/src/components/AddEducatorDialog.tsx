import { useState, type FormEvent } from "react";
import { CENTRES } from "../data/students";
import type { Educator } from "../types";
import { todayInput } from "../lib/format";
import { addLocalEducator } from "../lib/educatorStore";
import { Icon } from "./Icon";
import { Modal } from "./Modal";

export function AddEducatorDialog({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (educator: Educator) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Educator");
  const [centreId, setCentreId] = useState(CENTRES[0]?.id ?? "snehghar");
  const [joinedOn, setJoinedOn] = useState(todayInput());
  const [focus, setFocus] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedRole = role.trim();
    const centre = CENTRES.find((item) => item.id === centreId);
    if (!trimmedName) {
      setError("Enter the educator’s name.");
      return;
    }
    if (!trimmedRole) {
      setError("Enter the educator’s role or designation.");
      return;
    }
    if (!centre) {
      setError("Choose a centre.");
      return;
    }
    if (!joinedOn) {
      setError("Choose the date they started with SparkL.");
      return;
    }
    if (joinedOn > todayInput()) {
      setError("The start date must be today or earlier.");
      return;
    }
    const educator = addLocalEducator({
      displayName: trimmedName,
      role: trimmedRole,
      centreId: centre.id,
      centreName: centre.name,
      joinedOn,
      currentFocus: focus,
    });
    onAdded(educator);
  };

  return (
    <Modal labelledBy="add-educator-title" onClose={onClose} size="lg" className="add-educator-modal">
      <div className="add-educator-head">
        <p className="section-kicker">Educators · Local demo</p>
        <h2 id="add-educator-title">Add a new educator</h2>
        <p className="section-sub">
          Create a local prototype profile for an educator joining a SparkL centre.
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
            <span>Role / designation</span>
            <input
              className="input"
              id="new-educator-role"
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Literacy Educator"
              autoComplete="off"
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
              {CENTRES.map((centre) => (
                <option key={centre.id} value={centre.id}>
                  {centre.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Started with SparkL</span>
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

        <div className="add-educator-note" role="note">
          <Icon name="alert" size={14} />
          <span>
            <strong>Demo only — saved in this browser.</strong> The new educator gets the next
            Educator ID and a simulated placeholder phone number. No real staff data is uploaded.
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
            <Icon name="plus" size={14} /> Add educator
          </button>
        </div>
      </form>
    </Modal>
  );
}
