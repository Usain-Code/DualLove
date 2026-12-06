/*
 * Lädt über das eigene Backend die Wettervorhersage für einen auswählbaren Studienort
 * und zeigt daraus abgeleitete Date-Ideen. Sie behandelt Ladezustand, Fehler,
 * Wiederholen und gekennzeichnete ältere Daten und zeigt die Wetterquelle an.
 */

import { useEffect, useState } from "react";
import { CAMPUSES } from "../../../shared/catalog.mjs";
import { request } from "../api";
function Forecast({ campus }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    request(`/date-weather?campus=${encodeURIComponent(campus)}`, {
      signal: controller.signal,
    })
      .then(setResult)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });
    return () => controller.abort();
  }, [campus, attempt]);
  if (error)
    return (
      <div role="status" className="weather-error">
        <p>{error}</p>
        <p>
          Auch ohne Vorhersage eine Idee: Gemeinsam ein neues Café ausprobieren.
        </p>
        <button
          className="text-button"
          onClick={() => {
            setError("");
            setResult(null);
            setAttempt((n) => n + 1);
          }}
        >
          Wetter erneut laden
        </button>
      </div>
    );
  if (!result) return <p role="status">Wettervorhersage wird geladen …</p>;
  return (
    <>
      {result.stale && (
        <p role="status">
          Der Wetterdienst ist nicht erreichbar. Angezeigt wird die letzte
          verfügbare Vorhersage.
        </p>
      )}
      <div className="weather-days">
        {result.days.map((day) => (
          <article key={day.date}>
            <h3>
              {new Date(`${day.date}T12:00:00`).toLocaleDateString("de-DE", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </h3>
            <strong>
              {Math.round(day.maxTemperature)} °C · {day.description}
            </strong>
            <p>Regenwahrscheinlichkeit: {Math.round(day.rainProbability)} %</p>
            <p>{day.idea}</p>
          </article>
        ))}
      </div>
      <p className="page-note">
        Vorhersage:{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>{" "}
        · Abgerufen am {new Date(result.fetchedAt).toLocaleString("de-DE")} ·
        Wetterdaten: CC BY 4.0
      </p>
    </>
  );
}
export default function DateWeather({ initialCampus }) {
  const [campus, setCampus] = useState(initialCampus);
  return (
    <section className="weather-panel" aria-labelledby="weather-heading">
      <div className="weather-heading">
        <div>
          <p className="eyebrow">VOM MATCH ZUR VERABREDUNG</p>
          <h2 id="weather-heading">Eine Idee für euer Date.</h2>
        </div>
        <div>
          <label htmlFor="weather-campus">Wetter am Studienort</label>
          <select
            id="weather-campus"
            value={campus}
            onChange={(event) => setCampus(event.target.value)}
          >
            {CAMPUSES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>
      </div>
      <Forecast key={campus} campus={campus} />
    </section>
  );
}
