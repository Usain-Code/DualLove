/*
 * Öffnet die SQLite-Datenbank, erzeugt die Express-App und startet den lokalen
 * Backend-Server. Nach einem Frontend-Build stellt diese App zusätzlich die Dateien
 * aus client/dist bereit; beim Beenden wird die Datenbank geschlossen.
 */

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openStore } from "./database.js";
import { createApp } from "./app.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const port = Number(process.env.API_PORT || 3001);
const filename = process.env.DB_PATH
  ? resolve(process.env.DB_PATH)
  : resolve(root, "server/data/duallove.sqlite");
const store = openStore(filename);
const app = createApp(store, { staticDirectory: resolve(root, "client/dist") });
const server = app.listen(port, "127.0.0.1", () =>
  console.log(`DualLove API: http://127.0.0.1:${port}`),
);
server.on("error", (error) => {
  console.error(`API konnte nicht starten: ${error.message}`);
  store.close();
  process.exit(1);
});
function stop() {
  server.close(() => {
    store.close();
    process.exit(0);
  });
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
