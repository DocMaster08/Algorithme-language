import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import { challengeSchema } from "@algo/challenge-engine";
import { catalog } from "../src/features/challenges/catalog.js";
import {
  similarities,
  meetsQuality,
} from "../src/features/challenges/similarity.js";
import { catalogKeys } from "../../../scripts/catalog-keys.js";

const read = (name: string) =>
  readFileSync(new URL("../../../" + name, import.meta.url), "utf8");
const sample = challengeSchema.parse(
  JSON.parse(read("examples/challenges/larger.json")),
);
const migration = read("supabase/migrations/202612220001_community.sql");

it("distinguishes exact copies from similar prompts within a track", () => {
  const other = { ...sample, solution: "different", id: "other" };
  const matches = similarities(sample, [
    {
      ...other,
      prompt: [
        sample.prompt[0].replace("larger", "smaller"),
        "un autre énoncé",
      ],
    },
    { ...sample, track: "bac" },
    {
      ...other,
      id: "copy",
      prompt: ["new prompt", sample.prompt[1].toUpperCase().replace("É", "E")],
    },
    {
      ...other,
      id: "answer",
      prompt: ["New problem", "Autre défi"],
      solution: sample.solution.replaceAll("\n", "\r\n"),
    },
  ]);
  expect(matches.map((m) => [m.item.id, m.exact])).toEqual([
    ["copy", true],
    ["answer", true],
    ["other", false],
  ]);
});
it("requires bilingual explanations, two examples and three distinct checked inputs", () => {
  const inputs = ["1", "2", "3"];
  expect(meetsQuality(sample, inputs)).toBe(true);
  expect(
    meetsQuality(
      { ...sample, explanation: ["too short", sample.explanation[1]] },
      inputs,
    ),
  ).toBe(false);
  expect(meetsQuality({ ...sample, cases: [sample.cases[0]!] }, inputs)).toBe(
    false,
  );
  expect(meetsQuality(sample, ["1", "2", "2"])).toBe(false);
});

const db = new PGlite();
const a = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa",
  b = "bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb";
beforeAll(async () => {
  // Stub the Supabase identity boundary. Run the real migrations and RPCs.
  await db.exec(`create role authenticated; create role anon; create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values('${a}'),('${b}'),('cccccccc-cccc-4ccc-accc-cccccccccccc');
 create function auth.uid() returns uuid language sql as $$select nullif(current_setting('app.uid',true),'')::uuid$$`);
  await db.exec(read("supabase/migrations/202612210001_phase5.sql"));
  await db.exec(migration);
  await db.exec(read("supabase/migrations/202612240001_account_safety.sql"));
  await db.exec(`insert into algo_private.moderators values('${b}')`);
}, 30000);
afterAll(() => db.close());
const login = (id?: string) =>
  db.exec(
    id
      ? `set role authenticated; set app.uid='${id}'`
      : "set role anon;set app.uid=''",
  );
async function rpc<T = unknown>(name: string, ...args: unknown[]) {
  const params = args.map((_, i) => "$" + (i + 1)).join(",");
  const result = await db.query<{ result: T }>(
    `select public.algo_community_${name}(${params}) as result`,
    args.map((x) => (typeof x === "object" ? JSON.stringify(x) : x)),
  );
  return result.rows[0]!.result;
}
const list = async (section: string) =>
  (await rpc<{ items: Record<string, unknown>[] }>("list", section)).items;
it("registers every built-in challenge with the same fingerprints as Postgres", async () => {
  expect(migration.replace(/\r\n/g, "\n").includes(catalogKeys())).toBe(true);
  await db.exec("reset role");
  for (const p of catalog) {
    const result = await db.query(
      "select 1 from algo_private.catalog_keys where track=$1 and target=$2 and en=algo_private.content_key($3) and fr=algo_private.content_key($4) and code=algo_private.content_key($5,true)",
      [p.track, p.id, ...p.prompt, p.solution],
    );
    expect(result.rows, p.id).toHaveLength(1);
  }
});
it("keeps requests private, blocks duplicates and restricts decisions to moderators", async () => {
  await login(a);
  await expect(
    db.exec("select * from algo_private.publications"),
  ).rejects.toThrow(/permission denied/);
  await expect(list("queue")).rejects.toThrow(/forbidden/);
  await expect(rpc("submit", { ...sample, draft: "private" })).rejects.toThrow(
    /invalid_definition/,
  );
  await expect(
    rpc("submit", { ...sample, cases: sample.cases.slice(0, 1) }),
  ).rejects.toThrow(/invalid_definition/);
  const builtin = catalog.find((p) => p.track === sample.track)!;
  await expect(
    rpc("submit", { ...sample, solution: builtin.solution }),
  ).rejects.toThrow(/duplicate_catalog/);
  const id = await rpc<string>("submit", sample);
  expect(await list("public")).toHaveLength(0);
  expect(await list("mine")).toContainEqual(
    expect.objectContaining({ id, status: "pending" }),
  );
  await expect(
    rpc("submit", {
      ...sample,
      prompt: ["A new formulation", "Une autre formulation"],
    }),
  ).rejects.toThrow(/duplicate_request/);
  await expect(
    rpc("submit", { ...sample, solution: "A different answer" }),
  ).rejects.toThrow(/duplicate_request/);
  await expect(rpc("decide", id, "published")).rejects.toThrow(/forbidden/);
  await login();
  expect(await rpc("get", id, true)).toBeNull();
  await expect(rpc("submit", sample)).rejects.toThrow(/permission denied/);
  await login(b);
  expect(await list("mine")).toHaveLength(0);
  expect(await list("queue")).toMatchObject([{ id }]);
  await rpc("decide", id, "published");
  await expect(rpc("decide", id, "published")).rejects.toThrow(/outdated/);
  await login();
  expect(await rpc("get", id)).toEqual({
    ...sample,
    id: "shared-" + id,
    revision: 1,
  });
  expect(await list("public")).toEqual([
    expect.objectContaining({ id, note: null }),
  ]);
  expect((await list("public"))[0]).not.toHaveProperty("author");
  await login(a);
  const target = "community." + id;
  await rpc("report", sample.track, target, "Wrong input");
  await expect(
    rpc("report", sample.track, target, "Wrong input"),
  ).rejects.toThrow(/already_reported/);
  await expect(list("reports")).rejects.toThrow(/forbidden/);
  await login(b);
  expect(await list("reports")).toMatchObject([{ target }]);
  await rpc("decide", id, "hidden", "Invalid example");
  expect(await list("reports")).toHaveLength(0);
  expect(await list("public")).toHaveLength(0);
  await login();
  expect(await rpc("get", id)).toBeNull();
});
it("lets authors resubmit a returned routine, withdraw it and report a built-in", async () => {
  const routine = JSON.parse(read("examples/challenges/raise-values.json"));
  await login(a);
  const id = await rpc("submit", routine);
  await login(b);
  await expect(rpc("decide", id, "withdrawn")).rejects.toThrow(/outdated/);
  await expect(rpc("decide", id, "returned")).rejects.toThrow(
    /invalid_decision/,
  );
  await rpc("decide", id, "returned", "Add an example");
  await login(a);
  expect(await list("mine")).toContainEqual(
    expect.objectContaining({ id, note: "Add an example", status: "returned" }),
  );
  const retry = await rpc("submit", routine);
  await rpc("decide", retry, "withdrawn");
  const p = catalog[0]!;
  await rpc("report", p.track, p.id, "Check example two");
  await login(b);
  const [report] = await list("reports");
  expect(report?.target).toBe(p.id);
  await rpc("resolve", report!.id);
  expect(await list("reports")).toHaveLength(0);
});

it("isolates two profiles from guests, each other and moderators", async () => {
  const student = "cccccccc-cccc-4ccc-accc-cccccccccccc";
  await db.exec(`reset role`);
  expect(
    (
      await db.query(
        "select proname from pg_proc where pronamespace='public'::regnamespace and proname like 'algo_%' and prosecdef",
      )
    ).rows,
  ).toEqual([]);
  await login();
  await expect(db.exec(`select public.algo_pull('${a}',0)`)).rejects.toThrow(
    /permission denied/,
  );
  await login(a);
  await db.exec(
    `select public.algo_save('${a}',0,'{"collection.a":"private"}')`,
  );
  for (const id of [student, b]) {
    await login(id);
    await expect(db.exec(`select public.algo_pull('${a}',0)`)).rejects.toThrow(
      /Wrong account/,
    );
    await expect(
      db.exec(`select public.algo_save('${a}',1,'{}')`),
    ).rejects.toThrow(/Wrong account/);
    await expect(db.exec("select * from algo_private.items")).rejects.toThrow(
      /permission denied/,
    );
    expect(
      (await db.query(`select public.algo_pull('${id}',0) as snapshot`)).rows,
    ).toEqual([{ snapshot: { changes: {}, revision: 0 } }]);
  }
  await login(a);
  expect(
    (await db.query(`select public.algo_pull('${a}',0) as snapshot`)).rows,
  ).toEqual([
    { snapshot: { changes: { "collection.a": "private" }, revision: 1 } },
  ]);
});
it("enforces both quotas across accounts and keeps the old queue behind the same limit", async () => {
  await login();
  const reserve = async (name = "reserve") =>
    (
      await db.query(
        `select public.algo_${name}(gen_random_uuid(),'groq') as result`,
      )
    ).rows[0]!.result;
  await expect(reserve()).rejects.toThrow(/permission denied/);
  await login(a);
  await expect(
    db.exec("select algo_private.algo_job(gen_random_uuid(),'groq')"),
  ).rejects.toThrow(/permission denied/);
  for (let i = 0; i < 20; i++) {
    const job = (
      await db.query<{ id: string }>("select gen_random_uuid() as id")
    ).rows[0]!.id;
    expect(
      (await db.query(`select public.algo_reserve('${job}','groq') as result`))
        .rows[0]!.result,
    ).toBe("ready");
    await db.exec(`select public.algo_reserve('${job}','groq',true)`);
  }
  expect(await reserve()).toBe("quota");
  await db.exec("reset role;update algo_private.daily_calls set calls=199");
  await login(b);
  expect(await reserve()).toBe("ready");
  expect(await reserve("job")).toBe("quota");
  await login("cccccccc-cccc-4ccc-accc-cccccccccccc");
  expect(await reserve()).toBe("quota");
});

it("keeps erasure requests private, reversible and bound to the requesting profile", async () => {
  const request = async (id: string, action: string) =>
    (
      await db.query("select public.algo_erasure($1,$2) as pending", [
        id,
        action,
      ])
    ).rows[0]!.pending;
  await login();
  await expect(request(a, "status")).rejects.toThrow(/permission denied/);
  await login(a);
  expect(await request(a, "request")).toBe(true);
  expect(await request(a, "request")).toBe(true);
  await login(b);
  expect(await request(b, "status")).toBe(false);
  await expect(request(a, "cancel")).rejects.toThrow(/Wrong account/);
  await login(a);
  expect(await request(a, "cancel")).toBe(false);
});

it("restores the isolated database and verifies the deployed ACL inventory and ownership", async () => {
  await db.exec("reset role");
  await login(a);
  await db.exec(
    `select public.algo_save('${a}',0,'{"collection.a":"private"}');reset role`,
  );
  const verify = read("supabase/verify-account-safety.sql");
  await db.exec(verify);
  const restored = new PGlite({ loadDataDir: await db.dumpDataDir() });
  try {
    await restored.exec(verify);
    await restored.exec(`set role authenticated; set app.uid='${a}'`);
    expect(
      (await restored.query(`select public.algo_pull('${a}',0) as snapshot`))
        .rows,
    ).toEqual([
      { snapshot: { changes: { "collection.a": "private" }, revision: 1 } },
    ]);
    await expect(
      restored.exec(`select public.algo_pull('${b}',0)`),
    ).rejects.toThrow(/Wrong account/);
  } finally {
    await restored.close();
  }
}, 30000);
