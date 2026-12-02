import { useEffect, useRef, useState } from "react";
import "./App.css";

// Fiktive Angaben und Gegenlikes. Die Fotos sind reine Symbolbilder.
const photo = (name) => `${import.meta.env.BASE_URL}duallove/${name}.jpg`;
const PROFILES = [
  {
    id: 1,
    name: "Lea",
    age: 22,
    campus: "Lörrach",
    course: "BWL",
    semester: 4,
    image: photo("lea"),
    position: "50% 40%",
    interests: ["Kaffee", "Reisen", "Sport"],
    bio: "Espresso vor der Vorlesung. Aperitivo danach. Dazwischen finden wir schon Zeit für ein Date.",
    prompt: "Wir verstehen uns, wenn …",
    answer:
      "du auch findest, dass „nur kurz einen Kaffee trinken“ ein ganzer Nachmittag werden darf.",
    date: "Kaffee holen & am Rhein entlanglaufen.",
    likesYou: true,
  },
  {
    id: 2,
    name: "Noah",
    age: 23,
    campus: "Stuttgart",
    course: "Wirtschaftsinformatik",
    semester: 5,
    image: photo("Noah"),
    position: "50% 38%",
    interests: ["Musik", "Gaming", "Reisen"],
    bio: "Tagsüber Code, abends Konzerte. Mein nächstes Abenteuer braucht noch eine Begleitung.",
    prompt: "Eine Sache, für die ich immer Zeit habe …",
    answer:
      "Live-Musik. Egal, ob auf einer großen Bühne oder in einer kleinen Bar um die Ecke.",
    date: "Ein Konzert einer Band, die wir beide noch nicht kennen.",
    likesYou: false,
  },
  {
    id: 3,
    name: "Mila",
    age: 21,
    campus: "Lörrach",
    course: "Wirtschaftsinformatik",
    semester: 3,
    image: photo("mila"),
    position: "50% 35%",
    interests: ["Musik", "Kaffee", "Gaming"],
    bio: "Für gute Playlists, schlechte Wortspiele und jemanden, der mit mir über beides lacht.",
    prompt: "Mein ungewöhnlichstes Talent …",
    answer:
      "Ich finde zu jeder Situation den passenden Song. Für unser erstes Date hätte ich schon drei.",
    date: "Platten stöbern und danach den besten Kuchen der Stadt suchen.",
    likesYou: false,
  },
  {
    id: 4,
    name: "Deniz",
    age: 21,
    campus: "Lörrach",
    course: "Wirtschaftsinformatik - Application Management",
    semester: 3,
    image: photo("Deniz"),
    position: "50% 35%",
    interests: ["Sport", "Kochen", "Reisen"],
    bio: "Ich gebe dir backshots, du kochst währenddessen. Beim Abwasch verhandeln wir dann noch mal.",
    prompt: "Mein perfekter Sonntag …",
    answer:
      "Spät frühstücken, ohne Ziel loslaufen und abends zusammen etwas Neues kochen.",
    date: "Auf dem Wochenmarkt Zutaten aussuchen. Ohne Rezept.",
    likesYou: true,
  },
  {
    id: 5,
    name: "Lina",
    age: 22,
    campus: "Karlsruhe",
    course: "Informatik",
    semester: 4,
    image: photo("lina"),
    position: "50% 35%",
    interests: ["Kochen", "Musik", "Kaffee"],
    bio: "Zu viele offene Browser-Tabs, aber immer offen für einen spontanen Plan.",
    prompt: "Du bringst mich zum Lächeln mit …",
    answer:
      "einer ehrlichen Nachricht, einem richtig schlechten Witz oder einer neuen Lieblingsplaylist.",
    date: "Ein Picknick mit selbstgemachter Pizza.",
    likesYou: true,
  },
  {
    id: 6,
    name: "Layth",
    age: 26,
    campus: "Lörrach",
    course: "Wirtschaftsinformatik",
    semester: 3,
    image: photo("layth"),
    position: "50% 36%",
    interests: ["Sport", "Gaming", "Kochen"],
    bio: "Lieber ein langer Spaziergang als endlos Smalltalk. Bonuspunkte, wenn ein Hund dabei ist.",
    prompt: "Lass uns zusammen …",
    answer:
      "die Wanderung machen, die schon seit Monaten auf unserer Liste steht. Mit genug Snacks natürlich.",
    date: "Eine kleine Wanderung mit großer Aussicht.",
    likesYou: false,
  },
];
const CAMPUSES = [...new Set(PROFILES.map((p) => p.campus))].sort();
const INTERESTS = [...new Set(PROFILES.flatMap((p) => p.interests))].sort();
const DEFAULT_FILTERS = {
  campus: "all",
  interest: "all",
  minAge: 18,
  maxAge: 35,
};
const DEFAULT_SELF = {
  name: "Du",
  age: 22,
  campus: "Lörrach",
  course: "Wirtschaftsinformatik",
  bio: "",
  interests: ["Kaffee", "Musik"],
};
const STORAGE_KEY = "duallove-demo-v2";
const NAV = [
  { id: "discover", label: "Entdecken", icon: "cards" },
  { id: "matches", label: "Matches", icon: "heart" },
  { id: "profile", label: "Mein Profil", icon: "user" },
];

function loadDemo() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const decisions = {};
    for (const p of PROFILES)
      if (["like", "skip"].includes(stored?.decisions?.[p.id]))
        decisions[p.id] = stored.decisions[p.id];
    const self = stored?.self;
    const valid =
      self &&
      typeof self.name === "string" &&
      self.name.trim().length >= 2 &&
      self.name.length <= 40 &&
      Number.isInteger(self.age) &&
      self.age >= 18 &&
      self.age <= 120 &&
      CAMPUSES.includes(self.campus) &&
      typeof self.course === "string" &&
      self.course.length <= 60 &&
      typeof self.bio === "string" &&
      self.bio.length <= 300 &&
      Array.isArray(self.interests) &&
      self.interests.length > 0 &&
      self.interests.length <= 5 &&
      self.interests.every((i) => INTERESTS.includes(i));
    return { decisions, self: valid ? self : DEFAULT_SELF };
  } catch {
    return { decisions: {}, self: DEFAULT_SELF };
  }
}

function Icon({ name, className = "" }) {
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
function HeartMark() {
  return (
    <svg className="heart-mark" viewBox="0 0 100 90" aria-hidden="true">
      <path fill="#df0029" d="M0 23 25 0 50 23 75 0 100 23v27L50 90 0 50Z" />
      <path fill="#73787f" d="m75 0 25 23v27L50 90V23Z" />
      <path fill="#b00025" d="m25 45 25-22L75 0v35L25 70Z" />
    </svg>
  );
}
function Photo({ profile, className = "" }) {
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
      src={profile.image}
      alt={`Symbolfoto für das fiktive Profil ${profile.name}`}
      style={{ objectPosition: profile.position }}
      onError={() => setFailed(true)}
      draggable="false"
    />
  );
}
function Navigation({ page, navigate, count, mobile = false }) {
  return (
    <nav
      className={mobile ? "mobile-nav" : "side-nav"}
      aria-label="Hauptnavigation"
    >
      {NAV.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${page === item.id ? "active" : ""}`}
          aria-current={page === item.id ? "page" : undefined}
          onClick={() => navigate(item.id)}
        >
          <Icon name={item.icon} />
          <span>{item.label}</span>
          {item.id === "matches" && count > 0 && (
            <span className="nav-count">{count}</span>
          )}
        </button>
      ))}
    </nav>
  );
}
// Das native dialog-Element übernimmt Fokusfalle und Escape-Unterstützung.
function Dialog({ title, onClose, children, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-inner">
        <button
          className="icon-button dialog-close"
          aria-label="Schließen"
          onClick={onClose}
        >
          <Icon name="cross" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function FilterDialog({ filters, onApply, onClose }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState("");
  function update(key, value) {
    setDraft((old) => ({ ...old, [key]: value }));
    setError("");
  }
  return (
    <Dialog title="Entdecken filtern" onClose={onClose}>
      <span className="eyebrow">DEINE VORLIEBEN</span>
      <h2>Wer passt zu dir?</h2>
      <p className="muted">Ein paar Gemeinsamkeiten sind ein guter Anfang.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (Number(draft.minAge) > Number(draft.maxAge)) {
            setError(
              "Das Mindestalter muss kleiner oder gleich dem Höchstalter sein.",
            );
            return;
          }
          onApply({
            ...draft,
            minAge: Number(draft.minAge),
            maxAge: Number(draft.maxAge),
          });
        }}
      >
        <label htmlFor="campus">Studienort</label>
        <select
          id="campus"
          value={draft.campus}
          onChange={(e) => update("campus", e.target.value)}
        >
          <option value="all">Alle Standorte</option>
          {CAMPUSES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div className="form-row">
          <div>
            <label htmlFor="min-age">Alter von</label>
            <input
              id="min-age"
              type="number"
              min="18"
              max="120"
              required
              value={draft.minAge}
              onChange={(e) => update("minAge", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="max-age">Alter bis</label>
            <input
              id="max-age"
              type="number"
              min="18"
              max="120"
              required
              value={draft.maxAge}
              onChange={(e) => update("maxAge", e.target.value)}
            />
          </div>
        </div>
        <label htmlFor="interest">Interesse</label>
        <select
          id="interest"
          value={draft.interest}
          onChange={(e) => update("interest", e.target.value)}
        >
          <option value="all">Alle Interessen</option>
          {INTERESTS.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setDraft(DEFAULT_FILTERS);
              setError("");
            }}
          >
            Zurücksetzen
          </button>
          <button className="button primary" type="submit">
            Filter anwenden
            <Icon name="check" />
          </button>
        </div>
      </form>
    </Dialog>
  );
}
function ProfileDetails({ profile }) {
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
function SwipeCard({ profile, leaving, onDecision, onDetails }) {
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
function Discover({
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
function Matches({ matches, navigate, openProfile }) {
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
    </section>
  );
}
function ProfilePage({ self, save }) {
  const [draft, setDraft] = useState(self);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  function update(key, value) {
    setDraft((p) => ({ ...p, [key]: value }));
    setSaved(false);
    setError("");
  }
  return (
    <section
      className="content-page profile-page"
      aria-labelledby="profile-title"
    >
      <header className="page-heading">
        <div>
          <p className="eyebrow">MEHR DU. MEHR GEMEINSAMKEITEN.</p>
          <h1 id="profile-title">
            Zeig, wer <span>du bist.</span>
          </h1>
          <p className="heading-subtitle">
            Ein kleines Profil. Ein guter erster Eindruck.
          </p>
        </div>
      </header>
      <div className="edit-layout">
        <aside className="self-preview">
          <div className="self-avatar">
            {draft.name.trim()[0]?.toUpperCase() || "D"}
            <span>
              <Icon name="heart" />
            </span>
          </div>
          <h2>
            {draft.name || "Dein Name"}, {draft.age || "…"}
          </h2>
          <p>DHBW {draft.campus}</p>
          <span className="soft-label">Dein Demo-Profil</span>
        </aside>
        <form
          className="profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.name.trim().length < 2) {
              setError("Gib einen Vornamen mit mindestens 2 Zeichen ein.");
              return;
            }
            if (draft.interests.length < 1) {
              setError("Wähle mindestens ein Interesse aus.");
              return;
            }
            save({
              ...draft,
              name: draft.name.trim(),
              course: draft.course.trim(),
              age: Number(draft.age),
            });
            setSaved(true);
          }}
        >
          <div className="form-row">
            <div>
              <label htmlFor="self-name">Vorname</label>
              <input
                id="self-name"
                value={draft.name}
                minLength="2"
                maxLength="40"
                required
                onChange={(e) => update("name", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="self-age">Alter</label>
              <input
                id="self-age"
                type="number"
                min="18"
                max="120"
                required
                value={draft.age}
                onChange={(e) => update("age", e.target.value)}
              />
            </div>
          </div>
          <label htmlFor="self-campus">Studienort</label>
          <select
            id="self-campus"
            value={draft.campus}
            onChange={(e) => update("campus", e.target.value)}
          >
            {CAMPUSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <label htmlFor="self-course">Studiengang</label>
          <input
            id="self-course"
            value={draft.course}
            maxLength="60"
            minLength="2"
            required
            onChange={(e) => update("course", e.target.value)}
          />
          <label htmlFor="self-bio">Das solltest du über mich wissen</label>
          <textarea
            id="self-bio"
            rows="3"
            value={draft.bio}
            maxLength="300"
            placeholder="Zum Beispiel: Für einen Kaffee zwischen zwei Vorlesungen bin ich immer zu haben …"
            onChange={(e) => update("bio", e.target.value)}
          />
          <div className="field-caption">{draft.bio.length}/300</div>
          <fieldset className="interest-fieldset">
            <legend>
              Deine Interessen <span>Wähle bis zu 5</span>
            </legend>
            <div className="interest-options">
              {INTERESTS.map((i) => (
                <button
                  className={draft.interests.includes(i) ? "selected" : ""}
                  type="button"
                  key={i}
                  aria-pressed={draft.interests.includes(i)}
                  disabled={
                    !draft.interests.includes(i) && draft.interests.length >= 5
                  }
                  onClick={() =>
                    update(
                      "interests",
                      draft.interests.includes(i)
                        ? draft.interests.filter((v) => v !== i)
                        : [...draft.interests, i],
                    )
                  }
                >
                  {i}
                  {draft.interests.includes(i) && <Icon name="check" />}
                </button>
              ))}
            </div>
          </fieldset>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="save-row">
            <button className="button primary" type="submit">
              Profil speichern
              <Icon name="check" />
            </button>
            <span role="status" className="save-status">
              {saved ? "Profil gespeichert." : ""}
            </span>
          </div>
          <p className="page-note">
            Nur auf diesem Gerät gespeichert. Dein Profil wird in dieser Demo
            nicht veröffentlicht.
          </p>
        </form>
      </div>
    </section>
  );
}
function About({ navigate }) {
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
export default function App() {
  const [initial] = useState(loadDemo);
  const [decisions, setDecisions] = useState(initial.decisions);
  const [self, setSelf] = useState(initial.self);
  const [page, setPage] = useState("discover");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [modal, setModal] = useState(null);
  const [leaving, setLeaving] = useState(null);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const timer = useRef(null);
  const deciding = useRef(false);
  const matches = PROFILES.filter(
    (p) => decisions[p.id] === "like" && p.likesYou,
  );
  const visible = PROFILES.filter(
    (p) =>
      !decisions[p.id] &&
      (filters.campus === "all" || p.campus === filters.campus) &&
      (filters.interest === "all" || p.interests.includes(filters.interest)) &&
      p.age >= filters.minAge &&
      p.age <= filters.maxAge,
  );
  const current = visible[0];
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ decisions, self }));
    } catch {
      setNotice(
        "Der Browser blockiert das Speichern. Deine Demo bleibt bis zum Neuladen verfügbar.",
      );
    }
  }, [decisions, self]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function cancelAnimation() {
    clearTimeout(timer.current);
    deciding.current = false;
    setLeaving(null);
  }
  function navigate(next) {
    cancelAnimation();
    setPage(next);
    setModal(null);
    setNotice("");
  }
  function decide(decision) {
    if (!current || deciding.current || modal) return;
    const profile = current;
    deciding.current = true;
    setLeaving(decision);
    timer.current = setTimeout(
      () => {
        setDecisions((previous) => ({ ...previous, [profile.id]: decision }));
        setHistory((previous) => [...previous, profile.id]);
        setLeaving(null);
        deciding.current = false;
        if (decision === "like" && profile.likesYou) {
          setNotice(`Du hast ein Demo-Match mit ${profile.name}.`);
          setModal({ type: "match", profile });
        } else
          setNotice(
            decision === "like"
              ? `Like für ${profile.name} gespeichert.`
              : `${profile.name} übersprungen.`,
          );
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 230,
    );
  }
  function undo() {
    if (deciding.current || !history.length) return;
    const id = history[history.length - 1];
    setDecisions((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
    setHistory((previous) => previous.slice(0, -1));
    setNotice(
      "Letzte Entscheidung zurückgenommen. Auch ein daraus entstandenes Match wurde entfernt.",
    );
  }
  function reset() {
    cancelAnimation();
    setDecisions({});
    setHistory([]);
    setFilters(DEFAULT_FILTERS);
    setModal(null);
    setPage("discover");
    setNotice("Neue Runde: Alle Beispielprofile sind wieder da.");
  }
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Zum Inhalt springen
      </a>
      <aside className="sidebar">
        <button
          className="brand"
          aria-label="DualLove – Entdecken"
          onClick={() => navigate("discover")}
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
                <button
                  key={p.id}
                  onClick={() => setModal({ type: "details", profile: p })}
                >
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
            <button onClick={() => navigate("about")}>Über DualLove</button>
            <button onClick={reset}>Demo zurücksetzen</button>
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
        <main id="main-content" tabIndex="-1">
          <div
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {notice}
          </div>
          {page === "discover" && (
            <Discover
              current={current}
              count={visible.length}
              filters={filters}
              openFilters={() => {
                if (!deciding.current) setModal({ type: "filters" });
              }}
              leaving={leaving}
              decide={decide}
              undo={undo}
              canUndo={history.length > 0}
              reset={reset}
              clearFilters={() => setFilters(DEFAULT_FILTERS)}
              openDetails={() =>
                setModal({ type: "details", profile: current })
              }
            />
          )}
          {page === "matches" && (
            <Matches
              matches={matches}
              navigate={navigate}
              openProfile={(profile) => setModal({ type: "details", profile })}
            />
          )}
          {page === "profile" && <ProfilePage self={self} save={setSelf} />}
          {page === "about" && <About navigate={navigate} />}
        </main>
        <footer className="main-footer">
          <span>Made for your dual life.</span>
          <button onClick={() => navigate("about")}>
            DualLove · Studienprojekt
          </button>
        </footer>
      </div>
      <Navigation
        page={page}
        navigate={navigate}
        count={matches.length}
        mobile
      />
      {modal?.type === "filters" && (
        <FilterDialog
          filters={filters}
          onClose={() => setModal(null)}
          onApply={(next) => {
            setFilters(next);
            setModal(null);
          }}
        />
      )}
      {modal?.type === "details" && (
        <Dialog
          title={`Profil von ${modal.profile.name}`}
          onClose={() => setModal(null)}
          className="profile-dialog"
        >
          <div className="detail-photo">
            <Photo profile={modal.profile} />
            <div>
              <h2>
                {modal.profile.name}, {modal.profile.age}
              </h2>
              <p>
                {modal.profile.course} · {modal.profile.campus}
              </p>
            </div>
          </div>
          <ProfileDetails profile={modal.profile} />
        </Dialog>
      )}
      {modal?.type === "match" && (
        <Dialog
          title={`Match mit ${modal.profile.name}`}
          onClose={() => setModal(null)}
          className="match-dialog"
        >
          <span className="match-spark">
            <HeartMark />
          </span>
          <p className="eyebrow">ZWEI LIKES. EIN ANFANG.</p>
          <h2>
            Da ist ein <span>Funke.</span>
          </h2>
          <p>Du und {modal.profile.name} findet euch interessant.</p>
          <div className="match-duo">
            <span className="match-self">{self.name[0].toUpperCase()}</span>
            <Photo profile={modal.profile} />
            <span className="duo-heart">
              <Icon name="heart" />
            </span>
          </div>
          <button
            className="button primary"
            onClick={() => navigate("matches")}
          >
            Zu deinen Matches
            <Icon name="arrow" />
          </button>
          <button className="text-button" onClick={() => setModal(null)}>
            Weiter entdecken
          </button>
          <p className="page-note">
            Demo-Match: Ein Gegenlike ist hier vorbereitet.
          </p>
        </Dialog>
      )}
    </div>
  );
}
