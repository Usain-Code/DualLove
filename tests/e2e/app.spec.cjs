/*
 * Bedient die echte Oberfläche mit Playwright in Chromium und prüft unter anderem
 * Navigation, Filter, Matches, Profiländerungen und Wischgesten. Außerdem kontrolliert
 * sie das Layout bei vier Bildschirmbreiten; die Antworten der Wetteranzeige werden in
 * den gezielten Wetter- und Layouttests simuliert.
 */

const { test, expect } = require("@playwright/test");
const self = {
  name: "Du",
  age: 22,
  campus: "Lörrach",
  course: "Wirtschaftsinformatik",
  bio: "",
  interests: ["Kaffee", "Musik"],
};
test.beforeEach(async ({ request }) => {
  await request.post("/api/demo/reset");
  await request.put("/api/profile", { data: self });
});
const nav = (page, label) => page.getByRole("link", { name: label });

test("landing, hash navigation, photos, likes, matches, reload and undo", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Dual studieren.",
  );
  await expect(page.locator(".about-steps article")).toHaveCount(3);
  await page.getByRole("button", { name: "Los geht’s" }).click();
  await expect(page).toHaveURL(/#\/entdecken$/);
  await expect(
    page.getByRole("button", { name: "Lea liken", exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => page.locator(".card-photo").evaluate((e) => e.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Lea liken", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Match mit Lea" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Zu deinen Matches" }).click();
  await expect(page.locator(".match-tile")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".match-tile")).toHaveCount(1);
  await nav(page, /^Entdecken$/).click();
  await expect(
    page.getByRole("button", { name: "Noah liken", exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => page.locator(".card-photo").evaluate((e) => e.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Noah liken", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Mila liken", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await nav(page, /^Matches/).click();
  await expect(page.locator(".match-tile")).toHaveCount(1);
  await page.goBack();
  await expect(page).toHaveURL(/#\/entdecken$/);
  await page
    .getByRole("button", {
      name: "Letzte Entscheidung zurücknehmen",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", { name: "Noah liken", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Letzte Entscheidung zurücknehmen",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", { name: "Lea liken", exact: true }),
  ).toBeVisible();
  await nav(page, /^Matches/).click();
  await expect(page.locator(".match-tile")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("filters validate, combine and reset without reload", async ({ page }) => {
  await page.goto("/#/entdecken");
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  await page.locator("#min-age").fill("30");
  await page.locator("#max-age").fill("20");
  await page.getByRole("button", { name: "Filter anwenden" }).click();
  await expect(page.getByRole("alert")).toContainText("Mindestalter");
  await page.locator("#min-age").fill("18");
  await page.locator("#max-age").fill("23");
  await page.locator("#campus").selectOption("Lörrach");
  await page.locator("#interest").selectOption("Sport");
  await page.getByRole("button", { name: "Filter anwenden" }).click();
  await expect(page.locator(".deck-meta")).toContainText("2 Profile");
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  await page.locator("#campus").selectOption("Mannheim");
  await page.getByRole("button", { name: "Filter anwenden" }).click();
  await expect(page.locator(".empty-deck")).toBeVisible();
  await page
    .getByRole("button", { name: "Filter zurücksetzen", exact: true })
    .click();
  await expect(page.locator(".deck-meta")).toContainText("6 Profile");
});

test("profile validation, feedback and persistent save", async ({ page }) => {
  await page.goto("/#/profil");
  await page.locator("#self-name").fill("Hussein");
  await page.locator("#self-course").fill("   ");
  await page
    .getByRole("button", { name: "Profil speichern", exact: true })
    .click();
  await expect(page.getByRole("alert").last()).toContainText("Studiengang");
  await page.locator("#self-course").fill("Wirtschaftsinformatik");
  await page
    .locator(".interest-options")
    .getByRole("button", { name: "Kaffee", exact: true })
    .click();
  await page
    .locator(".interest-options")
    .getByRole("button", { name: "Musik", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Profil speichern", exact: true })
    .click();
  await expect(page.getByRole("alert").last()).toContainText("Interessen");
  await page
    .locator(".interest-options")
    .getByRole("button", { name: "Sport", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Profil speichern", exact: true })
    .click();
  await expect(page.locator(".save-status")).toContainText(
    "Profil gespeichert",
  );
  await page.reload();
  await expect(page.locator("#self-name")).toHaveValue("Hussein");
});

test("weather cards and failure feedback", async ({ page }) => {
  await page.route("**/api/date-weather?*", (route) =>
    route.fulfill({
      json: {
        campus: "Lörrach",
        fetchedAt: "2026-12-02T10:00:00Z",
        source: "Open-Meteo",
        cached: false,
        stale: false,
        days: ["2026-12-02", "2026-12-03", "2026-12-04"].map((date) => ({
          date,
          maxTemperature: 18,
          rainProbability: 10,
          description: "Sonnig",
          idea: "Ein Spaziergang mit Kaffee zum Mitnehmen.",
        })),
      },
    }),
  );
  await page.goto("/#/matches");
  await expect(page.locator(".weather-days article")).toHaveCount(3);
  await expect(page.locator(".weather-panel")).toContainText("18 °C");
  await page.unroute("**/api/date-weather?*");
  await page.route("**/api/date-weather?*", (route) =>
    route.fulfill({
      status: 503,
      json: { error: "Wetterdienst nicht erreichbar." },
    }),
  );
  await page.locator("#weather-campus").selectOption("Stuttgart");
  await expect(page.locator(".weather-error")).toContainText(
    "nicht erreichbar",
  );
  await expect(
    page.getByRole("button", { name: "Wetter erneut laden" }),
  ).toBeVisible();
});

test("responsive pages and usable navigation at 360, 390, 768 and 1440 pixels", async ({
  page,
}) => {
  await page.route("**/api/date-weather?*", (route) =>
    route.fulfill({
      status: 503,
      json: { error: "Wetterdienst nicht erreichbar." },
    }),
  );
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/entdecken", "/matches", "/profil"]) {
      await page.goto("/#" + route);
      if (route === "/entdecken")
        await expect(page.locator(".swipe-card")).toBeVisible();
      if (route === "/profil")
        await expect(page.locator("#self-name")).toBeVisible();
      const size = await page.evaluate(() => ({
        actual: document.documentElement.scrollWidth,
        viewport: innerWidth,
      }));
      expect(
        size.actual,
        `Overflow on ${route} at ${width}px`,
      ).toBeLessThanOrEqual(size.viewport);
      await expect(nav(page, /^Entdecken$/)).toBeVisible();
      if (width <= 760) {
        const tops = await page
          .locator(".mobile-nav a")
          .evaluateAll((links) =>
            links.map((link) => link.getBoundingClientRect().top),
          );
        expect(new Set(tops).size, "Mobile navigation stays in one row").toBe(
          1,
        );
      }
      await page.screenshot({
        path: `test-results/layout-${width}-${route.replaceAll("/", "") || "home"}.png`,
        fullPage: true,
        animations: "disabled",
      });
    }
  }
});

test("touch swipe skips a profile and keyboard arrows like it", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:5173/#/entdecken");
  const box = await page.locator(".swipe-card").boundingBox();
  const cdp = await context.newCDPSession(page);
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y }],
  });
  for (let distance = 20; distance <= 140; distance += 20)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: x - distance, y }],
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(
    page.getByRole("button", { name: "Noah liken", exact: true }),
  ).toBeVisible();
  await page.locator(".swipe-card").focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("button", { name: "Mila liken", exact: true }),
  ).toBeVisible();
  await context.close();
});
