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
    baseURL: server.resolvedUrls.local[0],
  });
  const errors = [];
  context.on("page", (page) =>
    page.on("pageerror", (e) => {
      errors.push(e.name);
    }),
  );
  context.setDefaultTimeout(6000);
  async function open(path) {
    const page = await context.newPage();
    await page.goto(path);
    await page.locator(".work-status").waitFor();
    return page;
  }
  // Queue a read behind outstanding UI transactions, without arbitrary sleeps.
  async function stored(page, key) {
    return page.evaluate(
      async (key) =>
        new Promise((resolve, reject) => {
          const req = indexedDB.open("algorithme-exercises");
          req.onerror = () => reject(req.error);
          req.onsuccess = () => {
            const db = req.result;
            const read = db
              .transaction("records")
              .objectStore("records")
              .get(key);
            read.onsuccess = () => {
              resolve(JSON.parse(read.result ?? "null"));
              db.close();
            };
            read.onerror = () => reject(read.error);
          };
        }),
      key,
    );
  }
  const source = "Algorithme Sauvé\nDébut\n    Écrire(57)\nFin";
  const page = await open("/");
  await page.click('[data-edition="university"]');
  await page.fill("#source", source);
  await page.fill("#stdin", "123\n456");
  await page.selectOption("#examples", "score");
  await page.keyboard.press("Escape");
  assert.equal(await page.inputValue("#source"), source);
  await page.selectOption("#examples", "score");
  await page.click("dialog[open].work-dialog button:last-child");
  assert.notEqual(await page.inputValue("#source"), source);
  const key = "algo.playground.v2";
  await stored(page, key);
  await page.close();
  const editor = await open("/");
  await editor.click("#restore-file");
  assert.equal(await editor.inputValue("#source"), source);
  assert.equal(await editor.inputValue("#stdin"), "123\n456");
  const download = async () => {
    const [file] = await Promise.all([
      editor.waitForEvent("download"),
      editor.click("#save-file"),
    ]);
    assert.match(file.suggestedFilename(), /\.algo$/);
    return readFile(await file.path(), "utf8");
  };
  assert.equal(await download(), source);
  await editor.click('[data-edition="school"]');
  await editor.locator("#declarations .add-row").first().click();
  const cells = editor.locator(
    "#declarations tr[data-row] :is(input,textarea)",
  );
  await cells.nth(0).fill("nombre");
  await cells.nth(1).fill("Entier");
  const school = await download();
  assert.match(school, /nombre\s*:\s*Entier/);
  await editor.setInputFiles("#file", {
    name: "test.algo",
    mimeType: "text/plain",
    buffer: Buffer.from(school),
  });
  await editor.click("dialog[open].work-dialog button:last-child");
  assert.equal(await cells.first().inputValue(), "nombre");
  await editor.click("#restore-file");
  await editor.click('[data-mode="routines"]');
  await editor.locator(".routine-picker:enabled").waitFor();
  await editor.selectOption(".routine-picker", "Permuter");
  const argument = editor.locator(".sample-fields input").first();
  await argument.fill("789");
  await stored(editor, key);
  await editor.reload();
  await editor.locator(".routine-picker:enabled").waitFor();
  assert.equal(await argument.inputValue(), "789");
  await editor.click('[data-mode="full"]');
  assert.equal(await cells.first().inputValue(), "nombre");
  assert.equal(await editor.inputValue("#stdin"), "123\n456");
  await editor.setViewportSize({ width: 320, height: 660 });
  await editor.click('[data-lang="fr"]');
  assert.ok(
    await editor.evaluate(() => document.documentElement.scrollWidth <= 320),
  );
  if (process.env.SAVE_SCREENSHOT)
    await editor.screenshot({ path: process.env.SAVE_SCREENSHOT });
  await editor.click('[data-lang="en"]');
  console.log(
    "Playground replacement, restore, export, modes and mobile passed",
  );
  const a = await open("/practice.html#filter"),
    b = await open("/practice.html#pair");
  await a.fill("#draft", "filter draft");
  await b.fill("#draft", "pair draft");
  const course = "algo.learn.course.v1";
  const journal = await stored(b, course);
  const [practiceFile] = await Promise.all([
    a.waitForEvent("download"),
    a.click("#export-draft"),
  ]);
  assert.equal(
    await readFile(await practiceFile.path(), "utf8"),
    "filter draft",
  );
  assert.equal(journal.entries.filter.draft, "filter draft");
  assert.equal(journal.entries.pair.draft, "pair draft");
  const third = await open("/practice.html#filter");
  await a.fill("#draft", "one");
  await third.fill("#draft", "two");
  await third.getByRole("button", { name: /Recovered versions/ }).click();
  await third
    .locator(".work-dialog select")
    .last()
    .selectOption("entries / filter / draft");
  assert.equal(await third.inputValue(".work-dialog textarea"), "one");
  await third.keyboard.press("Escape");
  await third.reload();
  assert.equal(await third.inputValue("#draft"), "two");
  const review = await open("/practice.html#review/filter");
  await review.fill("#draft", "review only");
  await stored(review, course);
  await review.reload();
  assert.equal(await review.inputValue("#draft"), "review only");
  assert.equal((await stored(review, course)).entries.filter.draft, "two");
  console.log(
    "Multi-tab Practice, conflicting drafts and isolated review passed",
  );
  for (const [left, right, key, x, y] of [
    [
      "foundations/assignment",
      "foundations/display",
      "algo.learn.3si.v1",
      "assignment",
      "display",
    ],
    ["bac/series/1", "bac/series/2", "algo.learn.bac65.v1", "1", "2"],
  ]) {
    const p = await open("/learn.html#" + left),
      q = await open("/learn.html#" + right);
    const field = (page) =>
      page.locator("form.book-question :is(input,textarea)").first();
    for (const page of [p, q]) {
      const el = field(page);
      if ((await el.getAttribute("type")) === "radio") await el.check();
      else await el.fill("123");
    }
    const saved = await stored(q, key);
    for (const id of [x, y]) assert.ok(saved.attempts[id].study.values[0]);
  }
  console.log("Learn and Bac simultaneous saves passed");
  const project = await open("/learn.html#project/duration");
  await project.fill(".project-editor #source", source);
  await project.fill(".project-editor #stdin", "987");
  await stored(project, "algo.learn.3si.v1");
  await project.reload();
  assert.equal(await project.inputValue(".project-editor #source"), source);
  assert.equal(await project.inputValue(".project-editor #stdin"), "987");
  const challenge = await open("/challenges.html#course/stopwatch");
  await challenge.fill(".project-editor #source", source);
  await challenge.fill(".project-editor #stdin", "111");
  await stored(challenge, "algo.challenges.v1.stopwatch");
  await challenge.reload();
  assert.equal(await challenge.inputValue(".project-editor #stdin"), "111");
  const [file] = await Promise.all([
    challenge.waitForEvent("download"),
    challenge.click("#export-project"),
  ]);
  assert.match(await readFile(await file.path(), "utf8"), /Écrire\(57\)/);
  const extra = await open("/?lesson=assignment");
  assert.notEqual(await extra.inputValue("#source"), source);
  await extra.fill("#source", "only the lesson");
  await stored(extra, key + ".lesson.assignment");
  await editor.reload();
  assert.equal(await editor.inputValue("#source"), source);
  console.log("Challenge export and lesson isolation passed");

  // Initial storage failure must not be hidden behind a successful retry or a different key.
  const denied = await browser.newContext({
    baseURL: server.resolvedUrls.local[0],
  });
  await denied.addInitScript(() => {
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (...args) {
      IDBFactory.prototype.open = open;
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  const restricted = await denied.newPage();
  restricted.setDefaultTimeout(6000);
  await restricted.goto("/");
  await restricted.locator(".work-error").waitFor();
  await restricted.fill("#source", "missing storage");
  await restricted.getByRole("button", { name: "Retry", exact: true }).click();
  await restricted.locator(".work-error").waitFor({ state: "hidden" });
  assert.equal(
    (await stored(restricted, key)).drafts[0][1].source,
    "missing storage",
  );
  await denied.close();
  console.log("Blocked guest storage and retry passed");

  // Migrating an existing tab with a legacy guest journal keeps both old and new records.
  const legacy = await browser.newContext({
    baseURL: server.resolvedUrls.local[0],
  });
  await legacy.addInitScript(() => {
    localStorage.setItem(
      "algo.learn.course.v1",
      JSON.stringify({
        entries: {
          filter: {
            draft: "old exercise",
            hints: 1,
            reviews: 2,
            passed: 200,
            due: 999,
          },
        },
      }),
    );
    sessionStorage.setItem(
      "algo.playground.tab.v1.guest",
      JSON.stringify({
        active: false,
        drafts: [
          [
            false,
            {
              source: "old program",
              edition: "university",
              rows: [],
              input: "old stdin",
              filename: "old.algo",
              example: "",
              target: "",
            },
          ],
        ],
      }),
    );
  });
  const old = await legacy.newPage();
  old.setDefaultTimeout(6000);
  await old.goto("/");
  assert.equal(await old.inputValue("#source"), "old program");
  await old.fill("#source", "offline change");
  await stored(old, key);
  await old.goto("/practice.html#filter");
  assert.equal(await old.inputValue("#draft"), "old exercise");
  await legacy.setOffline(true);
  await old.fill("#draft", "new exercise");
  await stored(old, course);
  await legacy.setOffline(false);
  await old.reload();
  assert.equal(await old.inputValue("#draft"), "new exercise");
  assert.equal((await stored(old, course)).entries.filter.due, 999);
  await old.goto("/");
  assert.equal(await old.inputValue("#source"), "offline change");
  await legacy.close();
  console.log("Legacy session, guest migration and offline saves passed");
  await editor.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const req = put.apply(this, args);
      if (this.name === "records") {
        IDBObjectStore.prototype.put = put;
        this.transaction.abort();
      }
      return req;
    };
  });
  await editor.fill("#source", "recover after aborted transaction");
  await editor.locator(".work-error").waitFor();
  const [backup] = await Promise.all([
    editor.waitForEvent("download"),
    editor.getByRole("button", { name: "Download unsaved work" }).click(),
  ]);
  assert.match(
    await readFile(await backup.path(), "utf8"),
    /recover after aborted/,
  );
  // Inspect the actual in-flight transaction. A fast reload after an early
  // success indication could otherwise restore the draft from before Retry.
  await editor.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const req = put.apply(this, args);
      if (this.name === "records") {
        IDBObjectStore.prototype.put = put;
        req.addEventListener("success", () => {
          window.retryProtected = !!document.querySelector(
            ".work-error button:disabled:not([hidden])",
          );
        });
      }
      return req;
    };
  });
  await editor.getByRole("button", { name: "Retry", exact: true }).click();
  await editor.locator(".work-error").waitFor({ state: "hidden" });
  assert.ok(await editor.evaluate(() => window.retryProtected));
  await editor.reload();
  assert.ok(
    (await editor.inputValue("#source")) ===
      "recover after aborted transaction",
    "Retry must survive immediate reload",
  );
  console.log("Aborted IndexedDB transaction, backup and retry passed");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.close();
}
