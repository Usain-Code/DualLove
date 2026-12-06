<!--
Zentrale Anleitung zu Installation, Startbefehlen, Architektur und API der DualLove-
Anwendung. Sie beschreibt außerdem den Datenfluss und einen möglichen Ablauf für die
Prüfungsdemo.
-->

# DualLove

Eine responsive Dating-SPA für volljährige DHBW-Studierende. Der lokale Prüfungsprototyp bietet eine Landingpage, Profilfilter, Wischgesten, Likes, gegenseitige Matches und ein bearbeitbares Demo-Profil. Eine Wettervorhersage schlägt passende Date-Aktivitäten am Studienort vor.

## Start auf einem neuen Rechner

Voraussetzungen: **Node.js ab Version 24**, npm und Git. SQLite ist über `node:sqlite` bereits enthalten; ein separater Datenbankserver oder API-Schlüssel ist nicht nötig.

```bash
git clone https://github.com/Usain-Code/DualLove.git
cd DualLove
git switch codex/exam-ready
npm install
npm run dev
```

Nach Übernahme des Pull Requests nach `main` entfällt der Branch-Wechsel. Öffne **http://127.0.0.1:5173**. Ein Startbefehl startet sowohl Vite als auch das Express-Backend. Mit **Ctrl+C** werden beide beendet. Die Ports 5173 und 3001 müssen frei sein.

Die Datei `server/data/duallove.sqlite` wird beim ersten Start automatisch mit Beispieldaten erstellt. Eigene Profilangaben und Entscheidungen bleiben nach Neuladen und Serverneustart erhalten. Sie werden nicht in Git eingecheckt.

## Befehle

| Befehl                 | Zweck                                                                            |
| ---------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`          | Frontend und API zusammen starten                                                |
| `npm run build`        | Produktionsbuild des Frontends erstellen                                         |
| `npm start`            | API und gebaute Oberfläche auf http://127.0.0.1:3001 bereitstellen; vorher bauen |
| `npm run lint`         | React-Code prüfen                                                                |
| `npm test`             | API, SQLite-Persistenz, Match-Regel, Validierung und Wetterfehler testen         |
| `npm run format:check` | Einheitliche Codeformatierung prüfen                                             |
| `npm run test:e2e`     | Echte Browser-, Touch- und Layouttests ausführen                                 |

Vor dem ersten Browser-Test einmal `npx playwright install chromium` ausführen und einen laufenden Entwicklungsserver stoppen. Die Tests starten selbst einen Server und verwenden eine separate Datenbank unter `test-results/`. Optional kann `CHROMIUM_EXECUTABLE_PATH` einen bereits vorhandenen Chromium-Browser angeben. Der normale App-Start braucht diese Browserinstallation nicht.

## Architektur und Datenfluss

| Pfad                           | Verantwortung                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| `client/src/pages/`            | Landingpage, Entdecken, Matches und Profilformular                                    |
| `client/src/components/`       | Wiederverwendbare Navigation, Fotos, Dialoge, Karten, Profildetails und Wetteranzeige |
| `client/src/hooks/useDemo.js`  | API-Aufrufe und gemeinsamer React-State; Lade- und Fehlerzustände                     |
| `client/src/hooks/useRoute.js` | Hash-Routing mit direkten URLs und Browser-Zurück/Vorwärts                            |
| `client/src/App.jsx`           | Verbindet Ansichten, Filter, Entscheidungen und Dialoge                               |
| `shared/catalog.mjs`           | Studienorte, Interessen und gemeinsame Profilvalidierung                              |
| `server/app.js`                | Express-Endpunkte und serverseitige Eingabeprüfung                                    |
| `server/database.js`           | SQLite-Schema, Speichern, Rückgängig und Match-Abfrage                                |
| `server/seeds.js`              | Fiktive Beispielprofile                                                               |
| `server/weather.js`            | Externe Open-Meteo-Abfrage, Cache und wetterabhängige Date-Ideen                      |
| `scripts/dev.mjs`              | Startet und beendet beide Entwicklungsprozesse                                        |

Ein Klick ruft einen Event-Handler in React auf. Der Handler sendet die Entscheidung über `fetch` an Express. Das Backend validiert sie, schreibt nach SQLite und liefert den neuen Stand zurück. `useDemo` aktualisiert den State; React zeigt das nächste Profil und gegebenenfalls den Match-Dialog, ohne die Seite neu zu laden.

**Die Match-Regel liegt im Backend:** Eine SQL-Abfrage verbindet zwei gerichtete Likes. Für Lea, Deniz und Lina sind Gegenlikes für das Demo-Profil vorbereitet. Noah, Mila und Layth haben kein Gegenlike. Ein einzelnes Like oder ein Skip erzeugt kein Match. Rückgängig entfernt die zuletzt gespeicherte Entscheidung, damit verschwindet auch ein daraus abgeleitetes Match. „Demo zurücksetzen“ löscht die eigenen Entscheidungen, behält aber das bearbeitete Profil und die Gegenlikes.

Die Demo nutzt bewusst **ein gemeinsames lokales Demo-Profil (ID 0)** und keine Registrierung oder Authentifizierung. Wer denselben Server benutzt, bearbeitet denselben Demo-Stand. Sie ist kein öffentlich betriebener Dating-Dienst.

## Routen und API

Frontend: `#/`, `#/entdecken`, `#/matches`, `#/profil`. Unbekannte Routen bieten einen Rückweg zur Startseite. Hash-Routing benötigt keine zusätzlichen Webserver-Rewrite-Regeln.

| Methode und Pfad                            | Ergebnis                                                         |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `GET /api/health`                           | Erreichbarkeit des Backends                                      |
| `GET /api/state`                            | Profile, eigenes Profil, Entscheidungen und gegenseitige Matches |
| `PUT /api/profile`                          | Profil validieren, normalisieren und speichern                   |
| `POST /api/decisions`                       | `{ "profileId": 1, "decision": "like" }` oder `"skip"` speichern |
| `DELETE /api/decisions/latest`              | Letzte eigene Entscheidung zurücknehmen                          |
| `POST /api/demo/reset`                      | Eigene Entscheidungen zurücksetzen                               |
| `GET /api/date-weather?campus=L%C3%B6rrach` | Drei Tage Wetter und daraus abgeleitete Date-Ideen               |

Die Profilvalidierung prüft Name, ganzzahliges Alter ab 18, Studienort, Studiengang, Textlänge und 1–5 eindeutige Interessen. Dieselben Regeln gelten im Frontend und auf dem Server. SQL-Werte werden als Parameter übergeben. Ungültige Anfragen erhalten verständliche Fehlermeldungen mit passenden HTTP-Statuscodes.

## Externe API

Die Matches-Ansicht bezieht Wetterdaten von [Open-Meteo](https://open-meteo.com/en/docs) für den ausgewählten Studienort. Regenwahrscheinlichkeit, Temperatur und Wind bestimmen, ob eine Aktivität drinnen oder draußen vorgeschlagen wird. Es werden nur die festen Koordinaten des gewählten Studienorts übertragen, keine Profilangaben.

Die freie API ist für nichtkommerzielle Nutzung ohne Schlüssel verfügbar. Wetterdaten werden mit Quellenangabe und Abrufzeit angezeigt (CC BY 4.0). Das Backend speichert Ergebnisse 15 Minuten im Speicher zwischen. Bei einem Ausfall werden höchstens eine Stunde alte Daten ausdrücklich als letzte verfügbare Vorhersage gekennzeichnet. Ohne verfügbare Daten erscheint eine Fehlermeldung mit Wiederholen-Button und einer allgemeinen Date-Idee; es werden keine Wetterdaten erfunden. Der Rest der App funktioniert unabhängig vom Wetterdienst.

Optional: `API_PORT` ändert den Backend-Port beim gemeinsamen Start; `DB_PATH` wählt eine andere Datenbankdatei. Beispielsweise unter macOS/Linux: `API_PORT=3002 npm run dev`.

## Prüfungsdemo

1. Startseite erklären und „Los geht’s“ wählen.
2. Studienort/Interesse filtern; auch eine leere Trefferliste und einen ungültigen Altersbereich zeigen.
3. Filter zurücksetzen, Lea liken: Match erscheint. Noah liken: kein zusätzliches Match.
4. Matches öffnen, Wetterdaten/Date-Ideen und Quellenangabe zeigen.
5. Profil bearbeiten; Leerzeichen als Studiengang werden abgelehnt, gültige Angaben gespeichert.
6. Seite neu laden: Daten bleiben erhalten. Anschließend Rückgängig und Demo-Reset zeigen.
7. Datenfluss an `App.jsx`, `useDemo.js`, `server/app.js` und der Match-Abfrage in `database.js` erläutern.

Zuordnung zu allen Bewertungskriterien und manuelle Prüfungen: [Prüfungscheckliste](docs/PRUEFUNGS-CHECKLISTE.md).
