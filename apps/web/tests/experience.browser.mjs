// Production-build smoke test. Runs in a temporary, signed-out browser context.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { preview } from "vite";

const server = await preview({
  root: fileURLToPath(new URL("../", import.meta.url)),
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
  });
  const context = await browser.newContext({
    hasTouch: true,
    baseURL: server.resolvedUrls.local[0],
  });
  const errors = [];
  context.on("page", (page) =>
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    }),
  );
  context.setDefaultTimeout(6000);
  const routes = [
    ["/", "Playground", "Bac à sable"],
    ["/learn.html", "Learn", "Apprendre"],
    ["/practice.html", "Practice", "S’entraîner"],
    ["/challenges.html", "Challenges", "Défis"],
    ["/profile.html", "Profile", "Profil"],
  ];
  const ready = async (p) => {
    await p.locator("#launch").waitFor({ state: "detached" });
    await p.locator("#app h1").first().waitFor();
    assert.equal(await p.getAttribute("#app", "aria-busy"), null);
  };
  const shot = async (p, name) => {
    if (process.env.SHOT_DIR)
      await p.screenshot({ path: process.env.SHOT_DIR + "/" + name + ".png" });
  };
  async function width(p) {
    const size = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      innerWidth,
    ]);
    assert.ok(size[0] <= size[1] + 1, p.url() + " " + size);
  }
  for (const lang of ["en", "fr"]) {
    for (const [url, en, fr] of routes) {
      const page = await context.newPage();
      await page.setViewportSize({
        width: lang === "fr" ? 320 : 360,
        height: 680,
      });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(
        (lang) => localStorage.setItem("algo.language", lang),
        lang,
      );
      let release;
      const gate = new Promise((r) => {
        release = r;
      });
      await page.route(/\/assets\/main-[^/]+\.js$/, async (route) => {
        await gate;
        await route.continue();
      });
      await page.goto(url, { waitUntil: "commit" });
      const shell = page.locator("#launch");
      await shell.waitFor();
      assert.equal(
        await shell.locator("[role=heading]").textContent(),
        lang === "fr" ? fr : en,
      );
      assert.equal(await page.getAttribute("html", "lang"), lang);
      assert.equal(await page.locator("#app").isVisible(), false);
      assert.equal(
        await page
          .locator("#launch .meter")
          .evaluate((el) => getComputedStyle(el, ":before").animationName),
        "none",
      );
      if (lang === "fr" && url === "/learn.html") await shot(page, "opening");
      release();
      await ready(page);
      await width(page);
      if (lang === "fr") await shot(page, en);
      if (lang === "en") {
        const bytes = await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .filter((r) => /\.(js|css)$/.test(r.name))
            .reduce((n, r) => n + r.decodedBodySize, 0),
        );
        console.log(en, Math.round(bytes / 1000), "kB decoded");
        const budget = {
          Playground: 450,
          Practice: 390,
          Profile: 800,
          Learn: 710,
          Challenges: 840,
        };
        assert.ok(
          bytes > 0 && bytes <= budget[en] * 1000,
          en + " initial script/style budget exceeded",
        );
      }
      await page.close();
    }
  }
  console.log(
    "Localized delayed start, reduced motion and mobile widths passed",
  );
  const failed = await context.newPage();
  await failed.route(/\/assets\/main-[^/]+\.js$/, (route) => route.abort());
  await failed.goto("/learn.html");
  await failed.locator("#launch button").first().waitFor();
  assert.match(
    await failed.locator("#launch [role=status]").textContent(),
    /Impossible|Could not/,
  );
  await failed.unrouteAll();
  await failed.locator("#launch button").first().click();
  await ready(failed);
  await failed.click('[data-lang="en"]');
  await failed.context().setOffline(true);
  await failed.click("#practice");
  await failed.locator(".page-wait").waitFor();
  assert.match(failed.url(), /learn.html$/);
  await failed.context().setOffline(false);
  await failed.click(".page-wait a");
  await failed.waitForURL("**/practice.html");
  await ready(failed);
  console.log("Failed module, retry and offline navigation passed");
  const p = await context.newPage();
  await p.setViewportSize({ width: 320, height: 660 });
  await p.goto("/");
  await ready(p);
  await p.click('[data-edition="university"]');
  const code = (n) => "Algorithme Test\nDébut\n Écrire(" + n + ")\nFin";
  const done = async (p) => p.locator("#status[data-state=success]").waitFor();
  await p.fill("#source", code(42));
  await p.click("#run");
  await done(p);
  assert.equal((await p.textContent("#output")).trim(), "42");
  assert.ok(
    await p
      .locator(".run-outcome")
      .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
  );
  await shot(p, "result");
  await p.click(".run-outcome");
  assert.equal(
    await p.evaluate(() => document.activeElement.id),
    "output-body",
  );
  await p.click("#visualize");
  await p.locator("dialog.xray[open]").waitFor();
  await width(p);
  await p.click(".xr-close");
  await p.fill("#source", code(57));
  assert.equal(await p.textContent("#output"), "");
  assert.equal(await p.getAttribute("#status", "data-state"), "ready");
  await p.click("#run");
  await done(p);
  await p.fill("#stdin", "different");
  assert.equal(await p.textContent("#output"), "");
  await p.fill(
    "#source",
    "Algorithme Test\nDébut\nTant que Vrai faire\nFin tant que\nFin",
  );
  await p.click("#run");
  await p.fill("#source", code(123));
  await p.click("#run");
  await done(p);
  assert.equal((await p.textContent("#output")).trim(), "123");
  await p.click('[data-edition="school"]');
  await p.click("#run");
  await done(p);
  await p.locator(".add-row").first().click();
  assert.equal(await p.textContent("#output"), "");
  await p.fill("#source", "Algorithme");
  await p.click("#run");
  await p.locator("#status[data-state=error]").waitFor();
  assert.match(await p.textContent(".run-outcome"), /error/i);
  await p.fill("#source", code(0));
  assert.equal(await p.isVisible("#diagnostic"), false);
  console.log(
    "Stale output, late completion, input, declarations, diagnostics and jump passed",
  );
  // A route finishing after a newer choice must not repaint the student’s page.
  const slow = await context.newPage();
  let resume;
  const delayed = new Promise((resolve) => {
    resume = resolve;
  });
  await slow.route(/\/assets\/blocks-[^/]+\.js$/, async (route) => {
    await delayed;
    await route.continue();
  });
  await slow.goto("/learn.html");
  await ready(slow);
  await slow.locator('a[href="#foundations/assignment"]').first().click();
  await slow.locator(".route-progress").waitFor();
  await slow.click(".top #nav #practice");
  resume();
  await slow.waitForURL("**/practice.html");
  await ready(slow);
  await slow.close();
  const race = await context.newPage();
  let unblock;
  const hold = new Promise((resolve) => {
    unblock = resolve;
  });
  await race.route(/\/assets\/blocks-[^/]+\.js$/, async (route) => {
    await hold;
    await route.continue();
  });
  await race.goto("/learn.html");
  await ready(race);
  await race.locator('a[href="#foundations/assignment"]').first().click();
  await race.locator(".route-progress").waitFor();
  await race.goBack();
  await race.locator(".welcome").waitFor();
  unblock();
  await race.waitForLoadState("networkidle");
  assert.ok(await race.isVisible(".welcome"));
  assert.equal(await race.getAttribute("#app", "aria-busy"), null);
  await race.close();
  const missed = await context.newPage();
  await missed.route(/\/assets\/blocks-[^/]+\.js$/, (route) => route.abort());
  await missed.goto("/learn.html");
  await ready(missed);
  await missed.locator('a[href="#foundations/assignment"]').first().click();
  await missed.locator(".route-progress.failed").waitFor();
  assert.equal(await missed.getAttribute("#app", "aria-busy"), null);
  await missed.unrouteAll();
  await missed.locator(".route-progress button").click();
  await missed.locator(".book-run").waitFor();
  await missed.close();
  const q = await context.newPage();
  await q.goto("/learn.html");
  await ready(q);
  const assignment = 'a[href="#foundations/assignment"]';
  const from = q.locator(assignment).first();
  await from.scrollIntoViewIfNeeded();
  const scroll = await q.evaluate(() => scrollY);
  await from.click();
  await q.locator(".book-run").waitFor();
  await q.goBack();
  await q.locator(assignment).first().waitFor();
  await q.waitForFunction((y) => Math.abs(scrollY - y) < 3, scroll);
  await q.goForward();
  await q.locator(".book-run").waitFor();
  await q.fill("#book-answer", "age ← 17");
  const blockNext = async (page) =>
    page.evaluate(() => {
      const Original = window.Worker;
      window.Worker = class {
        constructor() {
          window.Worker = Original;
          throw new DOMException("Startup blocked", "SecurityError");
        }
      };
    });
  await blockNext(q);
  await q.click(".book-run");
  assert.ok(await q.isEnabled(".book-run"));
  assert.match(await q.textContent("#answer-feedback"), /unavailable/i);
  await q.click(".book-run");
  await q.waitForFunction(() =>
    document.querySelector("#answer-feedback").textContent.includes("17"),
  );
  await q.goto("/challenges.html#course/stopwatch");
  await ready(q);
  await q.fill(".project-editor #source", code(77));
  await q.click("#run-project");
  await done(q);
  await q.fill(".project-editor #stdin", "9");
  assert.equal(await q.textContent(".project-editor #output"), "");
  await blockNext(q);
  await q.click("#check-project");
  assert.match(await q.textContent("#project-feedback"), /unavailable/i);
  assert.ok(await q.isEnabled("#check-project"));
  await q.goto("/practice.html#filter");
  await ready(q);
  await blockNext(q);
  await q.click("#check");
  assert.match(await q.textContent("#feedback"), /unavailable/i);
  assert.ok(await q.isEnabled("#check"));
  await q.setViewportSize({ width: 320, height: 640 });
  for (const path of [
    "/learn.html#read/1",
    "/learn.html#bac/series/2",
    "/learn.html#project/duration",
    "/practice.html#filter",
    "/challenges.html#course/stopwatch",
    "/profile.html#xray-revision",
  ]) {
    await q.goto(path, { waitUntil: "domcontentloaded" });
    await ready(q);
    await q.locator('[data-lang="fr"]').click();
    await q.locator(".route-progress").waitFor({ state: "detached" });
    await width(q);
  }
  console.log(
    "Rapid navigation, history, lesson retry, X-Ray, mobile detail pages and failed checks passed",
  );
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.close();
}
