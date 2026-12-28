import { it, expect, vi, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { database, finished } from "../src/features/challenges/storage.js";
import {
  apply,
  diff,
  merge,
  separate,
  portable,
  type Data,
} from "../src/account/merge.js";
import {
  guestWork,
  snapshot,
  synchronize,
  type Cloud,
} from "../src/account/sync.js";
import { createServer } from "node:http";
import { once } from "node:events";
import { createHandler } from "../api/exercises.js";

const exercise = "algo.challenges.v1.local.test.1";
const key = "algo.learn.fac.v1";
const map = (k: string, value: unknown): Data =>
  new Map([[k, JSON.stringify(value)]]);
const read = (data: Data, k: string) => JSON.parse(data.get(k)!);
afterEach(() => vi.unstubAllGlobals());

it("only syncs progress and exercise data, including collection tombstones", () => {
  for (const id of [
    "algo.learn.3si.v1",
    "algo.learn.4si.v1",
    key,
    "algo.learn.course.v1",
    "algo.learn.two-cell-search.v1",
    exercise,
    "algo.private.definitions.v1.local.demo.1",
    "passed.local.demo.1",
    "attempt.1",
  ])
    expect(portable(id)).toBe(true);
  for (const id of [
    "generation.1",
    "sb-auth-token",
    "algo.language",
    "algo.learn.year",
    "__proto__",
    "other",
  ])
    expect(portable(id)).toBe(false);
  const before = map("collection.1", { name: "old" });
  expect(apply(before, diff(before, new Map()))).toEqual(new Map());
  expect(() => apply(before, { "generation.1": "text" })).toThrow();
});
it("keeps both tracks of work when learners edit different steps, merging credit on matching steps", () => {
  const left = map(key, {
    attempts: { one: { completed: true }, both: { position: 1 } },
  });
  const right = map(key, {
    attempts: {
      two: { completed: true },
      both: { position: 2, completed: true },
    },
  });
  const data = merge(new Map(), left, right);
  expect(read(data, key).attempts).toEqual({
    one: { completed: true },
    two: { completed: true },
    both: { position: 2, completed: true },
  });
});
it("unions shared Practice history once and preserves independent passes", () => {
  const a = { id: "find9", time: 10 };
  const input = map("algo.learn.course.v1", {
    attempts: [a],
    entries: { find9: { passed: 10, independent: true } },
  });
  const right = map("algo.learn.course.v1", {
    attempts: [a, { id: "another", time: 11 }],
    entries: { find9: { reviews: 2 } },
  });
  const journal = read(merge(new Map(), input, right), "algo.learn.course.v1");
  expect(journal.attempts.length).toBe(2);
  expect(journal.entries.find9).toMatchObject({
    passed: 10,
    independent: true,
    reviews: 2,
  });
});
it("preserves conflicting drafts and keeps solved credit and routine work", () => {
  const data = merge(
    map(exercise, { draft: "before" }),
    map(exercise, { draft: "my edit" }),
    map(exercise, {
      draft: "other",
      completed: true,
      routine: { draft: "helper" },
    }),
  );
  expect(read(data, exercise)).toMatchObject({
    draft: "my edit",
    completed: true,
    routine: { draft: "helper" },
  });
  const saved = [...data.keys()].find((k) => k.startsWith("conflict."))!;
  expect(JSON.parse(read(data, saved).other).draft).toBe("other");
});
async function put(db: IDBDatabase, key: string, value: string) {
  const tx = db.transaction("records", "readwrite");
  tx.objectStore("records").put(value, key);
  await finished(tx);
}
function mock() {
  vi.stubGlobal("indexedDB", new IDBFactory());
  let revision = 0;
  let server: Data = new Map();
  const cloud: Cloud = {
    async pull() {
      return { revision, changes: diff(new Map(), server) };
    },
    async save(expected, changes) {
      if (expected !== revision) return -1;
      server = apply(server, changes);
      return ++revision;
    },
  };
  return { cloud, remote: () => server };
}
it("copies guest work on request, leaves original records untouched and isolates identities", async () => {
  const { cloud, remote } = mock();
  vi.stubGlobal("localStorage", {
    length: 1,
    key: () => key,
    getItem: () => "course",
  });
  const a = await database("a"),
    b = await database("b"),
    guest = await database();
  await put(guest, exercise, "draft");
  await put(guest, "generation.private", "sensitive");
  await synchronize(a, cloud);
  expect(remote().size).toBe(0);
  await synchronize(a, cloud, true, await guestWork());
  expect(remote()).toEqual(
    new Map([
      [key, "course"],
      [exercise, "draft"],
    ]),
  );
  await put(a, exercise, "another draft");
  expect((await guestWork()).get(exercise)).toBe("draft");
  expect((await snapshot(b)).data.size).toBe(0);
});
it("syncs attempts and passing snapshots, excludes interrupted generations and recovers offline writes", async () => {
  const { cloud, remote } = mock();
  const a = await database("a"),
    b = await database("b");
  const row = {
    key: "abc",
    exercise: "local.test.1",
    kind: "check",
    success: true,
    time: 1,
    dependencies: [],
    draft: { source: "code", input: "", declarations: [] },
    detail: "passed",
  };
  const tx = a.transaction("attempts", "readwrite");
  tx.objectStore("attempts").put(row);
  await finished(tx);
  await put(a, "passed.local.test.1", JSON.stringify(row));
  await put(a, "generation.private", "local only");
  await expect(
    synchronize(a, {
      ...cloud,
      save: async () => {
        throw Error("offline");
      },
    }),
  ).rejects.toThrow();
  expect((await snapshot(a)).base.revision).toBe(0);
  await synchronize(a, cloud);
  await synchronize(b, cloud);
  expect(remote().has("generation.private")).toBe(false);
  expect(read((await snapshot(b)).data, "attempt.abc")).toEqual(row);
  await put(b, exercise, "edited");
  await synchronize(b, cloud, false);
  await put(a, key, "learned");
  await expect(synchronize(a, cloud, false)).rejects.toThrow("changed");
  await synchronize(a, cloud);
  expect(remote().get(key)).toBe("learned");
  expect((await snapshot(a)).data.get(exercise)).toBe("edited");
});
it("protects typing during a network read", async () => {
  const { cloud } = mock();
  const a = await database("a");
  const pull = async () => {
    await put(a, exercise, "typing");
    return { revision: 1, changes: { [exercise]: "remote" } };
  };
  await expect(synchronize(a, { ...cloud, pull })).rejects.toThrow("changed");
  expect((await snapshot(a)).data.get(exercise)).toBe("typing");
});

it("requires authentication and quota before hosted AI, then releases a ticket without forwarding user tokens", async () => {
  const http = globalThis.fetch;
  const app = createServer(
    createHandler("groq-secret", undefined, {
      url: "https://test.supabase.co",
      key: "publishable",
    }),
  ).listen(0, "127.0.0.1");
  await once(app, "listening");
  const url = "http://127.0.0.1:" + (app.address() as { port: number }).port;
  const send = (token?: string) =>
    http(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify({ text: "Find the larger number.", track: "bac" }),
    });
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json("quota"))
    .mockResolvedValueOnce(Response.json("ready"))
    .mockResolvedValueOnce(Response.json({}, { status: 502 }))
    .mockResolvedValueOnce(Response.json("finished"));
  vi.stubGlobal("fetch", fetch);
  try {
    expect((await send()).status).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
    expect((await send("user")).status).toBe(429);
    expect((await send("user")).status).toBe(502);
    const [, reserve, provider, finish] = fetch.mock.calls;
    expect(reserve![1].headers.authorization).toBe("Bearer user");
    expect(reserve![1].body).not.toContain("larger");
    expect(provider![1].headers.authorization).toBe("Bearer groq-secret");
    expect(JSON.parse(finish![1].body)).toMatchObject({
      finish: true,
      job_id: JSON.parse(reserve![1].body).job_id,
    });
  } finally {
    app.close();
  }
});

it("separates unrelated imports sharing an ID and retargets the draft and links", () => {
  const prefix = "algo.private.definitions.v1.";
  const id = "local.test.1";
  const guest = map(prefix + id, { id: "test", revision: 1, title: "guest" });
  guest.set(exercise, "guest work");
  guest.set(
    "collection.a",
    JSON.stringify({
      items: [
        { id, needs: [] },
        { id: "final", needs: [id] },
      ],
    }),
  );
  const existing = map(prefix + id, {
    id: "test",
    revision: 1,
    title: "account",
  });
  const imported = separate(guest, existing);
  const item = read(imported, "collection.a").items[0].id;
  expect(item).toMatch(/^local\.copy-/);
  expect(read(imported, "collection.a").items[1].needs).toEqual([item]);
  expect(imported.get("algo.challenges.v1." + item)).toBe("guest work");
  expect(separate(guest, new Map([...existing, ...imported]))).toEqual(
    imported,
  );
});

it("resumes over 16 MiB of escaped offline attempts after a lost acknowledgement", async () => {
  const { cloud, remote } = mock(),
    db = await database("large");
  const tx = db.transaction("attempts", "readwrite");
  const source = 'é"'.repeat(160000);
  for (let i = 0; i < 40; i++)
    tx.objectStore("attempts").add({
      key: String(i),
      time: i,
      exercise: "sample",
      kind: "check",
      success: true,
      dependencies: [],
      detail: "ok",
      draft: { source, input: "", declarations: [] },
    });
  await finished(tx);
  let calls = 0;
  const save: Cloud["save"] = async (rev, changes) => {
    expect(Buffer.byteLength(JSON.stringify(changes))).toBeLessThan(
      2 * 1024 * 1024,
    );
    const next = await cloud.save(rev, changes);
    if (++calls === 3) throw Error("lost reply");
    return next;
  };
  await expect(synchronize(db, { ...cloud, save })).rejects.toThrow(
    "lost reply",
  );
  const first = await snapshot(db);
  expect(first.base.revision).toBe(2);
  expect(first.data.size).toBe(40);
  await synchronize(db, { ...cloud, save });
  expect(remote().size).toBe(40);
  expect((await snapshot(db)).data).toEqual(remote());
  const done = calls;
  await synchronize(db, { ...cloud, save });
  expect(calls).toBe(done);
}, 30000);
it("retains an oversized record locally and reports capacity", async () => {
  const { cloud, remote } = mock(),
    db = await database("huge");
  const value = "é".repeat(8 * 1024 * 1024);
  await put(db, exercise, value);
  await expect(synchronize(db, cloud)).rejects.toThrow("capacity");
  expect((await snapshot(db)).data.get(exercise)).toBe(value);
  expect(remote().size).toBe(0);
});
it("keeps edits made during an upload dirty until the next save", async () => {
  const { cloud, remote } = mock(),
    db = await database("typing");
  await put(db, exercise, "first");
  await synchronize(db, {
    ...cloud,
    save: async (revision, changes) => {
      await put(db, exercise, "second");
      return cloud.save(revision, changes);
    },
  });
  expect(remote().get(exercise)).toBe("first");
  await synchronize(db, cloud);
  expect(remote().get(exercise)).toBe("second");
});
it("disables a provider without a complete account configuration", async () => {
  const http = globalThis.fetch;
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  for (const account of [
    undefined,
    { url: "https://fixture.invalid", key: "" },
    { url: "http://fixture.invalid", key: "public" },
  ]) {
    const app = createServer(
      createHandler("configured", undefined, account),
    ).listen(0, "127.0.0.1");
    await once(app, "listening");
    try {
      const url =
        "http://127.0.0.1:" + (app.address() as { port: number }).port;
      expect(await (await http(url)).json()).toEqual({ available: false });
      expect((await http(url, { method: "POST" })).status).toBe(503);
    } finally {
      app.close();
    }
  }
  expect(fetch).not.toHaveBeenCalled();
});
it("releases an admitted job if the browser cancels the provider request", async () => {
  const http = globalThis.fetch;
  const app = createServer(
    createHandler("key", undefined, {
      url: "https://fixture.invalid",
      key: "public",
    }),
  ).listen(0, "127.0.0.1");
  await once(app, "listening");
  const controller = new AbortController();
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json("ready"))
    .mockImplementationOnce(async (_url, init) => {
      controller.abort();
      await once(init.signal, "abort");
      throw Error("cancelled");
    })
    .mockResolvedValueOnce(Response.json("finished"));
  vi.stubGlobal("fetch", fetch);
  try {
    const url = "http://127.0.0.1:" + (app.address() as { port: number }).port;
    await expect(
      http(url, {
        method: "POST",
        signal: controller.signal,
        headers: {
          authorization: "Bearer fixture",
          "content-type": "application/json",
        },
        body: JSON.stringify({ track: "bac", text: "Sum the numbers" }),
      }),
    ).rejects.toThrow();
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
    expect(JSON.parse(fetch.mock.calls[2]![1].body).finish).toBe(true);
  } finally {
    app.close();
  }
});
