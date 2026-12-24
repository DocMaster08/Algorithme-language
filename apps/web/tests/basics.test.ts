import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  chapters,
  chapterFor,
  lessons,
  path,
  steps,
} from "../src/features/learn/basics/course.js";
import {
  finished,
  lengthOf,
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
    "algorithm",
    "structure",
    "constant",
    "variable",
    "dataTypes",
    "expressions",
    "keyboard",
    "assignment",
    "display",
    "numericCalls",
    "characterCalls",
    "stringCalls",
    "ticketTotal",
    "skillsReview",
    "project",
    "boundaries",
    "optionalAction",
    "alternatives",
    "evenOdd",
    "orderedTests",
    "numberSign",
    "decisionReview",
    "project",
    "counted",
    "divisorSum",
    "perfectTrace",
    "positiveInput",
    "removeSpaces",
    "loopReview",
    "project",
    "cells",
    "arrayTypes",
    "weekTotal",
    "gridCells",
    "productTotal",
    "arrayReview",
    "project",
    "decompose",
    "functionValue",
    "outputParameter",
    "factorialCall",
    "teams",
    "moduleReview",
    "project",
    "orderRule",
    "exchange",
    "bubblePass",
    "cleanPass",
    "sortRace",
    "sortReview",
    "project",
    "linearScan",
    "firstIndex",
    "sortedInput",
    "narrowRange",
    "searchRace",
    "searchReview",
    "project",
    "euclidCode",
    "multiples",
    "primeStop",
    "product",
    "factorTree",
    "arithmeticReview",
    "project",
    "markFields",
    "studentCardData",
    "studentDate",
    "staffChecks",
    "gradeCount",
    "recordReview",
    "project",
    "fileAccess",
    "readWhole",
    "averageFile",
    "countBoys",
    "seekFile",
    "fileReview",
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

it("resumes the pilot without confusing retired activities with new skills", () => {
  store.set(
    "algo.learn.3si.v1",
    JSON.stringify({
      last: "draw",
      attempts: {
        draw: { position: 3, completed: true },
        assignment: { position: 8 },
        duration: { position: 0, draft: { source: "Algorithme Test" } },
      },
    }),
  );
  expect(resume(loadProgress())).toBe("algorithm");
  expect(loadProgress().attempts.assignment).toBeUndefined();
  expect(loadProgress().attempts.duration?.draft?.source).toBe(
    "Algorithme Test",
  );
});
it("continues after the new chapter, with distinct chapter recaps and stable URLs", () => {
  const [first, second] = chapters;
  expect(first!.recap).toBe("#recap");
  expect(second!.recap).toBe("#recap/2");
  expect(second!.steps).toHaveLength(8);
  expect(
    new Set(path.filter((k) => chapterFor(k).track === "course")).size,
  ).toBe(79);
  expect(new Set(path.filter((k) => chapterFor(k).track !== "fac")).size).toBe(
    132,
  );
  expect(chapterFor("skillsReview")).toBe(first);
  expect(chapterFor("boundaries")).toBe(second);
  const progress = loadProgress();
  for (const id of first!.steps.slice(0, -1))
    progress.attempts[id] = {
      position: lengthOf(id),
      completed: true,
    };
  progress.last = "skillsReview";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("duration");
  progress.attempts.duration = { position: 1, completed: true };
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("boundaries");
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
  progress.attempts.perfectTrace = { ...fresh(), position: 1 };
  progress.last = "ticket";
  saveProgress(progress);
  const restored = loadProgress();
  expect(restored.attempts.duration?.draft).toEqual(
    progress.attempts.duration.draft,
  );
  expect(restored.attempts.ticket?.draft).toEqual(
    progress.attempts.ticket.draft,
  );
  expect(restored.attempts.perfectTrace?.position).toBe(1);
  expect(resume(restored)).toBe("ticket");
  pick("ticket", restored.attempts.ticket!, 0);
  expect(restored.attempts.ticket!.completed).toBe(false);
});

it("resumes at arrays after the first three chapters and restores matrix work", () => {
  const progress = loadProgress();
  for (const id of chapters.slice(0, 3).flatMap((c) => c.steps))
    progress.attempts[id] = {
      position: lengthOf(id),
      completed: true,
    };
  progress.last = "tally";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("cells");
  const prices = Array(35).fill("1");
  prices[34] = "92";
  progress.last = "productTotal";
  progress.attempts.productTotal = {
    ...fresh(),
    prices,
    expressions: ["T[i,j]", "s + T"],
  };
  progress.attempts.gridCells = { ...fresh(), position: 1, mistake: 2 };
  progress.attempts.weekTotal = { ...fresh(), prices };
  saveProgress(progress);
  const saved = loadProgress();
  expect(resume(saved)).toBe("productTotal");
  expect(saved.attempts.gridCells?.mistake).toBe(2);
  expect(saved.attempts.productTotal).toMatchObject(
    progress.attempts.productTotal,
  );
  expect(saved.attempts.weekTotal?.prices).toBeUndefined();
  expect(saved.attempts.tally?.completed).toBe(true);
});

it("continues a complete four-chapter journal and saves a half-finished search", () => {
  const progress = loadProgress();
  for (const id of chapters.slice(0, 4).flatMap((c) => c.steps))
    progress.attempts[id] = {
      completed: true,
      position: lengthOf(id),
    };
  progress.last = "reverseWeek";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("decompose");
  progress.attempts.narrowRange = {
    ...fresh(),
    position: 1,
    study: { values: ["d ← mil"], variant: 0, hints: 1 },
  };
  progress.last = "narrowRange";
  progress.attempts.sortRace = {
    position: 2,
    completed: true,
    lab: ["8 2 6 1 4", ""],
  };
  saveProgress(progress);
  const restored = loadProgress();
  expect(resume(restored)).toBe("narrowRange");
  expect(restored.attempts.narrowRange).toMatchObject(
    progress.attempts.narrowRange,
  );
  expect(restored.attempts.sortRace?.lab).toEqual(["8 2 6 1 4", ""]);
  expect(restored.attempts.reverseWeek?.completed).toBe(true);
});

it("keeps legacy example data without counting clicks as solved reader questions", () => {
  store.set(
    "algo.learn.3si.v1",
    JSON.stringify({
      attempts: {
        sortRace: { position: 2, completed: true },
        averageFile: { position: 8, completed: true, example: ["10"] },
        positiveFile: { position: 2, completed: true, example: ["8 0 -1"] },
        lastEntry: { position: 1, completed: true },
      },
    }),
  );
  const p = loadProgress();
  expect(p.attempts.sortRace).toMatchObject(fresh());
  expect(p.attempts.averageFile).toMatchObject({ ...fresh(), example: ["10"] });
  expect(p.attempts.seekFile?.input).toBe("8 0 -1");
  expect(p.attempts.lastEntry?.completed).toBe(true);
  p.attempts.sortRace = { position: 2, completed: true };
  saveProgress(p);
  expect(loadProgress().attempts.sortRace?.completed).toBe(true);
});

it("continues at arithmetic after chapter 7 and preserves editable file examples and the final draft", () => {
  const progress = loadProgress();
  for (const id of chapters.slice(0, 7).flatMap((c) => c.steps))
    progress.attempts[id] = {
      position: lengthOf(id),
      completed: true,
    };
  progress.last = "firstMatch";
  saveProgress(progress);
  expect(resume(loadProgress())).toBe("euclidCode");
  progress.attempts.averageFile = {
    completed: true,
    position: lengthOf("averageFile"),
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
  third.last = "assignment";
  third.attempts.assignment = fresh();
  saveProgress(third);
  const fourth = loadProgress("bac");
  expect(resume(fourth)).toBe("cubes");
  fourth.last = "diagonals";
  fourth.attempts.diagonals = {
    ...fresh(),
    position: 1,
    study: { values: ["12"], hints: 1, variant: 0 },
  };
  fourth.attempts.areaEstimate = {
    ...fresh(),
    draft: { source: "Algorithme Aire", input: "4", declarations: [] },
  };
  saveProgress(fourth);
  const restored = loadProgress("bac");
  expect(resume(restored)).toBe("diagonals");
  expect(restored.attempts.diagonals).toMatchObject({
    position: 1,
    study: { values: ["12"], hints: 1, variant: 0 },
  });
  expect(restored.attempts.areaEstimate?.draft?.input).toBe("4");
  expect(restored.attempts.assignment).toBeUndefined();
  expect(loadProgress().attempts.diagonals).toBeUndefined();
  expect(resume(loadProgress())).toBe("assignment");
});

it("isolates Faculté's seven chapters, partial answers and projects from both school journals", () => {
  const track = chapters.filter((c) => c.track === "fac");
  expect(track.map((c) => c.steps[0])).toEqual([
    "facDeclare",
    "facDecompose",
    "facAscii",
    "facProduct",
    "facFrames",
    "facAlias",
    "facLifo",
  ]);
  expect(track.flatMap((c) => c.steps)).toHaveLength(55);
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

it("keeps the previous Bac practice position separate from the new assessment and preserves projects", () => {
  store.set(
    "algo.learn.4si.v1",
    JSON.stringify({
      last: "diagonals",
      attempts: {
        diagonals: { position: 5, completed: true, input: "93" },
        cubes: { position: 3, completed: true, example: ["9"] },
        honours: { position: 1, completed: true },
        fiboTerm: {
          position: 0,
          draft: { source: "Algorithme Suite", input: "7", declarations: [] },
        },
      },
    }),
  );
  const p = loadProgress("bac");
  expect(p.attempts.diagonals).toMatchObject({
    ...fresh(),
    guided: 5,
    input: "93",
  });
  expect(p.attempts.cubes).toMatchObject({
    ...fresh(),
    guided: 3,
    example: ["9"],
  });
  expect(p.attempts.honours?.completed).toBe(true);
  expect(p.attempts.fiboTerm?.draft?.source).toBe("Algorithme Suite");
  p.attempts.diagonals!.study = {
    values: ["1", "2"],
    variant: 1,
    hints: 2,
    revealed: true,
  };
  saveProgress(p);
  const saved = loadProgress("bac");
  expect(saved.attempts.diagonals).toMatchObject(p.attempts.diagonals!);
  expect(resume(saved)).toBe("diagonals");
});

it("keeps Faculté walkthroughs and project credit separate from reader questions across reloads", () => {
  const draft = {
    source: "Algorithme Personnel",
    input: "3",
    declarations: [],
  };
  store.set(
    "algo.learn.fac.v1",
    JSON.stringify({
      last: "facText",
      attempts: {
        facText: { position: 2, input: "6", completed: true },
        facDeclare: { position: 3, example: ["20", "7"] },
        facPay: { position: 1, completed: true, methodChecked: true, draft },
      },
    }),
  );
  const p = loadProgress("fac");
  expect(resume(p)).toBe("facText");
  expect(p.attempts.facText).toMatchObject({
    position: 0,
    completed: false,
    guided: 2,
    input: "6",
  });
  expect(p.attempts.facDeclare).toMatchObject({
    position: 0,
    guided: 3,
    example: ["20", "7"],
  });
  p.attempts.facText!.position = 1;
  p.attempts.facText!.study = {
    variant: 1,
    values: ["A"],
    hints: 1,
    revealed: true,
  };
  saveProgress(p);
  const restored = loadProgress("fac");
  expect(restored.attempts.facText).toMatchObject({
    position: 1,
    guided: 2,
    input: "6",
    study: { variant: 1, values: ["A"], hints: 1, revealed: true },
  });
  expect(restored.attempts.facPay).toMatchObject({
    completed: true,
    methodChecked: true,
    draft,
  });
});
