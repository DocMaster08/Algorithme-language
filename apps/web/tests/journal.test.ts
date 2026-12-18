import { afterEach, expect, it, vi } from "vitest";
import {
  journal,
  record,
  dueItems,
  loadJournal,
} from "../src/features/learn/journal.js";
afterEach(() => {
  journal.entries = {};
  journal.attempts = [];
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("schedules a fresh review sooner after hints and advances only once per due review", () => {
  vi.useFakeTimers();
  const start = Date.UTC(2026, 4, 5);
  const day = 86400000;
  vi.setSystemTime(start);
  journal.entries.digits = { hints: 1, reviews: 0 };
  record("digits", true, true);
  expect(journal.entries.digits.due).toBe(start + day);
  vi.setSystemTime(start + day);
  record("digits", false, false, true);
  expect(dueItems().map((p) => p.id)).toEqual(["digits"]);
  record("digits", true, false, true);
  record("digits", true, false, true);
  expect(journal.entries.digits.due).toBe(start + 8 * day);
  expect(dueItems()).toEqual([]);
  vi.setSystemTime(start + 8 * day);
  record("digits", true, false, true);
  expect(journal.entries.digits.due).toBe(start + 22 * day);
});

it("resumes the existing Find 9 puzzle when upgrading to the course", () => {
  vi.stubGlobal("localStorage", {
    getItem: (key: string) =>
      key === "algo.learn.two-cell-search.v1"
        ? JSON.stringify({ language: "fr", choice: "both", stage: "edit" })
        : null,
  });
  expect(loadJournal()).toMatchObject({ language: "fr", last: "find9" });
});

it("keeps drafts and earned results through a reload", () => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k),
    setItem: (k: string, v: string) => storage.set(k, v),
  });
  journal.entries.swap = {
    stage: "code",
    draft: "attempt",
    hints: 0,
    reviews: 0,
  };
  record("swap", true, false);
  record("swap", false, false);
  expect(loadJournal().entries.swap).toMatchObject({
    draft: "attempt",
    independent: true,
    passed: expect.any(Number),
  });
});
