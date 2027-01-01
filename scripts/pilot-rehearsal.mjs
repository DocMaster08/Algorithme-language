import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { randomBytes } from "node:crypto";
import { spawnSync, execFile } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:net";
import assert from "node:assert/strict";
// Generate a disposable database from migrations only. Never consume a URL,
// existing database, provider credential or backup supplied by the caller.
const config = spawnSync("pg_config", ["--bindir"], {
  encoding: "utf8",
  windowsHide: true,
});
if (config.status !== 0)
  throw Error(
    "Add the local PostgreSQL tools to PATH before running the rehearsal.",
  );
const bindir = config.stdout.trim();
const bin = (name) =>
  path.join(bindir, name + (process.platform === "win32" ? ".exe" : ""));
const temp = fs.realpathSync(os.tmpdir());
const root = fs.mkdtempSync(path.join(temp, "algo-p6-lab-"));
const data = path.join(root, "data"),
  file = path.join(root, "synthetic.dump"),
  pw = path.join(root, "labpw");
const server = createServer();
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = String(server.address().port);
await new Promise((ok) => server.close(ok));
const env = {
  ...Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !/^PG/i.test(key)),
  ),
  PGUSER: "pilot_lab",
  PGPASSWORD: randomBytes(32).toString("hex"),
  PGPORT: port,
  PGHOST: "127.0.0.1",
  PGDATABASE: "postgres",
  PGCLIENTENCODING: "UTF8",
};

const options = { env, encoding: "utf8", windowsHide: true, timeout: 60000 };
function run(cmd, args, input = "") {
  const r = spawnSync(
    bin(cmd),
    args,
    cmd === "pg_ctl" ? { ...options, stdio: "ignore" } : { ...options, input },
  );
  if (r.status !== 0)
    throw new Error(
      cmd +
        " " +
        (r.error?.message || r.stderr || r.stdout || "process failed").slice(
          -700,
        ),
    );
  return r.stdout?.trim() ?? "";
}
const args = (db) => ["-X", "-qAt", "-w", "-v", "ON_ERROR_STOP=1", "-d", db];
const sql = (query, db = "postgres") => run("psql", args(db), query + "\n");
const uid = (i) => "10000000-0000-4000-8000-" + String(i).padStart(12, "0");
const rpc = (i, cmd) =>
  "set role service_role;select public.algo_race_step('" +
  uid(i) +
  "','" +
  JSON.stringify(cmd) +
  "');";
const call = (i, cmd, db) => JSON.parse(sql(rpc(i, cmd), db));
const acct = (i) => "set role authenticated;set app.uid='" + uid(i) + "';";
const verify = fs.readFileSync("supabase/verify-account-safety.sql", "utf8");
let started = false;
try {
  fs.writeFileSync(pw, env.PGPASSWORD + "\n", { mode: 0o600 });
  run("initdb", [
    "-U",
    env.PGUSER,
    "-A",
    "scram-sha-256",
    "--pwfile=" + pw,
    "--no-locale",
    "-E",
    "UTF8",
    "-D",
    data,
  ]);
  fs.unlinkSync(pw);
  run("pg_ctl", [
    "-D",
    data,
    "-l",
    path.join(root, "lab.log"),
    "-o",
    "-h 127.0.0.1 -c unix_socket_directories= -p " + port,
    "-w",
    "start",
  ]);
  started = true;
  console.log("Loopback ready");
  console.log("Synthetic only", sql("show server_version;"));
  sql(
    "create role anon; create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key); insert into auth.users values " +
      Array.from({ length: 8 }, (_, i) => "('" + uid(i + 1) + "')").join(",") +
      "; create function auth.uid() returns uuid language sql as $$select nullif(current_setting('app.uid',true),'')::uuid$$;",
  );
  for (const f of fs
    .readdirSync("supabase/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    sql(fs.readFileSync(path.join("supabase/migrations", f), "utf8"));
    if (/account_safety|races|hardening/.test(f)) sql(verify);
    console.log("Installed", f);
  }
  const pull = "select public.algo_pull('" + uid(1) + "',0);";
  assert.equal(
    sql(
      acct(1) +
        "select public.algo_save('" +
        uid(1) +
        '\',0,\'{"attempt.synthetic":"ok","collection.synthetic":"sample"}\');',
    ),
    "1",
  );
  assert.equal(
    sql(acct(1) + "select public.algo_erasure('" + uid(1) + "','request');"),
    "t",
  );
  assert.equal(call(1, { op: "pulse" }).state, "paused");
  sql("select algo_race.set_matchmaking(true,'Synthetic rehearsal');");
  const many = async (fn) =>
    Promise.all(
      Array.from({ length: 8 }, async (_, j) => {
        const resp = await promisify(execFile)(
          bin("psql"),
          [...args("postgres"), "-c", rpc(j + 1, fn(j + 1))],
          options,
        );
        return JSON.parse(resp.stdout.trim());
      }),
    );
  await many(() => ({ op: "find", track: "course", level: 1, minutes: 10 }));
  const states = await many(() => ({ op: "pulse" }));
  assert.equal(states.filter((x) => x.state === "confirm").length, 6);
  await many((i) =>
    states[i - 1].offer
      ? {
          op: "accept",
          offer: states[i - 1].offer,
          code: "AB000000000" + i,
          seed: 101 + i,
        }
      : { op: "pulse" },
  );
  const matches = await many(() => ({ op: "pulse" }));
  const active = matches.filter((x) => x.state === "matched");
  assert.equal(active.length, 6);
  assert.equal(new Set(active.map((x) => x.code)).size, 3);
  console.log("8 independent PostgreSQL clients, 3 active matches, 2 waiting");
  const code = active[0].code;
  const users = matches.flatMap((x, i) => (x.code === code ? [i + 1] : []));
  const [a, b] = users;
  const seat = call(b, { op: "watch", code }).me;
  assert.ok(!call(a, { op: "watch", code }).roster.some((s) => s.host));
  for (const op of ["report", "block"])
    assert.ok(!call(a, { op, code, seat, round: 1, reason: "conduct" }).error);
  sql("select algo_race.set_matchmaking(false);");
  assert.equal(
    sql("select count(*) from algo_race.queue where room is null;"),
    "0",
  );
  assert.equal(
    call(matches.findIndex((x) => !x.code) + 1, { op: "pulse" }).state,
    "paused",
  );
  sql("update algo_race.rooms set starts=algo_race.millis()-1;");
  assert.equal(
    call(a, { op: "submit", code, round: 1, ticket: "receipt" }).claimed,
    true,
  );
  call(a, { op: "verdict", code, round: 1, ticket: "receipt", verdict: "ok" });
  const counts =
    "select (select count(*) from auth.users),(select count(*) from algo_private.items),(select count(*) from algo_private.erasure_requests),(select count(*) from algo_race.rooms),(select count(*) from algo_race.seats),(select count(*) from algo_race.reports),(select count(*) from algo_race.blocks),(select count(*) from algo_race.receipts);";
  const health =
    'set role service_role;select public.algo_race_step(null,\'{"op":"health"}\');';
  assert.deepEqual(JSON.parse(sql(health)), { schema: 1, accepting: false });
  const initial = sql(counts);
  assert.equal(initial, "8|2|1|3|6|1|1|1");
  run("pg_dump", ["--format=custom", "-w", "-d", "postgres", "-f", file]);
  sql("create database restored;");
  run("pg_restore", [
    "-w",
    "-e",
    "--single-transaction",
    "-d",
    "restored",
    file,
  ]);
  const restore = (q) => sql(q, "restored");
  restore(verify);
  assert.deepEqual(JSON.parse(restore(health)), {
    schema: 1,
    accepting: false,
  });
  assert.throws(
    () =>
      restore(
        "begin; alter table auth.users disable trigger algo_race_auth_delete;" +
          verify +
          "rollback;",
      ),
    /disabled race erasure trigger/,
  );
  assert.equal(restore(counts), initial);
  assert.equal(restore(acct(1) + pull), sql(acct(1) + pull));
  assert.throws(() => restore(acct(2) + pull), /Wrong account/);
  assert.equal(
    restore(acct(1) + "select public.algo_erasure('" + uid(1) + "','status');"),
    "t",
  );
  assert.equal(restore("select enabled from algo_race.gate;"), "f");
  assert.equal(
    call(a, { op: "watch", code }, "restored").receipt.verdict,
    "ok",
  );
  assert.throws(
    () => restore("set role authenticated;select * from algo_race.reports;"),
    /permission denied/,
  );
  restore(
    "select algo_race.review_report('" +
      code +
      "',1,'" +
      uid(b) +
      "','suspend24h');",
  );
  assert.equal(restore("select count(*) from algo_race.suspensions;"), "1");
  assert.equal(sql("select count(*) from algo_race.suspensions;"), "0");
  console.log(
    "pg_dump + pg_restore passed. Permissions, profile, erasure request, paused gate, receipt, report, block, isolated moderation passed",
  );
  const del = "delete from auth.users where id='" + uid(a) + "';";
  const audit =
    "select (select count(*) from algo_race.seats where player='" +
    uid(a) +
    "'),(select count(*) from algo_race.blocks where player='" +
    uid(a) +
    "'),(select count(*) from algo_race.reports where reporter='" +
    uid(a) +
    "'),(select count(*) from algo_race.receipts where player='" +
    uid(a) +
    "'),(select count(*) from algo_race.queue where player='" +
    uid(a) +
    "');";
  assert.equal(restore(del + audit), "0|0|0|0|0");
  console.log("Erasure passed immediately, checking day 1 and day 31");
  const horizon = (days) =>
    restore(
      "create or replace function algo_race.millis() returns bigint language sql volatile as $time$select floor(extract(epoch from clock_timestamp())*1000)::bigint+" +
        days +
        "::bigint*86400000$time$; select algo_race.prune();" +
        audit,
    );
  const day1 = horizon(1);
  console.log("After day 1 cleanup", day1);
  assert.equal(day1, "0|0|0|0|0");
  const day31 = horizon(31);
  console.log("After day 31 cleanup", day31);
  assert.equal(day31, "0|0|0|0|0");
  assert.equal(
    restore(
      "select count(*) from algo_race.blocks where target='" + uid(b) + "';",
    ),
    "0",
  );
  assert.equal(sql(counts), initial);
  console.log("Source isolated and unchanged");
} finally {
  if (started && fs.existsSync(path.join(data, "postmaster.pid")))
    run("pg_ctl", ["-D", data, "-m", "fast", "-w", "stop"]);
  if (
    path.dirname(fs.realpathSync(root)) === temp &&
    path.basename(root).startsWith("algo-p6-lab-") &&
    !fs.existsSync(path.join(data, "postmaster.pid"))
  )
    fs.rmSync(root, { recursive: true });
}
