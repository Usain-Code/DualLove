/*
 * Konfiguriert die Browsertests: Testordner, Browseroptionen, Zeitlimits und den
 * automatisch gestarteten Entwicklungsserver. Für diesen Testserver wählt die Datei
 * eine eigene Datenbank, damit die normalen Demo-Daten unberührt bleiben.
 */

const { defineConfig } = require("@playwright/test");
const path = require("node:path");
module.exports = defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    viewport: { width: 1440, height: 1000 },
    launchOptions: {
      executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    },
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173/api/health",
    reuseExistingServer: false,
    env: { DB_PATH: path.resolve("test-results/e2e.sqlite") },
  },
});
