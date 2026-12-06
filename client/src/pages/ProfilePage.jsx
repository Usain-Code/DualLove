/*
 * Verwaltet den bearbeitbaren Entwurf des eigenen Profils und zeigt eine Vorschau der
 * Eingaben an. Beim Speichern prüft sie die gemeinsamen Validierungsregeln, ruft die
 * übergebene Speicherfunktion auf und zeigt Erfolg oder Fehler an.
 */

import { useState } from "react";
import {
  CAMPUSES,
  INTERESTS,
  validateProfile,
} from "../../../shared/catalog.mjs";
import Icon from "../components/Icon";
export default function ProfilePage({ self, save, busy }) {
  const [draft, setDraft] = useState(self);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  function update(key, value) {
    setDraft((p) => ({ ...p, [key]: value }));
    setSaved(false);
    setError("");
  }
  return (
    <section
      className="content-page profile-page"
      aria-labelledby="profile-title"
    >
      <header className="page-heading">
        <div>
          <p className="eyebrow">MEHR DU. MEHR GEMEINSAMKEITEN.</p>
          <h1 id="profile-title">
            Zeig, wer <span>du bist.</span>
          </h1>
          <p className="heading-subtitle">
            Ein kleines Profil. Ein guter erster Eindruck.
          </p>
        </div>
      </header>
      <div className="edit-layout">
        <aside className="self-preview">
          <div className="self-avatar">
            {draft.name.trim()[0]?.toUpperCase() || "D"}
            <span>
              <Icon name="heart" />
            </span>
          </div>
          <h2>
            {draft.name || "Dein Name"}, {draft.age || "…"}
          </h2>
          <p>DHBW {draft.campus}</p>
          <span className="soft-label">Dein Demo-Profil</span>
        </aside>
        <form
          className="profile-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const { errors, value } = validateProfile({
              ...draft,
              age: Number(draft.age),
            });
            if (Object.keys(errors).length) {
              setError(Object.values(errors)[0]);
              return;
            }
            try {
              await save(value);
              setSaved(true);
            } catch (err) {
              setError(err.message);
            }
          }}
        >
          <div className="form-row">
            <div>
              <label htmlFor="self-name">Vorname</label>
              <input
                id="self-name"
                value={draft.name}
                minLength="2"
                maxLength="40"
                required
                onChange={(e) => update("name", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="self-age">Alter</label>
              <input
                id="self-age"
                type="number"
                min="18"
                max="120"
                required
                value={draft.age}
                onChange={(e) => update("age", e.target.value)}
              />
            </div>
          </div>
          <label htmlFor="self-campus">Studienort</label>
          <select
            id="self-campus"
            value={draft.campus}
            onChange={(e) => update("campus", e.target.value)}
          >
            {CAMPUSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <label htmlFor="self-course">Studiengang</label>
          <input
            id="self-course"
            value={draft.course}
            maxLength="60"
            minLength="2"
            required
            onChange={(e) => update("course", e.target.value)}
          />
          <label htmlFor="self-bio">Das solltest du über mich wissen</label>
          <textarea
            id="self-bio"
            rows="3"
            value={draft.bio}
            maxLength="300"
            placeholder="Zum Beispiel: Für einen Kaffee zwischen zwei Vorlesungen bin ich immer zu haben …"
            onChange={(e) => update("bio", e.target.value)}
          />
          <div className="field-caption">{draft.bio.length}/300</div>
          <fieldset className="interest-fieldset">
            <legend>
              Deine Interessen <span>Wähle bis zu 5</span>
            </legend>
            <div className="interest-options">
              {INTERESTS.map((i) => (
                <button
                  className={draft.interests.includes(i) ? "selected" : ""}
                  type="button"
                  key={i}
                  aria-pressed={draft.interests.includes(i)}
                  disabled={
                    !draft.interests.includes(i) && draft.interests.length >= 5
                  }
                  onClick={() =>
                    update(
                      "interests",
                      draft.interests.includes(i)
                        ? draft.interests.filter((v) => v !== i)
                        : [...draft.interests, i],
                    )
                  }
                >
                  {i}
                  {draft.interests.includes(i) && <Icon name="check" />}
                </button>
              ))}
            </div>
          </fieldset>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="save-row">
            <button className="button primary" type="submit" disabled={busy}>
              Profil speichern
              <Icon name="check" />
            </button>
            <span role="status" className="save-status">
              {saved ? "Profil gespeichert." : ""}
            </span>
          </div>
          <p className="page-note">
            Dein Profil gehört zu dieser lokalen Demo und wird nicht öffentlich
            veröffentlicht.
          </p>
        </form>
      </div>
    </section>
  );
}
