import { expect, it } from "vitest";
import {
  assembleDeclarations,
  splitDeclarations,
} from "../../../packages/algo-core/src/index.js";
import { routinePlan } from "../src/grading/routines.js";
import { assess } from "./grade-support.js";
import { catalog } from "../src/features/challenges/catalog.js";
import { bank, topics } from "../src/features/challenges/exam/bank.js";
import {
  defaults,
  durations,
  generate,
  questionKey,
  topicsFor,
  type Result,
} from "../src/features/challenges/exam/generate.js";
import {
  alternate,
  hasVariant,
} from "../src/features/challenges/exam/variants.js";
import {
  statement,
  preview,
  traceCase,
  handTraces,
} from "../src/features/challenges/exam/paper.js";

const tracks = ["course", "bac", "fac"] as const;
function paper(result: Result) {
  if ("paper" in result) return result.paper;
  throw Error(JSON.stringify(result));
}
function reference(c: (typeof catalog)[number]) {
  let source = c.solution;
  if (c.track !== "fac") {
    const split = splitDeclarations(source);
    const compiled = assembleDeclarations(split.source, split.rows);
    expect(compiled.issue).toBeUndefined();
    source = compiled.source;
  }
  return source;
}
const variants = catalog.filter((c) => hasVariant(c.id));
it("reviews every official task and supplies bilingual printable prompts with independent trace inputs", () => {
  expect(
    tracks.map((t) => bank.filter((i) => i.challenge.track === t).length),
  ).toEqual([10, 16, 49]);
  expect(variants).toHaveLength(10);
  expect(bank.map((i) => i.challenge)).toEqual(catalog);
  for (const { challenge, primary, also, needs, minutes } of bank) {
    for (const t of [primary, ...also, ...needs])
      for (const text of topics[t]) expect(text.trim()).toBeTruthy();
    expect(minutes % 5).toBe(0);
    for (const variant of hasVariant(challenge.id) ? [false, true] : [false]) {
      const c = variant ? alternate(challenge) : challenge;
      const task = statement({
        id: c.id,
        variant,
        minutes,
        primary,
        also,
        needs,
        difficulty: c.difficulty,
        marks: 10,
        familiar: false,
      });
      expect(task.example).toEqual(c.cases[0]);
      expect(task.traceInput).not.toEqual(task.example[0]);
      expect(task.traceInput).toEqual(
        traceCase({ id: c.id, variant }, c.cases[1]!)[0],
      );
      expect(task.methods.length).toBeGreaterThan(0);
      for (const text of [task.title, task.prompt, ...task.methods])
        for (const label of text) expect(label.trim()).toBeTruthy();
      expect(task.headers?.length ?? 0).toBe(
        routinePlan(challenge)?.driver.contracts.length ?? 0,
      );
      expect(task.traceMarks).toBe(2);
      expect(task.codeMarks).toBe(8);
      expect(task).not.toHaveProperty("solution");
      expect(task).not.toHaveProperty("cases");
    }
  }
});
it.each(Object.keys(handTraces))(
  "checks the hand trace for %s against the reference",
  async (id) => {
    const c = catalog.find((c) => c.id === id)!;
    const trace = traceCase({ id, variant: false }, c.cases[1]!);
    // Only output is assessed here. Methods need evidence from a full suite.
    await assess(
      "challenge",
      id,
      reference(c),
      [trace],
      c.track === "fac" ? "university" : "school",
    );
  },
);
it.each(variants)(
  "runs the alternate $id against its own outputs and the original method checks",
  async (base) => {
    const old = structuredClone(base);
    const c = alternate(base);
    expect(base).toEqual(old);
    expect(c.cases).not.toEqual(base.cases);
    expect(c.solution).not.toEqual(base.solution);
    for (const i of [0, 1]) expect(c.prompt[i]).not.toEqual(base.prompt[i]);
    const source = reference(c);
    expect(
      await assess(
        "challenge",
        c.id,
        source,
        c.cases,
        c.track === "fac" ? "university" : "school",
      ),
    ).toEqual([]);
  },
);
it.each(tracks)(
  "honours timing, difficulty, distinct families and 20 marks on %s",
  (track) => {
    for (const minutes of durations)
      for (const difficulty of [0, 1, 2, 3] as const)
        for (let seed = 0; seed < 10; seed++) {
          const s = { ...defaults(track), minutes, difficulty };
          const p = paper(generate(s, seed));
          expect(p).toEqual(paper(generate(s, seed)));
          const families = new Set();
          let marks = 0,
            time = 0;
          for (const q of p.questions) {
            const item = bank.find((i) => i.challenge.id === q.id)!;
            expect(item.challenge.track).toBe(track);
            if (difficulty) expect(item.challenge.difficulty).toBe(difficulty);
            families.add(item.family);
            expect(q.marks).toBeGreaterThan(statement(q).traceMarks);
            marks += q.marks;
            time += q.minutes;
          }
          expect(families.size).toBe(p.questions.length);
          expect(marks).toBe(20);
          expect(time).toBe(p.working);
          expect(p.duration).toBe(time + p.review);
          expect(p.duration).toBeLessThanOrEqual(minutes);
          expect(p.review).toBeGreaterThan(0);
        }
  },
);
it.each(tracks)(
  "covers every requested skill, excluding prerequisite-only matches on %s",
  (track) => {
    const all = topicsFor(track);
    for (const [i, a] of all.entries())
      for (const b of all.slice(i)) {
        const selected = a === b ? [a] : [a, b];
        const p = paper(
          generate({ ...defaults(track), topics: selected, minutes: 90 }, 92),
        );
        for (const q of p.questions) expect(selected).toContain(q.primary);
        for (const topic of selected)
          expect(
            p.questions.some(
              (q) => q.primary === topic || q.also.includes(topic),
            ),
          ).toBe(true);
      }
  },
);
it("recreates the 4/6/10 paper and does not reveal titles, inputs or answers in preview", () => {
  const s = defaults("course");
  s.topics = ["conditions", "loops", "arrays", "search"];
  const p = paper(generate(s, 23));
  expect(p.questions.map((q) => [q.id, q.marks])).toEqual([
    ["postage", 4],
    ["warm", 6],
    ["threshold", 10],
  ]);
  expect([p.working, p.review, p.duration]).toEqual([50, 10, 60]);
  for (const item of preview(p))
    expect(Object.keys(item).sort()).toEqual([
      "also",
      "difficulty",
      "familiar",
      "marks",
      "minutes",
      "needs",
      "primary",
      "variant",
    ]);
  const extra = paper(
    generate({ ...s, extra: 20, topics: [...s.topics].reverse() }, 23),
  );
  expect(extra.questions).toEqual(p.questions);
  expect(extra.duration).toBe(80);
  expect(generate({ ...s, minutes: 30, extra: 30 }, 23)).toEqual({
    missing: [],
    minimum: 50,
  });
});
it("shortens narrow papers, switches to an unseen variant, and discloses unavoidable reuse", () => {
  const s = defaults("course");
  s.topics = ["search"];
  const first = paper(generate(s, 1));
  expect(first.duration).toBe(30);
  expect(first.questions).toHaveLength(1);
  const seen = new Set(["threshold"]);
  const second = paper(generate(s, 1, { seen }));
  expect(second.questions[0]).toMatchObject({
    variant: true,
    familiar: false,
    marks: 20,
  });
  const key = questionKey(second.questions[0]!);
  const third = paper(
    generate(s, 2, { seen: new Set([...seen, key]), avoid: new Set([key]) }),
  );
  expect(third.questions[0]).toMatchObject({ variant: false, familiar: true });
  expect(generate({ ...s, difficulty: 1 }, 22)).toEqual({
    missing: ["search"],
    minimum: null,
  });
  expect(() => generate({ ...s, topics: ["lists"] }, 2)).toThrow();
  expect(() =>
    generate({ ...s, topics: topicsFor("course").slice(0, 6) }, 2),
  ).toThrow();
});
it("does not shuffle into an already familiar challenge when a fresh one fits", () => {
  const s = defaults("course");
  s.topics = ["conditions", "arithmetic"];
  s.minutes = 30;
  const p = paper(generate(s, 1));
  const next = paper(
    generate(s, 2, { avoid: new Set(p.questions.map(questionKey)) }),
  );
  expect(next.questions.every((q) => q.variant)).toBe(true);
  const all = paper(
    generate(defaults("fac"), 2, {
      seen: new Set(
        catalog
          .filter((c) => c.track === "fac" && c.difficulty === 1)
          .map((c) => c.id),
      ),
    }),
  );
  expect(all.questions.every((q) => !q.familiar)).toBe(true);
});
