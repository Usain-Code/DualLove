/*
 * Ordnet URL-Hashes wie #/entdecken einer Ansicht zu und reagiert auf Änderungen durch
 * Navigation oder Browser-Zurück. Dazu verbindet der Hook React über
 * useSyncExternalStore mit dem hashchange-Ereignis des Browsers.
 */

import { useSyncExternalStore } from "react";
export const ROUTES = {
  home: "#/",
  discover: "#/entdecken",
  matches: "#/matches",
  profile: "#/profil",
};
function subscribe(callback) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const snapshot = () => window.location.hash || "#/";
// Hash-Routen funktionieren beim direkten Öffnen und bei Browser-Zurück.
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, snapshot);
  const page =
    Object.keys(ROUTES).find((key) => ROUTES[key] === hash) || "notfound";
  return {
    page,
    go: (next) => {
      window.location.hash = ROUTES[next] || ROUTES.home;
    },
  };
}
