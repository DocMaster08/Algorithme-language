import {
  database,
  finished,
  type AttemptRecord,
} from "../features/challenges/storage.js";
import {
  apply,
  diff,
  merge,
  separate,
  portable,
  type Data,
  type Changes,
} from "./merge.js";
import { z } from "zod";

interface Base {
  revision: number;
  data: Data;
}
interface Snapshot {
  base: Base;
  data: Data;
}
export interface Cloud {
  pull: (revision: number) => Promise<{ revision: number; changes: Changes }>;
  save: (revision: number, changes: Changes) => Promise<number>;
}
function read(tx: IDBTransaction, guest = false) {
  const store = tx.objectStore("records");
  const keys = store.getAllKeys(),
    values = store.getAll();
  const attempts = tx.objectStore("attempts").getAll();
  const base = guest ? null : tx.objectStore("sync").get("base");
  return (): Snapshot => {
    const data: Data = new Map();
    keys.result.forEach((key, i) => {
      if (typeof key === "string" && portable(key))
        data.set(key, values.result[i]);
    });
    for (const row of attempts.result as AttemptRecord[])
      data.set("attempt." + row.key, JSON.stringify(row));
    return { data, base: base?.result ?? { revision: 0, data: new Map() } };
  };
}
export async function snapshot(db: IDBDatabase) {
  const tx = db.transaction(["records", "attempts", "sync"]);
  const result = read(tx);
  await finished(tx);
  return result();
}

export async function guestWork() {
  const db = await database();
  try {
    const tx = db.transaction(["records", "attempts"]);
    const result = read(tx, true);
    await finished(tx);
    const { data } = result();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !portable(key) || data.has(key)) continue;
      const value = localStorage.getItem(key);
      if (value !== null) data.set(key, value);
    }
    return data;
  } finally {
    db.close();
  }
}

const attemptSchema = z.object({
  key: z.string(),
  exercise: z.string(),
  time: z.number(),
  kind: z.enum(["run", "check"]),
  success: z.boolean(),
  detail: z.string(),
  dependencies: z.array(z.string()),
  draft: z.object({
    source: z.string(),
    input: z.string(),
    declarations: z.array(
      z.object({
        table: z.enum(["TDNT", "TDO"]),
        scope: z.string(),
        name: z.string(),
        definition: z.string(),
      }),
    ),
  }),
});

// One transaction guards against a save in another tab or an edit while
// the network request was in flight. A retry can safely replay the delta.
async function install(
  db: IDBDatabase,
  previous: Snapshot,
  base: Base,
  data: Data,
) {
  const changes = diff(previous.data, data);
  const tx = db.transaction(["records", "attempts", "sync"], "readwrite");
  const complete = finished(tx);
  const current = read(tx);
  const barrier = tx.objectStore("sync").get("base");
  let stale = false;
  barrier.onsuccess = () => {
    const now = current();
    if (
      now.base.revision !== previous.base.revision ||
      Object.keys(changes).some((k) => now.data.get(k) !== previous.data.get(k))
    ) {
      stale = true;
      return;
    }
    try {
      for (const [key, value] of Object.entries(changes)) {
        if (key.startsWith("attempt.")) {
          const store = tx.objectStore("attempts");
          if (value === null) store.delete(key.slice(8));
          else {
            const row = attemptSchema.parse(JSON.parse(value));
            if ("attempt." + row.key !== key) throw Error("Invalid attempt");
            store.put(row);
          }
        } else {
          const store = tx.objectStore("records");
          if (value === null) store.delete(key);
          else store.put(value, key);
        }
      }
      tx.objectStore("sync").put(base, "base");
    } catch {
      tx.abort();
    }
  };
  await complete;
  if (stale) throw Error("changed");
}

// Account for UTF-8, JSON escaping and PostgreSQL jsonb spacing. Keep
// normal batches small while accepting legacy single records up to the
// server limit. Never truncate an attempt to make it fit.
export function* batches(changes: Changes) {
  const encoder = new TextEncoder();
  let batch: Changes = {},
    bytes = 2;
  for (const [key, value] of Object.entries(changes)) {
    const size =
      encoder.encode(JSON.stringify({ [key]: value })).byteLength + 1;
    if (size + 2 > 16 * 1024 * 1024 || key.length > 250)
      throw Error("capacity");
    if (bytes > 2 && bytes + size > 2 * 1024 * 1024) {
      yield batch;
      batch = {};
      bytes = 2;
    }
    batch[key] = value;
    bytes += size;
  }
  if (bytes > 2) yield batch;
}

// Only advance the acknowledged baseline. Edits made while uploading
// remain in records/attempts for the next sync.
async function checkpoint(db: IDBDatabase, base: Base, next: Base) {
  const tx = db.transaction("sync", "readwrite");
  const store = tx.objectStore("sync");
  const current = store.get("base");
  let stale = false;
  current.onsuccess = () => {
    if ((current.result?.revision ?? 0) !== base.revision) stale = true;
    else store.put(next, "base");
  };
  await finished(tx);
  if (stale) throw Error("changed");
}

// Pull at page boundaries or on explicit refresh. Background writes never
// replace an open editor. The server rejects stale writes across devices.
export async function synchronize(
  db: IDBDatabase,
  cloud: Cloud,
  pull = true,
  guest?: Data,
  onRemoteChange?: () => void,
) {
  const before = await snapshot(db);
  let { base, data } = before;
  if (pull) {
    const remote = await cloud.pull(base.revision);
    if (remote.revision < base.revision) throw Error("revision");
    const next = apply(base.data, remote.changes);
    data = merge(base.data, separate(data, next), next);
    base = { revision: remote.revision, data: next };
  }
  if (guest) data = merge(new Map(), data, separate(guest, data));
  if (base.revision !== before.base.revision || guest) {
    await install(db, before, base, data);
    if (onRemoteChange && Object.keys(diff(before.data, data)).length)
      onRemoteChange();
  }
  for (const batch of batches(diff(base.data, data))) {
    const revision = await cloud.save(base.revision, batch);
    if (revision !== base.revision + 1) throw Error("changed");
    const next = { revision, data: apply(base.data, batch) };
    await checkpoint(db, base, next);
    base = next;
  }
  return base.revision;
}
