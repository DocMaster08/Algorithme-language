import { it, expect, afterEach, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { challengeSchema } from "@algo/challenge-engine";
import { readFileSync } from "node:fs";
import { destination } from "../src/account/links.js";
import {
  study,
  practice,
  timeline,
  challengeProgress,
  workbookProgress,
} from "../src/features/profile/overview.js";
import { path, chapterFor } from "../src/features/learn/basics/course.js";
import { journal } from "../src/features/learn/journal.js";
import { catalog } from "../src/features/challenges/catalog.js";
import {
  database,
  startProfile,
  commit,
  activityLog,
  finished,
  clearLocalRevision,
  progressStore,
} from "../src/features/challenges/storage.js";
import { revisionKey } from "../src/features/playground/revision-data.js";
import type { Summary } from "../src/features/challenges/community-api.js";

const cloud: Summary = {
  id: "f5f74ef7-f888-42c6-8323-f661fa089cdd",
  title: ["Shared problem", "Défi partagé"],
  prompt: ["A valid prompt", "Un bon énoncé"],
  mode: "program",
  submitted: "2026-12-20",
  part: 1,
  difficulty: 1,
  track: "bac",
  note: null,
  status: "published",
};
afterEach(() => {
  vi.unstubAllGlobals();
  journal.attempts = [];
  journal.entries = {};
  delete journal.last;
});
it("allows account callbacks to return to the profile", () => {
  const base = new URL("https://example.org/?code=secret");
  expect(destination(base, "profile.html", true).href).toBe(
    "https://example.org/profile.html?account=1",
  );
});
it("counts each Learn track separately and links to an incomplete step", () => {
  const first = path.find((id) => chapterFor(id).track === "fac")!;
  vi.stubGlobal("localStorage", {
    getItem: (k: string) =>
      k === "algo.learn.fac.v1"
        ? JSON.stringify({
            readerVersion: 2,
            attempts: { [first]: { completed: true, position: 2 } },
          })
        : null,
  });
  expect(study("course").done).toBe(0);
  expect(study("bac").done).toBe(0);
  const progress = study("fac");
  expect(progress.done).toBe(1);
  expect(progress.href).toMatch(/^\.\/learn\.html#fac\//);
  expect(progress.href.endsWith("/" + first)).toBe(false);
});
it("uses distinct problems for progress and includes reviews in history", () => {
  journal.entries.find9 = { hints: 0, reviews: 2, passed: 5 };
  journal.attempts = [
    { id: "find9", time: 12, review: true, success: true, helped: false },
    { id: "find9", time: 5, review: false, success: true, helped: false },
  ];
  expect(practice().done).toBe(1);
  expect(timeline([], [], []).map((row) => row.href)).toEqual([
    "./practice.html#review/find9",
    "./practice.html#find9",
  ]);
});
it("combines official and community results without counting private exercises", () => {
  const solved = [catalog[0]!.id, "community." + cloud.id, "local.larger.1"];
  vi.stubGlobal("localStorage", {
    getItem: (k: string) =>
      solved.some((id) => k === "algo.challenges.v1." + id)
        ? '{"completed":true}'
        : null,
  });
  expect(challengeProgress([])).toMatchObject({
    done: 1,
    total: catalog.length,
  });
  const progress = challengeProgress([cloud]);
  expect(progress.breakdown).toEqual(
    ["course", "bac", "fac"].map((level) => ({
      level,
      total:
        catalog.filter((item) => item.track === level).length +
        Number(cloud.track === level),
      done: Number(catalog[0]!.track === level) + Number(cloud.track === level),
    })),
  );
  expect(progress).toMatchObject({
    done: 2,
    total: catalog.length + 1,
  });
});
it("counts completed Bac exercises separately from corrections and unavailable items", () => {
  vi.stubGlobal("localStorage", {
    getItem: (key: string) =>
      key === "algo.learn.bac65.v1"
        ? JSON.stringify({
            attempts: {
              1: { completed: true },
              2: { study: { revealed: true } },
              66: { completed: true },
            },
          })
        : null,
  });
  expect(workbookProgress()).toMatchObject({ done: 1, total: 65 });
});
it("sorts attempts, keeps removed exercises unlinked and distinguishes runs from checks", () => {
  const definition = challengeSchema.parse(
    JSON.parse(
      readFileSync(
        new URL("../../../examples/challenges/larger.json", import.meta.url),
        "utf8",
      ),
    ),
  );
  const log = timeline(
    [
      { exercise: "local.larger.1", kind: "run", time: 2, success: true },
      {
        exercise: "community." + cloud.id,
        kind: "check",
        time: 3,
        success: false,
      },
      { exercise: "missing", kind: "check", time: 1, success: true },
    ],
    [{ id: "local.larger.1", status: "started", definition }],
    [cloud],
  );
  expect(log.map((a) => [a.time, a.group, a.kind, a.href])).toEqual([
    [3, "catalog", "check", "./challenges.html#bac/community." + cloud.id],
    [2, "private", "run", "./challenges.html#course/local.larger.1"],
    [1, "catalog", "check", undefined],
  ]);
});
it("reads only the active account's attempt metadata", async () => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  const one = await database("one"),
    two = await database("two");
  await startProfile(one, () => {});
  const attempt = {
    exercise: "rotate",
    kind: "check" as const,
    success: true,
    time: 123,
  };
  await commit(
    [],
    [
      {
        ...attempt,
        key: "a",
        detail: "private",
        draft: { source: "private", input: "", declarations: [] },
        dependencies: [],
      },
    ],
  );
  expect(await activityLog()).toEqual([attempt]);
  await startProfile(two, () => {});
  expect(await activityLog()).toEqual([]);
  one.close();
  two.close();
});

it("removes expired history in IndexedDB, isolates profiles and clears without syncing", async () => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  const a = await database("a"),
    b = await database("b"),
    change = vi.fn();
  const live = {
    skill: "loop",
    school: true,
    correct: false,
    time: Date.now(),
  };
  const seed = a.transaction("records", "readwrite");
  seed.objectStore("records").put(
    JSON.stringify([
      { ...live, time: live.time - 30 * 86400000 },
      { ...live, answer: "private" },
    ]),
    revisionKey,
  );
  await finished(seed);
  const persisted = async () => {
    const tx = a.transaction("records");
    const request = tx.objectStore("records").get(revisionKey);
    await finished(tx);
    return request.result;
  };
  await startProfile(a, change);
  expect(JSON.parse(await persisted())).toEqual([live]);
  await startProfile(b, change);
  expect(progressStore.getItem(revisionKey)).toBeNull();
  await startProfile(a, change);
  await clearLocalRevision();
  expect(await persisted()).toBeUndefined();
  expect(change).not.toHaveBeenCalled();
  a.close();
  b.close();
});
