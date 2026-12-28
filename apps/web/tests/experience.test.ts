import { it, expect, vi, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import {
  activityLog,
  database,
  finished,
  hasLocalWork,
  startProfile,
} from "../src/features/challenges/storage.js";
import { synchronize } from "../src/account/sync.js";
import { runCase } from "../src/features/learn/assessment.js";
import { describeRunFailure } from "../src/editor/text.js";
import { chapters, path, steps } from "../src/features/learn/basics/course.js";
import {
  isPage,
  isReview,
  reviewTargets,
  pages,
} from "../src/features/learn/basics/reader/curriculum.js";
import { stepRoute } from "../src/features/learn/basics/route.js";
import * as index from "../src/features/learn/basics/outline.js";
afterEach(() => vi.unstubAllGlobals());

it("projects every chapter and progress field without the lesson bodies", () => {
  expect(index.chapters).toEqual(chapters);
  expect(index.path).toEqual(path);
  for (const id of path) {
    expect(index.stepRoute(id)).toBe(stepRoute(id));
    expect(index.lessonFor(id).title).toEqual(steps[id].title);
    expect(index.isReview(id)).toBe(isReview(id));
    if (isPage(id)) {
      const concepts = pages[id].concepts;
      expect(index.details[id].sizes).toEqual(
        concepts.map((c) => c.questions.map((q) => q.answer.length)),
      );
      if (isReview(id))
        expect(index.details[id].covered).toEqual([
          ...new Set(concepts.flatMap(reviewTargets)),
        ]);
    }
  }
});
it("distinguishes blocked worker startup from cancellation and learner errors", async () => {
  vi.stubGlobal(
    "Worker",
    class {
      constructor() {
        throw Error("blocked");
      }
    },
  );
  const signal = new AbortController();
  const request = { source: "", input: "" };
  const trial = await runCase(request, signal.signal);
  expect(trial?.result).toMatchObject({ kind: "error", unavailable: true });
  if (trial?.result.kind === "error")
    expect(describeRunFailure(trial.result, "fr")).toContain("Réessaie");
  signal.abort();
  expect(await runCase(request, signal.signal)).toBeNull();
});
it("upgrades the existing attempt store and reads the latest matching history rows", async () => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  const first = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open("algorithme-exercises", 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore("records");
      const attempts = open.result.createObjectStore("attempts", {
        keyPath: "key",
      });
      attempts.createIndex("exercise", "exercise");
      for (const time of [1, 3, 2, 4, 5])
        attempts.put({
          key: String(10 - time),
          time,
          exercise: time % 2 ? "local.one" : "rotate",
          kind: "check",
          success: true,
        });
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  first.close();
  const db = await database();
  expect(db.version).toBe(2);
  const read = db.transaction("attempts");
  const ids = read.objectStore("attempts").index("time").getAllKeys();
  await finished(read);
  expect(ids.result).toEqual(["9", "8", "7", "6", "5"]);
  db.close();
  // The profile and guest stores use the same history index.
  const profile = await database("student");
  await startProfile(profile, () => {});
  const tx = profile.transaction("attempts", "readwrite");
  for (const time of [1, 3, 2, 4, 5])
    tx.objectStore("attempts").put({
      key: String(10 - time),
      time,
      exercise: time % 2 ? "local.one" : "rotate",
      kind: "check",
      success: true,
    });
  await finished(tx);
  expect((await activityLog(2)).map((a) => a.time)).toEqual([5, 4]);
  expect((await activityLog(2, "catalog")).map((a) => a.time)).toEqual([4, 2]);
  expect((await activityLog(1, "private")).map((a) => a.time)).toEqual([5]);
  profile.close();
});
it("notifies a cached profile only when sync installs newer data", async () => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  const db = await database("cached");
  expect(await hasLocalWork(db)).toBe(false);
  const notice = vi.fn();
  const cloud = {
    pull: async () => ({
      revision: 1,
      changes: { "algo.learn.course.v1": "{}" },
    }),
    save: async () => 2,
  };
  await synchronize(db, cloud, true, undefined, notice);
  expect(await hasLocalWork(db)).toBe(true);
  await synchronize(db, cloud, true, undefined, notice);
  expect(notice).toHaveBeenCalledTimes(1);
  db.close();
});
