import { PGlite } from "@electric-sql/pglite";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { preview } from "vite";
import { handler } from "../apps/web/race/dist/service.js";
export async function demo(port = 0) {
  const db = new PGlite();
  const sql = await readFile(
    new URL(
      "../supabase/migrations/202612250001_private_races.sql",
      import.meta.url,
    ),
    "utf8",
  );
  await db.exec(
    "create role authenticated; create role anon; create role service_role; create schema auth;create table auth.users(id uuid primary key);",
  );
  await db.exec(sql);
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/202612300001_public_races.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/202701010001_pilot_hardening.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  await db.exec("select algo_race.set_matchmaking(true,'Local maintainer')");
  const seats = new Map();
  const api = handler({
    synthetic: true,
    matchmaking: true,
    async authenticate(token) {
      if (!/^demo-[a-f0-9]{32}$/.test(token)) return;
      if (!seats.has(token)) {
        const actor = randomUUID();
        seats.set(
          token,
          db
            .query("insert into auth.users(id) values ($1)", [actor])
            .then(() => actor),
        );
      }
      return seats.get(token);
    },
    health: () => rpc(null, { op: "health" }),
    step: rpc,
  });
  async function rpc(actor, cmd) {
    return (
      await db.query("select public.algo_race_step($1,$2) as snapshot", [
        actor,
        JSON.stringify(cmd),
      ])
    ).rows[0].snapshot;
  }
  const server = await preview({
    root: fileURLToPath(new URL("../apps/web/", import.meta.url)),
    configFile: false,
    preview: { host: "127.0.0.1", port, strictPort: true },
    plugins: [
      {
        name: "synthetic-race",
        configurePreviewServer(s) {
          s.middlewares.use("/api/races", (req, res, next) => {
            if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host ?? "")) {
              res.writeHead(403);
              res.end();
              return;
            }
            api(req, res).catch(next);
          });
        },
      },
    ],
  });
  return {
    url: server.resolvedUrls.local[0],
    db,
    async close() {
      await server.close();
      await db.close();
    },
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await demo(4186);
  console.log(
    "Synthetic players only. Open in separate tabs or profiles.\n" +
      server.url +
      "challenges.html#course/race",
  );
}
