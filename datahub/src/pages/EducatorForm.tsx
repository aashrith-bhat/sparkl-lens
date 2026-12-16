import { useState, type FormEvent } from "react";
import { CENTRES, CENTRE_BY_ID } from "../data/centres";
import type {
  CentreId,
  EducatorInput,
  EducatorStatus,
  SubjectName,
  TeachingAssignment,
} from "../types";
import {
  addEducator,
  setEducatorTeaching,
  updateEducator,
  useDB,
} from "../lib/store";
import { navigate, safeFromPath, useHashRoute } from "../lib/router";
import { todayInput } from "../lib/format";
import { LEVEL_OPTIONS, SUBJECT_OPTIONS } from "../lib/analytics";
import { Icon } from "../components/Icon";
import { InfoNote, PageHeader } from "../components/ui";
import { useToast } from "../components/Toast";

const ROLE_OPTIONS = [
  "Skills Educator",
  "Senior Skills Educator",
  "Centre Coordinator",
  "Programme Lead",
  "Training Coordinator",
];

export function EducatorFormPage() {
  const db = useDB();
  const route = useHashRoute();
  const toast = useToast();
  const isNew = route.segments[1] === "new";
  const educatorId = isNew ? null : route.segments[1];
  const existing = educatorId ? db.educators.find((item) => item.id === educatorId) : undefined;
  const queryCentre = route.query.get("centre") as CentreId | null;
  const initialCentres: CentreId[] =
    existing?.centreIds ??
    (queryCentre && CENTRE_BY_ID[queryCentre] ? [queryCentre] : ["snehghar"]);

  const [form, setForm] = useState<EducatorInput>(() => ({
    name: existing?.name ?? "",
    role: existing?.role ?? "Skills Educator",
    centreIds: initialCentres,
    joinedOn: existing?.joinedOn ?? todayInput(),
    status: existing?.status ?? "active",
    qualification: existing?.qualification ?? "",
    languages: existing?.languages ?? ["Kannada", "English"],
    phone: existing?.phone ?? "",
    email: existing?.email ?? "",
    bio: existing?.bio ?? "",
  }));
  const [languagesText, setLanguagesText] = useState((existing?.languages ?? ["Kannada", "English"]).join(", "));
  const [teaching, setTeaching] = useState<TeachingAssignment[]>(
    existing?.teaching ? existing.teaching.map((entry) => ({ ...entry, levels: [...entry.levels] })) : [],
  );
  const [error, setError] = useState("");

  if (!isNew && !existing) {
    return (
      <>
        <PageHeader title="Educator not found" subline="This educator record is not on this device." />
        <div className="panel">
          <p className="small muted">Return to Educators and choose a record.</p>
          <a className="btn mt-12" href="#/educators">
            Back to educators
          </a>
        </div>
      </>
    );
  }

  const from = safeFromPath(route.query.get("from"));
  const recordPath = (id: string) =>
    from ? `/educators/${id}?from=${encodeURIComponent(from)}` : `/educators/${id}`;
  const cancelHref = existing ? `#${recordPath(existing.id)}` : "#/educators";

  const set = <K extends keyof EducatorInput>(key: K, value: EducatorInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const toggleCentre = (centreId: CentreId) => {
    setForm((current) => {
      const has = current.centreIds.includes(centreId);
      const next = has
        ? current.centreIds.filter((id) => id !== centreId)
        : [...current.centreIds, centreId];
      return { ...current, centreIds: next };
    });
  };

  const toggleSubject = (subject: SubjectName) => {
    setTeaching((current) => {
      const exists = current.some((entry) => entry.subject === subject);
      if (exists) return current.filter((entry) => entry.subject !== subject);
      return [...current, { subject, levels: [], focus: "" }];
    });
  };

  const toggleLevel = (subject: SubjectName, level: string) => {
    setTeaching((current) =>
      current.map((entry) =>
        entry.subject === subject
          ? {
              ...entry,
              levels: entry.levels.includes(level)
                ? entry.levels.filter((item) => item !== level)
                : [...entry.levels, level],
            }
          : entry,
      ),
    );
  };

  const updateFocus = (subject: SubjectName, focus: string) => {
    setTeaching((current) =>
      current.map((entry) => (entry.subject === subject ? { ...entry, focus } : entry)),
    );
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Educator name is required.");
      return;
    }
    if (!form.joinedOn) {
      setError("Add the date the educator joined SparkL.");
      return;
    }
    if (!form.centreIds.length) {
      setError("Assign at least one centre.");
      return;
    }
    const languages = languagesText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const cleaned: EducatorInput = {
      ...form,
      name: form.name.trim(),
      role: form.role.trim(),
      qualification: form.qualification.trim(),
      languages,
      phone: form.phone.trim(),
      email: form.email.trim(),
      bio: form.bio.trim(),
      centreIds: CENTRES.map((centre) => centre.id).filter((id) => form.centreIds.includes(id)),
    };
    const validTeaching = teaching
      .filter((entry) => entry.levels.length > 0)
      .map((entry) => ({ ...entry, focus: entry.focus.trim() }));

    if (isNew) {
      const created = addEducator(cleaned);
      if (validTeaching.length) setEducatorTeaching(created.id, validTeaching);
      toast(`${created.name} added`, "positive");
      navigate(recordPath(created.id));
    } else if (existing) {
      updateEducator(existing.id, cleaned);
      setEducatorTeaching(existing.id, validTeaching);
      toast("Educator record updated", "positive");
      navigate(recordPath(existing.id));
    }
  };

  return (
    <>
      <div className="crumb">
        <a href="#/educators">Educators</a>
        <span>/</span>
        <a href={existing ? `#${recordPath(existing.id)}` : cancelHref}>
          {existing?.name ?? "New educator"}
        </a>
        <span>/</span>
        <span>{isNew ? "Add" : "Edit"}</span>
      </div>

      <PageHeader
        eyebrow={isNew ? "New educator record" : `${existing?.code} · ${existing?.name}`}
        title={isNew ? "Add an educator" : "Edit educator record"}
        subline="Role, centres, what they have taught and the basics of their SparkL journey."
        actions={
          <a className="btn" href={cancelHref}>
            <Icon name="arrow-left" size={14} /> Cancel
          </a>
        }
      />

      {existing?.isDemo ? (
        <div className="form-notice">
          <InfoNote tone="warning">
            This is a simulated demo educator. Editing keeps the demo label; add a new educator for a
            real record.
          </InfoNote>
        </div>
      ) : null}

      <form className="record-form" onSubmit={submit}>
        <section className="panel form-section" aria-labelledby="educator-role-title">
          <div className="form-section-head">
            <span className="form-step">01</span>
            <div>
              <h2 id="educator-role-title">Role &amp; centres</h2>
              <p>Who they are, what they do and where they work.</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="field field--wide">
              <span>Full name <em>Required</em></span>
              <input
                className="input"
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                placeholder="For example: Meera Nair"
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span>Role <em>Required</em></span>
              <input
                className="input"
                list="role-options"
                value={form.role}
                onChange={(event) => set("role", event.target.value)}
                placeholder="Skills Educator"
              />
              <datalist id="role-options">
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            </label>
            <label className="field">
              <span>Joined SparkL <em>Required</em></span>
              <input
                className="input"
                type="date"
                value={form.joinedOn}
                onChange={(event) => set("joinedOn", event.target.value)}
                max={todayInput()}
              />
            </label>
            <label className="field">
              <span>Status</span>
              <select
                className="select"
                value={form.status}
                onChange={(event) => set("status", event.target.value as EducatorStatus)}
              >
                <option value="active">Active</option>
                <option value="on-leave">On leave</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <div className="field field--full">
              <span>Centres <em>Select at least one</em></span>
              <div className="choice-grid">
                {CENTRES.map((centre) => {
                  const selected = form.centreIds.includes(centre.id);
                  return (
                    <button
                      type="button"
                      key={centre.id}
                      className={`choice-card ${selected ? "is-selected" : ""}`}
                      onClick={() => toggleCentre(centre.id)}
                      aria-pressed={selected}
                    >
                      <span className="choice-check">{selected ? <Icon name="check" size={12} /> : null}</span>
                      <span>
                        <strong>{centre.shortName}</strong>
                        <small>Since {centre.collaborationSince}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              {form.centreIds.length === CENTRES.length ? (
                <p className="field-help">All six selected — shown as programme team across centres.</p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="panel form-section" aria-labelledby="educator-teaching-title">
          <div className="form-section-head">
            <span className="form-step">02</span>
            <div>
              <h2 id="educator-teaching-title">What they have taught</h2>
              <p>Subjects, levels and a short focus for each subject.</p>
            </div>
          </div>
          <div className="subject-toggles">
            {SUBJECT_OPTIONS.map((subject) => {
              const active = teaching.some((entry) => entry.subject === subject);
              return (
                <button
                  type="button"
                  key={subject}
                  className={`subject-toggle ${active ? "is-selected" : ""}`}
                  onClick={() => toggleSubject(subject)}
                  aria-pressed={active}
                >
                  <span className="choice-check">{active ? <Icon name="check" size={12} /> : null}</span>
                  {subject}
                </button>
              );
            })}
          </div>
          {teaching.length ? (
            <div className="teaching-rows">
              {SUBJECT_OPTIONS.filter((subject) => teaching.some((entry) => entry.subject === subject)).map(
                (subject) => {
                  const entry = teaching.find((item) => item.subject === subject)!;
                  return (
                    <div className="teaching-row" key={subject}>
                      <div className="teaching-row-head">
                        <strong>{subject}</strong>
                        <span className="muted small">
                          {entry.levels.length ? `${entry.levels.length} level${entry.levels.length === 1 ? "" : "s"}` : "Choose levels"}
                        </span>
                      </div>
                      <div className="level-toggles">
                        {LEVEL_OPTIONS.map((level) => {
                          const selected = entry.levels.includes(level);
                          return (
                            <button
                              type="button"
                              key={level}
                              className={`level-toggle ${selected ? "is-selected" : ""}`}
                              onClick={() => toggleLevel(subject, level)}
                              aria-pressed={selected}
                            >
                              {level}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        className="input"
                        value={entry.focus}
                        onChange={(event) => updateFocus(subject, event.target.value)}
                        placeholder="Focus, for example: reading fluency and spelling"
                        aria-label={`${subject} teaching focus`}
                      />
                    </div>
                  );
                },
              )}
            </div>
          ) : (
            <p className="field-help">Pick one or more subjects to record what they have taught.</p>
          )}
        </section>

        <section className="panel form-section" aria-labelledby="educator-background-title">
          <div className="form-section-head">
            <span className="form-step">03</span>
            <div>
              <h2 id="educator-background-title">Background &amp; contact</h2>
              <p>Qualifications, languages and reach details.</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="field field--wide">
              <span>Qualification <em>Optional</em></span>
              <input
                className="input"
                value={form.qualification}
                onChange={(event) => set("qualification", event.target.value)}
                placeholder="For example: B.Ed, Bangalore University"
              />
            </label>
            <label className="field">
              <span>Languages <em>Comma separated</em></span>
              <input
                className="input"
                value={languagesText}
                onChange={(event) => setLanguagesText(event.target.value)}
                placeholder="Kannada, English"
              />
            </label>
            <label className="field">
              <span>Phone <em>Optional</em></span>
              <input
                className="input"
                value={form.phone}
                onChange={(event) => set("phone", event.target.value)}
                placeholder="Reach-out number"
                inputMode="tel"
              />
            </label>
            <label className="field">
              <span>Email <em>Optional</em></span>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(event) => set("email", event.target.value)}
                placeholder="name@sparkl.example"
              />
            </label>
            <label className="field field--wide">
              <span>Short bio <em>Optional</em></span>
              <textarea
                className="textarea"
                rows={3}
                value={form.bio}
                onChange={(event) => set("bio", event.target.value)}
                placeholder="What they lead or support at SparkL."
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
            {isNew ? "Save educator record" : "Save changes"} <Icon name="arrow-right" size={14} />
          </button>
        </div>
      </form>
    </>
  );
}
