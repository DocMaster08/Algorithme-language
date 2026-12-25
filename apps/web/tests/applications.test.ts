import { it, expect, vi, afterEach } from "vitest";
import { run, compile, assembleDeclarations } from "@algo/core";
import { Evidence } from "@algo/grading";
import {
  pages,
  pageIds,
  isReview,
  type PageId,
} from "../src/features/learn/basics/reader/curriculum.js";
import {
  checkAnswer,
  snippet,
} from "../src/features/learn/basics/reader/check.js";
import {
  scaffold,
  exerciseRequest,
  exercise,
  startStudy,
} from "../src/features/learn/basics/reader/exercise.js";
import { advanceStudy } from "../src/features/learn/basics/reader/view.js";
import {
  loadProgress,
  saveProgress,
  fresh,
} from "../src/features/learn/basics/progress.js";
import type { Question } from "../src/features/learn/basics/reader/model.js";
import { chapters, chapterFor } from "../src/features/learn/basics/course.js";
import { journal } from "../src/features/learn/journal.js";
import { merge } from "../src/account/merge.js";
afterEach(() => vi.unstubAllGlobals());

const applications = pageIds.filter((id) =>
  pages[id].concepts.some((c) => c.questions[0].practice?.criteria),
);
const question = (id: PageId) => pages[id].concepts.at(-1)!.questions[0];
async function execute(q: Question, answer = q.answer[0]!) {
  const p = q.practice!;
  const req = exerciseRequest(q, snippet(q, answer).source, "");
  let source = req.source;
  if (req.declarations) {
    const rebuilt = assembleDeclarations(source, req.declarations);
    expect(rebuilt.issue).toBeUndefined();
    source = rebuilt.source;
  }
  const result = compile(source, p.edition ?? "school");
  if (!result.ok) throw Error(result.diagnostic.message);
  const summaries = [];
  for (const [input, expected] of p.tests) {
    const data = input.split("\n"),
      output: string[] = [],
      observer = new Evidence();
    const runResult = await run(result.value.program, {
      observer,
      readLine: async () => data.shift(),
      writeLine: (s) => output.push(s),
    });
    if (!runResult.ok) throw Error(runResult.diagnostic.message);
    expect(output.join("\n")).toBe(expected);
    summaries.push(observer.summary());
  }
  return p.criteria!.filter((c) => !c.pass(summaries)).map((c) => c.label[0]);
}

it.each(applications)(
  "accepts both %s implementations with live method evidence",
  async (id) => {
    for (const q of pages[id].concepts.at(-1)!.questions) {
      expect(checkAnswer(q, q.answer)).toBeUndefined();
      expect(q.practice?.edition === "university").toBe(
        chapterFor(id).track === "fac",
      );
      expect(await execute(q)).toEqual([]);
    }
  },
);

it("covers all 24 chapters and keeps the ten-question reviews separate", () => {
  expect(applications).toHaveLength(26);
  const counts = { course: 0, bac: 0, fac: 0 };
  const covered = new Set<number>();
  for (const id of pageIds) {
    if (isReview(id)) {
      expect(pages[id].concepts).toHaveLength(10);
      continue;
    }
    const ch = chapterFor(id);
    counts[ch.track] += pages[id].concepts.length;
    if (applications.includes(id) || id === "display") covered.add(ch.number);
  }
  expect(covered.size).toBe(chapters.length);
  expect(counts).toEqual({ course: 121, bac: 85, fac: 90 });
});

it("requires different methods for the same sorting result", async () => {
  const bubble = question("cleanPass"),
    selection = question("sortRace");
  expect(await execute(bubble, selection.answer[0])).toHaveLength(1);
  expect(await execute(selection, bubble.answer[0])).toHaveLength(1);
  expect(
    checkAnswer(bubble, [
      "Pour i de 0 à n-1 Faire\n    Écrire(T[i])\nFin Pour",
    ]),
  ).toBeDefined();
});

it("rejects a scan on sorted data and a missing release even when outputs match", async () => {
  const scan =
    "pos ← -1\nPour i de 0 à n-1 Faire\n    Si T[i] = x Alors\n        pos ← i\n    Fin Si\nFin Pour\nÉcrire(pos)";
  expect(await execute(question("searchRace"), scan)).toContain(
    "Halve the interval and probe the middle of the array",
  );
  const stack = question("facLifo");
  expect(
    await execute(stack, stack.answer[0]!.replace("Libérer(p)", "")),
  ).toEqual(["Release every allocated node"]);
});

it("checks literal spacing, case and each linked declaration cell", () => {
  const q = pages.display.concepts[0]!.questions[0];
  for (const value of [
    " total 7 9",
    "total 7 9 ",
    "total  7 9",
    "Total 7 9",
    "total 7 7",
  ])
    expect(checkAnswer(q, [value])).toBeDefined();
  const tdnt = question("arrayTypes");
  for (const i of tdnt.answer.keys()) {
    const wrong = tdnt.answer.slice();
    wrong[i] = "?";
    expect(checkAnswer(tdnt, wrong)?.field).toBe(i);
  }
});

it.each(["en", "fr"] as const)(
  "renders a partial solution for every %s question and retry",
  (language) => {
    const prev = journal.language;
    journal.language = language;
    try {
      for (const id of pageIds)
        for (const c of pages[id].concepts)
          for (const q of c.questions) {
            const hint = scaffold(q);
            expect(hint, id).not.toMatch(/undefined|NaN|\[object Object\]/);
            expect(
              hint.replace(/<[^>]*>/g, "").trim().length,
              id,
            ).toBeGreaterThan(1);
          }
    } finally {
      journal.language = prev;
    }
  },
);

const store = (initial: unknown) => {
  let data = JSON.stringify(initial);
  vi.stubGlobal("localStorage", {
    getItem: () => data,
    setItem: (_: string, v: string) => {
      data = v;
    },
  });
};
it("keeps a saved writing retry on its question across the new output prediction", () => {
  const study = {
    ...startStudy(),
    revealed: true,
    variant: 1,
    values: ['Écrire("Age",'],
  };
  store({
    readerVersion: 2,
    attempts: {
      display: { ...fresh(), study },
      gradeCount: { completed: true, position: 2 },
    },
  });
  const p = loadProgress();
  expect(p.attempts.display).toMatchObject({ position: 1, study });
  expect(p.attempts.gradeCount).toMatchObject({ completed: true, position: 2 });
  saveProgress(p);
  expect(loadProgress().attempts.display).toMatchObject({ position: 1, study });
  advanceStudy(p, "display", true);
  expect(p.attempts.display?.completed).toBe(true);
});
it("merges a new progress file with an older writing draft without moving its answer to prediction", () => {
  const key = "algo.learn.3si.v1";
  const journal = (readerVersion: number, attempts: object) =>
    new Map([[key, JSON.stringify({ readerVersion, attempts })]]);
  const draft = {
    ...fresh(),
    study: { ...startStudy(), values: ['Écrire("Points",'] },
  };
  const result = merge(
    journal(2, {}),
    journal(3, { assignment: fresh() }),
    journal(2, { display: draft }),
  );
  store(JSON.parse(result.get(key)!));
  expect(loadProgress().attempts.display).toMatchObject({
    ...draft,
    position: 1,
  });
});
it("saves a long routine and the third hint without credit or disclosure", () => {
  store(null);
  const p = loadProgress();
  const c = pages.gradeCount.concepts.at(-1)!;
  const source = c.questions[0].answer[0]!;
  expect(source.length).toBeGreaterThan(600);
  p.attempts.gradeCount = {
    ...fresh(),
    position: 2,
    study: { ...startStudy(), hints: 3, values: [source] },
  };
  saveProgress(p);
  const restored = loadProgress();
  const a = restored.attempts.gradeCount!;
  expect(a.completed).toBe(false);
  expect(a.study?.values).toEqual([source]);
  expect(a.study?.hints).toBe(3);
  advanceStudy(restored, "gradeCount", false);
  expect(a.study?.variant).toBe(1);
  expect(exercise(c, a.study!)).toContain("book-solved");
  expect(a.completed).toBe(false);
});
