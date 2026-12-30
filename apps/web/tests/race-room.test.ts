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
