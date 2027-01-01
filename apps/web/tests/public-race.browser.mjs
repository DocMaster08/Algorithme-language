import assert from "node:assert/strict";

export async function publicJourney({ page, post, server, fit, screenshot }) {
  const path = "challenges.html#fac/race/public";
  const en = await page("en", 1180, path);
  const fr = await page("fr", 320, path);
  for (const p of [en, fr]) {
    await p.locator(".queue-find").waitFor();
    await fit(p);
    await screenshot(p, p === en ? "public-desktop" : "public-mobile");
  }
  assert.equal(
    (await post({ op: "find", track: "fac", level: 1, minutes: 10, badge: 2 }))
      .error,
    "invalid",
  );
  assert.equal(
    (await post({ op: "set_matchmaking", enabled: true })).error,
    "invalid",
  );
  await en.locator(".queue-find").press("Enter");
  await en.locator(".queue-cancel").waitFor();
  await en.reload();
  await en.getByText("Time in queue").waitFor();
  await fr.locator("select[name=duration]").selectOption("1");
  await fr.locator(".queue-find").click();
  await fr.getByText("Temps dans la file").waitFor();
  await fr.locator(".queue-cancel").click();
  await fr.locator(".queue-find").waitFor();
  await fr.locator("select[name=duration]").selectOption("0");
  await fr.locator(".queue-find").click();
  await en.locator(".queue-confirm").waitFor();
  await fr.locator(".queue-cancel").click();
  await en.getByText(/kept your place/).waitFor();
  await fr.locator(".queue-find").click();
  // The control is mounted while hidden. Enter must go to the newly
  // offered match, even if the find response is still in flight.
  await fr.locator(".queue-confirm:visible:focus").waitFor();
  await fr.keyboard.press("Enter");
  await fr.getByText(/En attente de l’autre joueur/).waitFor();
  await en.locator(".queue-confirm").click();
  await en.locator(".race-top").filter({ hasText: "Get ready" }).waitFor();
  const code = en.url().split("/").at(-1);
  assert.match(code, /^[A-F0-9]{12}$/);
  await server.db.query("update algo_race.rooms set seed=0 where code=$1", [
    code,
  ]);
  assert.equal((await post({ op: "watch", code })).error, "missing");
  assert.equal((await post({ op: "join", code, badge: 1 })).error, "missing");
  for (const p of [en, fr]) {
    await p.locator(".race-problem").waitFor();
    assert.equal(p.url().split("/").at(-1), code);
    assert.equal(
      await p
        .locator(
          ".race-start,.race-lock,.race-remove,.race-rematch,.xray-launch",
        )
        .count(),
      0,
    );
    assert.equal(await p.locator(".race-lobby").isVisible(), false);
    await fit(p);
  }
  const token = await en.evaluate(() =>
    sessionStorage.getItem("race-demo-player"),
  );
  const token2 = await fr.evaluate(() =>
    sessionStorage.getItem("race-demo-player"),
  );
  const view = await post({ op: "watch", code }, token);
  assert.equal(view.settings.casual, true);
  assert.equal(view.settings.track, "fac");
  assert.ok(view.roster.every((p) => !p.host));
  assert.doesNotMatch(
    JSON.stringify(view),
    /seed|UUID|email|history|ticket|account|reference|solution/,
  );
  await fr.locator(".race-report").click();
  await fr.locator(".race-report-send").click();
  await fr.getByText("Signalement enregistré.").waitFor();
  await fr.locator(".race-block").click();
  await fr.locator(".race-block-send").click();
  await fr.getByText("Bloqué", { exact: true }).waitFor();
  await en.locator(".desk-source").fill(`Algorithme Course
Var
 x : Entier
Début
 Lire(x)
 Si x>=3 Alors
  Écrire(x+7)
 Sinon
  Écrire(x)
 FinSi
Fin`);
  await en.locator(".race-submit").click();
  await fr.locator(".race-winner").filter({ hasText: "Première" }).waitFor();
  await fr.reload();
  await fr.locator(".race-winner").filter({ hasText: "Première" }).waitFor();
  const active = await post({ op: "watch", code }, token2);
  assert.equal(active.phase, "running");
  assert.equal(active.remaining, 12);
  assert.equal(active.receipt, null);
  assert.ok(!active.review);
  assert.equal(await fr.locator(".desk-source").inputValue(), "");
  await server.db.query(
    "update algo_race.rooms set ends=algo_race.millis()-1 where code=$1",
    [code],
  );
  await en.locator(".queue-again").click();
  await fr.locator(".queue-again").click();
  for (const p of [en, fr]) {
    await p.locator(".queue-find").click();
    await p.locator(".queue-cancel").waitFor();
  }
  assert.equal((await post({ op: "pulse" }, token)).state, "waiting");
  assert.equal((await post({ op: "pulse" }, token2)).state, "waiting");
  await server.db.exec("select algo_race.set_matchmaking(false)");
  await en.getByText("Public matchmaking is paused.").waitFor();
  await fr.getByText("Les courses publiques sont en pause.").waitFor();
  await fr.locator(".queue-private").click();
  await fr.locator(".race-create").waitFor();
  await server.db.exec("select algo_race.set_matchmaking(true)");
  await en.locator(".queue-retry").click();
  await en.locator(".queue-find").click();
  await en.locator(".queue-cancel").waitFor();
  await en.locator(".queue-solo").click();
  await en.waitForURL("**/challenges.html#fac");
  assert.equal((await post({ op: "pulse" }, token)).state, "idle");
  await en.close();
  await fr.close();
  await burst(post, server);
  console.log(
    "Public matchmaking, independent confirmations, isolation, block, stop, private and solo fallback passed",
  );
}

// Issue concurrent requests through the same service and worker bundle
// as the browser. Only the fixture can choose a seed or advance time.
async function burst(post, server) {
  const players = Array.from(
    { length: 8 },
    (_, i) => "demo-" + "a" + String(i).repeat(31),
  );
  const start = performance.now();
  const group = (members, body) =>
    Promise.all(members.map((token, i) => post(body(i), token)));
  await group(players, () => ({
    op: "find",
    track: "fac",
    minutes: 10,
    level: 1,
  }));
  const states = await group(players, () => ({ op: "pulse" }));
  const ready = players.filter((_, i) => states[i].state === "confirm");
  const waiting = players.filter((_, i) => states[i].busy);
  assert.equal(ready.length, 6);
  assert.equal(waiting.length, 2);
  await group(ready, (i) => ({
    op: "accept",
    offer: states[players.indexOf(ready[i])].offer,
  }));
  const matches = await group(ready, () => ({ op: "pulse" }));
  const codes = new Set(matches.map((s) => s.code));
  assert.equal(codes.size, 3);
  for (const code of codes) {
    assert.equal(matches.filter((s) => s.code === code).length, 2);
    assert.equal(
      (await post({ op: "watch", code }, waiting[0])).error,
      "missing",
    );
    await server.db.query(
      "update algo_race.rooms set seed=0,starts=algo_race.millis()-1 where code=$1",
      [code],
    );
  }
  const judged = await group(ready, (i) => ({
    op: "submit",
    round: 1,
    code: matches[i].code,
    ticket: String(i).repeat(32),
    draft: {
      source:
        "Algorithme Course\nVar\n x : Entier\nDébut\n Lire(x)\n Si x>=3 Alors\n Écrire(x+7)\n Sinon\n Écrire(x)\n FinSi\nFin",
      declarations: [],
    },
  }));
  assert.ok(
    judged.every((s) => s.receipt?.verdict === "ok" && s.remaining === 11),
  );
  const views = await group(ready, (i) => ({
    op: "watch",
    code: matches[i].code,
  }));
  for (const [i, v] of views.entries()) {
    assert.equal(v.phase, "done");
    assert.equal(v.roster.length, 2);
    assert.equal(v.receipt.ticket, String(i).repeat(32));
    assert.ok(v.roster.some((p) => p.winner));
    assert.doesNotMatch(
      JSON.stringify(v),
      /Algorithme Course|history|playerId|seed/,
    );
  }
  assert.equal((await post({ op: "pulse" }, waiting[0])).state, "confirm");
  console.log(
    "3 concurrent public races, 6 isolated judgments and 2 queued seats in",
    Math.round(performance.now() - start),
    "ms on the local fixture",
  );
}
