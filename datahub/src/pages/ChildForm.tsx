import { useState, type FormEvent } from "react";
import { CENTRES, CENTRE_BY_ID } from "../data/centres";
import type { CentreId, ChildInput, ChildStatus, Gender } from "../types";
import { addChild, updateChild, useDB } from "../lib/store";
import { navigate, safeFromPath, useHashRoute } from "../lib/router";
import { todayInput } from "../lib/format";
import { Icon } from "../components/Icon";
import { InfoNote, PageHeader } from "../components/ui";
import { useToast } from "../components/Toast";

const LANGUAGES = [
  "Kannada",
  "Hindi",
  "Tamil",
  "Telugu",
  "Urdu",
  "Bengali",
  "Marathi",
  "Malayalam",
  "English",
];

export function ChildFormPage() {
  const db = useDB();
  const route = useHashRoute();
  const toast = useToast();
  const isNew = route.segments[1] === "new";
  const childId = isNew ? null : route.segments[1];
  const existing = childId ? db.children.find((child) => child.id === childId) : undefined;
  const queryCentre = route.query.get("centre") as CentreId | null;
  const initialCentre: CentreId =
    (isNew && queryCentre && CENTRE_BY_ID[queryCentre] ? queryCentre : undefined) ??
    existing?.centreId ??
    db.children[0]?.centreId ??
    "snehghar";

  const [form, setForm] = useState<ChildInput>(() =>
    existing
      ? {
          name: existing.name,
          gender: existing.gender,
          dateOfBirth: existing.dateOfBirth,
          standard: existing.standard,
          centreId: existing.centreId,
          joinedOn: existing.joinedOn,
          homeLanguage: existing.homeLanguage,
          guardianName: existing.guardianName,
          guardianRelation: existing.guardianRelation,
          guardianPhone: existing.guardianPhone,
          addressArea: existing.addressArea,
          status: existing.status,
          notes: existing.notes,
        }
      : {
          name: "",
          gender: isGirlsCentre(initialCentre) ? "girl" : "boy",
          dateOfBirth: "",
          standard: 1,
          centreId: initialCentre,
          joinedOn: todayInput(),
          homeLanguage: "Kannada",
          guardianName: "",
          guardianRelation: "Residential guardian",
          guardianPhone: "",
          addressArea: CENTRE_BY_ID[initialCentre]?.area ?? "",
          status: "active",
          notes: "",
        },
  );
  const [error, setError] = useState("");

  if (!isNew && !existing) {
    return (
      <>
        <PageHeader title="Child not found" subline="This child record is not on this device." />
        <div className="panel">
          <p className="small muted">Return to Children and choose a record.</p>
          <a className="btn mt-12" href="#/children">
            Back to children
          </a>
        </div>
      </>
    );
  }

  const centre = CENTRE_BY_ID[form.centreId];
  const from = safeFromPath(route.query.get("from"));
  const recordPath = (id: string) =>
    from ? `/children/${id}?from=${encodeURIComponent(from)}` : `/children/${id}`;
  const cancelHref = existing ? `#${recordPath(existing.id)}` : "#/children";

  const set = <K extends keyof ChildInput>(key: K, value: ChildInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const changeCentre = (nextId: CentreId) => {
    const nextCentre = CENTRE_BY_ID[nextId];
    setForm((current) => {
      const wasDefaultArea = !current.addressArea || current.addressArea === CENTRE_BY_ID[current.centreId]?.area;
      return {
        ...current,
        centreId: nextId,
        addressArea: wasDefaultArea ? nextCentre.area : current.addressArea,
        gender: isNew ? (isGirlsCentre(nextId) ? "girl" : "boy") : current.gender,
      };
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("A name is required for the record.");
      return;
    }
    if (!form.joinedOn) {
      setError("Add the date the child joined the programme.");
      return;
    }
    const cleaned: ChildInput = {
      ...form,
      name: form.name.trim(),
      homeLanguage: form.homeLanguage.trim(),
      guardianName: form.guardianName.trim(),
      guardianRelation: form.guardianRelation.trim(),
      guardianPhone: form.guardianPhone.trim(),
      addressArea: form.addressArea.trim(),
      notes: form.notes.trim(),
    };
    if (isNew) {
      const created = addChild(cleaned);
      toast(`${created.name} added to ${CENTRE_BY_ID[created.centreId]?.shortName}`, "positive");
      navigate(recordPath(created.id));
    } else if (existing) {
      updateChild(existing.id, cleaned);
      toast("Child record updated", "positive");
      navigate(recordPath(existing.id));
    }
  };

  return (
    <>
      <div className="crumb">
        <a href="#/children">Children</a>
        <span>/</span>
        <a href={existing ? `#${recordPath(existing.id)}` : cancelHref}>{existing?.name ?? "New child"}</a>
        <span>/</span>
        <span>{isNew ? "Add" : "Edit"}</span>
      </div>

      <PageHeader
        eyebrow={isNew ? "New child record" : `${existing?.code} · ${existing?.name}`}
        title={isNew ? "Add a child" : "Edit child record"}
        subline="Basic profile, centre and guardian details. Fields without a value are shown as gaps in data health."
        actions={
          <a className="btn" href={cancelHref}>
            <Icon name="arrow-left" size={14} /> Cancel
          </a>
        }
      />

      {existing?.isDemo ? (
        <div className="form-notice">
          <InfoNote tone="warning">
            This is a simulated demo record. Editing it keeps the demo label; add a new child for a real
            record.
          </InfoNote>
        </div>
      ) : null}

      <form className="record-form" onSubmit={submit}>
        <section className="panel form-section" aria-labelledby="child-identity-title">
          <div className="form-section-head">
            <span className="form-step">01</span>
            <div>
              <h2 id="child-identity-title">Identity &amp; school</h2>
              <p>Who the child is and where they study.</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="field field--wide">
              <span>Full name <em>Required</em></span>
              <input
                className="input"
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                placeholder="For example: Aarav Rao"
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span>Gender</span>
              <select
                className="select"
                value={form.gender}
                onChange={(event) => set("gender", event.target.value as Gender)}
              >
                <option value="boy">Boy</option>
                <option value="girl">Girl</option>
              </select>
            </label>
            <label className="field">
              <span>Date of birth <em>Optional</em></span>
              <input
                className="input"
                type="date"
                value={form.dateOfBirth}
                onChange={(event) => set("dateOfBirth", event.target.value)}
                max={todayInput()}
              />
            </label>
            <label className="field">
              <span>Standard</span>
              <select
                className="select"
                value={form.standard}
                onChange={(event) => set("standard", Number(event.target.value))}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                  <option key={item} value={item}>
                    Std {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Centre <em>Required</em></span>
              <select
                className="select"
                value={form.centreId}
                onChange={(event) => changeCentre(event.target.value as CentreId)}
              >
                {CENTRES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field field--wide">
              <span>School <em>Auto from centre</em></span>
              <input className="input" value={centre?.school ?? ""} readOnly aria-readonly="true" />
            </label>
          </div>
        </section>

        <section className="panel form-section" aria-labelledby="child-home-title">
          <div className="form-section-head">
            <span className="form-step">02</span>
            <div>
              <h2 id="child-home-title">Home &amp; guardian</h2>
              <p>Language and the person the centre can contact.</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Home language</span>
              <input
                className="input"
                list="language-options"
                value={form.homeLanguage}
                onChange={(event) => set("homeLanguage", event.target.value)}
                placeholder="Kannada"
              />
              <datalist id="language-options">
                {LANGUAGES.map((language) => (
                  <option value={language} key={language} />
                ))}
              </datalist>
            </label>
            <label className="field">
              <span>Area <em>Optional</em></span>
              <input
                className="input"
                value={form.addressArea}
                onChange={(event) => set("addressArea", event.target.value)}
                placeholder="Neighbourhood or home area"
              />
            </label>
            <label className="field">
              <span>Guardian name <em>Optional</em></span>
              <input
                className="input"
                value={form.guardianName}
                onChange={(event) => set("guardianName", event.target.value)}
                placeholder="House warden or parent"
              />
            </label>
            <label className="field">
              <span>Guardian relation</span>
              <select
                className="select"
                value={form.guardianRelation}
                onChange={(event) => set("guardianRelation", event.target.value)}
              >
                <option>Residential guardian</option>
                <option>Mother</option>
                <option>Father</option>
                <option>Legal guardian</option>
                <option>Other</option>
              </select>
            </label>
            <label className="field">
              <span>Guardian phone <em>Optional</em></span>
              <input
                className="input"
                value={form.guardianPhone}
                onChange={(event) => set("guardianPhone", event.target.value)}
                placeholder="Reach-out number"
                inputMode="tel"
              />
            </label>
            <label className="field">
              <span>Joined programme on</span>
              <input
                className="input"
                type="date"
                value={form.joinedOn}
                onChange={(event) => set("joinedOn", event.target.value)}
                max={todayInput()}
              />
            </label>
          </div>
        </section>

        <section className="panel form-section" aria-labelledby="child-status-title">
          <div className="form-section-head">
            <span className="form-step">03</span>
            <div>
              <h2 id="child-status-title">Status &amp; notes</h2>
              <p>Administrative status only. No assessment scores live here.</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Status</span>
              <select
                className="select"
                value={form.status}
                onChange={(event) => set("status", event.target.value as ChildStatus)}
              >
                <option value="active">Active</option>
                <option value="follow-up">Follow up</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label className="field field--wide">
              <span>Notes <em>Optional</em></span>
              <textarea
                className="textarea"
                rows={3}
                value={form.notes}
                onChange={(event) => set("notes", event.target.value)}
                placeholder="Administrative notes only. Avoid sensitive case details."
              />
            </label>
          </div>
        </section>

        {error ? <p className="form-error">{error}</p> : null}

        <div className="form-actions">
          <a className="btn" href={cancelHref}>
            Cancel
          </a>
          <button type="submit" className="btn btn-primary btn-lg">
            {isNew ? "Save child record" : "Save changes"} <Icon name="arrow-right" size={14} />
          </button>
        </div>
      </form>
    </>
  );
}

function isGirlsCentre(centreId?: CentreId): boolean {
  return centreId === "rainbow" || centreId === "free-basics";
}
