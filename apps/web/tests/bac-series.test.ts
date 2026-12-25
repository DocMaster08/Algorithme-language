import { correction } from "../src/features/learn/basics/bac/series/correction.js";
import { record } from "../src/features/learn/basics/reader/playback.js";
import { expect, it } from "vitest";
import { run, compile, assembleDeclarations } from "@algo/core";
import { Evidence } from "@algo/grading";
import { workbook } from "../src/features/learn/basics/bac/series/catalog.js";
import {
  inventory,
  seriesRoute,
} from "../src/features/learn/basics/bac/series/inventory.js";
import { extension } from "../src/features/learn/basics/bac/series/related.js";
import {
  advanceExercise,
  freshExercise,
  restartExercise,
  restoreWorkbook,
  workbookKey,
} from "../src/features/learn/basics/bac/series/progress.js";
import { catalog } from "../src/features/challenges/catalog.js";
import { chapterFor } from "../src/features/learn/basics/course.js";
import { pages } from "../src/features/learn/basics/reader/curriculum.js";
import {
  checkAnswer,
  snippet,
} from "../src/features/learn/basics/reader/check.js";
import {
  exerciseRequest,
  exercise,
  scaffold,
  startStudy,
} from "../src/features/learn/basics/reader/exercise.js";
import type { Question } from "../src/features/learn/basics/reader/model.js";
import { merge, portable } from "../src/account/merge.js";

async function grade(q: Question, values = q.answer) {
  const issue = checkAnswer(q, values);
  if (issue) return issue.message[0];
  const p = q.practice;
  if (!p) return "pass";
  const req = exerciseRequest(q, snippet(q, values[0]!).source, "");
  const rebuilt = assembleDeclarations(req.source, req.declarations!);
  if (rebuilt.issue) return "declarations";
  const result = compile(rebuilt.source, "school");
  if (!result.ok) return result.diagnostic.message;
  const runs = [];
  for (const [input, expected] of p.tests) {
    const data = input.split("\n"),
      output: string[] = [],
      observer = new Evidence();
    const execution = await run(result.value.program, {
      observer,
      readLine: async () => data.shift(),
      writeLine: (v) => output.push(v),
    });
    if (!execution.ok) return execution.diagnostic.message;
    const actual = output.join("\n").trimEnd();
    if (!(p.accept ? p.accept(input, actual) : actual === expected))
      return JSON.stringify({ input, expected, actual });
    runs.push(observer.summary());
  }
  return p.criteria!.find((c) => !c.pass(runs))?.label[0] ?? "pass";
}
it("connects the printed numbers, chapters, lessons and practice library", () => {
  expect(inventory).toHaveLength(65);
  expect(workbook.map(({ concept, ...row }) => row)).toEqual(inventory);
  expect(
    [1, 2, 3, 4, 5, 6, 7].map(
      (i) => workbook.filter((x) => x.part === i).length,
    ),
  ).toEqual([13, 3, 4, 7, 5, 24, 9]);
  for (const { no, lesson, page, concept } of workbook) {
    expect(pages[lesson]).toBeDefined();
    expect(chapterFor(lesson).track).toBe("bac");
    expect(concept.reviewLesson).toBe(lesson);
    for (const id of concept.alsoReviews ?? [])
      expect(chapterFor(id as keyof typeof pages).track).toBe("course");
    expect(concept.hints[0]).not.toEqual(concept.explanation);
    expect(page).toBeGreaterThanOrEqual(4);
    expect(seriesRoute(no)).toBe("#bac/series/" + no);
    expect(catalog.some((x) => x.track + "/" + x.id === extension(no))).toBe(
      true,
    );
  }
});
const numbers = workbook.map((e) => e.no);
it.each(numbers)(
  "Bac %i grades both versions with the school interpreter",
  async (no) => {
    const c = workbook[no - 1]!.concept;
    const [q, retry] = c.questions;
    expect(exercise(c, startStudy())).toContain("book-question");
    expect(c.blocks.length).toBeGreaterThan(0);
    for (const v of c.questions) {
      expect(v.task.every(Boolean)).toBe(true);
      expect(scaffold(v).length).toBeGreaterThan(0);
      expect(checkAnswer(v, [])).toBeDefined();
      expect(v.practice?.edition).toBeUndefined();
      expect(await grade(v)).toBe("pass");
      const replay = correction(no, v);
      if (replay) {
        const steps = await record(replay);
        expect(steps.length).toBeLessThan(2500);
        expect(steps.at(-1)?.output.join("\n")).toEqual(
          v.practice!.tests[0]![1],
        );
      }
      if (v.practice) {
        expect(v.practice.tests.length).toBeGreaterThanOrEqual(2);
        expect(v.answer[0]!.length).toBeLessThanOrEqual(4000);
      }
    }
    expect(await grade(retry, q.answer)).not.toBe("pass");
  },
);
it.each(numbers)(
  "Bac %i saves a draft, changes task on reveal and only awards an independent pass",
  (no) => {
    const a = freshExercise();
    a.study.values = ["draft"];
    a.study.hints = 3;
    const load = () =>
      restoreWorkbook(JSON.stringify({ attempts: { [no]: a }, last: no }))
        .attempts[no]!;
    expect(load()).toEqual(a);
    advanceExercise(a, false);
    expect(a.completed).toBe(false);
    expect(load().original).toEqual(["draft"]);
    expect(load().study).toEqual({
      revealed: true,
      variant: 1,
      values: [],
      hints: 0,
    });
    a.study.values = ["retry"];
    advanceExercise(a, false);
    expect(load().study.values).toEqual(["retry"]);
    advanceExercise(a, true);
    expect(load()).toMatchObject({ position: 1, completed: true });
    restartExercise(a);
    expect(load()).toEqual({ ...freshExercise(), completed: true });
  },
);
it("isolates workbook saves, repairs invalid cursors and merges independent entries", () => {
  expect(portable(workbookKey)).toBe(true);
  const save = (n: number) =>
    new Map([
      [workbookKey, JSON.stringify({ attempts: { [n]: freshExercise() } })],
    ]);
  const merged = merge(new Map(), save(2), save(61));
  expect(
    Object.keys(restoreWorkbook(merged.get(workbookKey)!).attempts),
  ).toEqual(["2", "61"]);
  expect(restoreWorkbook("{").attempts).toEqual({});
  const raw = {
    attempts: {
      2: {
        position: 1,
        study: { values: [42], variant: 30, hints: 99 },
        completed: false,
      },
      66: {},
    },
    last: 66,
  };
  expect(restoreWorkbook(JSON.stringify(raw))).toEqual({
    attempts: {
      2: { ...freshExercise(), study: { values: [""], variant: 0, hints: 0 } },
    },
  });
});
it("checks each random draw and recomputes the sum independently", async () => {
  const q = workbook[6]!.concept.questions[0];
  expect(q.practice!.accept!("2", "1\n2\n3\n4\n10")).toBe(true);
  expect(q.practice!.accept!("2", "1\n2\n3\n4\n11")).toBe(false);
  expect(q.practice!.accept!("2", "1\n2\n3\n0\n6")).toBe(false);
  expect(
    await grade(q, [q.answer[0]!.replace("Aléa(1,100)", "Aléa(1,50)")]),
  ).not.toBe("pass");
  expect(await grade(q, [q.answer[0]!.replace(/Aléa\(1,100\)/, "5")])).not.toBe(
    "pass",
  );
});
it("rejects shortcuts for subtraction and digit rules even with correct output", async () => {
  for (const no of [46, 47, 48, 49]) {
    const q = workbook[no - 1]!.concept.questions[0];
    const d = [3, 4, 5, 7][no - 46];
    expect(
      await grade(q, [
        `Fonction Test(x : entier) : booléen\nDébut\n Retourner x MOD ${d}=0\nFin`,
      ]),
    ).not.toBe("pass");
  }
  expect(
    await grade(workbook[36]!.concept.questions[0], [
      `Fonction PGCD(x,y : entier) : entier
Var z : entier
Début
 Tant que y<>0 Faire
  z ← x MOD y
  x ← y
  y ← z
 Fin Tant que
 Retourner x
Fin`,
    ]),
  ).not.toBe("pass");
});
