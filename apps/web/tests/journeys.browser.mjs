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
  const samples = [
    [
      "foundations/assignment",
      "course/stopwatch",
      `Algorithme Temps
Début
  n ← 0
  Écrire(n)
Fin`,
      `Algorithme Temps
Début
  Lire(n)
  Écrire(n DIV 60)
  Écrire(n MOD 60)
Fin`,
    ],
    [
      "bac/digitText",
      "bac/swapmax",
      `Fonction Quoi(a,b : Réel) : Réel
Début
  a ← 0
  Retourner a
Fin`,
      `Fonction Quoi(a,b : Réel) : Réel
Début
  Si a >= b Alors
    Retourner a
  Sinon
    Retourner Quoi(b,a)
  FinSi
Fin`,
    ],
    [
      "fac/facDeclare",
      "fac/rotate",
      `Algorithme Rotation
Var x : Entier
Début
  x ← 0
  Écrire(x)
Fin`,
      `Algorithme Rotation
Var x,y,z,tmp : Entier
Début
  Lire(x,y,z)
  tmp ← x
  x ← y
  y ← z
  z ← tmp
  Écrire(x)
  Écrire(y)
  Écrire(z)
Fin`,
    ],
  ];
  async function journey(index, lang, width) {
    const [lesson, challenge, wrong, solution] = samples[index];
    const mobile = width <= 400;
    const context = await browser.newContext({
      baseURL,
      hasTouch: mobile,
      viewport: { width, height: mobile ? 700 : 840 },
      reducedMotion: "reduce",
      forcedColors: index === 2 ? "active" : "none",
    });
    const p = await context.newPage();
    p.setDefaultTimeout(5500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.name));
    const ready = async () => {
      await p.locator("#launch").waitFor({ state: "detached" });
      await p.locator("#app h1").first().waitFor();
      await p.locator(".route-progress").waitFor({ state: "detached" });
      assert.equal(await p.getAttribute("#app", "aria-busy"), null);
    };
    const fit = async (selector = "html") => {
      const size = await p
        .locator(selector)
        .evaluate((e) => [e.scrollWidth, e.clientWidth]);
      assert.ok(size[0] <= size[1] + 1, selector + " overflow " + size);
    };
    const enter = async (s) => {
      const loc = p.locator(s).first();
      await loc.waitFor();
      await loc.focus();
      await p.keyboard.press("Enter");
    };
    const connect = async (href) => {
      const link = p.locator('.connections a[href$="#' + href + '"]').first();
      if (!(await link.isVisible())) await enter(".connections summary");
      await enter('.connections a[href$="#' + href + '"]');
      await p.waitForURL((url) => url.hash === "#" + href);
      await ready();
      await fit();
    };
    const focus = async (selector) =>
      p.waitForFunction((s) => document.activeElement.matches(s), selector);
    try {
      await p.goto("/learn.html#" + lesson);
      await ready();
      if (lang === "fr") {
        await enter("[data-lang=fr]");
        await p.locator("html[lang=fr]").waitFor();
        await ready();
      }
      await fit();
      const answers = [
        [
          ["age ← 17"],
          ["10", "15", "30"],
          ["score ← 100\nscore ← score + 25\nscore ← score - 10"],
        ],
        [
          ["3", "6"],
          ["6", "AB1"],
          [
            `Fonction Compte(ch : chaîne) : entier
Var k : entier
Début
 Si Long(ch) = 0 Alors
   Retourner 0
 Sinon
   k ← 0
   Si (ch[0] >= "0") ET (ch[0] <= "9") Alors
     k ← 1
   Fin Si
   Retourner k+Compte(Sous_chaine(ch,1,Long(ch)))
 Fin Si
Fin`,
          ],
        ],
        [["4", "8"], ["solde ← solde + recette"]],
      ];
      for (const values of answers[index]) {
        const controls = p.locator(
          ".book-question :is(input:not([data-trial]),textarea)",
        );
        const prompt = await p.textContent("#question-prompt");
        for (const [n, value] of values.entries())
          await controls.nth(n).fill(value);
        await enter(".book-question button[type=submit]");
        await p.waitForFunction(
          (prev) =>
            document.querySelector("#question-prompt")?.textContent !== prev,
          prompt,
        );
      }
      await p.locator(".book-current .book-end").waitFor();
      await connect("digits");
      if (await p.isVisible("#skip")) {
        await enter("#skip");
        await focus("#problem h2");
      }
      await p.fill(
        "#draft",
        (await p.inputValue("#draft")).replace(/div/i, "mod"),
      );
      await enter("#check");
      await p.locator("#feedback.good").waitFor();
      await focus("#feedback");
      console.log(lang, lesson, "Practice passed");
      await connect(challenge);
      const src = p.locator(".project-editor #source");
      if (index === 0) {
        await enter(".project-tables .add-row");
        const fields = p.locator(
          ".project-tables tr[data-row] :is(input,textarea)",
        );
        await fields.nth(0).fill("n");
        await fields.nth(1).fill("Entier");
      }
      await src.fill(wrong);
      await enter("#check-project");
      await p.locator(".project-results .failed").first().waitFor();
      await focus("#project-feedback");
      const trace = ".project-actions .xray-launch";
      assert.match(await p.textContent(trace), /failed|échec/);
      for (let attempt = 0; attempt < 2; attempt++) {
        await enter(trace);
        await p.locator(".xp-toggle:enabled").waitFor();
        await enter(".xp-toggle");
        await p.locator(".xp-panel :is(input,.xp-primary)").first().waitFor();
        if (!(await p.isVisible(".xp-panel input")))
          await enter(".xp-panel .xp-primary");
        if (mobile) {
          await p.setViewportSize({ width, height: 340 });
          await p.tap(".xp-panel input");
          await fit("dialog.xray");
        }
        await p.fill(".xp-panel input", "99");
        await p.keyboard.press("Enter");
        await p.locator(".xp-miss").waitFor();
        await fit("dialog.xray");
        if (mobile) await p.setViewportSize({ width, height: 700 });
        if (attempt === 1) {
          await enter(".xi-toggle");
          await p.locator(".xi-dialog[open]").waitFor();
          await fit("dialog.xi-dialog");
          await p.locator(".xi-edit textarea").nth(1).fill(solution);
          await enter(".xi-dialog header .xi-primary");
          await p.locator(".xi-results .xi-status").waitFor();
          await focus(".xi-status");
          await p.keyboard.press("Escape");
          await focus(".xi-toggle");
        }
        await p.keyboard.press("Escape");
        await focus(trace);
      }
      console.log(challenge, "Failed case traced, comparison closed");
      await src.fill(solution);
      // Leave the editor, then submit using reverse keyboard navigation.
      await p.keyboard.press("Escape");
      for (let n = 0; n < 60; n++) {
        if (
          await p.evaluate(() => document.activeElement.id === "check-project")
        )
          break;
        await p.keyboard.press("Shift+Tab");
      }
      await focus("#check-project");
      await p.keyboard.press("Enter");
      await p.locator("#next-step").waitFor();
      await focus("#project-feedback");
      assert.equal(await p.locator(".project-results .failed").count(), 0);
      await enter("#profile");
      await p.waitForURL("**/profile.html");
      await ready();
      await fit();
      const launch = ".revision-row .xray-launch";
      assert.equal(await p.locator(launch).count(), 1);
      assert.ok(
        (await p.textContent(".revision-row h3")).includes(
          index === 2 ? "V2" : "V1",
        ),
      );
      const variants = new Set();
      for (let i = 0; i < 2; i++) {
        const alt = (await p.textContent(launch)).endsWith("2");
        variants.add(alt);
        await enter(launch);
        const field = p.locator("dialog.xray[open] .xp-panel input:enabled");
        await field.fill(
          index === 1 ? (alt ? "12" : "Score 3") : alt ? "3" : "8",
        );
        await field.press("Enter");
        await p.locator(".xp-pair").waitFor();
        assert.equal(await p.locator(".xp-miss").count(), 0);
        await p.keyboard.press("Escape");
        // Native focus can return to the old button before the close event
        // replaces it with the new recommendation and its new question.
        await p.locator("dialog.xray").waitFor({ state: "detached" });
        if (i === 0) await focus(launch);
        else await focus("#xray-revision h2");
      }
      assert.equal(variants.size, 2);
      assert.equal(await p.locator(launch).count(), 0);
      assert.equal(await p.locator(".challenge .stat-detail a").count(), 3);
      assert.match(await p.textContent(".learn .stat-detail"), /0 \/ 65/);
      const stats = await p.textContent(".stats");
      p.once("dialog", (d) => d.accept());
      await enter(".clear-revision");
      await p.locator(".clear-revision").waitFor({ state: "detached" });
      await p.reload();
      await ready();
      assert.equal(await p.textContent(".stats"), stats);
      assert.equal(await p.locator(".clear-revision").count(), 0);
      await p.goto("/learn.html#bac/series/2");
      await ready();
      for (let n = 0; n < 3; n++) {
        assert.equal(
          await p.locator(".book-solved,.book-current .xray-launch").count(),
          0,
        );
        await enter("[data-help]");
      }
      assert.equal(
        await p.locator(".book-solved,.book-current .xray-launch").count(),
        0,
      );
      await enter("[data-help]");
      await p.locator(".book-current .book-solved").first().waitFor();
      assert.equal(await p.locator(".book-end").count(), 0);
      await p.goto("/profile.html");
      await ready();
      assert.match(await p.textContent(".learn .stat-detail"), /0 \/ 65/);
      assert.deepEqual(errors, []);
      console.log(
        lang,
        challenge,
        "Repair, revision, history clearing and Bac gate passed",
      );
    } finally {
      await context.close();
    }
  }
  // Reflow sizes correspond to a 1280 x 960 viewport at 200% and 400%.
  // This path drives only keyboard input and the natural tab order.
  async function keyboard(lang, width) {
    const p = await browser.newPage({
      baseURL,
      viewport: { width, height: width * 0.75 },
      forcedColors: lang === "fr" ? "active" : "none",
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    const press = (k) => p.keyboard.press(k);
    const active = (selector) =>
      p.evaluate((s) => document.activeElement.matches(s), selector);
    async function tabTo(selector, reverse = false) {
      await p.locator(selector).first().waitFor();
      for (let i = 0; i < 75; i++) {
        if (await active(selector)) return;
        if (await active("#source")) await press("Escape");
        await press(reverse ? "Shift+Tab" : "Tab");
      }
      throw Error("Keyboard cannot reach " + selector);
    }
    const activate = async (s, back = false) => {
      await tabTo(s, back);
      await press("Enter");
    };
    await p.goto("/");
    await p.locator("#source").waitFor();
    await activate("[data-lang=" + lang + "]");
    await activate("[data-edition=university]");
    await tabTo("#source");
    await press("Control+a");
    await p.keyboard.insertText("Algorithme");
    await activate("#run", true);
    await p.locator("#status[data-state=error]").waitFor();
    await activate("#jump-error");
    assert.ok(await active("#source"));
    await press("Control+a");
    await p.keyboard.insertText("Algorithme Essai\nDébut\n Écrire(42)\nFin");
    await activate("#run", true);
    await p.locator("#status[data-state=success]").waitFor();
    assert.equal((await p.textContent("#output")).trim(), "42");
    await activate("#visualize", true);
    await activate(".xp-toggle:enabled");
    await tabTo(".xp-panel input");
    const prediction = p.getByRole("textbox", {
      name: lang === "fr" ? "Ta prédiction" : "Your prediction",
    });
    assert.ok(await prediction.isVisible());
    assert.equal(
      await prediction.getAttribute("aria-describedby"),
      "xp-question xp-instruction",
    );
    assert.match(
      await p.locator("#xp-instruction").textContent(),
      /Écrire\(42\)/,
    );
    await p.keyboard.insertText("42");
    await press("Enter");
    await p.locator(".xp-pair:not(.xp-miss)").waitFor();
    await activate(".xi-toggle", true);
    await p.locator(".xi-dialog[open]").waitFor();
    assert.ok(
      await p
        .getByRole("dialog", { name: lang === "fr" ? "Et si ?" : "What if?" })
        .isVisible(),
    );
    await activate(".xi-dialog header .xi-primary", true);
    await p.locator(".xi-status").waitFor();
    assert.ok(await active(".xi-status"));
    await press("Escape");
    await p.waitForFunction(() => document.activeElement.matches(".xi-toggle"));
    await press("Escape");
    await p.waitForFunction(() => document.activeElement.matches("#visualize"));
    for (const path of [
      "/profile.html",
      "/challenges.html#bac",
      "/practice.html",
      "/learn.html#fac/facDeclare",
      "/privacy.html",
    ]) {
      await p.goto(path);
      await p.locator("#launch").waitFor({ state: "detached" });
      await p.locator("main h1").first().waitFor();
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        path + " reflow at " + width,
      );
      assert.equal(await p.getAttribute("html", "lang"), lang);
    }
    console.log(
      lang,
      width,
      "keyboard editing, syntax recovery, comparison, nested focus and reflow passed",
    );
    await p.close();
  }
  for (const [lang, width] of [
    ["en", 640],
    ["fr", 320],
  ])
    await keyboard(lang, width);
  if (!process.env.KEYBOARD_ONLY)
    for (let i = 0; i < 3; i++)
      await journey(
        i,
        (i === 1) !== (channel === "firefox") ? "fr" : "en",
        [1280, 360, 320][i],
      );
} finally {
  await browser?.close();
  await server.close();
}
