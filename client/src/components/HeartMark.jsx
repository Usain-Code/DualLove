/*
 * Zeichnet das facettierte Herzlogo direkt mit SVG-Flächen. Dadurch können
 * verschiedene Stellen der Oberfläche dasselbe Logo ohne separate Bilddatei verwenden.
 */

export default function HeartMark() {
  return (
    <svg className="heart-mark" viewBox="0 0 100 90" aria-hidden="true">
      <path fill="#df0029" d="M0 23 25 0 50 23 75 0 100 23v27L50 90 0 50Z" />
      <path fill="#73787f" d="m75 0 25 23v27L50 90V23Z" />
      <path fill="#b00025" d="m25 45 25-22L75 0v35L25 70Z" />
    </svg>
  );
}
