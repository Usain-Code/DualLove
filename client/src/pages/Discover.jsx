/*
 * Setzt die Entdecken-Ansicht aus Profilkarte, Profildetails, Filterzugang und Like-,
 * Skip- und Rückgängig-Buttons zusammen. Wenn keine passenden Profile übrig sind,
 * zeigt sie einen passenden Leerzustand mit nächsten Handlungsmöglichkeiten.
 */

import SwipeCard from "../components/SwipeCard";
import ProfileDetails from "../components/ProfileDetails";
import HeartMark from "../components/HeartMark";
import Icon from "../components/Icon";
export default function Discover({
  current,
  count,
  filters,
  openFilters,
  leaving,
  decide,
  undo,
  canUndo,
  reset,
  clearFilters,
  openDetails,
}) {
  const filtered =
    filters.campus !== "all" ||
    filters.interest !== "all" ||
    filters.minAge !== 18 ||
    filters.maxAge !== 35;
  return (
    <section className="discover-page" aria-labelledby="discover-title">
      <header className="page-heading">
        <div>
          <p className="eyebrow">EIN CAMPUS. VIELE MÖGLICHKEITEN.</p>
          <h1 id="discover-title">
            Dein nächster <span>Funke.</span>
          </h1>
          <p className="heading-subtitle">
            Vielleicht beginnt’s mit einem Hallo.
          </p>
        </div>
        <button
          aria-label="Filter"
          className={`filter-button ${filtered ? "has-filters" : ""}`}
          onClick={openFilters}
        >
          <Icon name="filter" />
          <span>Filter</span>
          {filtered && <span className="filter-dot" />}
        </button>
      </header>
      <div className="discovery-grid">
        <div className="deck-column">
          <div className="deck-meta">
            <span>
              <Icon name="pin" />
              {filters.campus === "all"
                ? "Alle DHBW-Standorte"
                : filters.campus}
            </span>
            <span>
              {count} {count === 1 ? "Profil" : "Profile"}
            </span>
          </div>
          {current ? (
            <>
              <div className="card-deck">
                <div className="deck-back" aria-hidden="true" />
                <SwipeCard
                  key={current.id}
                  profile={current}
                  leaving={leaving}
                  onDecision={decide}
                  onDetails={openDetails}
                />
              </div>
              <div className="swipe-actions">
                <button
                  className="round-action undo-action"
                  aria-label="Letzte Entscheidung zurücknehmen"
                  disabled={!canUndo || !!leaving}
                  onClick={undo}
                >
                  <Icon name="undo" />
                </button>
                <button
                  className="round-action skip-action"
                  aria-label={`${current.name} überspringen`}
                  disabled={!!leaving}
                  onClick={() => decide("skip")}
                >
                  <Icon name="cross" />
                </button>
                <button
                  className="round-action like-action"
                  aria-label={`${current.name} liken`}
                  disabled={!!leaving}
                  onClick={() => decide("like")}
                >
                  <Icon name="heart" />
                </button>
              </div>
              <p className="swipe-hint">
                Nach links weiter. Nach rechts vielleicht mehr.
              </p>
            </>
          ) : (
            <div className="empty-deck">
              <HeartMark />
              <h2>
                {filtered
                  ? "Noch kein Funke in Sicht."
                  : "Du bist auf dem neuesten Stand."}
              </h2>
              <p>
                {filtered
                  ? "Probiere einen anderen Standort oder lockere deine Filter."
                  : "Alle Beispielprofile gesehen. Du kannst die Demo noch einmal starten."}
              </p>
              <button
                className="button primary"
                onClick={filtered ? clearFilters : reset}
              >
                {filtered ? "Filter zurücksetzen" : "Demo neu starten"}
              </button>
              {canUndo && (
                <button className="text-button" onClick={undo}>
                  Letzte Entscheidung zurücknehmen
                </button>
              )}
            </div>
          )}
        </div>
        {current ? (
          <ProfileDetails key={current.id} profile={current} />
        ) : (
          <section className="quiet-panel">
            <p className="eyebrow">GUTE VERBINDUNGEN BRAUCHEN ZEIT</p>
            <h2>
              Ein guter Anfang
              <br />
              ist schon gemacht.
            </h2>
            <p>Deine gegenseitigen Likes findest du bei deinen Matches.</p>
          </section>
        )}
      </div>
    </section>
  );
}
