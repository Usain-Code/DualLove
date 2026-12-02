import Icon from "./Icon";
import { ROUTES } from "../hooks/useRoute";
const NAV = [
  { id: "home", label: "Start", icon: "info" },
  { id: "discover", label: "Entdecken", icon: "cards" },
  { id: "matches", label: "Matches", icon: "heart" },
  { id: "profile", label: "Mein Profil", icon: "user" },
];
export default function Navigation({ page, navigate, count, mobile = false }) {
  return (
    <nav
      className={mobile ? "mobile-nav" : "side-nav"}
      aria-label="Hauptnavigation"
    >
      {NAV.map((item) => (
        <a
          href={ROUTES[item.id]}
          key={item.id}
          className={`nav-item ${page === item.id ? "active" : ""}`}
          aria-current={page === item.id ? "page" : undefined}
          onClick={(event) => {
            event.preventDefault();
            navigate(item.id);
          }}
        >
          <Icon name={item.icon} />
          <span>{item.label}</span>
          {item.id === "matches" && count > 0 && (
            <span className="nav-count">{count}</span>
          )}
        </a>
      ))}
    </nav>
  );
}
