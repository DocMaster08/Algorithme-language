import { it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const db = new PGlite();
const sql = readFileSync(
  new URL(
    "../../../supabase/migrations/202612250001_private_races.sql",
    import.meta.url,
  ),
  "utf8",
);
const actor = (n: number) =>
  "00000000-0000-0000-0000-" + String(n).padStart(12, "0");
let count = 0;
const code = () => String(++count).padStart(12, "0");
let since = 100000;
async function clock(time: number) {
  await db.query("update raceclock set n=$1", [time]);
}
beforeAll(async () => {
  await db.exec(
    "create role anon; create role authenticated;create role service_role;",
  );
  await db.exec(sql);
  await db.exec(
    readFileSync(
      new URL(
        "../../../supabase/migrations/202612300001_public_races.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  await db.exec(
    "create table public.raceclock(n bigint);insert into raceclock values(100000);create or replace function algo_race.millis() returns bigint language sql volatile as 'select n from public.raceclock'",
  );
}, 30000);
afterAll(() => db.close());
function room() {
  const id = code();
  return async (who: number, op: string, extra = {}) =>
    (
      await db.query<{ v: any }>("select public.algo_race_step($1,$2) v", [
        actor(who),
        JSON.stringify({
          code: id,
          op,
          badge: who,
          round: 1,
          seed: 123,
          settings: { minutes: 10 },
          ...extra,
        }),
      ])
    ).rows[0]!.v;
}
async function race() {
  since += 1000000;
  await clock(since);
  const act = room();
  await act(1, "create");
  await act(2, "join");
  await act(1, "ready", { value: true });
  await act(2, "ready", { value: true });
  const start = await act(1, "start");
  expect(start.phase).toBe("countdown");
  expect((await act(1, "submit", { ticket: "early" })).error).toBe("closed");
  expect((await act(3, "join")).error).toBe("closed");
  expect((await act(2, "watch")).starts).toBe(start.starts);
  await clock(start.starts);
  return { act, start };
}
it("blocks direct DB access, spectators, removed guests, locked entrants and non-host changes", async () => {
  await db.exec("set role authenticated");
  await expect(
    db.query("select public.algo_race_step($1,'{}')", [actor(1)]),
  ).rejects.toThrow();
  await expect(db.query("select * from algo_race.rooms")).rejects.toThrow();
  await db.exec("reset role");
  const act = room();
  await act(1, "create");
  expect((await act(2, "watch")).error).toBe("missing");
  await act(2, "join");
  expect((await act(2, "lock", { value: true })).error).toBe("host");
  expect((await act(1, "start")).error).toBe("ready");
  await act(1, "lock", { value: true });
  expect((await act(3, "join")).error).toBe("closed");
  await act(2, "report", { seat: 1, reason: "conduct" });
  expect((await db.query("select * from algo_race.reports")).rows.length).toBe(
    1,
  );
  await act(1, "remove", { seat: 2 });
  expect((await act(2, "watch")).error).toBe("missing");
  await act(1, "lock", { value: false });
  expect((await act(2, "join")).error).toBe("missing");
  for (let i = 3; i <= 7; i++) await act(i, "join");
  expect((await act(8, "join")).error).toBe("full");
  await clock(since + 900001);
  expect((await act(1, "watch")).error).toBe("missing");
});
it.each([249, 250, 251, 1000])(
  "orders by receipt, not verdict, at %i ms",
  async (delta) => {
    const { act, start } = await race();
    const first = await act(1, "submit", { ticket: "a" });
    await clock(start.starts + delta);
    const retry = await act(1, "submit", { ticket: "a" });
    expect(retry.receipt).toEqual(first.receipt);
    expect(retry.claimed).toBe(false);
    expect((await act(1, "submit", { ticket: "c" })).error).toBe("busy");
    await act(2, "submit", { ticket: "b" });
    const waiting = await act(2, "verdict", { ticket: "b", verdict: "ok" });
    expect(waiting.roster.every((p) => !p.winner)).toBe(true);
    const final = await act(1, "verdict", { ticket: "a", verdict: "ok" });
    expect(final.phase).toBe("done");
    expect(final.roster.map((p) => p.winner)).toEqual([true, delta <= 250]);
    expect(
      (await act(1, "verdict", { ticket: "a", verdict: "wrong" })).receipt
        .verdict,
    ).toBe("ok");
    expect((await act(1, "rematch", { value: true })).phase).toBe("done");
    expect((await act(2, "rematch", { value: true })).round).toBe(2);
    expect((await act(2, "submit", { ticket: "c" })).error).toBe("stale");
  },
);
it("accepts an eligible late verdict but no receipt at the deadline", async () => {
  const { act, start } = await race();
  await clock(start.ends - 1);
  await act(2, "submit", { ticket: "a" });
  await clock(start.ends);
  expect((await act(1, "submit", { ticket: "b" })).error).toBe("closed");
  expect((await act(1, "watch")).phase).toBe("judging");
  expect((await act(2, "verdict", { ticket: "a", verdict: "ok" })).phase).toBe(
    "done",
  );
});
it("announces first, permits retries, preserves seats and transfers hosting", async () => {
  const { act, start } = await race();
  await act(2, "submit", { ticket: "a" });
  await act(2, "verdict", { ticket: "a", verdict: "ok" });
  await clock(start.starts + 251);
  const state = await act(1, "watch");
  expect(state.roster[1].winner).toBe(true);
  expect(state.phase).toBe("running");
  expect((await act(2, "join")).me).toBe(2);
  await act(1, "submit", { ticket: "b" });
  await act(1, "verdict", { ticket: "b", verdict: "wrong" });
  expect((await act(1, "submit", { ticket: "c" })).error).toBe("slow");
  await clock(start.starts + 3400);
  expect((await act(1, "submit", { ticket: "c" })).claimed).toBe(true);
  await act(1, "leave");
  expect((await act(2, "watch")).roster[1].host).toBe(true);
  await clock(start.starts + 23500);
  const voided = await act(2, "watch");
  expect(voided.phase).toBe("void");
  expect(voided.roster.some((p) => p.winner)).toBe(false);
});
it("keeps a race alive without its host and closes without a winner", async () => {
  const { act, start } = await race();
  await act(1, "leave");
  expect((await act(2, "watch")).phase).toBe("running");
  await clock(start.ends);
  const done = await act(2, "watch");
  expect(done.phase).toBe("done");
  expect(done.roster.some((p) => p.winner)).toBe(false);
});
it("keeps exits in their own round, rejects stale reports and enforces rate limits", async () => {
  since += 1000000;
  await clock(since);
  const act = room();
  await act(1, "create");
  await act(2, "join");
  await act(2, "leave");
  await act(3, "join");
  await act(1, "ready", { value: true });
  await act(3, "ready", { value: true });
  const countdown = await act(1, "start");
  expect(countdown.roster.map((p) => p.seat)).toEqual([1, 3]);
  expect((await act(2, "watch")).error).toBe("closed");
  expect(
    (await act(3, "report", { seat: 1, round: 0, reason: "other" })).error,
  ).toBe("stale");
  expect((await act(3, "react", { reaction: "wave" })).roster[1].reaction).toBe(
    "wave",
  );
  expect((await act(3, "react", { reaction: "gg" })).error).toBe("slow");
  for (let i = 0; i < 6; i++) await room()(8, "create");
  expect((await room()(8, "create")).error).toBe("slow");
});
it("commits a pending verdict after departure without reopening that seat", async () => {
  const { act, start } = await race();
  await act(1, "submit", { ticket: "a" });
  await act(1, "leave");
  expect((await act(1, "submit", { ticket: "a" })).error).toBe("closed");
  await clock(start.starts + 400);
  await act(1, "verdict", { ticket: "a", verdict: "ok" });
  const guest = await act(2, "watch");
  expect(guest.roster[0].winner).toBe(true);
  expect(guest.phase).toBe("running");
  await act(2, "submit", { ticket: "b" });
  const voided = await act(2, "verdict", { ticket: "b", verdict: "fault" });
  expect(voided.phase).toEqual("void");
  expect(voided.roster.some((p) => p.winner || p.time !== null)).toBe(false);
});

const stop = () => db.exec("select algo_race.set_matchmaking(false)");
const start = () =>
  db.exec("select algo_race.set_matchmaking(true,'Test moderator')");
async function queueFixture() {
  since += 10000000;
  await clock(since);
  await stop();
  await start();
  const call = room();
  return async (who: number, op = "pulse", more = {}) =>
    call(who, op, { track: "course", level: 1, minutes: 10, ...more });
}
type Call = Awaited<ReturnType<typeof queueFixture>>;
async function match(call: Call, x: number, y: number) {
  const first = await call(x, "find");
  expect(first.state).toBe("waiting");
  const next = await call(y, "find");
  expect(next.state).toBe("confirm");
  expect((await call(x)).offer).toBe(next.offer);
  const { offer } = next;
  expect((await call(x, "accept", { offer })).accepted).toBe(true);
  const result = await call(y, "accept", { offer, code: code() });
  expect(result.state).toBe("matched");
  expect(await call(x)).toEqual(result);
  return { code: result.code };
}
it("keeps matchmaking and moderator controls off until assigned and stops only pending matches", async () => {
  await stop();
  const closed = room();
  expect((await closed(1, "pulse")).state).toBe("paused");
  await expect(
    db.exec("select algo_race.set_matchmaking(true,'  ')"),
  ).rejects.toThrow();
  for (const role of ["anon", "authenticated", "service_role"]) {
    await db.exec("set role " + role);
    for (const stmt of [
      "select * from algo_race.queue",
      "select * from algo_race.blocks",
      "select algo_race.set_matchmaking(true,'x')",
      "select algo_race.review_report('x',1,null,'dismiss')",
      "select algo_race.room_step(null,null)",
    ])
      await expect(db.exec(stmt)).rejects.toThrow();
    await db.exec("reset role");
  }
  const call = await queueFixture();
  const game = await match(call, 1, 2);
  await call(3, "find");
  const pending = await call(4, "find");
  await stop();
  expect((await call(4, "accept", { offer: pending.offer })).state).toBe(
    "paused",
  );
  expect((await call(3)).state).toBe("paused");
  expect((await call(1, "watch", game)).phase).toBe("countdown");
  await start();
  expect((await call(4)).state).toBe("idle");
});
it("keeps exact settings, hides identities, handles stale offers, cancellation and liveness", async () => {
  const call = await queueFixture();
  const a = await call(1, "find");
  expect((await call(1, "find", { track: "bac" })).ticket).toBe(a.ticket);
  for (const [id, fields] of [
    [2, { track: "bac" }],
    [3, { track: "fac" }],
    [4, { minutes: 20 }],
    [5, { level: 2 }],
  ] as const)
    expect((await call(id, "find", fields)).state).toBe("waiting");
  const b = await call(6, "find");
  expect(b.state).toBe("confirm");
  expect(JSON.stringify(b)).not.toMatch(/player|roster|seed|code|email|alias/);
  await call(1, "accept", { offer: b.offer });
  expect((await call(6, "cancel", { ticket: b.ticket })).state).toBe("idle");
  const c = await call(7, "find");
  expect(c.offer).not.toBe(b.offer);
  expect((await call(1, "accept", { offer: b.offer })).accepted).toBe(false);
  await clock(since + 15000);
  await call(1, "accept", { offer: c.offer });
  await call(7);
  await clock(since + 25000);
  expect((await call(1)).state).toBe("waiting");
  expect((await call(7)).state).toBe("idle");
  await clock(since + 43000);
  expect((await call(1)).state).toBe("idle");
  const fresh = await call(1, "find");
  expect((await call(1, "cancel", { ticket: a.ticket })).error).toBe("stale");
  expect((await call(1)).ticket).toBe(fresh.ticket);
});
it("isolates rooms, mutes both ways, prevents repeats and allows operator review", async () => {
  const call = await queueFixture();
  const game = await match(call, 11, 12);
  const other = await match(call, 13, 14);
  expect(game.code).not.toBe(other.code);
  for (const op of ["watch", "block", "report", "react", "join", "submit"])
    expect((await call(13, op, game)).error).toBe("missing");
  for (const op of ["join", "remove", "start", "lock", "rematch"])
    expect((await call(11, op, game)).error).toBe("missing");
  const view = await call(11, "watch", game);
  expect(view.roster.some((p) => p.host)).toBe(false);
  await call(12, "react", { ...game, reaction: "wave" });
  const blocked = await call(11, "block", { ...game, seat: 2 });
  expect(blocked.roster[1]).toMatchObject({ blocked: true, reaction: null });
  await call(11, "react", { ...game, reaction: "gg" });
  expect((await call(12, "watch", game)).roster[0]).toMatchObject({
    blocked: false,
    reaction: null,
  });
  for (let i = 0; i < 2; i++)
    await call(11, "report", { ...game, seat: 2, reason: "conduct" });
  expect(
    (
      await db.query("select * from algo_race.reports where code=$1", [
        game.code,
      ])
    ).rows,
  ).toHaveLength(1);
  await clock(view.ends);
  await call(12, "watch", game);
  expect((await call(12, "find")).state).toBe("waiting");
  expect((await call(11, "find")).state).toBe("waiting");
  await db.query("select algo_race.review_report($1,1,$2,'suspend24h')", [
    game.code,
    actor(12),
  ]);
  expect((await call(12, "find")).error).toBe("suspended");
  expect((await call(15, "find")).state).toBe("confirm");
});
it("bounds active and waiting capacity, searches, calls and judge work with idempotent retries", async () => {
  const call = await queueFixture();
  const game = await match(call, 20, 21);
  await match(call, 22, 23);
  await match(call, 24, 25);
  const results = await Promise.all(
    Array.from({ length: 28 }, (_, i) => call(30 + i, "find")),
  );
  expect(results.filter((r) => r.busy)).toHaveLength(24);
  expect(results.filter((r) => r.error === "capacity")).toHaveLength(4);
  for (let i = 0; i < 5; i++) await call(30, "find");
  expect((await call(30, "find")).error).toBe("slow");
  for (let i = 0; i < 50; i++) await call(31);
  expect((await call(31)).error).toBe("slow");
  for (let i = 0; i < 12; i++) {
    await clock(since + 6000 + i * 3000);
    const ticket = "t" + i;
    expect((await call(20, "submit", { ...game, ticket })).remaining).toBe(
      11 - i,
    );
    await call(20, "verdict", { ...game, ticket, verdict: "wrong" });
  }
  expect((await call(20, "submit", { ...game, ticket: "new" })).error).toBe(
    "attempts",
  );
  expect((await call(20, "submit", { ...game, ticket: "t1" })).claimed).toBe(
    false,
  );
  expect((await call(21, "submit", { ...game, ticket: "new" })).claimed).toBe(
    true,
  );
}, 20000);

it("keeps a rolling hour budget even for fast finishes and rotates the topic without exposing history", async () => {
  const call = await queueFixture();
  let previous: number | undefined;
  for (let i = 0; i < 24; i++) {
    const first = 200 + 2 * i;
    const game = await match(call, first, first + 1);
    const state = await call(first, "watch", game);
    expect(JSON.stringify(state)).not.toMatch(/history|previous|email/);
    await clock(state.starts + 10);
    await call(first, "leave", game);
    await call(first + 1, "leave", game);
    if (!i) previous = state.seed % 3;
  }
  const full = await call(999, "find");
  expect(full.busy).toBe(true);
  await clock(since + 3600001);
  const game = await match(call, 200, 201);
  const state = await call(201, "watch", game);
  expect(state.seed % 3).not.toBe(previous);
}, 30000);
it("expires an abandoned search even while it keeps polling and preserves private room access during pause", async () => {
  const call = await queueFixture();
  let queued = await call(900, "find");
  for (let i = 1; i <= 12; i++) {
    await clock(since + 15000 * i);
    queued = await call(900);
  }
  expect(queued.state).toBe("idle");
  await stop();
  const invite = room();
  expect((await invite(901, "create")).phase).toBe("lobby");
  expect((await invite(902, "join")).roster).toHaveLength(2);
});
