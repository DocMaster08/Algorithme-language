// Guests keep the original library and progress keys. Signed-in profiles
// each have a separate database, including their course and catalog work.
import {
  revisionKey,
  decodeHistory,
  reconcileHistory,
} from "../playground/revision-data.js";
import { merge, portable } from "../../account/merge.js";
export { newId } from "../../account/id.js";
import type { Draft } from "../learn/basics/projects.js";

export interface AttemptRecord {
  key: string;
  exercise: string;
  time: number;
  kind: "run" | "check";
  success: boolean;
  detail: string;
  draft: Draft;
  dependencies: string[];
}

let db: IDBDatabase | undefined;
const records = new Map<string, string>();
let opening: Promise<void> | undefined;
const fault = () => window.dispatchEvent(new Event("library-write-error"));
// Exam snapshots are local to the current profile. Keep them in records
// for archive and deletion, outside portable sync and normal draft caching.
export function examRecords(mode: "readonly" | "readwrite") {
  if (!db) throw Error("storage");
  return db.transaction("records", mode).objectStore("records");
}
export const persistent = () => !!db;
export function finished(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? Error("storage"));
  });
}
export function database(profile = "") {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(
      profile ? "algorithme-profile-" + profile : "algorithme-exercises",
      2,
    );
    req.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion === 0) {
        if (profile) req.result.createObjectStore("sync");
        req.result.createObjectStore("records");
        req.result
          .createObjectStore("attempts", { keyPath: "key" })
          .createIndex("exercise", "exercise");
      }
      req.transaction!.objectStore("attempts").createIndex("time", "time");
    };
    let blocked = false;
    req.onblocked = () => {
      blocked = true;
      reject(Error("Storage blocked"));
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      if (blocked) req.result.close();
      else resolve(req.result);
    };
  });
}

let signedIn = false;
let changed = () => {};
// Each live editor owns its own baseline. Keep the last submitted snapshot,
// not the merged one: another tab's answers never became part of this editor.
const baselines = new WeakMap<object, string | null>();
const defaultViewKeys = new Set<string>();
const defaultTokens = new Map<string, object>();
type Write = {
  key: string;
  value: string;
  token: object;
  failed: boolean;
  retrying?: boolean;
};
const writes = new Map<object, Write>();
let reopening = false;
let channel: BroadcastChannel | undefined;
let external = false;
export function newerWork() {
  external = true;
  notify();
}
export async function hasLocalWork(connection: IDBDatabase) {
  const tx = connection.transaction(["sync", "records"]);
  const base = tx.objectStore("sync").getKey("base");
  const item = tx.objectStore("records").openKeyCursor();
  await finished(tx);
  return !!base.result || !!item.result;
}
const notify = () => {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("algo-save"));
};
export function saveStatus() {
  return {
    external,
    retrying: [...writes.values()].some((w) => w.retrying),
    pending: reopening || [...writes.values()].some((w) => !w.failed),
    failed: [...writes.values()]
      .filter((w) => w.failed || w.retrying)
      .map(({ key, value }) => ({ key, value })),
    unavailable: !!opening && !db,
  };
}
export async function retryWrites() {
  if (reopening) return;
  if (opening && !db && !signedIn) {
    reopening = true;
    notify();
    opening = undefined;
    await startLibrary();
    reopening = false;
    notify();
  }
  for (const write of [...writes.values()]) if (write.failed) submit(write);
}
export function recoveryCopies() {
  return [...records]
    .filter(([key]) => /^(conflict|device-copy)\./.test(key))
    .flatMap(([id, value]) => {
      try {
        const row = JSON.parse(value);
        if (
          typeof row?.key === "string" &&
          typeof row.other === "string" &&
          Number.isFinite(row.time)
        )
          return [
            {
              id,
              key: row.key as string,
              time: row.time as number,
              other: row.other as string,
            },
          ];
      } catch {
        /* Skip malformed copies. */
      }
      return [];
    })
    .sort((a, b) => b.time - a.time);
}

function reconcile(write: Write, current: string | null) {
  const { key, value, token } = write;
  const before = baselines.get(token) ?? null;
  const data = (v: string | null) =>
    new Map<string, string>(v === null ? [] : [[key, v]]);
  if (key === revisionKey)
    return data(reconcileHistory(before, current, value));
  return merge(data(before), data(value), data(current));
}

function submit(write: Write) {
  const { key, value, token } = write;
  // A retry (or a newer edit replacing it) is still unsaved until the
  // transaction completes. Keep the warning and export available throughout.
  const previous = writes.get(token);
  write.retrying = !!(previous?.failed || previous?.retrying);
  writes.set(token, write);
  write.failed = false;

  notify();
  const failed = () => {
    if (writes.get(token) === write) {
      write.failed = true;
      write.retrying = false;
    }
    notify();
  };
  let committed = false;
  const done = (changes: Map<string, string>) => {
    baselines.set(token, value);
    if (writes.get(token) === write) writes.delete(token);
    for (const [id, text] of changes)
      if (id !== key || ![...writes.values()].some((w) => w.key === id))
        records.set(id, text);
    if (!changes.has(key)) records.delete(key);
    if (db && committed) {
      channel?.postMessage(key);
      if (signedIn && portable(key)) changed();
    }
    notify();
  };
  try {
    if (!db) {
      if (opening) throw Error("Storage unavailable");
      const result = reconcile(write, localStorage.getItem(key));
      // Write recovery copies first when only synchronous storage exists.
      for (const [id, v] of result) if (id !== key) localStorage.setItem(id, v);
      if (result.has(key)) localStorage.setItem(key, result.get(key)!);
      done(result);
      return true;
    }
    const tx = db.transaction("records", "readwrite");
    const table = tx.objectStore("records");
    const request = table.get(key);
    let result: Map<string, string>;
    request.onsuccess = () => {
      try {
        result = reconcile(write, request.result ?? null);
        for (const [id, v] of result)
          if (id !== key || v !== request.result) {
            table.put(v, id);
            committed = true;
          }
      } catch {
        tx.abort();
      }
    };
    records.set(key, value);
    void finished(tx).then(() => done(result), failed);
    return true;
  } catch {
    failed();
    return false;
  }
}

function identity(key: string) {
  if (!defaultTokens.has(key)) defaultTokens.set(key, {});
  return defaultTokens.get(key)!;
}
export const progressStore = {
  getItem(key: string, token = identity(key)) {
    defaultViewKeys.add(key);
    const value = readValue(key);
    baselines.set(token, value);
    return value;
  },
  setItem(key: string, value: string, token = identity(key)) {
    if (!submit({ key, value, token, failed: false }))
      throw Error("Save failed");
  },
};

export async function startProfile(
  connection: IDBDatabase,
  onChange: () => void,
) {
  signedIn = true;
  changed = onChange;
  opening = initialize(connection);
  await opening;
}
async function initialize(connection: IDBDatabase) {
  connection.onversionchange = () => connection.close();
  records.clear();
  const tx = connection.transaction("records", "readwrite");
  const table = tx.objectStore("records");
  const all = table.openCursor();
  all.onsuccess = () => {
    const cursor = all.result;
    if (cursor) {
      if (cursor.key === revisionKey) {
        const clean = JSON.stringify(decodeHistory(cursor.value));
        if (clean !== cursor.value) cursor.update(clean);
        records.set(revisionKey, clean);
      } else if (!String(cursor.key).startsWith("exam.v1."))
        records.set(String(cursor.key), cursor.value);
      cursor.continue();
      return;
    }
    if (signedIn) return;
    try {
      // Import only missing keys. Keep legacy drafts intact,
      // and never roll a newer IndexedDB draft back on a later visit.
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          !k ||
          records.has(k) ||
          !(
            (k.startsWith("algo.") && portable(k)) ||
            k === "algo.learn.first-programs.v1" ||
            k === revisionKey
          )
        )
          continue;
        const raw = localStorage.getItem(k);
        const value =
          k === revisionKey && raw !== null
            ? JSON.stringify(decodeHistory(raw))
            : raw;
        if (value !== null) {
          table.add(value, k);
          records.set(k, value);
        }
      }
    } catch {
      /* IndexedDB can still work if localStorage is blocked. */
    }
  };
  await finished(tx);
  db = connection;
  if (!signedIn && records.has(revisionKey)) {
    try {
      localStorage.removeItem(revisionKey);
    } catch {
      /* Legacy storage blocked. */
    }
  }
  if (typeof window !== "undefined") {
    try {
      channel = new BroadcastChannel("work." + db.name);
      channel.onmessage = (e) => {
        if (e.data?.revisionCleared) {
          records.delete(revisionKey);
          window.dispatchEvent(new Event("revision-cleared"));
          return;
        }
        if (!signedIn && e.data?.guestRemoved) {
          location.replace("./");
          return;
        }
        if (
          !external &&
          typeof e.data === "string" &&
          defaultViewKeys.has(e.data)
        ) {
          external = true;
          notify();
        }
      };
    } catch {
      /* Cross-tab hints are optional. Transactions still serialize saves. */
    }
    const openedAt = Date.now();
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      try {
        if (
          !signedIn &&
          Number(localStorage.getItem("algo.guest.removed")) >= openedAt
        ) {
          location.replace("./");
          return;
        }
      } catch {
        /* Optional cache invalidation. */
      }
      // A frozen document can miss broadcasts. Don't replace a live editor.
      const tx = connection.transaction("records");
      const table = tx.objectStore("records");
      for (const key of defaultViewKeys) {
        const read = table.get(key);
        read.onsuccess = () => {
          if (read.result !== records.get(key)) {
            external = true;
            notify();
          }
        };
      }
    });
  }
}

export function startLibrary() {
  return (opening ??= database()
    .then(initialize)
    .catch(() => {
      records.clear();
    }));
}
export type Reader = Pick<Storage, "length" | "key" | "getItem">;
export function libraryStorage(): Reader {
  if (!db) return localStorage;
  const keys = [...records.keys()];
  return {
    length: keys.length,
    key: (i) => keys[i] ?? null,
    getItem: (k) => records.get(k) ?? null,
  };
}
export function readValue(key: string) {
  return db ? (records.get(key) ?? null) : localStorage.getItem(key);
}
export function listValues(prefix: string) {
  return [...records]
    .filter(([key]) => key.startsWith(prefix))
    .map(([, value]) => JSON.parse(value) as unknown);
}

// Use a single transaction for a portable collection and all its attempts.
export async function commit(
  values: [string, string][],
  attempts: AttemptRecord[] = [],
  insert = false,
) {
  if (!db) throw Error("storage");
  const tx = db.transaction(["records", "attempts"], "readwrite");
  const store = tx.objectStore("records");
  for (const [key, value] of values) {
    if (insert) store.add(value, key);
    else store.put(value, key);
  }
  for (const row of attempts) tx.objectStore("attempts").add(row);
  await finished(tx);
  for (const [key, value] of values) records.set(key, value);
  changed();
}

export function saveValue(key: string, value: string) {
  if (!db) {
    localStorage.setItem(key, value);
    return;
  }
  // Make the new value available to navigation in the current event loop.
  const before = records.get(key);
  if (before === value) return;
  records.set(key, value);
  const tx = db.transaction("records", "readwrite");
  tx.objectStore("records").put(value, key);
  void finished(tx)
    .then(changed)
    .catch(() => {
      if (records.get(key) === value) {
        if (before === undefined) records.delete(key);
        else records.set(key, before);
      }
      fault();
    });
}
export async function clearLocalRevision() {
  if (!signedIn) localStorage.removeItem(revisionKey);
  await forget(revisionKey);
  for (const [token, write] of writes)
    if (write.key === revisionKey) writes.delete(token);
  channel?.postMessage({ revisionCleared: true });
  notify();
}
export async function forget(key: string) {
  if (!db) return;
  const tx = db.transaction("records", "readwrite");
  tx.objectStore("records").delete(key);
  await finished(tx);
  records.delete(key);
  notify();
  if (portable(key)) changed();
}
export async function attemptsFor(exercise: string): Promise<AttemptRecord[]> {
  if (!db) return [];
  const tx = db.transaction("attempts");
  const rows = tx.objectStore("attempts").index("exercise").getAll(exercise);
  await finished(tx);
  return rows.result.sort((a, b) => b.time - a.time);
}

// Read just the timeline fields into memory. Full snapshots stay in IndexedDB.
export type Activity = Pick<
  AttemptRecord,
  "exercise" | "time" | "kind" | "success"
>;
export async function activityLog(
  limit = Infinity,
  group = "",
): Promise<Activity[]> {
  if (!db) return [];
  const tx = db.transaction("attempts");
  const cursor = tx
    .objectStore("attempts")
    .index("time")
    .openCursor(null, "prev");
  const log: Activity[] = [];
  cursor.onsuccess = () => {
    const row = cursor.result;
    if (!row) return;
    const { exercise, time, kind, success } = row.value as AttemptRecord;
    if (
      !group ||
      group === (exercise.startsWith("local.") ? "private" : "catalog")
    )
      log.push({ exercise, time, kind, success });
    if (log.length < limit) row.continue();
  };
  await finished(tx);
  return log;
}

// Read only the active database. Never enumerate auth storage or other
// profiles. A removal compares and clears within the same transaction.
export async function localArchive(
  identity: string | undefined,
  expected?: string,
) {
  if (!db) throw Error("storage");
  const stores = ["records", "attempts", ...(identity ? ["sync"] : [])];
  if (!!identity !== signedIn) throw Error("identity");
  const tx = db.transaction(
    stores,
    expected === undefined ? "readonly" : "readwrite",
  );
  const table = tx.objectStore("records");
  const keys = table.getAllKeys(),
    values = table.getAll(),
    attempts = tx.objectStore("attempts").getAll();
  let result: string | undefined;
  attempts.onsuccess = () => {
    try {
      const legacy: Record<string, string> = {},
        tabs: Record<string, string> = {};
      if (!identity)
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (
            k &&
            (portable(k) ||
              /^algo\.(playground\.|xray\.|learn\.first-programs\.)/.test(k))
          )
            legacy[k] = localStorage.getItem(k)!;
        }
      const tabKey = "algo.playground.tab.v1." + (identity ?? "guest");
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && (k === tabKey || k.startsWith(tabKey + ".")))
          tabs[k] = sessionStorage.getItem(k)!;
      }
      const { pending, failed } = saveStatus();
      if (pending) throw Error("pending");
      result = JSON.stringify({
        format: "algorithme-local-v1",
        profile: identity ? "account" : "guest",
        records: Object.fromEntries(
          keys.result.map((key, i) => [String(key), values.result[i]]),
        ),
        attempts: attempts.result,
        failed,
        legacy,
        tabs,
      });
      if (expected === undefined) return;
      if (result !== expected || failed.length) throw Error("changed");
      for (const k of Object.keys(legacy)) localStorage.removeItem(k);
      for (const k of Object.keys(tabs)) sessionStorage.removeItem(k);
      for (const name of stores) tx.objectStore(name).clear();
    } catch {
      tx.abort();
    }
  };
  await finished(tx);
  if (expected !== undefined && !identity) {
    channel?.postMessage({ guestRemoved: true });
    try {
      localStorage.setItem("algo.guest.removed", String(Date.now()));
    } catch {
      /* Already cleared. */
    }
  }
  return result!;
}
