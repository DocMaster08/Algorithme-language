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
import { block } from "../src/features/learn/basics/reader/blocks.js";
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
    for (const c of pages[id].concepts.filter(
      (c) => c.questions[0].practice?.criteria,
    ))
      for (const q of c.questions) {
        expect(checkAnswer(q, q.answer)).toBeUndefined();
        expect(q.practice?.edition === "university").toBe(
          chapterFor(id).track === "fac",
        );
        expect(await execute(q)).toEqual([]);
      }
  },
);

it("covers all 24 chapters and keeps the ten-question reviews separate", () => {
  expect(applications).toHaveLength(48);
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
  expect(counts).toEqual({ course: 121, bac: 85, fac: 120 });
});

it("checks both swapped values even when the difference looks correct", async () => {
  const q = question("facArithmetic");
  expect(await acceptsFacAnswer(q, ["x ← 2*y-x"])).toBe(false);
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
  const stack = pages.facLifo.concepts.find(
    (c) => c.questions[0].practice?.criteria,
  )!.questions[0];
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

const facLessons = pageIds.filter(
  (id) => chapterFor(id).track === "fac" && !isReview(id),
);
const facApplications = facLessons.flatMap((id) =>
  pages[id].concepts
    .filter((c) => c.questions[0].practice?.criteria)
    .map((c) => [id, c] as const),
);

async function acceptsFacAnswer(retry: Question, answer: string[]) {
  if (checkAnswer(retry, answer)) return false;
  const p = retry.practice!;
  const result = compile(snippet(retry, answer[0]!).source, "university");
  if (!result.ok) return false;
  const summaries = [];
  for (const [input, expected] of p.tests) {
    const data = input.split("\n"),
      out: string[] = [],
      observer = new Evidence();
    const attempt = await run(result.value.program, {
      observer,
      readLine: async () => data.shift(),
      writeLine: (v) => out.push(v),
    });
    if (!attempt.ok || out.join("\n") !== expected) break;
    summaries.push(observer.summary());
  }
  return (
    summaries.length === p.tests.length &&
    p.criteria!.every((c) => c.pass(summaries))
  );
}
it("rejects copying the original answer into every Faculté application retry", async () => {
  expect(facApplications).toHaveLength(31);
  for (const [
    id,
    {
      questions: [original, retry],
    },
  ] of facApplications) {
    const answer = original.answer;
    expect(await acceptsFacAnswer(retry, answer), id).toBe(false);
  }
});

it("checks the call cycle, cell disposal and mutating string operations even with correct outputs", async () => {
  const mutual = question("facMutual");
  const self = mutual.answer[0]!.replace(
    "Pair ← Impair(n-1)",
    "Pair ← Non Pair(n-1)",
  ).replace("Impair ← Pair(n-1)", "Impair ← Non Impair(n-1)");
  expect(await execute(mutual, self)).toContain("Use both call directions");
  const remove = pages.facRemove.concepts[2]!.questions[0];
  expect(
    await execute(remove, remove.answer[0]!.replace("Libérer(q)", "")),
  ).toContain("Release every allocated cell");
  const edit = question("facEdit");
  expect(
    await execute(
      edit,
      `p ← Position("XX",ch)
Si p>0 Alors
 ch ← Copy(ch,1,p-1)+"OK"+Copy(ch,p+2,Long(ch)-p-1)
FinSi`,
    ),
  ).toContain("Locate and edit the match");
});

it("keeps the original Faculté lesson positions, completion and in-progress retries", () => {
  const study = {
    ...startStudy(),
    revealed: true,
    hints: 3,
    variant: 1,
    values: ["Procédure Essai("],
  };
  store({
    readerVersion: 2,
    last: "facDouble",
    attempts: {
      facDouble: { position: 1, study, completed: false },
      facBank: { position: 3, completed: true },
      facLifo: { position: 2, study, completed: false },
    },
  });
  const p = loadProgress("fac");
  expect(p.last).toBe("facDouble");
  expect(p.attempts.facDouble).toMatchObject({
    position: 1,
    study,
    completed: false,
  });
  expect(p.attempts.facBank).toMatchObject({ position: 3, completed: true });
  expect(
    pages.facBank.concepts[3]!.questions[0].practice?.criteria,
  ).toBeDefined();
  expect(p.attempts.facLifo).toMatchObject({
    position: 2,
    study,
    completed: false,
  });
});

it("provides interactive steps and a complete printable trace for each memory diagram", () => {
  const walks = facLessons.flatMap((id) =>
    pages[id].concepts.flatMap((c) =>
      c.blocks.filter((b) => b.kind === "walk"),
    ),
  );
  expect(walks).toHaveLength(9);
  for (const w of walks) {
    const interactive = block(w, true),
      passive = block(w);
    expect(interactive).toContain("data-prev disabled");
    expect(interactive).toContain("data-next");
    expect(interactive.match(/data-step /g)).toHaveLength(w.steps.length);
    expect(passive).toContain("<table");
    expect(passive).not.toContain("<button");
    for (const [action, values, reason] of w.steps) {
      expect(values).toHaveLength(w.labels.length);
      for (const text of [...action, ...reason])
        expect(text.trim()).not.toBe("");
    }
  }
});
