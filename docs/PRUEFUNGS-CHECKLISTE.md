<!--
Ordnet die Umsetzung den Bewertungskriterien zu und nennt manuelle Kontrollen vor der
Abgabe. Sie beschreibt außerdem die Prüfungen durch API- und Browsertests und erinnert
an die eigene Code-Erklärung.
-->

# Zuordnung zur Portfolio-Prüfung

Basis: korrigierte Aufgabenstellung, Bewertungstabelle auf Seite 13. Die regulären Einzelpositionen ergeben 40 Punkte; Datenbank (bis 3), externe API (bis 3) und Validierung (bis 2) sind zusätzlich als Bonus aufgeführt. Die Anrechnung des Bonus muss der Dozent klären. Die Umsetzung allein garantiert keine bestimmte Punktzahl.

| Kriterium                | Umsetzung                                                                                            | Nachweis                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Projektstruktur          | Getrennte Ordner für Seiten, Komponenten, Hooks, API, Datenbank und gemeinsame Regeln                | README und Dateibaum                                      |
| Komponenten              | Wiederverwendbare `Photo`, `Navigation`, `Dialog`, `SwipeCard`, `ProfileDetails`                     | Komponenten in Entdecken, Matches und Dialogen            |
| Styling & Responsiveness | Gemeinsames Rot/Grau-Design, Breakpoints, mobile Navigation, reduzierte Bewegung                     | Browser-Layouttests bei 360, 390, 768 und 1440 px         |
| Landingpage              | Erklärt Ziel, Ablauf in drei Schritten und Einstieg in die App                                       | Start-URL `#/`                                            |
| Dynamische Kernfunktion  | Filter, Like/Skip, Wischen, Match-Dialog und Rückgängig ohne Seitenreload                            | Browser- und Touchtests                                   |
| State Management         | Zentraler API-State in `useDemo`; gefilterte Profile abgeleitet; lokaler Dialog-/Filter-State        | `App.jsx` und `hooks/useDemo.js`                          |
| Routing                  | Vier Hash-Routen, Direktlinks, Browser-Zurück und unbekannte Route                                   | `hooks/useRoute.js` und Browsertests                      |
| Bonus Datenbank          | Express liest/schreibt Profile und Entscheidungen in SQLite; SQL bestimmt Matches                    | `server/database.js`, Neustart-Persistenztest             |
| Bonus externe API        | Open-Meteo-Wetter beeinflusst Date-Ideen, inklusive Quelle, Ladezustand, Cache und Ausfallbehandlung | `server/weather.js`, `DateWeather.jsx`, API-/Browsertests |
| Bonus Validierung        | Native HTML-Eingaben plus gemeinsame JavaScript-Regeln im Client und Server                          | Ungültige Profil- und API-Anfragen in Tests               |

## Vor der Abgabe auf einem zweiten Rechner

- [ ] Fertigen Pull Request prüfen und nach `main` übernehmen.
- [ ] Frischen Clone ohne bestehende Pakete oder Datenbank erstellen.
- [ ] `npm install` und `npm run dev` im Hauptordner erfolgreich ausführen.
- [ ] Landingpage, Filter, Like/Skip, gegenseitiges Match, Profil, Rückgängig und Reset durchklicken.
- [ ] `npm run build`, `npm run lint` und `npm test` ausführen.
- [ ] Echte Wetterdaten in der Matches-Ansicht abrufen. Bei gesperrtem Internet den ehrlichen Fehlerzustand zeigen.
- [ ] App stoppen und neu starten: gespeicherte Profilangaben und Entscheidungen sind weiterhin vorhanden.
- [ ] Jeder aktive Prüfling erklärt seinen Anteil sowie Komponenten, Props, State, Events, HTTP und den Datenfluss.
- [ ] Übernommenen Beitrag des ausgeschiedenen Teammitglieds gemäß eurer Absprache kenntlich machen.
- [ ] Präsentation (ca. 15 Minuten), Live-Demo und individuelle Fragen (ca. 5–10 Minuten) proben.

## Reproduzierbare Tests

`npm test` prüft API-Validierung, einzelne und gegenseitige Likes, Skip, doppelte Entscheidungen, Undo/Reset, Datei-Persistenz über erneutes Öffnen von SQLite, Wetterdaten-Verarbeitung, Cache und API-Ausfälle. Die Wetterantworten dieser Tests sind deterministische Testdaten.

`npm run test:e2e` prüft mit Chromium die echten Seiten und HTTP-Aufrufe gegen eine separate Testdatenbank: Landingpage, Navigation, Fotos, Entscheidungen, Matches nach Reload, Formulare, Wetteranzeige und Ausfallmeldung, vier Bildschirmbreiten, Touch-Wischen und Tastatur. Die Wetterantwort im UI-Test wird gezielt simuliert; der echte Dienst wird zusätzlich manuell/live geprüft.

Die Testdatenbank liegt unter `test-results/`, die normale Datenbank unter `server/data/`. Beide Verzeichnisse werden nicht versioniert. Screenshots der Layouttests liegen ebenfalls unter `test-results/`.
