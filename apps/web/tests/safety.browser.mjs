// Real Supabase browser client and production HTML. Only synthetic
// identities and mocked network responses, no provider or student traffic.
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build, preview } from "vite";
import { chromium } from "playwright-core";
const root = fileURLToPath(new URL("../", import.meta.url));
const outDir = await mkdtemp(join(tmpdir(), "algo-safety-"));
const headers = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"))
  .headers[0].headers;
process.env.VITE_SUPABASE_URL = "https://fixture.supabase.co";
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fixture";
await build({ root, logLevel: "error", build: { outDir, emptyOutDir: false } });
const server = await preview({
  root,
  configFile: false,
  build: { outDir },
  preview: {
    host: "127.0.0.1",
    port: 0,
    headers: Object.fromEntries(headers.map(({ key, value }) => [key, value])),
  },
});
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
  });
  const context = await browser.newContext({
    baseURL: server.resolvedUrls.local[0],
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6500);
  let offline = false,
    request = false;
  let sharedQuota = true;
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.text().includes("Content Security Policy")) errors.push(m.text());
  });
  page.on("dialog", (dialog) => dialog.accept());
  await context.route("https://fixture.supabase.co/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/otp") || path.endsWith("/logout"))
      return route.fulfill({ json: {} });
    if (path.endsWith("/verify")) {
      const email = route.request().postDataJSON().email;
      const id = email[0].repeat(8) + "-1111-4111-8111-111111111111";
      return route.fulfill({
        json: {
          access_token: "fixture-" + id,
          token_type: "bearer",
          refresh_token: "local-only",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          user: {
            id,
            email,
            role: "authenticated",
            app_metadata: {},
            user_metadata: {},
          },
        },
      });
    }
    if (path.endsWith("/algo_community_list"))
      return route.fulfill({ json: { items: [] } });
    if (path.endsWith("/algo_usage"))
      return route.fulfill({ json: { used: 0, limit: 20, sharedQuota } });
    if (path.endsWith("/algo_erasure")) {
      const { action } = route.request().postDataJSON();
      if (action !== "status") request = action === "request";
      return route.fulfill({ json: request });
    }
    if (path.endsWith("/algo_pull")) {
      if (offline)
        return route.fulfill({ status: 503, json: { message: "offline" } });
      return route.fulfill({ json: { changes: {}, revision: 0 } });
    }
    errors.push("Unexpected fixture path " + path);
    return route.abort();
  });
  const editor = page.locator("#source");
  const button = page.locator(".account-button");
  async function signIn(who) {
    await button.click();
    await page.fill("dialog [type=email]", who + "@example.invalid");
    await page.click("dialog form button.primary");
    await page.click(".use-code");
    await page.fill("dialog [autocomplete=one-time-code]", "123456");
    await page.click("dialog form button.primary");
    await page.locator("dialog.profile strong").waitFor();
    assert.equal(
      await page.locator("dialog.profile strong").textContent(),
      who + "@example.invalid",
    );
    await page.keyboard.press("Escape");
    await editor.waitFor();
  }
  const save = async (text) => {
    await editor.fill(text);
    await page.waitForFunction(() =>
      document
        .querySelector(".work-status span")
        ?.textContent?.includes("Saved"),
    );
  };
  const guest = async () => {
    await page.locator(".account-button[data-state=guest]").waitFor();
    await editor.waitFor();
    assert.equal(await editor.inputValue(), "Guest only");
  };
  await page.goto("/");
  await save("Guest only");
  await signIn("a");
  assert.notEqual(await editor.inputValue(), "Guest only");
  await save("First student");
  const second = await context.newPage();
  second.setDefaultTimeout(8000);
  await second.goto("/");
  await second.waitForFunction(
    () => document.querySelector("#source")?.value === "First student",
  );
  offline = true;
  await button.click();
  await page.click(".out");
  await page.getByText("Sign out anyway", { exact: true }).waitFor();
  const backup = page.waitForEvent("download");
  await page.click(".export");
  const data = await readFile(await (await backup).path(), "utf8");
  assert.ok(
    data.includes("First student") &&
      !data.includes("Guest only") &&
      !data.includes("access_token"),
  );
  await page.getByText("Sign out anyway", { exact: true }).click();
  await guest();
  await second.waitForFunction(
    () => document.querySelector("#source")?.value === "Guest only",
  );
  await second.close();
  offline = false;
  await signIn("b");
  assert.notEqual(await editor.inputValue(), "First student");
  await save("Second student");
  await button.click();
  await page.click(".out");
  await guest();
  await signIn("a");
  assert.equal(await editor.inputValue(), "First student");
  console.log(
    "Guest → A → failed final sync + export → guest → B → guest → A passed",
  );
  let sent = 0;
  await page.route("**/api/exercises", (route) => {
    if (route.request().method() !== "GET") sent++;
    return route.fulfill({ json: { available: true, requiresAccount: true } });
  });
  await page.goto("/challenges.html#bac/paste");
  await page.waitForSelector("#ai-provider:enabled");
  await page.fill("#ai-text", "Write a sum");
  const generate = page.locator(".assistant .submit");
  assert.ok(await generate.isDisabled());
  assert.ok(!(await page.isChecked(".ai-auto input")));
  await page.check(".ai-consent input");
  assert.ok(await generate.isEnabled());
  await page.fill("#ai-text", "Other exercise");
  assert.ok(await generate.isDisabled());
  await page.selectOption("#ai-provider", "manual");
  assert.ok(await page.isVisible(".ai-manual"));
  assert.equal(sent, 0);
  await page.keyboard.press("Escape");
  sharedQuota = false;
  await page.click("#paste-exercise");
  await page.waitForSelector("#ai-provider:enabled");
  assert.equal(await page.inputValue("#ai-provider"), "manual");
  sharedQuota = true;
  await page.keyboard.press("Escape");
  await page.click(".work-status a");
  await page.click("#request button");
  await page.getByText(/Deletion requested/).waitFor();
  await page.click("#request button");
  await page.getByText(/No pending request/).waitFor();
  await page.click("[data-lang=fr]");
  assert.match(await page.textContent("h1"), /Confidentialité/);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.click("#export");
  await page.check("#confirmation input");
  await page.click("#erase");
  await guest();
  await page.click("[data-lang=en]");
  await signIn("a");
  assert.notEqual(await editor.inputValue(), "First student");
  await button.click();
  await page.click(".out");
  await guest();
  await page.click(".work-status a");
  await page.click("#export");
  await page.evaluate(() =>
    localStorage.setItem("algo.playground.v2", "new work"),
  );
  await page.check("#confirmation input");
  await page.click("#erase");
  await page.getByText(/Could not complete removal/).waitFor();
  await page.click("#export");
  await page.check("#confirmation input");
  await page.click("#erase");
  await editor.waitFor();
  assert.notEqual(await editor.inputValue(), "Guest only");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("algo.playground.v2")),
    null,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Mobile privacy, request/cancel, stale archive refusal, scoped erasure and CSP passed",
  );
} finally {
  await browser?.close();
  await server.close();
}
