import { it, expect } from "vitest";
import { monitor } from "./monitor-checks.mjs";

const closed = { available: false, synthetic: false };
const privateMode = { available: true, synthetic: false, accepting: false };
const paused = { ...privateMode, matchmaking: true };
const open = { ...paused, accepting: true };
const headers = { "cache-control": "no-store" };
async function check(mode, races, failure) {
  const errors = [];
  const log = { error: (...args) => errors.push(args), log() {} };
  const healthy = await monitor(
    async (url, { redirect, cache }) => {
      const { pathname } = new URL(url);
      if (redirect !== "error" || cache !== "no-store" || pathname === failure)
        throw Error("private");
      if (pathname === "/api/races") return races;
      if (pathname === "/api/exercises")
        return Response.json(
          { available: true, requiresAccount: true },
          { headers },
        );
      if (pathname === "/assets/index.js")
        return new Response("ok", {
          headers: { "content-type": "text/javascript" },
        });
      return new Response('<script src="/assets/index.js"></script>', {
        headers: {
          "content-type": "text/html",
          "content-security-policy": "frame-ancestors 'none'",
        },
      });
    },
    mode,
    log,
  );
  expect(healthy).toBe(errors.length === 0);
  return errors;
}
const modes = { closed, private: privateMode, paused, public: open };
for (const [name, status] of Object.entries(modes)) {
  it("detects race mode drift when expecting " + name, async () => {
    for (const [other, body] of Object.entries(modes)) {
      expect(await check(name, Response.json(body, { headers }))).toHaveLength(
        name === other ? 0 : 1,
      );
    }
  });
}
it("fails on a race outage, malformed response, unsafe cache, synthetic players or unknown mode and recovers", async () => {
  const error = [["Release check failed", "/api/races"]];
  for (const response of [
    Response.json(closed, { status: 503, headers }),
    new Response("private", {
      headers: { ...headers, "content-type": "application/json" },
    }),
    new Response(JSON.stringify(closed), { headers }),
    Response.json(closed),
    Response.json({ ...closed, synthetic: true }, { headers }),
    Response.json({ ...closed, matchmaking: true }, { headers }),
    Response.json({ ...closed, accepting: true }, { headers }),
    Response.json({ available: false }, { headers }),
  ])
    expect(await check("closed", response)).toEqual(error);
  expect(await check("invalid", Response.json(closed, { headers }))).toEqual(
    error,
  );
  expect(
    await check(
      "private",
      Response.json({ ...privateMode, accepting: true }, { headers }),
    ),
  ).toEqual(error);
  expect(await check("closed", Response.json(closed, { headers }))).toEqual([]);
});
it.each(["/practice.html", "/api/exercises", "/api/races"])(
  "reports only the route on %s network errors",
  async (path) => {
    expect(
      await check("closed", Response.json(closed, { headers }), path),
    ).toEqual([["Release check failed", path]]);
  },
);
