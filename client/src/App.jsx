/*
 * Die zentrale React-Komponente verbindet Seiten, Daten-Hooks und Dialoge und hält
 * lokale Zustände wie Filter und die aktuell offene Meldung. Ihre Ereignisfunktionen
 * steuern Likes, Überspringen, Rückgängig und Demo-Reset und reagieren auf die vom
 * Backend zurückgegebenen Daten.
 */

import { useRef, useState } from "react";
import { DEFAULT_FILTERS, DEFAULT_SELF } from "../../shared/catalog.mjs";
import { useDemo } from "./hooks/useDemo";
import { ROUTES, useRoute } from "./hooks/useRoute";
import AppShell from "./components/AppShell";
import AppDialogs from "./components/AppDialogs";
import Landing from "./pages/Landing";
import Discover from "./pages/Discover";
import Matches from "./pages/Matches";
import ProfilePage from "./pages/ProfilePage";
import "./App.css";

export default function App() {
  const demo = useDemo();
  const { page, go } = useRoute();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [modal, setModal] = useState(null);
  const [leaving, setLeaving] = useState(null);
  const [notice, setNotice] = useState("");
  const deciding = useRef(false);
  const {
    profiles = [],
    decisions = {},
    matches = [],
    self = DEFAULT_SELF,
    canUndo = false,
  } = demo.data || {};
  const visible = profiles.filter(
    (p) =>
      !decisions[p.id] &&
      (filters.campus === "all" || p.campus === filters.campus) &&
      (filters.interest === "all" || p.interests.includes(filters.interest)) &&
      p.age >= filters.minAge &&
      p.age <= filters.maxAge,
  );
  const current = visible[0];
  const open = (value) => setModal({ ...value, page });
  const close = () => setModal(null);
  function navigate(next) {
    close();
    go(next);
  }
  async function decide(decision) {
    if (!current || deciding.current || demo.busy || modal?.page === page)
      return;
    const profile = current;
    deciding.current = true;
    setLeaving(decision);
    try {
      const next = await demo.decide(profile.id, decision);
      const matched = next.matches.some((p) => p.id === profile.id);
      setNotice(
        matched
          ? `Du hast ein Demo-Match mit ${profile.name}.`
          : decision === "like"
            ? `Like für ${profile.name} gespeichert.`
            : `${profile.name} übersprungen.`,
      );
      if (matched && window.location.hash === ROUTES.discover)
        setModal({ type: "match", profile, page: "discover" });
    } catch {
      /* useDemo zeigt den konkreten Fehler; das Profil bleibt verfügbar. */
    } finally {
      setLeaving(null);
      deciding.current = false;
    }
  }
  async function undo() {
    try {
      await demo.undo();
      setNotice(
        "Letzte Entscheidung und ein daraus entstandenes Match wurden zurückgenommen.",
      );
    } catch {
      /* Fehlerbanner */
    }
  }
  async function reset() {
    if (demo.busy) return;
    try {
      await demo.reset();
      setFilters(DEFAULT_FILTERS);
      navigate("discover");
      setNotice("Neue Runde: Alle Beispielprofile sind wieder da.");
    } catch {
      /* Fehlerbanner */
    }
  }
  return (
    <AppShell
      page={page}
      navigate={navigate}
      self={self}
      matches={matches}
      reset={reset}
      busy={demo.busy}
      openDetails={(profile) => open({ type: "details", profile })}
    >
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {notice}
      </div>
      {demo.error && (
        <div className="app-alert" role="alert">
          <p>{demo.error}</p>
          <button className="text-button" onClick={demo.retry}>
            Stand neu laden
          </button>
        </div>
      )}
      {page === "home" && <Landing navigate={navigate} />}
      {!demo.data && page !== "home" && page !== "notfound" && !demo.error && (
        <p className="loading-message" role="status">
          Die Demo wird geladen …
        </p>
      )}
      {demo.data && page === "discover" && (
        <Discover
          current={current}
          count={visible.length}
          filters={filters}
          openFilters={() => {
            if (!demo.busy) open({ type: "filters" });
          }}
          leaving={leaving}
          decide={decide}
          undo={undo}
          canUndo={canUndo && !demo.busy}
          reset={reset}
          clearFilters={() => setFilters(DEFAULT_FILTERS)}
          openDetails={() => open({ type: "details", profile: current })}
        />
      )}
      {demo.data && page === "matches" && (
        <Matches
          matches={matches}
          self={self}
          navigate={navigate}
          openProfile={(profile) => open({ type: "details", profile })}
        />
      )}
      {demo.data && page === "profile" && (
        <ProfilePage
          key={self.id}
          self={self}
          save={demo.save}
          busy={demo.busy}
        />
      )}
      {page === "notfound" && (
        <section className="content-page">
          <h1>Diese Seite gibt es nicht.</h1>
          <button className="button primary" onClick={() => navigate("home")}>
            Zur Startseite
          </button>
        </section>
      )}
      <AppDialogs
        modal={modal?.page === page ? modal : null}
        close={close}
        filters={filters}
        self={self}
        navigate={navigate}
        applyFilters={(next) => {
          setFilters(next);
          close();
        }}
      />
    </AppShell>
  );
}
