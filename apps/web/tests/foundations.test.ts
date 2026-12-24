import { afterEach, expect, it, vi } from "vitest";
import { assembleDeclarations, compile, run } from "@algo/core";
import {
  checkAnswer,
  snippet,
} from "../src/features/learn/basics/reader/check.js";
import {
  isReview,
  pageIds,
  pages,
} from "../src/features/learn/basics/reader/curriculum.js";
import {
  durationRetryCases,
  timerSolution,
} from "../src/features/learn/basics/reader/duration.js";
import {
  exercise,
  startStudy,
} from "../src/features/learn/basics/reader/exercise.js";
import {
  ticketSolution,
  ticketRetryCases,
} from "../src/features/learn/basics/reader/ticket.js";
import { decisionIds } from "../src/features/learn/basics/reader/curriculum.js";
import { advanceStudy } from "../src/features/learn/basics/reader/view.js";
import {
  loadProgress,
  saveProgress,
  resume,
  fresh,
} from "../src/features/learn/basics/progress.js";
import { projectCases } from "../src/features/learn/basics/projects.js";
import { assess } from "./grade-support.js";
afterEach(() => vi.unstubAllGlobals());

it.each(pageIds)(
  "teaches and checks %s with two independently solvable versions",
  async (id) => {
    const page = pages[id];
    for (const c of page.concepts) {
      if (!isReview(id)) expect(c.blocks.length).toBeGreaterThan(0);
      expect(c.questions[0]).not.toEqual(c.questions[1]);
      for (const q of c.questions) {
        for (const pair of [
          page.title,
          page.goal,
          c.heading,
          c.explanation,
          ...c.hints,
          q.task,
          q.why,
        ]) {
          expect(pair[0].trim()).toBeTruthy();
          expect(pair[1].trim()).toBeTruthy();
          expect(pair[0]).not.toBe(pair[1]);
        }
        expect(checkAnswer(q, [])).toBeDefined();
        expect(checkAnswer(q, q.answer)).toBeUndefined();
        if (q.tdo) {
          const declaration = assembleDeclarations(
            "Algorithme Exemple\nDébut\nFin",
            [
              {
                scope: "",
                table: "TDO",
                name: q.answer[0]!,
                definition: q.answer[1]!,
              },
            ],
          );
          expect(declaration.issue).toBeUndefined();
          expect(compile(declaration.source, "school").ok).toBe(true);
        }
        if (q.code) {
          const { source } = snippet(q, q.answer[0]!);
          const result = compile(
            source.replace(
              "Début\n",
              "Début\n" + (q.code === "write" ? q.variable + " ← 8\n" : ""),
            ),
            q.practice?.edition ?? "school",
          );
          if (!result.ok) throw Error(result.diagnostic.message);
          const output: string[] = [];
          const inputs = q.practice?.tests[0]![0].split("\n") ?? [];
          const execution = await run(result.value.program, {
            readLine: async () => inputs.shift() ?? "3",
            writeLine: (s) => output.push(s),
          });
          expect(execution.ok).toBe(true);
          if (q.practice)
            expect(output.join("\n")).toBe(q.practice.tests[0]![1]);
          if (q.code === "body")
            expect(output).toEqual([q === c.questions[0] ? "14" : "18"]);
        }
      }
    }
  },
);

it("accepts equivalent syntax and rejects shortcut answers or lost updates", () => {
  const [initial, trace, update] = pages.assignment.concepts.map(
    (c) => c.questions[0],
  );
  expect(checkAnswer(initial!, ["AGE <- (17)"])).toBeUndefined();
  expect(checkAnswer(initial!, ["17 ← age"])?.message[0]).toMatch(/arrow/);
  expect(checkAnswer(initial!, ["age = 17"])?.message[1]).toMatch(/compare/);
  expect(checkAnswer(trace!, ["10", "15", "25"])).toMatchObject({ field: 2 });
  expect(checkAnswer(update!, ["score ← 115"])).toBeDefined();
  expect(
    checkAnswer(update!, ["score ← 100\nscore ← 125\nscore ← 115"])?.line,
  ).toBe(2);
  expect(
    checkAnswer(update!, [
      "score ← 100\nscore ← 25 + score\nscore ← score - 10",
    ]),
  ).toBeUndefined();
  const body = pages.ticketTotal.concepts[0]!.questions[0];
  expect(
    checkAnswer(body, ["Lire(quantite)\ntotal ← 14\nÉcrire(total)"])?.line,
  ).toBe(2);
  expect(
    checkAnswer(body, ["Lire(quantite)\ntotal ← 2+4*quantite\nEcrire(total)"]),
  ).toBeUndefined();
  expect(
    checkAnswer(pages.display.concepts[0]!.questions[0], [
      'Écrire("Points",8)',
    ]),
  ).toBeDefined();
});

it("does not give progress for a hint or solution and restores the new prompt and draft", () => {
  const saved = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => saved.get(k) ?? null,
    setItem: (k: string, v: string) => saved.set(k, v),
  });
  const p = loadProgress();
  p.last = "assignment";
  p.attempts.assignment = fresh();
  advanceStudy(p, "assignment", true);
  advanceStudy(p, "assignment", false);
  const a = p.attempts.assignment;
  expect(a).toMatchObject({
    position: 1,
    completed: false,
    study: { variant: 1, revealed: true },
  });
  a.study!.values = ["6", "10", ""];
  a.study!.hints = 1;
  saveProgress(p);
  const restored = loadProgress();
  expect(resume(restored)).toBe("assignment");
  expect(restored.attempts.assignment?.study).toMatchObject(a.study!);
  advanceStudy(restored, "assignment", true);
  expect(restored.attempts.assignment?.study?.revealed).toBeFalsy();
  expect(restored.attempts.assignment?.completed).toBe(false);
  advanceStudy(restored, "assignment", true);
  expect(restored.attempts.assignment?.completed).toBe(true);
});

it("credits placement only after all ten answers and leaves the project independent", () => {
  const p = loadProgress();
  p.last = "skillsReview";
  p.attempts.skillsReview = fresh();
  for (let i = 0; i < 9; i++) advanceStudy(p, "skillsReview", true);
  expect(p.attempts.structure).toBeUndefined();
  expect(resume(p)).toBe("skillsReview");
  advanceStudy(p, "skillsReview", true);
  expect(p.attempts.structure?.study?.tested).toBe(true);
  expect(resume(p)).toBe("duration");
  expect(p.attempts.duration).toBeUndefined();
});

it("escapes restored code in answers and protects work when storage is unavailable", () => {
  const payload = "</textarea><script>bad()</script>";
  expect(
    exercise(pages.assignment.concepts[0]!, {
      ...startStudy(),
      values: [payload],
    }),
  ).not.toContain(payload);
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw Error("disabled");
    },
    setItem: () => {
      throw Error("disabled");
    },
  });
  const p = loadProgress();
  p.attempts.algorithm = fresh();
  advanceStudy(p, "algorithm", true);
  saveProgress(p);
  expect(resume(p)).toBe("structure");
});

it("runs the worked correction and its independent follow-up with the project rules", async () => {
  for (const [source, cases] of [
    [timerSolution, projectCases.duration],
    [timerSolution.replaceAll("60", "24"), durationRetryCases],
  ] as const) {
    expect(
      await assess(
        "project",
        "duration",
        source.replace("Début", "Var n: Entier\nDébut"),
        cases,
        "school",
      ),
    ).toEqual([]);
  }
});
it("credits only the conditional lessons and preserves the ticket draft", () => {
  const p = loadProgress();
  p.attempts.ticket = {
    ...fresh(),
    draft: { source: "Algorithme Test", declarations: [], input: "" },
  };
  p.attempts.decisionReview = fresh();
  for (let i = 0; i < 9; i++) advanceStudy(p, "decisionReview", true);
  expect(p.attempts.boundaries).toBeUndefined();
  advanceStudy(p, "decisionReview", true);
  for (const key of decisionIds.slice(0, -1))
    expect(p.attempts[key]?.study?.tested).toBe(true);
  expect(p.attempts.algorithm).toBeUndefined();
  expect(p.attempts.ticket.completed).toBe(false);
  expect(p.attempts.ticket.draft?.source).toBe("Algorithme Test");
});
it("rejects division, inclusive zero, swapped labels and hard-coded outputs", () => {
  const even = pages.evenOdd.concepts[1]!.questions[0],
    sign = pages.numberSign.concepts[1]!.questions[0];
  const solution = sign.answer[0]!;
  expect(checkAnswer(even, [even.answer[0]!.replace("MOD", "DIV")])?.line).toBe(
    2,
  );
  expect(checkAnswer(sign, [solution.replace("> 0", ">= 0")])?.line).toBe(4);
  expect(checkAnswer(sign, [solution.replace("positif", "nul")])?.line).toBe(5);
  expect(checkAnswer(sign, ['Lire(n)\nÉcrire("nul")'])).toBeDefined();
  expect(
    checkAnswer(sign, [solution.replace("n > 0", "0 < n")]),
  ).toBeUndefined();
});
it("runs the course activities on both sides of zero", async () => {
  for (const n of [-3, -2, 0, 1, 2]) {
    for (const [id, expected] of [
      ["evenOdd", n + " " + (n % 2 ? "impair" : "pair")],
      ["numberSign", n < 0 ? "negatif" : n > 0 ? "positif" : "nul"],
    ] as const) {
      const q = pages[id].concepts[1]!.questions[0];
      const result = compile(snippet(q, q.answer[0]!).source, "school");
      if (!result.ok) throw Error(result.diagnostic.message);
      const lines: string[] = [];
      await run(result.value.program, {
        readLine: async () => String(n),
        writeLine: (s) => lines.push(s),
      });
      expect(lines).toEqual([expected]);
    }
  }
});
it("grades both ticket and parcel prices at each threshold", async () => {
  for (const [source, cases] of [
    [ticketSolution, projectCases.ticket],
    [
      ticketSolution
        .replace("< 12", "< 5")
        .replace("< 60", "< 10")
        .replace("(4)", "(3)")
        .replace("(8)", "(6)")
        .replace("(5)", "(9)"),
      ticketRetryCases,
    ],
  ] as const) {
    expect(
      await assess(
        "project",
        "ticket",
        source.replace("Début", "Var age: Entier\nDébut"),
        cases,
        "school",
      ),
    ).toEqual([]);
  }
});
