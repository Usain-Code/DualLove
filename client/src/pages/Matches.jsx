/*
 * Zeigt die vom Backend ermittelten gegenseitigen Matches als anklickbare
 * Profilkacheln oder eine Erklärung, wenn noch keine Matches bestehen. Zusätzlich
 * bindet sie die Wetter- und Date-Ideen-Komponente ein.
 */

import Photo from "../components/Photo";
import Icon from "../components/Icon";
import DateWeather from "../components/DateWeather";
export default function Matches({ matches, navigate, openProfile, self }) {
  return (
    <section className="content-page" aria-labelledby="matches-title">
      <header className="page-heading">
        <div>
          <p className="eyebrow">DAS INTERESSE IST GEGENSEITIG.</p>
          <h1 id="matches-title">
            Es hat <span>gefunkt.</span>
          </h1>
          <p className="heading-subtitle">
            {matches.length
              ? "Zwei Likes. Und vielleicht der Anfang von mehr."
              : "Dein nächster guter Anfang wartet schon."}
          </p>
        </div>
        <span className="count-pill">
          {matches.length} {matches.length === 1 ? "Match" : "Matches"}
        </span>
      </header>
      {matches.length ? (
        <>
          <div className="match-grid">
            {matches.map((p) => (
              <button
                className="match-tile"
                key={p.id}
                onClick={() => openProfile(p)}
                aria-label={`Match mit ${p.name} ansehen`}
              >
                <div className="match-photo">
                  <Photo profile={p} />
                  <span className="match-heart">
                    <Icon name="heart" />
                  </span>
                </div>
                <div className="match-caption">
                  <h2>
                    {p.name}, {p.age}
                  </h2>
                  <p>
                    {p.campus} · {p.course}
                  </p>
                  <span>
                    Profil ansehen
                    <Icon name="arrow" />
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="page-note">
            Demo-Matches mit vorbereiteten Gegenlikes. Ein Chat folgt später.
          </p>
        </>
      ) : (
        <div className="empty-matches">
          <div className="empty-heart">
            <Icon name="heart" />
          </div>
          <h2>Für einen Funken braucht’s zwei.</h2>
          <p>
            Wenn ihr euch gegenseitig liked, erscheint euer Match genau hier.
          </p>
          <button
            className="button primary"
            onClick={() => navigate("discover")}
          >
            Menschen entdecken
            <Icon name="arrow" />
          </button>
        </div>
      )}
      <DateWeather initialCampus={self.campus} />
    </section>
  );
}
