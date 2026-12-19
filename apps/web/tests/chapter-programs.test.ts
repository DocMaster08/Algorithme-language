import { expect, it } from "vitest";
import {
  assembleDeclarations,
  compile,
  run,
} from "../../../packages/algo-core/src/index.js";
import {
  demoRequest,
  type Method,
} from "../src/features/learn/basics/programs.js";
import {
  bubbleTrace,
  selectionTrace,
  searchTrace,
  comparisonFrames,
} from "../src/features/learn/basics/traces.js";
import {
  getMission,
  isMission,
} from "../src/features/learn/basics/chapters.js";
import { path, steps } from "../src/features/learn/basics/course.js";

async function demo(method: Method, values: number[], target?: number) {
  const request = demoRequest(method, values, target);
  const assembled = assembleDeclarations(request.source, request.declarations!);
  expect(assembled.issue).toBeUndefined();
  const result = compile(assembled.source, "school");
  if (!result.ok)
    throw Error(
      result.diagnostic.message + JSON.stringify(result.diagnostic.span),
    );
  const lines = request.input.split("\n");
  const output: string[] = [];
  const ran = await run(result.value.program, {
    readLine: async () => lines.shift(),
    writeLine: (line) => output.push(line),
  });
  if (!ran.ok) throw Error(ran.diagnostic.message);
  return output.join(" ");
}
it("runs the modules from the combinations activity", async () => {
  expect(await demo("combination", [5, 2])).toBe("C(5,2)=10");
  expect(await demo("combination", [-3, 5, 7, 5])).toBe("C(5,5)=1");
});
it.each(["bubble", "selection"] as const)(
  "runs the %s module",
  async (method) => {
    expect(await demo(method, [8, 1, 3, 3, 2])).toBe("1 2 3 3 8");
  },
);
it.each(["sequential", "binary"] as const)(
  "runs the %s module",
  async (method) => {
    for (const target of [1, 5, 8, 6])
      expect(await demo(method, [1, 2, 5, 7, 8], target)).toBe(
        target === 6 ? "Faux" : "Vrai",
      );
  },
);

it("offers each guided move in both languages with a valid control", () => {
  for (const id of path.filter(isMission)) {
    const { moves } = getMission(id);
    expect(moves.length).toBeGreaterThan(0);
    for (const [index, m] of moves.entries()) {
      const buttons = m.choices ?? m.row?.values ?? [];
      expect(buttons.length).toBeGreaterThan(m.answer);
      expect(m.answer).toBe(steps[id].answer[index]);
      for (const lang of [0, 1] as const) {
        expect(m.question[lang]).toBeTruthy();
        const labels = m.choices?.map((v) =>
          typeof v === "string" ? v : v[lang],
        );
        if (labels) expect(new Set(labels).size).toBe(labels.length);
      }
    }
  }
});
it("shows only adjacent exchanges for bubble sort and fixes one minimum per selection pass", () => {
  const input = [5, 4, 3, 2, 1];
  const b = bubbleTrace(input),
    s = selectionTrace(input);
  expect(input).toEqual([5, 4, 3, 2, 1]);
  for (const [i, f] of b.entries()) {
    if (f.active.length) {
      expect(f.active[1]).toBe(f.active[0]! + 1);
      expect(b[i + 1]!.comparisons).toBe(f.comparisons + 1);
    }
  }
  expect(b.at(-2)?.sorted).toBe(true);
  expect(b.at(-1)).toMatchObject({ comparisons: 20, swaps: 10 });
  expect(s.at(-1)).toMatchObject({ comparisons: 10, swaps: 2 });
  for (const f of s)
    expect(f.values.slice(0, f.fixed)).toEqual(
      [1, 2, 3, 4, 5].slice(0, f.fixed),
    );
});
it("keeps sort playback consistent with both programs, including ties and zeros", async () => {
  for (const row of [
    [0, 1, 2, 3, 4],
    [9, 8, 7, 6, 5, 4],
    [1, 0, 0, 2, 3, 3, 2, 1],
    [0, 0, 0, 0, 0],
  ]) {
    for (const method of ["bubble", "selection"] as const) {
      const frames = comparisonFrames(
        method === "bubble" ? bubbleTrace(row) : selectionTrace(row),
      );
      expect(frames.map((f) => f.comparisons)).toEqual(frames.map((_, i) => i));
      const final = frames.at(-1)!;
      expect(final.values).toEqual([...row].sort((a, b) => a - b));
      expect(final.values.join(" ")).toBe(await demo(method, row));
    }
  }
});
it("checks both endpoints, shrinks each interval and agrees with both search functions", async () => {
  for (const values of [
    [0, 1, 2, 3, 4],
    [1, 1, 2, 2, 5, 5, 9, 9],
  ]) {
    for (const x of [0, 1, 2, 4, 6, 9, 10]) {
      for (const binary of [false, true]) {
        const frames = searchTrace(values, x, binary);
        const end = frames.at(-1)!;
        expect(end.found).toBe(values.includes(x));
        expect(await demo(binary ? "binary" : "sequential", values, x)).toBe(
          end.found ? "Vrai" : "Faux",
        );
        if (!end.found) expect(end.low).toBeGreaterThan(end.high);
        for (const [i, f] of frames.slice(0, -1).entries()) {
          const k = f.active[0]!;
          expect(k).toBe(binary ? Math.floor((f.low + f.high) / 2) : i);
          if (values[k] !== x) {
            const next = frames[i + 1]!;
            expect(next.high - next.low).toBeLessThan(f.high - f.low);
            expect(k < next.low || k > next.high).toBe(true);
          }
        }
      }
    }
  }
});
