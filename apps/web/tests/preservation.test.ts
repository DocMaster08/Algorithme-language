import { IDBFactory } from "fake-indexeddb";
import {
  database,
  progressStore,
  saveStatus,
  retryWrites,
  recoveryCopies,
  startProfile,
  finished,
} from "../src/features/challenges/storage.js";
import { snapshot } from "../src/account/sync.js";
import { merge } from "../src/account/merge.js";
import { it, expect, vi, afterEach } from "vitest";
import {
  loadProgress,
  saveProgress,
  fresh,
  lengthOf,
} from "../src/features/learn/basics/progress.js";
import {
  loadWorkbook,
  saveWorkbook,
  freshExercise,
} from "../src/features/learn/basics/bac/series/progress.js";
import {
  journal,
  persist,
  loadJournal,
} from "../src/features/learn/journal.js";
function memory() {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, v),
  });
  return values;
}
afterEach(() => vi.unstubAllGlobals());
it("preserves lesson credit in a stale tab, even after multiple saves", () => {
  memory();
  const a = loadProgress(),
    b = loadProgress();
  a.attempts.assignment = { completed: true, position: lengthOf("assignment") };
  saveProgress(a);
  b.last = "display";
  b.attempts.display = fresh();
  saveProgress(b);
  b.attempts.display.workshop = "my changes";
  saveProgress(b);
  expect(loadProgress().attempts.assignment?.completed).toBe(true);
  expect(loadProgress().attempts.display?.workshop).toBe("my changes");
});
it("keeps both Bac exercises and archives competing answers", () => {
  const data = memory();
  const a = loadWorkbook(),
    b = loadWorkbook();
  a.attempts[1] = freshExercise();
  a.attempts[1].study.values = ["first"];
  saveWorkbook(a);
  b.attempts[2] = freshExercise();
  saveWorkbook(b);
  expect(loadWorkbook().attempts[1]?.study.values).toEqual(["first"]);
  b.attempts[1] = freshExercise();
  b.attempts[1].study.values = ["second"];
  saveWorkbook(b);
  expect(loadWorkbook().attempts[1]?.study.values).toEqual(["second"]);
  const other = [...data].find(([k]) => k.startsWith("conflict."));
  expect(
    JSON.parse(JSON.parse(other![1]).other).attempts[1].study.values,
  ).toEqual(["first"]);
});
it("does not erase unrelated Practice drafts", () => {
  const data = memory();
  data.set(
    "algo.learn.course.v1",
    JSON.stringify({ entries: { digits: { draft: "A" } } }),
  );
  journal.entries.maximum = { draft: "B", reviews: 0, hints: 0 };
  persist();
  expect(loadJournal().entries.digits?.draft).toBe("A");
});
it("keeps every failed draft available and only clears warnings on successful retry", () => {
  const values = memory();
  const set = localStorage.setItem;
  localStorage.setItem = () => {
    throw new DOMException("Storage full", "QuotaExceededError");
  };
  const workbook = loadWorkbook(),
    lessons = loadProgress();
  workbook.attempts[1] = freshExercise();
  lessons.attempts.assignment = fresh();
  expect(saveWorkbook(workbook)).toBe(false);
  expect(saveProgress(lessons)).toBe(false);
  expect(saveStatus().failed.map((r) => r.key)).toContain(
    "algo.learn.bac65.v1",
  );
  localStorage.setItem = set;
  lessons.attempts.assignment.completed = true;
  expect(saveProgress(lessons)).toBe(true);
  expect(saveStatus().failed).toHaveLength(1);
  return retryWrites().then(() => {
    expect(saveStatus().failed).toHaveLength(0);
    expect(values.has("algo.learn.bac65.v1")).toBe(true);
    expect(loadProgress().attempts.assignment?.completed).toBe(true);
  });
});
it("retains the hinted review schedule and independent original when working on separate edits", () => {
  const key = "algo.learn.course.v1";
  const base = { draft: "start", due: 10, reviews: 2, passed: 1 };
  const state = (v: object) =>
    new Map([
      [key, JSON.stringify({ entries: { digits: { ...base, ...v } } })],
    ]);
  for (const [a, b] of [
    [{ draft: "mine" }, { due: 30, reviews: 0, independent: true }],
    [{ due: 30, reviews: 0, independent: true }, { draft: "mine" }],
  ]) {
    const result = JSON.parse(merge(state({}), state(a!), state(b!)).get(key)!);
    expect(result.entries.digits).toMatchObject({
      draft: "mine",
      reviews: 0,
      due: 30,
      passed: 1,
      independent: true,
    });
  }
});
it("merges true concurrent profile writes atomically and keeps device-only conflicts out of sync", async () => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  memory();
  const db = await database("a"),
    other = await database("a"),
    second = await database("b");
  const changed = vi.fn();
  await startProfile(db, changed);
  const key = "algo.learn.4si.v1";
  const a = loadProgress("bac"),
    b = loadProgress("bac");
  const previous = other.transaction("records", "readwrite");
  previous.objectStore("records").put(
    JSON.stringify({
      attempts: {
        placed: { position: 1, completed: true, study: { tested: true } },
      },
    }),
    key,
  );
  const done = finished(previous);
  const left = {
    position: 0,
    completed: false,
    study: { values: ["left"], variant: 0, hints: 0 },
  };
  Object.assign(a.attempts, { one: left });
  Object.assign(b.attempts, { two: left });
  saveProgress(a);
  saveProgress(b);
  await done;
  const { data } = await snapshot(other);
  expect(JSON.parse(data.get(key)!).attempts).toMatchObject({
    one: left,
    two: left,
    placed: { completed: true, study: { tested: true } },
  });
  expect(changed).toHaveBeenCalledTimes(2);
  const play = "algo.playground.v2";
  const x = {},
    y = {};
  progressStore.getItem(play, x);
  progressStore.getItem(play, y);
  progressStore.setItem(play, '{"code":"one"}', x);
  progressStore.setItem(play, '{"code":"two"}', y);
  expect((await snapshot(db)).data.size).toBe(1);
  expect(progressStore.getItem(play)).toContain("two");
  expect(
    recoveryCopies().some((c) => c.key === play && c.other.includes("one")),
  ).toBe(true);
  expect(changed).toHaveBeenCalledTimes(2);
  expect((await snapshot(second)).data.size).toBe(0);
  expect(saveStatus().pending).toBe(false);
  db.close();
  other.close();
  second.close();
});

it("merges independent Playground modes without syncing local code", () => {
  const key = "algo.playground.v2";
  const data = (active: boolean, full: string, routine: string) =>
    new Map([
      [
        key,
        JSON.stringify({
          active,
          drafts: [
            [false, { source: full, edited: true }],
            [true, { source: routine, edited: true }],
          ],
        }),
      ],
    ]);
  const base = data(false, "P", "R"),
    one = data(false, "new P", "R"),
    two = data(true, "P", "new R");
  for (const [left, right] of [
    [one, two],
    [two, one],
  ] as const) {
    const result = merge(base, left, right);
    expect(result.size).toBe(1);
    expect(JSON.parse(result.get(key)!).drafts).toEqual([
      [false, { source: "new P", edited: true }],
      [true, { source: "new R", edited: true }],
    ]);
  }
});
it("preserves placement and completion when the other tab edits a different activity", () => {
  const key = "algo.learn.3si.v1";
  const value = (attempts: object) =>
    new Map([[key, JSON.stringify({ readerVersion: 3, attempts })]]);
  const done = {
    position: 2,
    completed: true,
    study: { values: [], variant: 0, hints: 0, tested: true },
  };
  const placed = value({ display: done }),
    started = value({ assignment: { ...fresh(), workshop: "answer" } });
  for (const [left, right] of [
    [placed, started],
    [started, placed],
  ] as const) {
    const result = merge(value({}), left, right);
    expect(JSON.parse(result.get(key)!).attempts).toMatchObject({
      display: done,
      assignment: { workshop: "answer" },
    });
  }
});
