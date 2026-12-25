import { local, journal } from "../src/features/learn/journal.js";
import { chapterFor } from "../src/features/learn/basics/course.js";
import { stepRoute } from "../src/features/learn/basics/route.js";
import {
  explanation,
  readPage,
} from "../src/features/learn/basics/reader/blocks.js";
import { catalog } from "../src/features/challenges/catalog.js";
import { practiceLinks } from "../src/features/learn/basics/reader/practice-links.js";
import { vi } from "vitest";
import {
  loadProgress,
  saveProgress,
  fresh,
} from "../src/features/learn/basics/progress.js";
import { expect, it } from "vitest";
import {
  compile,
  run,
  splitDeclarations,
  assembleDeclarations,
} from "@algo/core";
import { Evidence } from "@algo/grading";
import {
  workshops,
  criteria,
} from "../src/features/learn/basics/reader/workshops.js";
import {
  pages,
  isReview,
  pageIds,
  type PageId,
} from "../src/features/learn/basics/reader/curriculum.js";
import { checkAnswer } from "../src/features/learn/basics/reader/check.js";
import { coaching } from "../src/features/learn/basics/reader/coaching.js";
import { record } from "../src/features/learn/basics/reader/playback.js";
it.each(Object.keys(workshops) as PageId[])(
  "runs the %s workshop through the editor's declaration format",
  async (id) => {
    const w = workshops[id]!;
    let source = w.frame.replace("□", w.answer);
    if (!w.edition) {
      const split = splitDeclarations(source);
      const rebuilt = assembleDeclarations(split.source, split.rows);
      expect(rebuilt.issue).toBeUndefined();
      source = rebuilt.source;
    }
    const program = compile(source, w.edition ?? "school");
    if (!program.ok)
      throw Error(
        program.diagnostic.message + " " + program.diagnostic.span.start.line,
      );
    const runs = [];
    for (const [input, expected] of w.tests) {
      const observer = new Evidence(),
        output: string[] = [],
        lines = input.split("\n");
      const result = await run(program.value.program, {
        observer,
        readLine: async () => lines.shift(),
        writeLine: (v) => output.push(v),
      });
      if (!result.ok) throw Error(result.diagnostic.message);
      expect(output.join("\n").trimEnd()).toBe(expected);
      runs.push(observer.summary());
    }
    for (const criterion of criteria[id]!)
      expect(criterion.pass(runs), criterion.label[0]).toBe(true);
  },
);
it("rejects the correct sum when the workshop requires recursive calls", async () => {
  const w = workshops.calls!;
  const p = compile(
    w.frame.replace(
      "□",
      "Fonction Som(n: entier): entier\nDébut\n  Retourner (n * (n+1)) DIV 2\nFin",
    ),
    "school",
  );
  if (!p.ok) throw Error(p.diagnostic.message);
  const runs = [];
  for (const [input, expected] of w.tests) {
    const observer = new Evidence(),
      output: string[] = [];
    const result = await run(p.value.program, {
      observer,
      readLine: async () => input,
      writeLine: (v) => output.push(v),
    });
    expect(result.ok).toBe(true);
    expect(output).toEqual([expected]);
    runs.push(observer.summary());
  }
  expect(criteria.calls![0]!.pass(runs)).toBe(false);
});
it("targets the first mistaken field without changing either accepted answer", () => {
  for (const id of Object.keys(coaching) as PageId[]) {
    const help = coaching[id]!;
    const concept = pages[id].concepts[help.concept ?? 0]!;
    expect(concept.workedHint).toEqual(help.step);
    for (const q of concept.questions) {
      expect(checkAnswer(q, q.answer), id).toBeUndefined();
      for (const i of q.answer.keys()) {
        const wrong = q.answer.slice();
        wrong[i] = "?";
        expect(checkAnswer(q, wrong), id).toEqual({
          field: i,
          message: help.feedback[i] ?? help.feedback.at(-1),
        });
      }
    }
  }
});
it("runs every replay from real source", async () => {
  for (const id of pageIds.filter((k) => !isReview(k))) {
    for (const c of pages[id].concepts)
      for (const b of c.blocks)
        if (b.kind === "replay") {
          const frames = await record(b);
          expect(frames.at(-1)?.output.length, id).toBeGreaterThan(0);
          expect(frames.length).toBeLessThan(80);
        }
  }
});

it.each(["en", "fr"] as const)(
  "includes worked tables and explanations in both %s reading modes",
  (language) => {
    const prev = journal.language;
    journal.language = language;
    try {
      let count = 0;
      for (const id of pageIds.filter((k) => !isReview(k))) {
        const page = pages[id],
          first = page.concepts[0]!;
        const passive = readPage(id, stepRoute(id));
        expect(passive).not.toMatch(/<(form|button|input|textarea)\b/);
        if (chapterFor(id).track !== "course") {
          count++;
          expect(
            first.blocks.some((b) => b.kind === "table"),
            id,
          ).toBe(true);
          expect(local(first.explanation).length, id).toBeLessThan(260);
          expect(passive).toContain("<table");
        }
        for (const c of page.concepts) {
          const active = explanation(c, true);
          expect(active, id).not.toMatch(/>undefined<|\[object Object\]/);
          for (const b of c.blocks) {
            if (b.kind === "table")
              for (const row of b.rows) {
                expect(row.length, id).toBe(b.headers.length);
                for (const cell of row)
                  expect(local(cell)?.trim(), id).toBeTruthy();
              }
            if (b.kind === "predict" || b.kind === "declaration")
              expect(active).toContain("book-predict");
          }
        }
      }
      expect(count).toBe(80);
    } finally {
      journal.language = prev;
    }
  },
);
it("routes prerequisites and TD work to real lessons and challenges", () => {
  const links = new Set([
    ...pageIds.map(stepRoute),
    ...catalog.map((c) => "./challenges.html#" + c.track + "/" + c.id),
    "./practice.html#find9",
  ]);
  for (const b of Object.values(practiceLinks).flat())
    if (b.kind === "link") expect(links.has(b.href), b.href).toBe(true);
});
it.each(["calls", "facFrames"] as const)(
  "retains each frame while %s unwinds",
  async (id) => {
    const replay = pages[id].concepts[0]!.blocks.find(
      (b) => b.kind === "replay",
    )!;
    const states = await record(replay);
    const args =
      id === "calls" ? ["4", "3", "2", "1", "0"] : ["3", "2", "1", "0"];
    const returns =
      id === "calls" ? ["0", "1", "3", "6", "10"] : ["0", "1", "3", "6"];
    const deepest = states.find((s) => s.frames.length === args.length + 1)!;
    expect(deepest.frames.slice(1).map((f) => f.values.n)).toEqual(args);
    expect(
      states
        .filter((s, i) => s.frames.length < (states[i - 1]?.frames.length ?? 0))
        .map((s) => s.event.split(" → ")[1]),
    ).toEqual(returns);
    expect(states.at(-1)!.output).toEqual([returns.at(-1)]);
    expect(states[0]!.output).toEqual([]);
  },
);
it("does not credit workshops or discard a partially written routine on reload", () => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    setItem: (k: string, v: string) => storage.set(k, v),
    getItem: (k: string) => storage.get(k),
  });
  try {
    const p = loadProgress("bac");
    p.attempts.calls = { ...fresh(), workshop: "Fonction Som" };
    saveProgress(p);
    expect(loadProgress("bac").attempts.calls).toMatchObject({
      ...fresh(),
      workshop: "Fonction Som",
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
