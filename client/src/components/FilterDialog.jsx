/*
 * Hält einen bearbeitbaren Entwurf der Filter für Studienort, Altersbereich und
 * Interesse. Beim Anwenden prüft sie die Altersreihenfolge und übergibt die Filter an
 * die App; Zurücksetzen stellt die Standardwerte im Entwurf her.
 */

import { useState } from "react";
import {
  CAMPUSES,
  INTERESTS,
  DEFAULT_FILTERS,
} from "../../../shared/catalog.mjs";
import Dialog from "./Dialog";
import Icon from "./Icon";
export default function FilterDialog({ filters, onApply, onClose }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState("");
  function update(key, value) {
    setDraft((old) => ({ ...old, [key]: value }));
    setError("");
  }
  return (
    <Dialog title="Entdecken filtern" onClose={onClose}>
      <span className="eyebrow">DEINE VORLIEBEN</span>
      <h2>Wer passt zu dir?</h2>
      <p className="muted">Ein paar Gemeinsamkeiten sind ein guter Anfang.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (Number(draft.minAge) > Number(draft.maxAge)) {
            setError(
              "Das Mindestalter muss kleiner oder gleich dem Höchstalter sein.",
            );
            return;
          }
          onApply({
            ...draft,
            minAge: Number(draft.minAge),
            maxAge: Number(draft.maxAge),
          });
        }}
      >
        <label htmlFor="campus">Studienort</label>
        <select
          id="campus"
          value={draft.campus}
          onChange={(e) => update("campus", e.target.value)}
        >
          <option value="all">Alle Standorte</option>
          {CAMPUSES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div className="form-row">
          <div>
            <label htmlFor="min-age">Alter von</label>
            <input
              id="min-age"
              type="number"
              min="18"
              max="120"
              required
              value={draft.minAge}
              onChange={(e) => update("minAge", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="max-age">Alter bis</label>
            <input
              id="max-age"
              type="number"
              min="18"
              max="120"
              required
              value={draft.maxAge}
              onChange={(e) => update("maxAge", e.target.value)}
            />
          </div>
        </div>
        <label htmlFor="interest">Interesse</label>
        <select
          id="interest"
          value={draft.interest}
          onChange={(e) => update("interest", e.target.value)}
        >
          <option value="all">Alle Interessen</option>
          {INTERESTS.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setDraft(DEFAULT_FILTERS);
              setError("");
            }}
          >
            Zurücksetzen
          </button>
          <button className="button primary" type="submit">
            Filter anwenden
            <Icon name="check" />
          </button>
        </div>
      </form>
    </Dialog>
  );
}
