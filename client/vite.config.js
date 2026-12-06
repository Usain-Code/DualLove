/*
 * Konfiguriert Vite mit dem React-Plugin und dem lokalen Frontend-Port 5173. Während
 * der Entwicklung leitet ein Proxy Anfragen unter /api an den Backend-Port 3001
 * beziehungsweise den eingestellten API_PORT weiter.
 */

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: { "/api": `http://127.0.0.1:${process.env.API_PORT || 3001}` },
  },
});
