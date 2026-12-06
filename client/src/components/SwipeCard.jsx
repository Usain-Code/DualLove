/*
 * Zeigt das aktuelle Profil als Karte und verarbeitet horizontales Ziehen mit Maus
 * oder Touch sowie die Pfeiltasten. Bei ausreichender Wischbewegung meldet sie like
 * oder skip an die App; das Speichern selbst übernimmt sie nicht.
 */

import { useRef, useState } from "react";
import Photo from "./Photo";
import Icon from "./Icon";
export default function SwipeCard({ profile, leaving, onDecision, onDetails }) {
  const [drag, setDrag] = useState(0);
  const start = useRef(null);
  function finish(e, cancelled = false) {
    const origin = start.current;
    start.current = null;
    setDrag(0);
    if (!origin || cancelled) return;
    const delta = e.clientX - origin.x;
    if (
      Math.abs(delta) > 85 &&
      Math.abs(delta) > Math.abs(e.clientY - origin.y) * 1.2
    )
      onDecision(delta > 0 ? "like" : "skip");
  }
  return (
    <article
      className={`swipe-card ${leaving ? `leaving-${leaving}` : ""}`}
      aria-label={`Profil von ${profile.name}`}
      tabIndex="0"
      style={{ "--drag": `${drag}px`, "--tilt": `${drag / 18}deg` }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          onDecision(e.key === "ArrowRight" ? "like" : "skip");
        }
      }}
      onPointerDown={(e) => {
        if (leaving || e.button !== 0 || e.target.closest("button")) return;
        start.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current)
          setDrag(Math.max(-180, Math.min(180, e.clientX - start.current.x)));
      }}
      onPointerUp={(e) => finish(e)}
      onPointerCancel={(e) => finish(e, true)}
    >
      <Photo profile={profile} className="card-photo" />
      <div className="card-shade" />
      <span className="card-badge">DHBW {profile.campus}</span>
      {Math.abs(drag) > 35 && (
        <span
          className={`swipe-stamp ${drag > 0 ? "stamp-like" : "stamp-skip"}`}
        >
          {drag > 0 ? "LIKE" : "WEITER"}
        </span>
      )}
      <div className="card-copy">
        <p className="card-kicker">ZWISCHEN THEORIE & CHEMIE.</p>
        <h2>
          {profile.name}
          <span>, {profile.age}</span>
        </h2>
        <p className="card-course">
          <Icon name="book" />
          {profile.course} · {profile.semester}. Semester
        </p>
        <p className="card-location">
          <Icon name="pin" />
          {profile.campus}
        </p>
        <div className="card-bottom">
          <span>Offen für einen echten Funken.</span>
          <button
            className="card-info"
            aria-label={`Mehr über ${profile.name}`}
            onClick={onDetails}
          >
            <Icon name="info" />
          </button>
        </div>
      </div>
    </article>
  );
}
