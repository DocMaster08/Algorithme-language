import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { lessons, path, steps } from "../src/features/learn/basics/course.js";
import {
  checkDeclaration,
  finished,
  fresh,
  loadProgress,
  pick,
  resume,
  saveProgress,
} from "../src/features/learn/basics/progress.js";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it("offers every step exactly once, in course order, with both translations", () => {
  expect(lessons.map((l) => l.id)).toEqual([
    "introduction",
    "constants",
    "variables",
  ]);
  expect(path).toEqual(Object.keys(steps));
  for (const id of path) {
    const { answer, ...copy } = steps[id];
    for (const pair of Object.values(copy)) {
      expect(pair).toHaveLength(2);
      for (const text of pair) expect(text.trim()).not.toBe("");
    }
    if (id === "declare") continue;
    const attempt = fresh();
    for (const index of answer) {
      expect(finished(id, attempt)).toBe(false);
      pick(id, attempt, index);
    }
    expect(attempt.completed).toBe(true);
  }
});

it("keeps the center in place after a mistake and resumes the drawing after reload", () => {
  const progress = loadProgress();
  const draw = fresh();
  progress.attempts.draw = draw;
  progress.last = "draw";
  pick("draw", draw, 1);
  pick("draw", draw, 0);
  saveProgress(progress);
  const restored = loadProgress();
  expect(resume(restored)).toBe("draw");
  const attempt = restored.attempts.draw!;
  expect(attempt).toMatchObject({ position: 1, mistake: 0, completed: false });
  pick("draw", attempt, 2);
  expect(attempt.mistake).toBeUndefined();
  pick("draw", attempt, 0);
  expect(resume(restored)).toBe("stop");
});

it("resumes a partial TDO independently of earlier skipped lessons and existing Practice records", async () => {
  const key = "algo.learn.course.v1",
    binary = "algo.learn.two-cell-search.v1";
  const journal = JSON.stringify({
    language: "fr",
    entries: { swap: { draft: "x <- y", reviews: 1, due: 123 } },
  });
  const puzzle = JSON.stringify({
    choice: "both",
    stage: "edit",
    line: "lo <- milieu + 1",
  });
  store.set(key, journal);
  store.set(binary, puzzle);
  vi.resetModules();
  const practice = await import("../src/features/learn/journal.js");
  expect(practice.journal.language).toBe("fr");
  practice.setLanguage("en");
  const progress = loadProgress();
  progress.last = "declare";
  progress.fields = ["Pi", "3,"];
  progress.attempts.declare = { ...fresh(), hint: true };
  saveProgress(progress);
  const restored = loadProgress();
  expect(resume(restored)).toBe("declare");
  expect(resume(restored, lessons[0]!.steps)).toBe("draw");
  expect(restored.fields).toEqual(["Pi", "3,"]);
  expect(restored.attempts.declare?.hint).toBe(true);
  expect(store.get(key)).toBe(journal);
  expect(store.get(binary)).toBe(puzzle);
  vi.resetModules();
  const reloaded = await import("../src/features/learn/journal.js");
  expect(reloaded.journal.language).toBe("en");
  expect(reloaded.journal.entries.swap).toMatchObject({
    draft: "x <- y",
    reviews: 1,
    due: 123,
  });
});

it.each(["3.14", "3,14"])(
  "checks both fields before accepting Pi = %s",
  (value) => {
    const attempt = fresh();
    checkDeclaration(attempt, ["r", value]);
    expect(attempt.mistake).toBe(0);
    checkDeclaration(attempt, ["Pi", "3.15"]);
    expect(attempt.mistake).toBe(1);
    expect(attempt.completed).toBe(false);
    checkDeclaration(attempt, [" pi ", value]);
    expect(attempt).toEqual({ completed: true, position: 1 });
  },
);

it("keeps credit when a student starts a retry, and ignores corrupt positions", () => {
  store.set(
    "algo.learn.3si.v1",
    JSON.stringify({
      last: "removed",
      attempts: {
        draw: { completed: true, position: 0 },
        stop: { completed: true, position: 8 },
        name: { position: -1 },
      },
    }),
  );
  const progress = loadProgress();
  expect(progress.last).toBeUndefined();
  expect(progress.attempts.draw?.completed).toBe(true);
  expect(finished("draw", progress.attempts.draw!)).toBe(false);
  expect(progress.attempts.stop).toBeUndefined();
  expect(progress.attempts.name).toBeUndefined();
  expect(resume(progress)).toBe("stop");
});

it("still lets students learn when storage is unavailable", () => {
  vi.stubGlobal("localStorage", undefined);
  const progress = loadProgress();
  progress.attempts.stop = fresh();
  pick("stop", progress.attempts.stop, 1);
  saveProgress(progress);
  expect(progress.attempts.stop.completed).toBe(true);
});
