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
    viewport: { width: 1280, height: 960 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem("algo.language", "en");
    const Native = window.Worker;
    window.Worker = class extends Native {
      constructor(...args) {
        if (window.failWorker)
          throw Error("Simulated unavailable grading service");
        super(...args);
      }
    };
  });
  const find = (s) => page.locator(s);
  const shot = async (name) => {
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      name,
    );
    if (process.env.SHOT_DIR)
      await page.screenshot({
        path: process.env.SHOT_DIR + "/grade-" + name + ".png",
        fullPage: true,
      });
  };
  const code = find(".desk-source");
  const start = async (topic) => {
    await find('.exam-topics input[value="' + topic + '"]').check();
    await find(".exam-timed").click();
    await find(".desk-start").click();
    await code.waitFor();
    assert.equal(
      await find(".grade-overview,.xray-launch,.grade-correction").count(),
      0,
    );
  };
  async function submit() {
    await find(".desk-review").click();
    await find(".desk-confirm").click();
  }
  const saved = async () =>
    find(".desk-status")
      .filter({ hasText: /Saved locally|Copie enregistrée/ })
      .waitFor();
  async function declare(name, type) {
    await find(".add-row").first().click();
    await find(".desk-tables input").last().fill(name);
    await find(".desk-tables textarea").last().fill(type);
  }
  await page.goto("challenges.html#course/exam");
  await start("conditions");
  const wrong = `Algorithme Prix
Début
 Lire(g)
 Si g<500 Alors
  Écrire(3)
 Sinon
  Si g<=2000 Alors
   Écrire(5)
  Sinon
   Écrire(8)
  FinSi
 FinSi
Fin`;
  await code.fill(wrong);
  await find("#desk-trace").fill("3");
  await find(".desk-tables summary").click();
  await declare("g", "entier");
  await page.evaluate(() => (window.failWorker = true));
  await submit();
  await find(".grade-retry").waitFor();
  assert.equal(await find(".grade-total").count(), 0);
  assert.ok(await code.evaluate((e) => e.readOnly));
  await find(".desk-practice").click();
  await code.fill("broken practice draft");
  await page.evaluate(() => (window.failWorker = false));
  await find(".grade-retry").click();
  await find(".grade-total").waitFor();
  assert.equal(await find(".grade-total").textContent(), "18.22 / 20");
  assert.equal(await code.inputValue(), "broken practice draft");
  await find(".desk-practice").click();
  assert.equal(await code.inputValue(), wrong);
  assert.deepEqual(await find(".grade-example pre").allTextContents(), [
    "500",
    "3",
    "5",
  ]);
  assert.ok(await find(".grade-links a[href*='learn.html']").count());
  await shot("desktop");
  await find(".grade-correction .xray-launch").click();
  await find(".xray.xp-on").waitFor();
  assert.match(await find(".xp-line").first().innerText(), /Écrire\(5\)/);
  await find(".xr-close").click();
  await find(".desk-practice").click();
  await code.fill(
    wrong
      .replace("<500", "<=500")
      .replaceAll("g)", "p)")
      .replaceAll("g<", "p<"),
  );
  await find(".desk-tables summary").click();
  await find(".desk-tables input").fill("p");
  await find(".grade-links button.plain").click();
  await find(".grade-repair strong").first().waitFor();
  assert.match(await find(".grade-repair").innerText(), /20 \/ 20/);
  await find(".grade-links .xray-launch").click();
  await find(".xi-status").waitFor();
  assert.equal(await find(".xi-results .xi-error").count(), 0);
  await page.keyboard.press("Escape");
  await find(".xr-close").click();
  await saved();
  await page.reload();
  await find(".grade-total").waitFor();
  assert.equal(await find(".grade-total").textContent(), "18.22 / 20");
  assert.equal(await code.inputValue(), wrong);
  await page.setViewportSize({ width: 320, height: 640 });
  await find("[data-lang=fr]").click();
  await find(".grade-total").filter({ hasText: "18,22" }).waitFor();
  await shot("mobile");
  await find(".grade-variant").click();
  await find(".exam-preview li").filter({ hasText: "Variante" }).waitFor();
  assert.equal(await find(".desk-clock").count(), 0);
  await page.goBack();
  await find(".grade-retest").click();
  await find(".exam-timed").waitFor();
  assert.deepEqual(
    await find(".exam-topics input:checked").evaluateAll((nodes) =>
      nodes.map((n) => n.value),
    ),
    ["conditions"],
  );
  assert.match(await find(".exam-preview li").innerText(), /Variante/);
  await find(".exam-link").last().click();
  await find("[data-lang=en]").click();
  await find("h1").filter({ hasText: "Mock exam" }).waitFor();
  await start("search");
  await code.fill(`Algorithme Recherche
Début
 Lire(n,x)
 g ← 0
 Pour i De 0 à n-1 Faire
  Lire(v)
  Si v<x Alors
   g ← g+1
  FinSi
 FinPour
 Si g=n Alors
  Écrire(-1)
 Sinon
  Écrire(g)
 FinSi
Fin`);
  await find("#desk-trace").fill("0");
  await find(".desk-tables summary").click();
  await declare("n,x,g,i,v", "entier");
  await submit();
  await find(".grade-total").waitFor();
  assert.equal(await find(".grade-total").textContent(), "16 / 20");
  await find(".grade-correction input").check();
  await saved();
  await page.reload();
  await find(".grade-correction input").waitFor();
  assert.equal(await find(".grade-correction input").isChecked(), true);
  assert.equal(await find(".grade-total").textContent(), "16 / 20");
  await page.goto("profile.html");
  await find(".my-exams .resume-item").first().waitFor();
  assert.match(
    await find(".my-exams .resume-item").first().innerText(),
    /16 \/ 20/,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Grading, interruption, frozen retries, X-Ray, V1 comparison, self-review, retests and variants passed.",
  );
} finally {
  await browser?.close();
  await server.close();
}
