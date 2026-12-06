/*
 * Zeichnet ein gewünschtes Symbol wie Herz, Filter, Pfeil oder Häkchen anhand seines
 * Namens als SVG. Die einzelnen Symbole sind als Pfaddefinitionen in dieser Datei
 * hinterlegt.
 */

export default function Icon({ name, className = "" }) {
  const paths = {
    cards: "m5 5 11-2 4 15-11 3L5 5ZM4 9l-2 1 3 11 3-1",
    heart:
      "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
    user: "M20 21v-2a7 7 0 0 0-14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    cross: "m6 6 12 12M6 18 18 6",
    pin: "M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    filter: "M4 7h9m4 0h3M4 17h3m4 0h9M13 4v6M7 14v6",
    undo: "M3 10h12a6 6 0 0 1 0 12M3 10l6-6M3 10l6 6",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    book: "M3 4h6a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H3V4ZM21 4h-6a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h6V4Z",
    info: "M12 11v6M12 7v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
    check: "m5 12 4 4L19 6",
    quote: "M9 5H3v7h5a6 6 0 0 1-5 6M21 5h-6v7h5a6 6 0 0 1-5 6",
  };
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
