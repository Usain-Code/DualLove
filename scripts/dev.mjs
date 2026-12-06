/*
 * Startet beim Aufruf von npm run dev sowohl Vite für die Oberfläche als auch den
 * Node-Server für die API. Es prüft die Node-Version und kümmert sich darum, die
 * beiden Prozesse bei Fehlern oder beim Beenden zu stoppen.
 */

import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

if (Number(process.versions.node.split(".")[0]) < 24) {
  console.error("DualLove benötigt Node.js 24 oder neuer.");
  process.exit(1);
}
const root = fileURLToPath(new URL("../", import.meta.url));
const vite = resolve(
  dirname(fileURLToPath(import.meta.resolve("vite/package.json"))),
  "bin/vite.js",
);
const children = [];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  const timeout = setTimeout(() => {
    for (const child of children) child.kill("SIGKILL");
    process.exit(code);
  }, 2000);
  Promise.all(
    children.map(
      (child) =>
        new Promise((resolve) =>
          child.exitCode !== null ? resolve() : child.once("exit", resolve),
        ),
    ),
  ).then(() => {
    clearTimeout(timeout);
    process.exit(code);
  });
}
for (const [file, cwd] of [
  [resolve(root, "server/index.js"), root],
  [vite, resolve(root, "client")],
]) {
  const child = spawn(process.execPath, [file], {
    cwd,
    env: process.env,
    stdio: "inherit",
  });
  children.push(child);
  child.on("error", (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopping) stop(code || 1);
  });
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
