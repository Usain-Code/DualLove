/*
 * Prüft automatisiert API-Validierung, einzelne und gegenseitige Likes, Undo und Reset
 * sowie die Speicherung beim erneuten Öffnen der Datenbank. Die Wettertests verwenden
 * kontrollierte Antworten, um Verarbeitung, Cache und Fehlerfälle reproduzierbar zu
 * testen.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { openStore } from "../database.js";
import { createApp } from "../app.js";
import { DEFAULT_SELF } from "../../shared/catalog.mjs";

const forecast = {
  daily: {
    time: ["2026-12-02", "2026-12-03", "2026-12-04"],
    weather_code: [0, 61, 3],
    temperature_2m_max: [20, 8, 15],
    precipitation_probability_max: [0, 90, 20],
    wind_speed_10m_max: [10, 12, 9],
  },
};
async function fixture(
  t,
  fetchImpl = async () => ({ ok: true, json: async () => forecast }),
) {
  const store = openStore(":memory:");
  const server = createApp(store, { fetchImpl }).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    store.close();
  });
  return async (path, method = "GET", body) => {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api${path}`,
      {
        method,
        headers:
          body === undefined ? {} : { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
    );
    return { status: response.status, data: await response.json() };
  };
}
test("matches need two likes; skip, undo and reset affect persisted decisions", async (t) => {
  const call = await fixture(t);
  assert.equal((await call("/state")).data.matches.length, 0);
  const oneSided = await call("/decisions", "POST", {
    profileId: 2,
    decision: "like",
  });
  assert.equal(oneSided.status, 201);
  assert.equal(oneSided.data.matches.length, 0);
  const mutual = await call("/decisions", "POST", {
    profileId: 1,
    decision: "like",
  });
  assert.deepEqual(
    mutual.data.matches.map((p) => p.id),
    [1],
  );
  assert.equal(
    (await call("/decisions", "POST", { profileId: 1, decision: "skip" }))
      .status,
    409,
  );
  const undone = await call("/decisions/latest", "DELETE");
  assert.equal(undone.data.matches.length, 0);
  assert.equal(undone.data.decisions[2], "like");
  const skipped = await call("/decisions", "POST", {
    profileId: 1,
    decision: "skip",
  });
  assert.equal(skipped.data.matches.length, 0);
  const reset = await call("/demo/reset", "POST");
  assert.deepEqual(reset.data.decisions, {});
  assert.equal(reset.data.canUndo, false);
  // The reverse seed like remains after reset.
  assert.equal(
    (await call("/decisions", "POST", { profileId: 1, decision: "like" })).data
      .matches.length,
    1,
  );
});
test("API validates profile bodies and decision targets independently of the browser", async (t) => {
  const call = await fixture(t);
  for (const change of [
    { course: "   " },
    { name: " " },
    { age: 17 },
    { age: 22.5 },
    { campus: "unknown" },
    { interests: [] },
    { interests: ["Kaffee", "Kaffee"] },
    { bio: "x".repeat(301) },
  ]) {
    const result = await call("/profile", "PUT", {
      ...DEFAULT_SELF,
      ...change,
    });
    assert.equal(result.status, 400);
    assert.ok(Object.keys(result.data.fields).length);
  }
  assert.equal((await call("/profile", "PUT", null)).status, 400);
  const saved = await call("/profile", "PUT", {
    ...DEFAULT_SELF,
    name: " Hussein ",
    course: " WI ",
  });
  assert.equal(saved.data.self.name, "Hussein");
  assert.equal(saved.data.self.course, "WI");
  assert.equal(
    (await call("/decisions", "POST", { profileId: 999, decision: "like" }))
      .status,
    404,
  );
  assert.equal(
    (await call("/decisions", "POST", { profileId: 1, decision: "wrong" }))
      .status,
    400,
  );
  assert.equal((await call("/does-not-exist")).status, 404);
});
test("profile, likes and matches survive closing and reopening SQLite", () => {
  const folder = mkdtempSync(join(tmpdir(), "duallove-test-"));
  const filename = join(folder, "test.sqlite");
  let store;
  try {
    store = openStore(filename);
    store.saveProfile({ ...DEFAULT_SELF, name: "Hussein" });
    store.decide(1, "like");
    store.close();
    store = openStore(filename);
    assert.equal(store.getState().self.name, "Hussein");
    assert.equal(store.getState().decisions[1], "like");
    assert.deepEqual(
      store.getState().matches.map((p) => p.id),
      [1],
    );
    store.undo();
    assert.equal(store.getState().matches.length, 0);
  } finally {
    store?.close();
    rmSync(folder, { recursive: true, force: true });
  }
});
test("weather integrates external data, derives ideas, validates campus and caches requests", async (t) => {
  let calls = 0;
  const call = await fixture(t, async (url) => {
    calls++;
    assert.equal(new URL(url).hostname, "api.open-meteo.com");
    return { ok: true, json: async () => forecast };
  });
  assert.equal((await call("/date-weather?campus=unknown")).status, 400);
  const sunny = await call("/date-weather?campus=L%C3%B6rrach");
  assert.equal(sunny.status, 200);
  assert.equal(sunny.data.days.length, 3);
  assert.match(sunny.data.days[0].idea, /Spaziergang/);
  assert.match(sunny.data.days[1].idea, /Trockenen/);
  assert.equal(
    (await call("/date-weather?campus=L%C3%B6rrach")).data.cached,
    true,
  );
  assert.equal(calls, 1);
});
test("weather outages and incomplete upstream results return honest errors", async (t) => {
  for (const upstream of [
    async () => {
      throw new Error("offline");
    },
    async () => ({ ok: true, json: async () => ({ daily: { time: [] } }) }),
  ]) {
    const call = await fixture(t, upstream);
    const result = await call("/date-weather?campus=Stuttgart");
    assert.equal(result.status, 503);
    assert.match(result.data.error, /nicht erreichbar/);
    assert.equal(result.data.days, undefined);
  }
});
