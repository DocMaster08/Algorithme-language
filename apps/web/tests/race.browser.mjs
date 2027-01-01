import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright-core";
import { publicJourney } from "./public-race.browser.mjs";
import { demo } from "../../../scripts/race-demo.mjs";
import { hosted, handler, command } from "../race/dist/service.js";
assert.equal(hosted({}), undefined);

const env = {
  PRIVATE_RACES: "enabled",
  VITE_SUPABASE_URL: "https://fixture.supabase.co",
  VITE_SUPABASE_PUBLISHABLE_KEY: "public",
  RACE_SERVICE_ROLE_KEY: "service",
  RACE_PILOT_IDS: "player1",
};
assert.equal(hosted({ ...env, RACE_PILOT_IDS: "" }), undefined);
assert.equal(
  (await command(hosted(env), "player1", { op: "pulse" })).error,
  "paused",
);
const offline = {
  setHeader() {},
  end(body) {
    this.data = JSON.parse(body);
  },
};
await handler()({ method: "POST" }, offline);
assert.equal(offline.statusCode, 503);
await handler()({ method: "GET" }, offline);
assert.equal(offline.statusCode, 200);
assert.deepEqual(offline.data, { available: false, synthetic: false });
const backend = hosted(env);
const network = globalThis.fetch;
try {
  for (const matchmaking of [true, false]) {
    const pilot = hosted({
      ...env,
      PUBLIC_RACES: matchmaking ? "enabled" : "",
    });
    for (const accepting of [true, false]) {
      globalThis.fetch = async (url, { headers, body }) => {
        assert.equal(url.pathname, "/rest/v1/rpc/algo_race_step");
        assert.equal(headers.apikey, "service");
        assert.deepEqual(JSON.parse(body), {
          actor: null,
          cmd: { op: "health" },
        });
        return Response.json({ schema: 1, accepting, moderator: "private" });
      };
      await handler(pilot)({ method: "GET" }, offline);
      assert.equal(offline.statusCode, 200);
      assert.deepEqual(offline.data, {
        available: true,
        synthetic: false,
        accepting,
        ...(matchmaking ? { matchmaking: true } : {}),
      });
    }
  }
  for (const fetcher of [
    async () => Response.json({ schema: 0, accepting: false }),
    async () => Response.json({ schema: 1, accepting: "false" }),
    async () => new Response("secret", { status: 403 }),
    async () => {
      throw Error("secret");
    },
  ]) {
    globalThis.fetch = fetcher;
    await handler(backend)({ method: "GET" }, offline);
    assert.equal(offline.statusCode, 503);
    assert.deepEqual(offline.data, { error: "unavailable" });
  }
  globalThis.fetch = async (url, { headers, body }) => {
    if (url.pathname === "/auth/v1/user") {
      assert.equal(headers.apikey, "public");
      const id = headers.authorization.split(" ")[1];
      return Response.json({
        id: id === "anonymous" ? "player1" : id,
        role: "authenticated",
        is_anonymous: id === "anonymous",
      });
    }
    assert.equal(url.pathname, "/rest/v1/rpc/algo_race_step");
    assert.equal(headers.apikey, "service");
    assert.deepEqual(JSON.parse(body), {
      actor: "player1",
      cmd: { op: "watch", code: "AABBCCDDEEFF" },
    });
    return Response.json({ error: "missing" });
  };
  assert.equal(await backend.authenticate("player1"), "player1");
  assert.equal(await backend.authenticate("player2"), undefined);
  assert.equal(await backend.authenticate("anonymous"), undefined);
  assert.equal(
    (await command(backend, "player1", { op: "watch", code: "AABBCCDDEEFF" }))
      .error,
    "missing",
  );
} finally {
  globalThis.fetch = network;
}
const server = await demo();
const channel = process.env.BROWSER_CHANNEL || "chrome";
let browser;
const players = [];
const errors = [];
const screenshot = async (p, name) => {
  await p.evaluate(() => window.scrollTo(0, 0));
  if (process.env.RACE_SHOTS)
    await p.screenshot({
      path: process.env.RACE_SHOTS + "/" + name + ".png",
      fullPage: true,
    });
};
try {
  const url = server.url + "api/races";
  async function post(body, token = "demo-" + "e".repeat(32)) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + token,
      },
      body: JSON.stringify(body),
    });
    assert.equal(res.headers.get("cache-control"), "no-store");
    return res.json();
  }
  assert.equal((await post({ op: "watch" }, "bad")).error, "signin");
  assert.equal(
    (
      await fetch(url, {
        method: "POST",
        headers: {
          origin: "https://example.com",
          "content-type": "application/json",
        },
        body: "{}",
      })
    ).status,
    403,
  );
  assert.equal((await post({ op: "health" })).error, "invalid");
  assert.deepEqual(await (await fetch(url)).json(), {
    synthetic: true,
    available: true,
    matchmaking: true,
    accepting: true,
  });
  assert.equal((await post({ op: "verdict", verdict: "ok" })).error, "invalid");
  browser = await (
    channel === "firefox" ? firefox : channel === "webkit" ? webkit : chromium
  ).launch({
    headless: true,
    ...(["chrome", "msedge"].includes(channel) ? { channel } : {}),
  });
  async function page(lang, width, path) {
    const p = await browser.newPage({
      baseURL: server.url,
      viewport: { width, height: 850 },
      reducedMotion: "reduce",
    });
    players.push(p);
    p.setDefaultTimeout(12500);
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    await p.addInitScript(
      (lang) => localStorage.setItem("algo.language", lang),
      lang,
    );
    await p.goto(path);
    return p;
  }
  const fit = async (p) =>
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Horizontal overflow",
    );
  await publicJourney({ page, post, server, fit, screenshot });
  players.length = 0;
  const host = await page("en", 1280, "challenges.html#course/race");
  await host.locator('[value="loops"]').uncheck();
  await host.locator('[value="arrays"]').uncheck();
  await host.locator(".race-create").press("Enter");
  const code = await host.locator(".race-lobby code").innerText();
  await server.db.query("update algo_race.rooms set seed=0 where code=$1", [
    code,
  ]);
  assert.equal((await post({ op: "watch", code })).error, "missing");
  assert.equal((await post({ op: "watch", code, player: 1 })).error, "invalid");
  const guest = await page("fr", 320, host.url());
  await guest.locator(".race-join").waitFor();
  await fit(guest);
  await guest.locator(".race-join").click();
  await guest.locator(".race-ready").waitFor();
  await fit(guest);
  await host.locator(".race-lock").click();
  await host.getByText("Unlock", { exact: true }).waitFor();
  assert.equal((await post({ op: "join", code, badge: 0 })).error, "closed");
  await guest.locator(".race-report").click();
  await guest.locator(".race-report-send").click();
  await guest.getByText("Signalement enregistré.").waitFor();
  const token = await guest.evaluate(() =>
    sessionStorage.getItem("race-demo-player"),
  );
  const watch = () => post({ op: "watch", code }, token);
  const start = async () => {
    await host.locator(".race-ready").click();
    await guest.locator(".race-ready").click();
    await host.locator(".race-start").click();
    await host
      .locator(".race-top strong")
      .filter({ hasText: "Get ready" })
      .waitFor();
    const state = await watch();
    assert.equal(state.phase, "countdown");
    for (const field of ["problem", "review", "seed", "tests", "claimed"])
      assert.ok(!(field in state));
    assert.doesNotMatch(JSON.stringify(state), /player|email|uuid/i);
    for (const p of players) await p.locator(".race-work").waitFor();
  };
  await start();
  assert.equal(await guest.locator(".race-problem h2").innerText(), "Prime");
  assert.equal(await host.locator(".race-problem h2").innerText(), "Bonus");
  const source = `Algorithme Prix
Début
 Lire(x)
 Si x>=3 Alors
  Écrire(x+7)
 Sinon
  Écrire(x)
 FinSi
Fin`;
  for (const p of players) {
    await p.locator(".desk-source").fill(source);
    await p.locator(".race-work summary").click();
    await p.locator(".add-row").first().click();
    await p.locator(".race-work details input").last().fill("x");
    await p.locator(".race-work details textarea").last().fill("Entier");
    await p.locator(".race-run").click();
    await p.locator(".race-output").filter({ hasText: "13" }).waitFor();
    await screenshot(p, p === host ? "race-desktop" : "race-mobile");
    await fit(p);
  }
  await guest.reload();
  assert.equal(await guest.locator(".desk-source").inputValue(), source);
  await guest.locator(".desk-source").fill(source.replace("x>=3", "x>3"));
  await guest.locator(".race-submit").click();
  await guest
    .locator(".race-verdict")
    .filter({ hasText: "Sortie incorrecte" })
    .waitFor();
  let retryTicket;
  await host.route("**/api/races", async (route) => {
    const body = route.request().postDataJSON();
    if (body?.op === "submit") {
      if (!retryTicket) {
        retryTicket = body.ticket;
        return route.abort();
      }
      assert.equal(body.ticket, retryTicket);
    }
    return route.continue();
  });
  await host.locator(".race-submit").click();
  await host.getByRole("button", { name: "Retry submission" }).click();
  await host.unroute("**/api/races");
  await host
    .locator(".race-winner")
    .filter({ hasText: "First correct" })
    .waitFor();
  const live = await watch();
  assert.equal(live.phase, "running");
  assert.equal(live.receipt.verdict, "wrong");
  assert.doesNotMatch(
    JSON.stringify(live),
    /source|draft|review|tests|solution|Prix/,
  );
  assert.equal(
    await host.locator(".xray-launch,.race-problem details").count(),
    0,
  );
  await guest.locator(".race-winner").filter({ hasText: "Première" }).waitFor();
  await guest.locator(".desk-source").fill(source);
  await new Promise((resolve) =>
    setTimeout(resolve, Math.max(0, live.receipt.at + 3100 - live.now)),
  );
  await guest.locator(".race-submit").click();
  for (const p of players)
    await p.locator(".race-problem summary").last().waitFor();
  assert.equal((await watch()).phase, "done");
  await host.locator(".xray-launch").first().click();
  await host.locator(".xray.xp-on").waitFor();
  await host.locator(".xr-close").click();
  await host.locator(".xray-launch").last().click();
  await host.locator(".xi-status").waitFor();
  assert.equal(await host.locator(".xi-results .xi-error").count(), 0);
  await host.getByRole("button", { name: "Back to X-Ray" }).click();
  await host.locator(".xr-close").click();
  await host.locator(".race-rematch").click();
  await host.locator(".race-rematch[aria-pressed=true]").waitFor();
  assert.equal((await watch()).phase, "done");
  await guest.locator(".race-rematch").click();
  await start();
  assert.equal(await host.locator(".race-problem h2").innerText(), "Reserve");
  assert.equal(await host.locator(".desk-source").inputValue(), "");
  await host.locator(".race-leave").click();
  await host.locator(".race-create").waitFor();
  assert.equal((await watch()).phase, "running");
  await server.db.query(
    "update algo_race.rooms set ends=algo_race.millis()-1 where code=$1",
    [code],
  );
  await guest.getByText(/Aucune réponse correcte/).waitFor();
  await guest.locator(".race-rematch").waitFor();
  await guest.getByText("Entraînement libre").waitFor();
  await fit(guest);
  assert.deepEqual(errors, []);
  // Exercise six V2 seats against the real worker bundle. Only the
  // synthetic fixture may move the database clock or set the seed.
  const tokens = Array.from(
    { length: 6 },
    (_, i) => "demo-" + String(i).repeat(32),
  );
  const match = await post(
    {
      op: "create",
      badge: 1,
      settings: {
        track: "fac",
        minutes: 5,
        difficulty: 1,
        topics: ["conditions"],
      },
    },
    tokens[0],
  );
  const batch = (fn) =>
    Promise.all(
      tokens.map((token, i) => post({ ...fn(i), code: match.code }, token)),
    );
  await batch(() => ({ op: "join", badge: 1 }));
  await batch(() => ({ op: "ready", value: true, round: 1 }));
  const countdown = await post(
    { op: "start", code: match.code, round: 1 },
    tokens[0],
  );
  assert.equal(countdown.roster.length, 6);
  await server.db.query(
    "update algo_race.rooms set seed=0,starts=algo_race.millis()-1 where code=$1",
    [match.code],
  );
  const solutions = await batch((i) => ({
    op: "submit",
    ticket: String(i).repeat(32),
    round: 1,
    draft: {
      source: source.replace("Début", "Var\n x : Entier\nDébut"),
      declarations: [],
    },
  }));
  assert.deepEqual(
    solutions.map((x) => x.receipt?.verdict),
    tokens.map(() => "ok"),
  );
  const result = await post({ op: "watch", code: match.code }, tokens[0]);
  assert.equal(result.phase, "done");
  assert.equal(result.roster.length, 6);
  for (const seat of result.roster)
    assert.equal(
      seat.winner,
      seat.time <= Math.min(...result.roster.map((x) => x.time)) + 250,
    );
  console.log("Private races passed", channel);
} catch (e) {
  for (const p of players)
    console.error((await p.locator("body").innerText()).slice(-720));
  throw e;
} finally {
  await browser?.close();
  await server.close();
}
