/*
 * Baut den wiederverwendbaren Seitenrahmen aus Logo, Navigation, Seitenleiste,
 * Kopfbereich, Hauptinhalt und Fußbereich. Bei einem Ansichtswechsel aktualisiert sie
 * den Browser-Titel und setzt den Fokus auf den Hauptinhalt.
 */

import { useEffect, useRef } from "react";
import HeartMark from "./HeartMark";
import Icon from "./Icon";
import Navigation from "./Navigation";
import Photo from "./Photo";
export default function AppShell({
  page,
  navigate,
  self,
  matches,
  reset,
  busy,
  openDetails,
  children,
}) {
  const main = useRef(null);
  useEffect(() => {
    const titles = {
      home: "Start",
      discover: "Entdecken",
      matches: "Matches",
      profile: "Mein Profil",
    };
    document.title = `${titles[page] || "Seite nicht gefunden"} · DualLove`;
    main.current?.focus({ preventScroll: true });
  }, [page]);
  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Zum Inhalt springen
      </a>
      <aside className="sidebar">
        <button
          className="brand"
          aria-label="DualLove – Startseite"
          onClick={() => navigate("home")}
        >
          <HeartMark />
          <span>
            Dual<span>Love</span>
          </span>
        </button>
        <p className="brand-caption">DEIN CAMPUS. DEIN FUNKE.</p>
        <Navigation page={page} navigate={navigate} count={matches.length} />
        <div className="sidebar-matches">
          <h2>
            Deine Verbindungen<span>{matches.length}</span>
          </h2>
          {matches.length ? (
            <div className="mini-matches">
              {matches.slice(0, 3).map((p) => (
                <button key={p.id} onClick={() => openDetails(p)}>
                  <Photo profile={p} />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="sidebar-empty">
              <span>
                <Icon name="heart" />
              </span>
              <p>
                Ein Like kann der
                <br />
                Anfang von mehr sein.
              </p>
            </div>
          )}
        </div>
        <div className="sidebar-bottom">
          <button
            className="self-button"
            aria-label="Eigenes Profil öffnen"
            onClick={() => navigate("profile")}
          >
            <span className="mini-avatar">{self.name[0].toUpperCase()}</span>
            <span>
              <strong>{self.name}</strong>
              <small>DHBW {self.campus}</small>
            </span>
            <Icon name="arrow" />
          </button>
          <div className="sidebar-links">
            <button onClick={() => navigate("home")}>Über DualLove</button>
            <button disabled={busy} onClick={reset}>
              Demo zurücksetzen
            </button>
          </div>
          <p className="prototype-label">
            <span /> Demo · fiktive Profile
          </p>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span className="topbar-context">
            <span className="tiny-heart">
              <Icon name="heart" />
            </span>
            Ein gemeinsamer Alltag verbindet.
          </span>
          <span className="demo-label">
            DHBW COMMUNITY <span>· DEMO</span>
          </span>
        </header>
        <main id="main-content" tabIndex="-1" ref={main}>
          {children}
        </main>
        <footer className="main-footer">
          <span>Made for your dual life.</span>
          <button onClick={() => navigate("home")}>
            DualLove · Studienprojekt
          </button>
          <button disabled={busy} onClick={reset}>
            Demo zurücksetzen
          </button>
        </footer>
      </div>
      <Navigation
        page={page}
        navigate={navigate}
        count={matches.length}
        mobile
      />
    </div>
  );
}
