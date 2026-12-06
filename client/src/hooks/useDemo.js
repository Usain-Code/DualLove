/*
 * Lädt den gemeinsamen Demo-Stand vom Backend und stellt React-Zustände für Daten,
 * Fehler und laufende Änderungen bereit. Seine Funktionen senden Entscheidungen,
 * Profiländerungen, Rückgängig und Reset an die API und übernehmen deren Antworten in
 * den State.
 */

import { useEffect, useRef, useState } from "react";
import { request } from "../api";
export function useDemo() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    request("/state", { signal: controller.signal })
      .then(setData)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });
    return () => controller.abort();
  }, [attempt]);
  async function mutate(path, method, body, minimumDelay = 0) {
    if (lock.current)
      throw new Error("Bitte warte, bis die aktuelle Aktion gespeichert ist.");
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const start = Date.now();
      const next = await request(path, { method, body });
      if (minimumDelay)
        await new Promise((resolve) =>
          setTimeout(resolve, Math.max(0, minimumDelay - (Date.now() - start))),
        );
      setData(next);
      return next;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    data,
    error,
    busy,
    retry() {
      setError("");
      setAttempt((n) => n + 1);
    },
    decide: (profileId, decision) =>
      mutate(
        "/decisions",
        "POST",
        { profileId, decision },
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 230,
      ),
    undo: () => mutate("/decisions/latest", "DELETE"),
    reset: () => mutate("/demo/reset", "POST"),
    save: (profile) => mutate("/profile", "PUT", profile),
  };
}
