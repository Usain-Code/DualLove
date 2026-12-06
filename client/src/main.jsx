/*
 * Verbindet React über createRoot mit dem root-Element aus der HTML-Datei und zeigt
 * die App-Komponente an. Zusätzlich lädt sie die globalen CSS-Regeln und aktiviert den
 * React-Entwicklungsmodus StrictMode.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
