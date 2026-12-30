// The browser supplies a synthetic session. Sync still uses the migrated
// PostgreSQL functions and the authenticated database role.
import { PGlite } from "@electric-sql/pglite";
import { readdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const sql = new URL("../../../supabase/", import.meta.url);
const migrations = new URL("migrations/", sql);
const a = "aaaaaaaa-1111-4111-8111-111111111111";
const b = "bbbbbbbb-1111-4111-8111-111111111111";

export async function rehearsalCloud() {
  const db = new PGlite();
  const verify = await readFile(
    new URL("verify-account-safety.sql", sql),
    "utf8",
  );
  try {
    await db.exec(`create role authenticated;create role anon;create role service_role;create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql as $$select nullif(current_setting('app.uid',true),'')::uuid$$`);
    for (const file of (await readdir(migrations))
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      await db.exec(await readFile(new URL(file, migrations), "utf8"));
    }
    await db.exec(verify);
    await db.transaction(async (tx) => {
      await tx.exec("set local role service_role");
      const reply = await tx.query(
        "select public.algo_race_step($1,$2) as data",
        [a, JSON.stringify({ op: "watch", code: "ABCDEF012345" })],
      );
      assert.equal(reply.rows[0].data.error, "missing");
      const gate = await tx.query(
        "select public.algo_race_step($1,$2) as data",
        [a, JSON.stringify({ op: "pulse" })],
      );
      assert.equal(gate.rows[0].data.state, "paused");
    });
    for (const role of ["anon", "authenticated", "service_role"]) {
      const access = await db.query(
        "select has_function_privilege($1::name, 'public.algo_race_step(uuid,jsonb)', 'EXECUTE') as allowed",
        [role],
      );
      assert.equal(access.rows[0].allowed, role === "service_role");
    }
  } catch (error) {
    await db.close();
    throw error;
  }
  async function rpc(connection, id, body, save = false) {
    return connection.transaction(async (tx) => {
      await tx.exec("set local role authenticated");
      await tx.query("select set_config('app.uid',$1,true)", [id]);
      const result = save
        ? await tx.query("select public.algo_save($1,$2,$3)::int as data", [
            body.profile_id,
            body.expected_revision,
            JSON.stringify(body.changes),
          ])
        : await tx.query("select public.algo_pull($1,$2) as data", [
            body.profile_id,
            body.since_revision,
          ]);
      return result.rows[0].data;
    });
  }
  return {
    async respond(route, save) {
      const request = route.request();
      const who = [a, b].find(
        (id) => request.headers().authorization === "Bearer fixture-" + id,
      );
      if (!who)
        return route.fulfill({
          status: 401,
          json: { message: "Unauthenticated" },
        });
      try {
        const json = await rpc(db, who, request.postDataJSON(), save);
        return route.fulfill({ json });
      } catch {
        return route.fulfill({
          status: 409,
          json: { message: "Revision or account mismatch" },
        });
      }
    },
    async restore() {
      const pull = { profile_id: a, since_revision: 0 };
      const original = await rpc(db, a, pull);
      const journal = JSON.parse(original.changes["algo.learn.course.v1"]);
      assert.ok(
        journal.entries.digits.passed &&
          journal.attempts.some((row) => row.id === "digits" && row.success),
      );
      assert.ok(!Object.hasOwn(original.changes, "algo.xray.revision.v1"));
      const backup = await db.dumpDataDir();
      const restored = new PGlite({ loadDataDir: backup });
      try {
        await restored.exec(verify);
        const recovered = await rpc(restored, a, pull);
        assert.ok(
          recovered.revision > 0 && recovered.revision === original.revision,
        );
        assert.ok(
          recovered.changes["algo.learn.course.v1"] ===
            original.changes["algo.learn.course.v1"],
        );
        await assert.rejects(rpc(restored, b, pull), /Wrong account/);
        const other = await rpc(restored, b, { ...pull, profile_id: b });
        assert.equal(other.revision, 0);
        const edit = {
          profile_id: a,
          expected_revision: recovered.revision,
          changes: { "collection.restore": "isolated" },
        };
        assert.equal(
          await rpc(restored, a, edit, true),
          recovered.revision + 1,
        );
        assert.equal((await rpc(db, a, pull)).revision, original.revision);
        console.log(
          "Backup restored with journal, passing attempt, ownership, permissions and independent writes verified",
        );
      } finally {
        await restored.close();
      }
    },
    close: () => db.close(),
  };
}
