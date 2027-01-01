import { randomBytes, randomInt } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import { puzzle } from "./problems.js";
import { isolated } from "./isolate.js";
import type { Snapshot, Draft, QueueState } from "./contract.js";
const badge = z.number().int().min(0).max(11),
  code = z.string().regex(/^[A-F0-9]{12}$/),
  round = z.number().int().positive(),
  seat = z.number().int().positive();
const settings = z.strictObject({
  track: z.enum(["course", "bac", "fac"]),
  topics: z
    .array(z.enum(["conditions", "loops", "arrays"]))
    .min(1)
    .max(3)
    .refine((v) => new Set(v).size === v.length),
  difficulty: z.union([z.literal(1), z.literal(2)]),
  minutes: z.number().refine((n) => [5, 10, 15, 20, 30].includes(n)),
});
const draft = z.strictObject({
  source: z.string().trim().min(1).max(12000),
  declarations: z
    .array(
      z.strictObject({
        table: z.enum(["TDO", "TDNT"]),
        name: z.string().max(160),
        definition: z.string().max(800),
        scope: z.string().max(80),
      }),
    )
    .max(60),
});
const schema = z.discriminatedUnion("op", [
  z.strictObject({
    op: z.literal("find"),
    track: settings.shape.track,
    level: settings.shape.difficulty,
    minutes: z.union([z.literal(10), z.literal(20)]),
  }),
  z.strictObject({ op: z.literal("pulse") }),
  z.strictObject({ op: z.literal("accept"), offer: z.uuid() }),
  z.strictObject({ op: z.literal("cancel"), ticket: z.uuid() }),
  z.strictObject({ op: z.literal("block"), code, round, seat }),
  z.strictObject({ op: z.literal("create"), settings, badge }),
  z.strictObject({ op: z.literal("join"), code, badge }),
  z.strictObject({ op: z.literal("watch"), code }),
  z.strictObject({
    op: z.enum(["ready", "lock", "rematch"]),
    code,
    round,
    value: z.boolean(),
  }),
  z.strictObject({ op: z.enum(["leave", "start"]), code, round }),
  z.strictObject({ op: z.literal("remove"), code, round, seat }),
  z.strictObject({
    op: z.literal("report"),
    code,
    round,
    seat,
    reason: z.enum(["conduct", "fairness", "other"]),
  }),
  z.strictObject({
    op: z.literal("react"),
    code,
    round,
    reaction: z.enum(["wave", "cheer", "gg"]),
  }),
  z.strictObject({
    op: z.literal("submit"),
    code,
    round,
    ticket: z.string().regex(/^[a-f0-9]{32}$/),
    draft,
  }),
]);
type Stored = Snapshot & {
  claimed: boolean;
  seed: number;
  receipt:
    | (Snapshot["receipt"] & {
        example: number | null;
        divergence: number | null;
      })
    | null;
};
export type Backend = {
  health: () => Promise<unknown>;
  authenticate: (token: string) => Promise<string | undefined>;
  step: (
    actor: string,
    cmd: object,
  ) => Promise<Stored | QueueState | { error: string }>;
  synthetic?: boolean;
  matchmaking?: boolean;
};

export async function command(
  backend: Backend,
  actor: string,
  input: unknown,
  judge = isolated,
) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };
  const cmd = parsed.data;
  if (
    ["find", "pulse", "accept", "cancel"].includes(cmd.op) &&
    !backend.matchmaking
  )
    return { error: "paused" };
  // No source or client-supplied identity crosses the persistence boundary.
  const args =
    cmd.op === "accept"
      ? {
          ...cmd,
          code: randomBytes(6).toString("hex").toUpperCase(),
          seed: randomInt(1000000000),
        }
      : cmd.op === "create"
        ? {
            ...cmd,
            settings: { ...cmd.settings, version: 1 },
            code: randomBytes(6).toString("hex").toUpperCase(),
            seed: randomInt(1000000000),
          }
        : cmd.op === "submit"
          ? { op: cmd.op, code: cmd.code, round: cmd.round, ticket: cmd.ticket }
          : cmd;
  let state = await backend.step(actor, args);
  if ("error" in state || state.phase === "queue") return state;
  if ((state.settings as { version?: number }).version !== 1)
    return { error: "disabled" };
  if (cmd.op === "submit" && state.claimed) {
    const task = puzzle(state.settings, state.seed, state.round);
    const job = {
      school: state.settings.track !== "fac",
      topic: task.problem.topic,
      draft: cmd.draft as Draft,
      tests: task.tests,
    };
    const result = await judge(job).catch(() => ({
      verdict: "fault" as const,
    }));
    state = await backend.step(actor, {
      op: "verdict",
      code: cmd.code,
      round: cmd.round,
      ticket: cmd.ticket,
      ...result,
    });
    if ("error" in state || state.phase === "queue") return state;
  }
  const { seed, claimed, receipt, ...data } = state;
  const view: Snapshot = {
    ...data,
    receipt: receipt
      ? { ticket: receipt.ticket, at: receipt.at, verdict: receipt.verdict }
      : null,
  };
  if (state.phase !== "lobby" && state.phase !== "countdown") {
    const task = puzzle(state.settings, seed, state.round);
    view.problem = task.problem;
    if (state.phase === "done" || state.phase === "void") {
      const [input, expected] = task.tests[receipt?.example ?? 0]!;
      view.review = {
        input,
        expected,
        solution: task.solution,
        tip: task.tip,
        divergence: receipt?.divergence ?? null,
      };
    }
  }
  return view;
}

async function read(req: IncomingMessage & { body?: unknown }) {
  const limit = 32000;
  if (Number(req.headers["content-length"]) > limit) throw Error();
  if (req.body !== undefined) {
    if (Buffer.byteLength(JSON.stringify(req.body)) > limit) throw Error();
    return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  }
  const parts: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Error();
    parts.push(chunk);
  }
  return JSON.parse(Buffer.concat(parts).toString());
}
export function handler(backend?: Backend) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader("cache-control", "no-store");
    res.setHeader("content-type", "application/json; charset=utf-8");
    const send = (status: number, data: unknown) => {
      res.statusCode = status;
      res.end(JSON.stringify(data));
    };
    if (req.method === "GET") {
      if (!backend) return send(200, { available: false, synthetic: false });
      try {
        const health = z
          .object({ schema: z.literal(1), accepting: z.boolean() })
          .parse(await backend.health());
        return send(200, {
          available: true,
          synthetic: !!backend.synthetic,
          ...(backend.matchmaking ? { matchmaking: true } : {}),
          accepting: health.accepting,
        });
      } catch {
        return send(503, { error: "unavailable" });
      }
    }
    if (req.method !== "POST") return send(405, { error: "method" });
    if (!backend) return send(503, { error: "disabled" });
    let input;
    try {
      if (
        !/^application\/json(?:;|$)/i.test(req.headers["content-type"] ?? "") ||
        req.headers["sec-fetch-site"] === "cross-site" ||
        (req.headers.origin &&
          new URL(req.headers.origin).host !== req.headers.host)
      )
        return send(403, { error: "origin" });
      input = await read(req);
    } catch {
      return send(400, { error: "invalid" });
    }
    try {
      const token = req.headers.authorization?.match(/^Bearer ([^\s]+)$/)?.[1];
      const actor = token && (await backend.authenticate(token));
      if (!actor) return send(401, { error: "signin" });
      const result = await command(backend, actor, input);
      return send("error" in result ? 409 : 200, result);
    } catch {
      return send(503, { error: "offline" });
    }
  };
}

export function hosted(env: NodeJS.ProcessEnv): Backend | undefined {
  const url = env.VITE_SUPABASE_URL,
    key = env.VITE_SUPABASE_PUBLISHABLE_KEY,
    secret = env.RACE_SERVICE_ROLE_KEY;
  const allowed = new Set(
    env.RACE_PILOT_IDS?.split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  );
  if (
    env.PRIVATE_RACES !== "enabled" ||
    !url ||
    !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) ||
    !key ||
    !secret ||
    !allowed.size
  )
    return;
  const rpc = async (actor: string | null, cmd: object) => {
    const res = await fetch(new URL("/rest/v1/rpc/algo_race_step", url), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: secret,
        authorization: "Bearer " + secret,
      },
      body: JSON.stringify({ actor, cmd }),
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw Error();
    return res.json();
  };
  return {
    matchmaking: env.PUBLIC_RACES === "enabled",
    async authenticate(token) {
      const res = await fetch(new URL("/auth/v1/user", url), {
        headers: { apikey: key, authorization: "Bearer " + token },
        redirect: "error",
        signal: AbortSignal.timeout(4500),
      });
      if (res.status === 401 || res.status === 403) return;
      if (!res.ok) throw Error();
      const user = await res.json();
      if (
        !user.is_anonymous &&
        user.role === "authenticated" &&
        user.id &&
        allowed.has(user.id)
      )
        return user.id;
    },
    step: rpc,
    health: () => rpc(null, { op: "health" }),
  };
}
