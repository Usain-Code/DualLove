/*
 * Definiert die HTTP-Endpunkte für Gesundheitscheck, Demo-Daten, Profil,
 * Entscheidungen, Rückgängig, Reset und Wetter. Sie prüft Anfragen und nutzt den
 * übergebenen Datenbank-Store und Wetterdienst, statt selbst SQL-Anweisungen zu
 * enthalten.
 */

import express from "express";
import { existsSync } from "node:fs";
import { CAMPUSES, validateProfile } from "../shared/catalog.mjs";
import { createWeatherService } from "./weather.js";

// Alle Aufrufe arbeiten mit EINEM lokalen Demo-Profil, bewusst ohne Anmeldung.
export function createApp(store, { fetchImpl, staticDirectory } = {}) {
  const app = express();
  const weather = createWeatherService(fetchImpl);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.get("/api/state", (_req, res) => res.json(store.getState()));
  app.put("/api/profile", (req, res) => {
    const { errors, value } = validateProfile(req.body);
    if (Object.keys(errors).length)
      return res
        .status(400)
        .json({ error: "Bitte prüfe deine Profilangaben.", fields: errors });
    res.json(store.saveProfile(value));
  });
  app.post("/api/decisions", (req, res) => {
    const { profileId, decision } = req.body ?? {};
    if (!Number.isInteger(profileId) || !["like", "skip"].includes(decision))
      return res
        .status(400)
        .json({ error: "Ungültige Profil-ID oder Entscheidung." });
    if (!store.hasProfile(profileId))
      return res.status(404).json({ error: "Dieses Profil gibt es nicht." });
    if (store.hasDecision(profileId))
      return res.status(409).json({
        error: "Dieses Profil wurde bereits bewertet. Lade den Stand neu.",
      });
    res.status(201).json(store.decide(profileId, decision));
  });
  app.delete("/api/decisions/latest", (_req, res) => res.json(store.undo()));
  app.post("/api/demo/reset", (_req, res) => res.json(store.reset()));
  app.get("/api/date-weather", async (req, res) => {
    const campus = req.query.campus;
    if (typeof campus !== "string" || !CAMPUSES.includes(campus))
      return res.status(400).json({ error: "Unbekannter Studienort." });
    try {
      res.json(await weather(campus));
    } catch {
      res.status(503).json({
        error:
          "Die Wettervorhersage ist gerade nicht erreichbar. Probiere es später erneut.",
      });
    }
  });
  app.use("/api", (_req, res) =>
    res.status(404).json({ error: "Dieser API-Endpunkt existiert nicht." }),
  );
  if (staticDirectory && existsSync(staticDirectory))
    app.use(express.static(staticDirectory));
  app.use((err, _req, res, _next) => {
    const status =
      err.type === "entity.too.large"
        ? 413
        : err.type === "entity.parse.failed"
          ? 400
          : 500;
    if (status === 500) console.error(err);
    res.status(status).json({
      error:
        status === 500
          ? "Beim Speichern ist ein Fehler aufgetreten. Bitte versuche es erneut."
          : "Ungültige oder zu große Anfrage.",
    });
  });
  return app;
}
