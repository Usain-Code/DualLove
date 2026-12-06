/*
 * Lädt das zum übergebenen Profil gehörende Bild über dessen relativen Bildpfad. Wenn
 * das Bild nicht geladen werden kann, zeigt die Komponente stattdessen einen
 * Platzhalter mit dem Anfangsbuchstaben des Namens.
 */

import { useState } from "react";
export default function Photo({ profile, className = "" }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div
      className={`photo-fallback ${className}`}
      role="img"
      aria-label={`Platzhalter für ${profile.name}`}
    >
      <span>{profile.name[0]}</span>
    </div>
  ) : (
    <img
      className={className}
      src={`${import.meta.env.BASE_URL}${profile.image}`}
      alt={`Symbolfoto für das fiktive Profil ${profile.name}`}
      style={{ objectPosition: profile.position }}
      onError={() => setFailed(true)}
      draggable="false"
    />
  );
}
