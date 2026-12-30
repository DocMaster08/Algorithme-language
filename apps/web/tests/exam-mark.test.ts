import {
  weakTopics,
  retest,
} from "../src/features/challenges/exam/revision.js";
import { expect, it } from "vitest";
import { Evidence } from "@algo/grading";
import { assembleDeclarations, compile, run } from "@algo/core";
import { wrapRoutines } from "../src/grading/routines.js";
import { bank } from "../src/features/challenges/exam/bank.js";
import {
  defaults,
  generate,
  type Question,
} from "../src/features/challenges/exam/generate.js";
import { freezeQuestion } from "../src/features/challenges/exam/rubric.js";
import { hasVariant } from "../src/features/challenges/exam/variants.js";
import {
  startAttempt,
  submit,
} from "../src/features/challenges/exam/attempt.js";
import {
  markQuestion,
  grade,
  type Execute,
} from "../src/features/challenges/exam/mark.js";

const signal = new AbortController().signal;
const execute: Execute = async ({ source, declarations, driver, input }) => {
  const edition = declarations ? "school" : "university";
  if (declarations) {
    const split = assembleDeclarations(source, declarations);
    if (split.issue) throw Error(split.issue.message);
    source = split.source;
  }
  if (driver) {
    const wrapped = wrapRoutines(source, driver, edition);
    if ("diagnostic" in wrapped) throw Error(wrapped.diagnostic.message);
    source = wrapped.source;
  }
  const compiled = compile(source, edition);
  if (!compiled.ok)
    return {
      output: "",
      result: { kind: "diagnostic", diagnostic: compiled.diagnostic },
    };
  const observer = new Evidence();
  const lines = input.split("\n"),
    out: string[] = [];
  const r = await run(compiled.value.program, {
    observer,
    readLine: async () => lines.shift(),
    writeLine: (x) => out.push(x),
  });
  return {
    output: out.join("\n"),
    result: r.ok
      ? { kind: "done", summary: observer.summary() }
      : { kind: "diagnostic", diagnostic: r.diagnostic },
  };
};
const questions = bank.flatMap(({ challenge, minutes, primary, needs, also }) =>
  (hasVariant(challenge.id) ? [false, true] : [false]).map((variant) => ({
    id: challenge.id,
    minutes,
    variant,
    difficulty: challenge.difficulty,
    primary,
    also,
    needs,
    familiar: false,
    marks: 10,
    school: challenge.track !== "fac",
  })),
);
function reference(q: Question) {
  const task = freezeQuestion(q);
  const answer = {
    trace: task.trace,
    scratch: "",
    source: task.guide.source,
    declarations: task.guide.declarations,
    flagged: false,
  };
  return { task, answer };
}
it.each(questions)(
  "awards all marks for $id variant $variant with its real caller, method evidence and cases",
  async (q) => {
    const { task, answer } = reference(q);
    const result = await markQuestion(
      q,
      task,
      answer,
      q.school,
      execute,
      signal,
    );
    expect(result.failure).toBeUndefined();
    expect(result.earned).toBeCloseTo(10, 10);
    expect(result.methods.every(Boolean)).toBe(true);
    expect(result.parts.every((x) => x.passed === x.count)).toBe(true);
  },
);
function fixture(id: string) {
  const q = questions.find((x) => x.id === id)!;
  return { q, ...reference(q) };
}
it("awards 8/10 to the correct linear solution with a correct trace, and identifies the disputed marks", async () => {
  const { q, task, answer } = fixture("threshold");
  answer.source = answer.source.replace(
    /  d ← n[\s\S]*?Fin Tant que/,
    `  Pour i De 0 à n-1 Faire
    Si a[i]<x Alors
      g ← g+1
    FinSi
  FinPour`,
  );
  const r = await markQuestion(q, task, answer, true, execute, signal);
  expect(r.failure).toBeUndefined();
  expect(r.parts.map((p) => p.earned)).toEqual([2, 2, 2, 2, 0]);
  expect(r.earned).toBe(8);
  expect(r.disputed).toBe(true);
});
it("isolates hand traces, syntax errors, unreachable methods and printed constants", async () => {
  const { q, task, answer } = fixture("postage");
  const score = (source: string, trace = answer.trace) =>
    markQuestion(q, task, { ...answer, source, trace }, true, execute, signal);
  expect((await score(answer.source, "wrong")).earned).toBeCloseTo(8);
  expect((await score("Algorithme Test\nDébut\n g ← \nFin")).earned).toBe(2);
  const hardcoded = await score(
    "Algorithme X\nDébut\n Lire(g)\n Écrire(5)\nFin",
  );
  expect(hardcoded.constant).toBe(true);
  expect(hardcoded.earned).toBe(2);
  const unreachable = await score(
    "Algorithme X\nDébut\n Lire(g)\n Tant que Faux Faire\n Si g=1 Alors\n Écrire(4)\n FinSi\n Fin Tant que\n Écrire(g)\nFin",
  );
  expect(unreachable.methods).toEqual([false]);
  const boundary = await score(answer.source.replace("<=500", "<500"));
  expect(boundary.failure?.index).toBe(1);
  expect(boundary.parts.find((p) => p.group === "edges")?.passed).toBe(2);
  expect(boundary.earned).toBeCloseTo(10 - 8 / 9, 10);
});
it("keeps failures pending, grades only the frozen original and reuses completed reports", async () => {
  const p = generate(
    {
      ...defaults("course"),
      topics: ["conditions", "loops", "arrays", "search"],
    },
    7,
  );
  if (!("paper" in p)) throw Error("fixture");
  const attempt = startAttempt(p.paper, 0);
  attempt.answers = p.paper.questions.map((q) => reference(q).answer);
  await expect(grade(attempt, execute, signal)).rejects.toThrow();
  const a = submit(attempt, 1);
  a.practice = a.answers.map((x) => ({ ...x, source: "broken" }));
  const fail: Execute = async () => ({
    output: "",
    result: { kind: "error", message: "Worker", unavailable: true },
  });
  await expect(grade(a, fail, signal)).rejects.toThrow();
  const timeout: Execute = async () => ({
    output: "",
    result: { kind: "error", message: "Execution stopped after 10 seconds." },
  });
  const late = await grade(a, timeout, signal);
  expect(late.total).toBe(4);
  expect(late.marks[0]!.failure?.error).toBe("timeout");
  const r = await grade(a, execute, signal);
  expect(r.total).toBe(20);
  expect(await grade({ ...a, result: r }, fail, signal)).toBe(r);
  await expect(grade(a, execute, AbortSignal.abort())).rejects.toThrow();
});

it("accepts a different correct algorithm and redistributes marks if no method is prescribed", async () => {
  const { q, task, answer } = fixture("postage");
  answer.source = `Algorithme Autre
Début
 Lire(g)
 Si g>2000 Alors
  Écrire(8)
 Sinon
  Si g>500 Alors
   Écrire(5)
  Sinon
   Écrire(3)
  FinSi
 FinSi
Fin`;
  const r = await markQuestion(q, task, answer, true, execute, signal);
  expect(r.earned).toBeCloseTo(10);
  const free = await markQuestion(
    q,
    { ...task, task: { ...task.task, methods: [] } },
    answer,
    true,
    execute,
    signal,
  );
  expect(free.parts).toHaveLength(3);
  expect(free.earned).toBe(10);
});
it("keeps overlapping wrong answers independent, ranks lost marks, and never starts a retest automatically", async () => {
  const p = generate(
    {
      ...defaults("course"),
      topics: ["conditions", "loops", "arrays", "search"],
    },
    17,
  );
  if (!("paper" in p)) throw Error("fixture");
  const a = startAttempt(p.paper, 1234);
  a.answers = p.paper.questions.map((q) => reference(q).answer);
  a.answers[0]!.trace = "incorrect";
  a.answers[2]!.source = "";
  const submitted = submit(a, 4000);
  submitted.result = await grade(submitted, execute, signal);
  expect(submitted.result.total).toBe(11);
  expect(weakTopics(submitted)).toEqual(["search", "conditions"]);
  expect(retest(submitted, 47, new Set())?.settings.topics).toEqual([
    "search",
    "conditions",
  ]);
  expect(retest(submitted, 47, new Set(), 2)).toMatchObject({
    open: false,
    result: {
      paper: {
        questions: [
          { id: "threshold", variant: true, marks: 20, familiar: false },
        ],
      },
    },
  });
  expect(retest(submitted, 47, new Set(["threshold:alt"]), 2)).toMatchObject({
    result: { paper: { questions: [{ variant: true, familiar: true }] } },
  });
  expect(submitted.paper.questions[2]!.variant).toBe(false);
  expect(submitted.submitted?.at).toBe(4000);
});
it("can grade a stored Phase 2 variant without silently adding newer tests", async () => {
  const q = questions.find((x) => x.id === "threshold" && x.variant)!;
  const { answer, task } = reference(q);
  const original = JSON.parse(JSON.stringify(task));
  delete original.categories;
  delete original.guide;
  delete original.methodVersion;
  original.tests.pop();
  const r = await markQuestion(q, original, answer, true, execute, signal);
  expect(r.earned).toBe(10);
  expect(r.parts.find((p) => p.group === "first")?.count).toBe(1);
});
it("repeated identical inputs do not change case weights", async () => {
  const { q, answer, task } = fixture("postage");
  answer.source = answer.source.replace("<=500", "<500");
  const before = await markQuestion(q, task, answer, true, execute, signal);
  for (let i = 0; i < 10; i++) {
    task.tests = [...task.tests, task.tests[1]!];
    task.categories.push("edges");
  }
  const after = await markQuestion(q, task, answer, true, execute, signal);
  expect(after).toEqual(before);
});
