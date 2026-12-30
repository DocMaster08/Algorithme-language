import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright-core";
import { preview } from "vite";
const server = await preview({
  root: fileURLToPath(new URL("../", import.meta.url)),
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const channel = process.env.BROWSER_CHANNEL || "chrome";
let browser;
try {
  browser = await (
    channel === "firefox" ? firefox : channel === "webkit" ? webkit : chromium
  ).launch({
    headless: true,
    ...(["chrome", "msedge"].includes(channel) ? { channel } : {}),
  });
  const baseURL = server.resolvedUrls.local[0];
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
    acceptDownloads: true,
  });
  context.setDefaultTimeout(8500);
  const errors = [],
    workers = [];
  context.on("page", (page) => {
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("worker", (w) => workers.push(w.url()));
  });
  const page = await context.newPage();
  const now = new Date("2030-04-10T10:00:00Z").getTime();
  await page.clock.setFixedTime(new Date(now));
  const find = (s) => page.locator(s);
  const topic = (id) => find('.exam-topics input[value="' + id + '"]');
  const code = find(".desk-source"),
    trace = find("#desk-trace"),
    scratch = find("#desk-scratch");
  const select = find(".desk-controls select");
  async function shot(name) {
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      name,
    );
    if (process.env.SHOT_DIR)
      await page.screenshot({
        path: process.env.SHOT_DIR + "/desk-" + name + ".png",
        fullPage: true,
      });
  }
  const saved = async () =>
    find(".desk-status")
      .filter({ hasText: /Saved locally|Copie enregistrée/ })
      .waitFor();
  async function start() {
    await find(".exam-timed").click();
    await find(".desk-start").press("Enter");
    await code.waitFor();
    await saved();
  }
  await page.goto("challenges.html#course/exam");
  await page.click("[data-lang=en]");
  for (const id of ["conditions", "loops", "arrays", "search"])
    await topic(id).check();
  await find(".exam-timed").click();
  await page.keyboard.press("Escape");
  assert.equal(await code.count(), 0);
  await start();
  assert.equal(await find(".desk-clock").textContent(), "01:00:00");
  const url = page.url();
  assert.match(url, /#course\/exam\/[a-f0-9]{32}$/);
  assert.equal(await find("#reference").isVisible(), false);
  assert.equal(
    await find(
      "#paste-exercise,#source,#run,.desk-run,.desk [aria-invalid]",
    ).count(),
    0,
  );
  const original = "Algorithme Prix\nDébut\n  Écrire(5)\nFin";
  await code.fill(original);
  await code.press("Control+Enter");
  await code.press("Meta+Enter");
  await code.press("Control+Space");
  assert.equal(await code.inputValue(), original);
  assert.ok((await find(".desk-paint .t-keyword").count()) >= 3);
  assert.equal(await find(".desk-lines").textContent(), "1\n2\n3\n4");
  await trace.fill("3");
  await scratch.fill("Remember equality");
  await find(".desk-tables summary").click();
  await find(".add-row").first().click();
  await find(".desk-tables input").first().fill("g");
  await find(".desk-tables textarea").first().fill("entier");
  await find(".desk-flag").click();
  await saved();
  await shot("desktop");
  await select.selectOption({ index: 2 });
  await code.fill("Algorithme Recherche");
  await saved();
  await page.clock.setFixedTime(new Date(now + 19 * 60000));
  await page.reload();
  await code.waitFor();
  assert.equal(await code.inputValue(), "Algorithme Recherche");
  assert.equal(await find(".desk-clock").textContent(), "00:41:00");
  const other = await context.newPage();
  await other.clock.setFixedTime(new Date(now + 19 * 60000));
  await other.goto(url);
  await other
    .locator(".desk-loading")
    .filter({ hasText: "Another tab" })
    .waitFor();
  assert.equal(await other.locator(".desk-source").count(), 0);
  await other.close();
  await select.selectOption({ index: 0 });
  await find("[data-lang=fr]").click();
  await find(".desk-live h1").filter({ hasText: "Examen blanc" }).waitFor();
  assert.equal(await code.inputValue(), original);
  assert.equal(await trace.inputValue(), "3");
  assert.equal(await scratch.inputValue(), "Remember equality");
  assert.equal(await find(".desk-tables input").first().inputValue(), "g");
  assert.equal(
    await find(".desk-tables textarea").first().inputValue(),
    "entier",
  );
  assert.equal(await find(".desk-flag").getAttribute("aria-pressed"), "true");
  await page.setViewportSize({ width: 320, height: 570 });
  await code.focus();
  await shot("mobile");
  await find(".desk-review").click();
  assert.match(await find(".desk-dialog").innerText(), /incomplètes · 2/);
  await find(".desk-dialog li button").nth(1).click();
  assert.equal(await code.inputValue(), "");
  await trace.fill("2");
  await code.fill("Début\nFin");
  await find(".desk-review").click();
  assert.deepEqual(workers, []);
  await find(".desk-confirm").click();
  await find(".desk-banner").filter({ hasText: "verrouillées" }).waitFor();
  await saved();
  assert.ok(await code.evaluate((e) => e.readOnly));

  await find(".desk-practice").click();
  await code.fill("Algorithme Essai\nDébut\n Écrire(3)\nFin");
  await find(".desk-run button").click();
  await find(".desk-run pre").filter({ hasText: "3" }).waitFor();
  await saved();
  await find(".desk-practice").click();
  assert.equal(await code.inputValue(), "Début\nFin");
  await page.reload();
  await code.waitFor();
  assert.equal(await code.inputValue(), "Début\nFin");
  assert.ok(await code.evaluate((e) => e.readOnly));
  await find(".desk-practice").click();
  assert.match(await code.inputValue(), /Essai/);
  await page.goto("profile.html");
  await find(".my-exams .resume-item").first().click();
  await code.waitFor();
  assert.equal(page.url(), url);
  await find(".desk-new").click();
  await find('.exam [href="#bac/exam"]').click();
  await topic("recursion").check();
  await find("[name=difficulty]").selectOption("1");
  await start();
  assert.match(await code.inputValue(), /Fonction Quoi/);
  const routine = (await code.inputValue()).replace(
    "Début",
    "Début\n Retourner a",
  );
  await code.fill(routine);
  await saved();
  await page.reload();
  await code.waitFor();
  assert.equal(await code.inputValue(), routine);
  await shot("routine");
  await context.setOffline(true);
  await trace.fill("7");
  await page.clock.setFixedTime(new Date(now + 29 * 60000));
  await find('.desk [role="status"].exam-sr')
    .filter({ hasText: "00:05:00" })
    .waitFor();
  await find(".desk-review").click();
  await page.clock.setFixedTime(new Date(now + 100 * 60000));
  await find(".desk-banner")
    .filter({ hasText: /Temps écoulé|Time is up/ })
    .waitFor();
  assert.equal(await find(".desk-confirm").count(), 0);
  assert.equal(await trace.inputValue(), "7");
  await saved();
  await context.setOffline(false);
  await find(".desk-new").click();
  await find('.exam [href="#fac/exam"]').click();
  await topic("queues").check();
  await start();
  assert.equal(await find(".desk-tables").count(), 0);
  await code.fill("Algorithme File");
  await saved();
  const last = page.url();
  await page.close();
  const fresh = await context.newPage();
  await fresh.clock.setFixedTime(new Date(now + 150 * 60000));
  await fresh.goto(last);
  await fresh
    .locator(".desk-banner")
    .filter({ hasText: /Time is up|Temps écoulé/ })
    .waitFor();
  assert.equal(
    await fresh.locator(".desk-source").inputValue(),
    "Algorithme File",
  );
  assert.ok(await fresh.locator(".desk-source").evaluate((e) => e.readOnly));
  await fresh
    .locator(".desk-status")
    .filter({ hasText: /Saved locally|Copie enregistrée/ })
    .waitFor();
  await fresh.close();
  // A quota failure must not erase the latest draft, mask an unsaved state
  // or expose the private grading inputs in the recovery file.
  const recovery = await context.newPage();
  await recovery.addInitScript(() => {
    localStorage.setItem("algo.language", "en");
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (window.failExam && String(key).startsWith("exam.v1."))
        throw new DOMException("Full", "QuotaExceededError");
      return original.call(this, value, key);
    };
  });
  await recovery.goto("challenges.html#course/exam");
  await recovery.click(".exam-timed");
  await recovery.click(".desk-start");
  await recovery
    .locator(".desk-status")
    .filter({ hasText: "Saved locally" })
    .waitFor();
  await recovery.evaluate(() => (window.failExam = true));
  await recovery.fill(".desk-source", "last draft");
  await recovery.locator(".desk-warning").waitFor();
  const download = recovery.waitForEvent("download");
  await recovery.click(".desk-export");
  const stream = await (await download).createReadStream();
  let json = "";
  for await (const chunk of stream) json += chunk.toString();
  const backup = JSON.parse(json);
  assert.equal(backup.answers[0].source, "last draft");
  assert.equal(backup.tasks, undefined);
  await recovery.evaluate(() => (window.failExam = false));
  await recovery.click(".desk-warning button");
  await recovery
    .locator(".desk-status")
    .filter({ hasText: "Saved locally" })
    .waitFor();
  await recovery.reload();
  assert.equal(await recovery.inputValue(".desk-source"), "last draft");
  // Use enough lines to ensure the highlighted and editable surfaces scroll together.
  await recovery.fill(".desk-source", "Lire(i)\n".repeat(100));
  await recovery
    .locator(".desk-source")
    .evaluate((node) => (node.scrollTop = node.scrollHeight));
  await recovery.waitForFunction(() =>
    document.querySelector(".desk-lines").style.transform.includes("-"),
  );
  await recovery
    .locator(".desk-status")
    .filter({ hasText: "Saved locally" })
    .waitFor();
  const resumed = await context.newPage();
  await resumed.goto(recovery.url());
  await resumed
    .locator(".desk-loading")
    .filter({ hasText: "Another tab" })
    .waitFor();
  await recovery.close();
  await resumed.click(".desk-loading button");
  await resumed.locator(".desk-live").waitFor();
  assert.equal(
    await resumed.inputValue(".desk-source"),
    "Lire(i)\n".repeat(100),
  );
  const count = await resumed.locator(".desk-controls option").count();
  for (let i = count - 1; i >= 0; i--) {
    await resumed.selectOption(".desk-controls select", { index: i });
    await resumed.fill(
      ".desk-source",
      "Algorithme Essai" + i + "\nDébut\n Écrire(" + i + ")\nFin",
    );
    await resumed.fill("#desk-trace", String(i));
  }
  await resumed.click(".desk-review");
  assert.match(
    await resumed.locator(".desk-dialog").innerText(),
    /Incomplete questions · 0/,
  );
  await resumed.click(".desk-confirm");
  await resumed
    .locator(".desk-status")
    .filter({ hasText: "Saved locally" })
    .waitFor();
  await resumed.reload();
  await resumed.locator(".desk-banner").filter({ hasText: "locked" }).waitFor();
  for (let i = 0; i < count; i++) {
    await resumed.selectOption(".desk-controls select", { index: i });
    assert.match(
      await resumed.inputValue(".desk-source"),
      new RegExp("Essai" + i),
    );
    assert.equal(await resumed.inputValue("#desk-trace"), String(i));
  }
  await resumed.close();
  assert.deepEqual(errors, []);
  console.log(
    "Strict workspace, tab lock, language, reload, expiry, offline work, practice and Profile passed.",
  );
} finally {
  await browser?.close();
  await server.close();
}
