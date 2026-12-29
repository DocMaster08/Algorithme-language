// Switch releases behind one origin so the browser keeps its IndexedDB.
import { preview } from "vite";
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";
import { realpath, access } from "node:fs/promises";
import assert from "node:assert/strict";

if (!process.env.PREVIOUS_DIST)
  throw Error(
    "Set PREVIOUS_DIST to the previous guest build's apps/web/dist directory",
  );
const root = fileURLToPath(new URL("../", import.meta.url));
const previous = await realpath(resolve(process.env.PREVIOUS_DIST));
const current = await realpath(join(root, "dist"));
assert.notEqual(previous, current);
const servers = [];
let browser;
try {
  for (const outDir of [current, previous]) {
    await access(join(outDir, "practice.html"));
    servers.push(
      await preview({
        root,
        configFile: false,
        build: { outDir },
        preview: {
          host: "127.0.0.1",
          port: 0,
          headers: { "X-Release-Slot": String(servers.length) },
        },
      }),
    );
  }
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
  });
  const origins = servers.map((s) => new URL(s.resolvedUrls.local[0]).origin);
  let version = 0;
  const page = await browser.newPage({
    baseURL: origins[0],
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(10000);
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origins[0] || route.request().method() !== "GET")
      return route.abort();
    return route.continue({
      url: origins[version] + url.pathname + url.search,
    });
  });
  async function open(index) {
    version = index;
    const response =
      page.url() === "about:blank"
        ? await page.goto("/practice.html#filter")
        : await page.reload();
    assert.equal(response.headers()["x-release-slot"], String(index));
    assert.equal(response.status(), 200);
    assert.equal(new URL(page.url()).origin, origins[0]);
    await page.locator("#draft").waitFor();
  }
  async function save(text) {
    await page.fill("#draft", text);
    await page.waitForFunction(
      (expected) =>
        new Promise((resolve) => {
          const db = indexedDB.open("algorithme-exercises");
          db.onsuccess = () => {
            const connection = db.result;
            const req = connection
              .transaction("records")
              .objectStore("records")
              .get("algo.learn.course.v1");
            req.onsuccess = () =>
              resolve(
                JSON.parse(req.result || "{}").entries?.filter?.draft ===
                  expected,
              );
            connection.close();
          };
        }),
      text,
    );
  }
  await open(0);
  await save("before rollback");
  await open(1);
  assert.ok((await page.inputValue("#draft")) === "before rollback");
  await save("edited on previous release");
  await open(0);
  assert.ok((await page.inputValue("#draft")) === "edited on previous release");
  console.log(
    "Candidate → previous → candidate retained both saved drafts at one origin",
  );
} finally {
  await browser?.close();
  await Promise.all(servers.map((s) => s.close()));
}
