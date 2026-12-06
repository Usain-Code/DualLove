/*
 * Zeigt die Startseite mit Ziel der App, einer Erklärung in drei Schritten und dem
 * Button zum Entdecken. Sie führt keine Datenbankabfragen aus, sondern erhält die
 * Navigationsfunktion von der App.
 */

import Icon from "../components/Icon";
export default function Landing({ navigate }) {
  return (
    <section className="about-page">
      <span className="soft-label">Dating für die DHBW-Community</span>
      <h1>
        Dual studieren.
        <br />
        <span>Zusammen funken.</span>
      </h1>
      <p>
        Zwischen Theorie und Praxis ist Platz für jemanden, der deinen Alltag
        versteht. Entdecke Menschen aus der DHBW-Community – und vielleicht
        euren gemeinsamen Anfang.
      </p>
      <button className="button primary" onClick={() => navigate("discover")}>
        Los geht’s
        <Icon name="arrow" />
      </button>
      <div className="about-steps">
        {[
          [
            "01",
            "Zeig dich.",
            "Dein Studienort, deine Interessen, deine Persönlichkeit.",
          ],
          [
            "02",
            "Entdecke Menschen.",
            "Ein Profil nach dem anderen. Du entscheidest, wer dich interessiert.",
          ],
          [
            "03",
            "Findet zusammen.",
            "Aus zwei gegenseitigen Likes wird ein Match.",
          ],
        ].map(([n, h, p]) => (
          <article key={n}>
            <span>{n}</span>
            <h2>{h}</h2>
            <p>{p}</p>
          </article>
        ))}
      </div>
      <p className="page-note">
        Für Volljährige · Eigenständiges Studienprojekt, keine offizielle
        DHBW-Anwendung.
      </p>
    </section>
  );
}
