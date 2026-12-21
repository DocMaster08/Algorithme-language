// Only the private library uses this database. Catalog, Learn and Practice
// keep their existing keys. Snapshots stay off the startup path.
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

// getRandomValues also works when a classroom uses a local network HTTP origin.
export function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

let db: IDBDatabase | undefined;
const records = new Map<string, string>();
let opening: Promise<void> | undefined;
const fault = () => window.dispatchEvent(new Event("library-write-error"));
export const persistent = () => !!db;
function finished(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? Error("storage"));
  });
}
function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("algorithme-exercises", 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("records");
      req.result
        .createObjectStore("attempts", { keyPath: "key" })
        .createIndex("exercise", "exercise");
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

async function initialize() {
  const connection = await database();
  connection.onversionchange = () => connection.close();
  const tx = connection.transaction("records", "readwrite");
  const table = tx.objectStore("records");
  const all = table.openCursor();
  all.onsuccess = () => {
    const cursor = all.result;
    if (cursor) {
      records.set(String(cursor.key), cursor.value);
      cursor.continue();
      return;
    }
    try {
      // Import only missing keys. Leave the previous browser data intact,
      // and never roll a newer IndexedDB draft back on a later visit.
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          !k ||
          records.has(k) ||
          !/^(algo\.private\.(definitions|source|lastOpened)\.v1\b|algo\.challenges\.v1\.local\.)/.test(
            k,
          )
        )
          continue;
        const value = localStorage.getItem(k);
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
}

export function startLibrary() {
  return (opening ??= initialize().catch(() => {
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
}

export function saveValue(key: string, value: string) {
  if (!db) {
    localStorage.setItem(key, value);
    return;
  }
  // Make the new value available to navigation in the current event loop.
  const before = records.get(key);
  records.set(key, value);
  const tx = db.transaction("records", "readwrite");
  tx.objectStore("records").put(value, key);
  void finished(tx).catch(() => {
    if (records.get(key) === value) {
      if (before === undefined) records.delete(key);
      else records.set(key, before);
    }
    fault();
  });
}
export async function forget(key: string) {
  if (!db) return;
  const tx = db.transaction("records", "readwrite");
  tx.objectStore("records").delete(key);
  await finished(tx);
  records.delete(key);
}
export async function attemptsFor(exercise: string): Promise<AttemptRecord[]> {
  if (!db) return [];
  const tx = db.transaction("attempts");
  const rows = tx.objectStore("attempts").index("exercise").getAll(exercise);
  await finished(tx);
  return rows.result.sort((a, b) => b.time - a.time);
}
