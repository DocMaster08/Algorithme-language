import { afterEach, expect, it, vi } from "vitest";
import { matchesOutput } from "../src/features/learn/assessment.js";
import { readProgress, saveProgress } from "../src/features/learn/progress.js";

afterEach(() => vi.unstubAllGlobals());

it("accepts platform line endings and rejects extra output in a challenge", () => {
  expect(matchesOutput("360\r\n", "360")).toBe(true);
  expect(matchesOutput("360\n\n", "360")).toBe(false);
  expect(matchesOutput("Total, 360\n", "360")).toBe(false);
  expect(
    matchesOutput("Quantité, 5\nPrix, 20\n", "Quantité, 5\nPrix, 20"),
  ).toBe(true);
});

it("restores language, drafts, location and earned progress", () => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key),
    setItem: (key: string, value: string) => values.set(key, value),
  });

  saveProgress({
    language: "fr",
    lastActivity: "output",
    steps: { output: 1, input: 99 },
    drafts: { "output/edit": { source: "draft", input: "" } },
    completed: ["output/run", "unknown"],
    passedChallenge: true,
  });

  expect(readProgress()).toEqual({
    language: "fr",
    lastActivity: "output",
    steps: { output: 1 },
    drafts: { "output/edit": { source: "draft", input: "" } },
    completed: ["output/run"],
    passedChallenge: true,
  });
});

it("falls back to fresh progress when storage is corrupt or unavailable", () => {
  vi.stubGlobal("localStorage", { getItem: () => "{broken" });
  expect(readProgress()).toEqual({
    language: "en",
    steps: {},
    drafts: {},
    completed: [],
    passedChallenge: false,
  });
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw new Error("storage disabled");
    },
    setItem: () => {
      throw new Error("storage disabled");
    },
  });
  expect(() => saveProgress(readProgress())).not.toThrow();
});
