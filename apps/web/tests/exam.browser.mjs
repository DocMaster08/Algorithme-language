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
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem("algo.language", "en");
    localStorage.setItem(
      "algo.challenges.v1.stopwatch",
      JSON.stringify({ completed: true }),
    );
    localStorage.setItem(
      "algo.challenges.v1.bells",
      JSON.stringify({ revealed: true }),
    );
  });
  const find = (s) => page.locator(s);
  const topic = (id) => find('.exam-topics input[value="' + id + '"]');
  const reveal = find(".exam-preview .exam-print");
  const back = find(".exam-open .plain");
  const snapshot = async (name) => {
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      name,
    );
    if (process.env.SHOT_DIR)
      await page.screenshot({
        path: process.env.SHOT_DIR + "/exam-" + name + ".png",
        fullPage: true,
      });
  };
  await page.goto("challenges.html#course");
  await find('.challenge-nav [href="#course/exam"]').press("Enter");
  await find(".exam-preview ol").waitFor();
  assert.equal(
    await find(".exam-question, #paste-exercise, textarea").count(),
    0,
  );
  for (const t of ["conditions", "loops", "arrays", "search"])
    await topic(t).press("Space");
  const rows = find(".exam-preview ol li");
  assert.deepEqual(await rows.locator("b").allTextContents(), [
    "4 pts",
    "6 pts",
    "10 pts",
  ]);
  const original = await rows.allTextContents();
  await snapshot("desktop");
  await find("select[name=extra]").selectOption("20");
  assert.deepEqual(await rows.allTextContents(), original);
  assert.match(await find(".exam-summary").innerText(), /^80 min/);
  await reveal.press("Enter");
  const problems = find(".exam-question");
  assert.equal(await problems.count(), 3);
  assert.equal(await find(".exam-open h1:focus").count(), 1);
  assert.equal(
    await find(".exam-open textarea,.exam-open a,.exam-open input").count(),
    0,
  );
  assert.equal(await find("#reference").isVisible(), false);
  const samples = await problems.locator("pre").allTextContents();
  await find("[data-lang=fr]").click();
  await find(".exam-open h1").filter({ hasText: "Examen blanc" }).waitFor();
  assert.deepEqual(await problems.locator("pre").allTextContents(), samples);
  await page.emulateMedia({ media: "print" });
  assert.equal(await find(".challenge-nav").isVisible(), false);
  assert.equal(await back.isVisible(), false);
  assert.equal(await problems.first().isVisible(), true);
  await page.emulateMedia({ media: "screen" });
  await back.click();
  assert.equal(await rows.filter({ hasText: "Déjà vu" }).count(), 3);
  await find("select[name=minutes]").selectOption("30");
  assert.equal(await reveal.count(), 0);
  assert.match(await find(".exam-note").innerText(), /50 minutes/);
  await find("fieldset .exam-link").click();
  await find("select[name=minutes]").selectOption("60");
  await topic("search").check();
  assert.match(await find(".exam-note").innerText(), /Sujet court/);
  assert.match(await rows.innerText(), /Variante/);
  await find("select[name=difficulty]").selectOption("1");
  assert.equal(await reveal.count(), 0);
  await find("select[name=difficulty]").selectOption("0");
  await find(".exam-again").click();
  assert.match(await rows.innerText(), /Déjà vu/);
  await page.setViewportSize({ width: 320, height: 700 });
  await find('.exam [href="#bac/exam"]').click();
  await topic("matrices").waitFor();
  await topic("recursion").check();
  await snapshot("mobile");
  await find(".exam-jump").press("Enter");
  assert.ok(await find(".exam-preview h2:focus").count());
  await reveal.click();
  assert.ok((await find(".exam-question pre").count()) >= 5);
  await snapshot("routines");
  await back.click();
  await find('.exam [href="#fac/exam"]').click();
  await topic("queues").check();
  assert.equal(await find(".exam-preview header span").textContent(), "V2");
  await find(".exam-again").press("Enter");
  assert.match(await find(".exam-note").last().innerText(), /Aucune autre/);
  await snapshot("faculty");
  await reveal.click();
  await snapshot("queue");
  await page.goBack();
  await topic("matrices").waitFor();
  assert.equal(await topic("recursion").isChecked(), true);
  // A new document should still recognize earlier Challenge work but should
  // not inherit this session's opened papers as catalog progress.
  await page.goto("challenges.html#course/exam");
  await page.reload();
  await topic("arithmetic").check();
  assert.match(await rows.innerText(), /Variant/);
  await topic("arithmetic").uncheck();
  await topic("numbers").check();
  assert.match(await rows.innerText(), /Seen before/);
  await topic("numbers").uncheck();
  await topic("search").check();
  assert.doesNotMatch(await rows.innerText(), /Variant|Seen before/);
  assert.deepEqual(errors, []);
  console.log(
    "Exam preview, keyboard, edition, language, standalone paper, print and 320px checks passed.",
  );
} finally {
  await browser?.close();
  await server.close();
}
