import { afterEach, expect, it, vi } from "vitest";
import { assembleDeclarations, compile, run } from "@algo/core";
import {
  checkAnswer,
  snippet,
} from "../src/features/learn/basics/reader/check.js";
import {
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
      if (id !== "skillsReview") expect(c.blocks.length).toBeGreaterThan(0);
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
            "school",
          );
          if (!result.ok) throw Error(result.diagnostic.message);
          const output: string[] = [];
          const execution = await run(result.value.program, {
            readLine: async () => "3",
            writeLine: (s) => output.push(s),
          });
          expect(execution.ok).toBe(true);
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
