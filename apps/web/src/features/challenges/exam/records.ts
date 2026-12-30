import { examRecords, finished } from "../storage.js";
import type { Attempt } from "./attempt.js";

const prefix = "exam.v1.";
// Use a fresh transaction for each read. The normal progress cache can
// legitimately be older than an exam saved in another tab.
export async function historyOnDevice(): Promise<Attempt[]> {
  const table = examRecords("readonly");
  const request = table.getAll(IDBKeyRange.bound(prefix, prefix + "\uffff"));
  await finished(table.transaction);
  return request.result
    .map((raw) => {
      const value = JSON.parse(raw) as Attempt;
      if (
        value.version !== 1 ||
        !/^[a-f0-9]{32}$/.test(value.id) ||
        !value.answers?.length ||
        value.tasks?.length !== value.answers.length ||
        value.paper?.questions?.length !== value.answers.length ||
        !Number.isSafeInteger(value.deadline) ||
        !value.tasks[value.current]
      )
        throw Error("Unreadable exam");
      return value;
    })
    .sort((a, b) => b.started - a.started);
}
// Do not recreate a deleted local profile from a stale page. The profile
// lock serializes editors and IDB serializes outstanding writes on pagehide.
export async function persist(a: Attempt, create: boolean) {
  const table = examRecords("readwrite");
  const key = prefix + a.id;
  const raw = JSON.stringify(a);
  const done = finished(table.transaction);
  if (create) {
    try {
      table.add(raw, key);
    } catch {
      table.transaction.abort();
    }
  } else {
    const read = table.get(key);
    read.onsuccess = () => {
      try {
        if (!read.result) {
          table.transaction.abort();
          return;
        }
        const prior = JSON.parse(read.result) as Attempt;
        if (
          (prior.result &&
            JSON.stringify(prior.result) !== JSON.stringify(a.result)) ||
          (prior.submitted &&
            (!a.submitted ||
              JSON.stringify([prior.submitted, prior.answers]) !==
                JSON.stringify([a.submitted, a.answers])))
        ) {
          table.transaction.abort();
          return;
        }
        table.put(raw, key);
      } catch {
        table.transaction.abort();
      }
    };
  }
  await done;
}
export function acquireDesk(profile: string): Promise<(() => void) | null> {
  if (!navigator.locks) return Promise.reject(Error("No exclusive locks"));
  return new Promise((resolve, reject) => {
    void navigator.locks
      .request("algorithme-exam." + profile, { ifAvailable: true }, (lock) => {
        if (!lock) {
          resolve(null);
          return;
        }
        return new Promise<void>((release) => resolve(release));
      })
      .catch(reject);
  });
}
