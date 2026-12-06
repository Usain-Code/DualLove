/*
 * Zeigt zusätzliche Angaben eines übergebenen Profils wie Antwort auf eine
 * Profilfrage, Interessen, Biografie und Date-Vorschlag. Dieselbe Darstellung wird in
 * der Entdecken-Ansicht und im Profildialog verwendet.
 */

import Icon from "./Icon";
export default function ProfileDetails({ profile }) {
  return (
    <div className="details-column">
      <section className="prompt-card">
        <span className="eyebrow">ETWAS MEHR {profile.name.toUpperCase()}</span>
        <Icon name="quote" />
        <h2>{profile.prompt}</h2>
        <p>{profile.answer}</p>
      </section>
      <section className="detail-section">
        <h3>Das macht mich aus</h3>
        <div className="interest-tags">
          {profile.interests.map((i) => (
            <span key={i}>{i}</span>
          ))}
        </div>
        <p className="bio">{profile.bio}</p>
      </section>
      <section className="date-card">
        <span className="date-icon">
          <Icon name="pin" />
        </span>
        <div>
          <h3>Unsere erste Verabredung?</h3>
          <p>{profile.date}</p>
        </div>
      </section>
      <p className="detail-footnote">
        Gleicher Studienalltag. Vielleicht mehr gemeinsam.
      </p>
    </div>
  );
}
