import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  chapters,
  chapterFor,
  lessons,
  path,
  steps,
} from "../src/features/learn/basics/course.js";
import {
  checkDeclaration,
  checkInput,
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
  expect(
    lessons
      .filter((l) => chapterFor(l.steps[0]!).track === "course")
      .map((l) => l.id),
  ).toEqual([
    "introduction",
    "constants",
    "variables",
    "types",
    "io",
    "functions",
    "project",
    "conditions",
    "parity",
    "sign",
    "project",
    "for",
    "repeat",
    "while",
    "project",
    "arrays",
    "week",
    "matrices",
    "products",
    "project",
    "modules",
    "returns",
    "procedures",
    "combination",
    "project",
    "ordering",
    "bubbles",
    "selection",
    "project",
    "sequential",
    "binary",
    "project",
    "pgcd",
    "ppcm",
    "primes",
    "factorials",
    "factors",
    "project",
    "note",
    "student",
    "class",
    "staff",
    "project",
    "access",
    "textFile",
    "average",
    "carnet",
    "numbers",
    "project",
  ]);
  expect(path).toEqual(Object.keys(steps));
  for (const id of path) {
    const { answer, ...copy } = steps[id];
    for (const pair of Object.values(copy)) {
      expect(pair).toHaveLength(2);
      for (const text of pair) expect(text.trim()).not.toBe("");
    }
    if (!answer.length) continue;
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

it("opens lesson 1.4 after upgrading a completed three-lesson course", () => {
  const old = path.slice(0, 12);
  const attempts = Object.fromEntries(
    old.map((id) => [
      id,
      { position: steps[id].answer.length || 1, completed: true },
    ]),
  );
  store.set(
    "algo.learn.3si.v1",
    JSON.stringify({ last: "score", fields: ["Pi", "3,14"], attempts }),
  );
  const progress = loadProgress();
  expect(resume(progress)).toBe("groups");
  expect(progress.fields).toEqual(["Pi", "3,14"]);
  expect(old.every((id) => progress.attempts[id]?.completed)).toBe(true);
  expect(chapters[0]!.steps).toHaveLength(31);
});

it("validates the Lire activity and keeps its input separate from a program experiment", () => {
  const progress = loadProgress();
  const read = fresh();
  for (const input of ["", "2a", "0", "21", "4.2"]) {
    Object.assign(read, { input });
    checkInput(read);
    expect(read.completed).toBe(false);
    expect(read.mistake).toBe(0);
  }
  progress.attempts.read = { ...read, input: " 13 " };
  checkInput(progress.attempts.read);
  progress.attempts.program = { ...fresh(), input: "-4" };
  saveProgress(progress);
  const restored = loadProgress();
  expect(restored.attempts.read).toMatchObject({
    input: "13",
    completed: true,
  });
  expect(restored.attempts.program?.input).toBe("-4");
});

it("resumes a half-selected slice and excludes the end position", () => {
  const progress = loadProgress();
  const slice = (progress.attempts.slice = fresh());
  pick("slice", slice, 2);
  pick("slice", slice, 4);
  saveProgress(progress);
  const restored = loadProgress().attempts.slice!;
  expect(restored).toMatchObject({ position: 1, mistake: 4, completed: false });
  pick("slice", restored, 5);
  expect(restored.completed).toBe(true);
});

it("can pick Faux twice on separate turns of the logic activity", () => {
  const attempt = fresh();
  for (const index of [1, 0, 1]) pick("logic", attempt, index);
  expect(attempt.completed).toBe(true);
});

it("continues after the old 30-step course, with distinct chapter recaps and stable URLs", () => {
  const [first, second] = chapters;
  expect(first!.recap).toBe("#recap");
  expect(second!.recap).toBe("#recap/2");
  expect(second!.steps).toHaveLength(13);
  expect(
    new Set(path.filter((k) => chapterFor(k).track === "course")).size,
  ).toBe(132);
  expect(new Set(path.filter((k) => chapterFor(k).track !== "fac")).size).toBe(
    174,
  );
  expect(chapterFor("upper")).toBe(first);
  expect(chapterFor("compareScore")).toBe(second);
  const progress = loadProgress();
  for (const id of first!.steps.slice(0, 30))
    progress.attempts[id] = {
      position: steps[id].answer.length || 1,
      completed: true,
    };
  progress.last = "upper";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("duration");
  progress.attempts.duration = { position: 1, completed: true };
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("compareScore");
});

it("keeps both condition drafts and the current trace through reloads and retries", () => {
  const progress = loadProgress();
  progress.attempts.parityCode = {
    ...fresh(),
    conditions: ["n MOD 2 = 1", ""],
    input: "7",
  };
  progress.attempts.signCode = {
    ...fresh(),
    completed: true,
    conditions: ["n < 0", "n >= 0"],
    input: "-2",
  };
  progress.last = "route";
  const trace = (progress.attempts.route = fresh());
  for (const k of [0, 1, 0, 1]) pick("route", trace, k);
  pick("route", trace, 0);
  saveProgress(progress);
  const restored = loadProgress();
  expect(resume(restored)).toBe("route");
  expect(restored.attempts.parityCode?.conditions?.[0]).toBe("n MOD 2 = 1");
  expect(restored.attempts.signCode).toMatchObject({
    completed: true,
    conditions: ["n < 0", "n >= 0"],
    input: "-2",
  });
  expect(restored.attempts.route).toMatchObject({ position: 4, mistake: 0 });
  pick("route", restored.attempts.route!, 1);
  expect(restored.attempts.route?.completed).toBe(true);
  pick("parityCode", restored.attempts.parityCode!, 0);
  expect(restored.attempts.parityCode?.completed).toBe(false);
});

it("restores independent projects without overwriting course exercises", () => {
  const progress = loadProgress();
  expect(chapters.map((c) => c.steps.at(-1))).toEqual([
    "duration",
    "ticket",
    "tally",
    "reverseWeek",
    "factorialSum",
    "orderFive",
    "firstMatch",
    "reduceFraction",
    "weightedMark",
    "lastEntry",
    "diagonalSums",
    "honours",
    "insertMark",
    "recursiveSum",
    "fiboTerm",
    "toBinary",
    "areaEstimate",
    "facMarks",
    "facPpcm",
    "facMirror",
    "facPay",
    "facFib",
    "facLength",
    "facPrint",
  ]);
  progress.attempts.duration = {
    ...fresh(),
    draft: {
      source: "Algorithme D",
      input: "135",
      declarations: [
        { table: "TDO", name: "m", definition: "entier", scope: "" },
      ],
    },
  };
  progress.attempts.ticket = {
    ...fresh(),
    draft: { source: "Algorithme Prix", input: "12", declarations: [] },
  };
  progress.attempts.traceSix = { ...fresh(), position: 3 };
  progress.last = "ticket";
  saveProgress(progress);
  const restored = loadProgress();
  expect(restored.attempts.duration?.draft).toEqual(
    progress.attempts.duration.draft,
  );
  expect(restored.attempts.ticket?.draft).toEqual(
    progress.attempts.ticket.draft,
  );
  expect(restored.attempts.traceSix?.position).toBe(3);
  expect(resume(restored)).toBe("ticket");
  pick("ticket", restored.attempts.ticket!, 0);
  expect(restored.attempts.ticket!.completed).toBe(false);
});

it("resumes at arrays after the first three chapters and restores matrix work", () => {
  const progress = loadProgress();
  for (const id of path.slice(0, 57))
    progress.attempts[id] = {
      position: steps[id].answer.length || 1,
      completed: true,
    };
  progress.last = "tally";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("elementType");
  const prices = Array(35).fill("1");
  prices[34] = "92";
  progress.last = "matrixProgram";
  progress.attempts.matrixProgram = {
    ...fresh(),
    prices,
    expressions: ["T[i,j]", "s + T"],
  };
  progress.attempts.coordinates = { ...fresh(), position: 1, mistake: 34 };
  progress.attempts.weekProgram = { ...fresh(), prices };
  saveProgress(progress);
  const saved = loadProgress();
  expect(resume(saved)).toBe("matrixProgram");
  expect(saved.attempts.coordinates?.mistake).toBe(34);
  expect(saved.attempts.matrixProgram).toMatchObject(
    progress.attempts.matrixProgram,
  );
  expect(saved.attempts.weekProgram?.prices).toBeUndefined();
  expect(saved.attempts.tally?.completed).toBe(true);
});

it("continues a complete four-chapter journal and saves a half-finished search", () => {
  const progress = loadProgress();
  for (const id of path.slice(0, 73))
    progress.attempts[id] = {
      completed: true,
      position: steps[id].answer.length || 1,
    };
  progress.last = "reverseWeek";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("splitTask");
  const attempt = fresh();
  pick("halve", attempt, 3);
  pick("halve", attempt, 2);
  pick("halve", attempt, 6);
  progress.attempts.halve = attempt;
  progress.last = "halve";
  progress.attempts.sortRace = {
    position: 1,
    completed: true,
    lab: ["8 2 6 1 4", ""],
  };
  saveProgress(progress);
  const restored = loadProgress();
  expect(resume(restored)).toBe("halve");
  expect(restored.attempts.halve).toMatchObject({
    position: 2,
    completed: false,
    mistake: 6,
  });
  expect(restored.attempts.sortRace?.lab).toEqual(["8 2 6 1 4", ""]);
  expect(restored.attempts.reverseWeek?.completed).toBe(true);
});

it("continues at arithmetic after chapter 7 and preserves editable file examples and the final draft", () => {
  const progress = loadProgress();
  for (const id of path.slice(0, 100))
    progress.attempts[id] = {
      position: steps[id].answer.length || 1,
      completed: true,
    };
  progress.last = "firstMatch";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("commonDivisor");
  progress.attempts.averageFile = {
    completed: true,
    position: steps.averageFile.answer.length,
    example: ["12.5\n14"],
  };
  progress.attempts.lastEntry = {
    ...fresh(),
    draft: {
      source: "Algorithme Fin",
      declarations: [
        { table: "TDO", name: "f", definition: "fichier de entier", scope: "" },
      ],
      input: "2\n-1",
    },
  };
  progress.attempts.seekFile = { ...fresh(), example: ["1".repeat(301)] };
  progress.last = "lastEntry";
  saveProgress(progress);
  const restored = loadProgress();
  expect(resume(restored)).toBe("lastEntry");
  expect(restored.attempts.firstMatch?.completed).toBe(true);
  expect(restored.attempts.lastEntry?.draft).toEqual(
    progress.attempts.lastEntry.draft,
  );
  expect(restored.attempts.averageFile?.example).toEqual(["12.5\n14"]);
  expect(restored.attempts.seekFile?.example).toBeUndefined();
});

it("keeps Bac order and progress independent from the 3ème SI journal", () => {
  const bac = chapters.filter((c) => c.track === "bac");
  expect(bac.map((c) => c.steps[0])).toEqual([
    "cubes",
    "filePasses",
    "shorterPass",
    "calls",
    "orderOf",
    "differences",
    "fixedPoint",
  ]);
  expect(bac.map((c) => c.part)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(
    bac.flatMap((c) => c.lessons.filter((l) => l.id === "project")),
  ).toHaveLength(7);
  const third = loadProgress();
  third.last = "score";
  third.attempts.score = fresh();
  saveProgress(third);
  const fourth = loadProgress("bac");
  expect(resume(fourth)).toBe("cubes");
  fourth.last = "diagonals";
  fourth.attempts.diagonals = { ...fresh(), position: 5, input: "12" };
  fourth.attempts.areaEstimate = {
    ...fresh(),
    draft: { source: "Algorithme Aire", input: "4", declarations: [] },
  };
  saveProgress(fourth);
  const restored = loadProgress("bac");
  expect(resume(restored)).toBe("diagonals");
  expect(restored.attempts.diagonals).toMatchObject({
    position: 5,
    input: "12",
  });
  expect(restored.attempts.areaEstimate?.draft?.input).toBe("4");
  expect(restored.attempts.score).toBeUndefined();
  expect(loadProgress().attempts.diagonals).toBeUndefined();
  expect(resume(loadProgress())).toBe("score");
});

it("isolates Faculté's seven chapters, partial answers and projects from both school journals", () => {
  const track = chapters.filter((c) => c.track === "fac");
  expect(track.map((c) => c.steps[0])).toEqual([
    "facDeclare",
    "facDecompose",
    "facAscii",
    "facCopy",
    "facFrames",
    "facAlias",
    "facLifo",
  ]);
  expect(track.flatMap((c) => c.steps)).toHaveLength(40);
  expect(new Set(path).size).toBe(path.length);
  const university = loadProgress("fac");
  expect(resume(university)).toBe("facDeclare");
  university.last = "facText";
  university.attempts.facText = { ...fresh(), position: 1, input: "6" };
  university.attempts.facPay = {
    ...fresh(),
    draft: { source: "Algorithme Salaires", input: "2", declarations: [] },
  };
  saveProgress(university);
  const restored = loadProgress("fac");
  expect(resume(restored)).toBe("facText");
  expect(restored.attempts.facText).toMatchObject({ position: 1, input: "6" });
  expect(restored.attempts.facPay?.draft?.source).toBe("Algorithme Salaires");
  expect(loadProgress().attempts.facText).toBeUndefined();
  expect(loadProgress("bac").attempts.facPay).toBeUndefined();
});
