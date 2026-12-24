import { lessonRequest } from "../src/features/learn/basics/course-examples.js";
import type { RunRequest } from "../src/execution/protocol.js";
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
  return runExample(request);
}
async function runExample(request: RunRequest) {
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
      if (m.expected !== undefined) {
        expect(m.expected.trim()).not.toBe("");
        expect(m.answer).toBe(0);
        expect(m.choices).toBeUndefined();
      }
      const buttons =
        (m.expected ? [m.expected] : m.choices) ??
        m.row?.values ??
        m.tiles?.items ??
        m.sheet?.fields ??
        [];
      expect(buttons.length).toBeGreaterThan(m.answer);
      if (steps[id].answer.length)
        expect(m.answer).toBe(steps[id].answer[index]);
      else expect(m.answer).toBeGreaterThanOrEqual(0);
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
it.each([
  ["euclidCode", "15 27", "3"],
  ["multiples", "6 8", "24"],
  ["primeStop", "1", "Faux Faux"],
  ["primeStop", "2", "Vrai Vrai"],
  ["primeStop", "9", "Faux Faux"],
  ["product", "0", "1"],
  ["factorTree", "60", "2 2 3 5"],
  [
    "studentDate",
    "4 " + "Kéfi Nour F 27 11 1983 13.25 ".repeat(4),
    Array(4).fill("Nour 1983 13.25").join(" "),
  ],
  [
    "gradeCount",
    "4 A G1 1 O B G2 2 N C G3 3 O D G2 4 N G2",
    "A G1 1 O B G2 2 N C G3 3 O D G2 4 N 2 50%",
  ],
  ["readWhole", "3 10 13.5 14", "10\n13.5\n14\n"],
  ["averageFile", "3 10 13.5 14", "12.5"],
  [
    "countBoys",
    "2 Nour F 01/02/2007 10 15 20 Sami G 11/06/2007 12 13 14",
    "Nour F 01/02/2007 10 15 20 Sami G 11/06/2007 12 13 14 1",
  ],
  ["positiveFile", "8 0 13 -1 9", "8 0 13"],
  ["positiveFile", "-1", ""],
  ["seekFile", "2", "4 13"],
  ["seekFile", "4", "4 Fin"],
] as const)("executes %s with course data", async (id, values, expected) => {
  expect(
    await runExample(lessonRequest(id, values.trim().replaceAll(" ", "\n"))),
  ).toBe(expected);
});

it("runs the editable Bac examples in the Lycée interpreter", async () => {
  const cases = [
    ["cubes", "2", "1.125"],
    [
      "fileRanking",
      "4\nSara\n14\nAli\n15\nLeila\n19\nLina\n15",
      "Leila Ali Lina",
    ],
    ["armstrong", "4\n125\n153\n210\n370", "153 370"],
    ["filePasses", "3\nLion\nZèbre\nGazelle", "Lion Zèbre Gazelle"],
    ["calls", "6", "21"],
    ["calls", "0", "0"],
    ["thue", "0\n5", "0 01 0110 01101001 0110100110010110"],
    ["thue", "1\n3", "1 10 1001"],
    ["differences", "120\n50", "10"],
  ] as const;
  for (const [id, input, output] of cases)
    expect(await runExample(lessonRequest(id, input))).toBe(output);
  for (const method of ["insertKey", "shellGap"] as const) {
    for (const values of [
      [8, 3, 4, 1, 2, 6, 7],
      [1, -3],
      [8, 8, 0, 0, -1],
      [5, 4, 3, 2, 1],
      Array.from({ length: 14 }, (_, i) => 14 - i),
    ]) {
      expect(
        await runExample(
          lessonRequest(method, [values.length, ...values].join("\n")),
        ),
      ).toBe([...values].sort((a, b) => a - b).join(" "));
    }
  }
  expect(
    Number(await runExample(lessonRequest("constantsSeries", "100"))),
  ).toBeCloseTo(3.13207653, 6);
});

it("keeps the approximation diagrams and stopping decisions consistent", async () => {
  const { integrate, functions, iterate, euler } =
    await import("../src/features/learn/basics/bac/numerics.js");
  expect(integrate(2, false)).toBe(1.5);
  expect(integrate(2, true)).toBeCloseTo(1.1);
  expect(integrate(40, true)).toBeCloseTo(Math.atan(2), 4);
  expect(iterate(functions.sine, 0, 1e-5).i).toBe(84);
  const fixed = iterate(functions.quadratic, 1.5, 1e-5);
  expect(Math.abs(fixed.previous - fixed.value)).toBeLessThanOrEqual(1e-5);
  expect(Math.abs(2 - fixed.value)).toBeGreaterThan(1e-5);
  expect(euler(3090) - euler(3089)).toBeGreaterThan(1e-7);
  expect(euler(3091) - euler(3090)).toBeLessThanOrEqual(1e-7);
  const sides = Array.from({ length: 49 }, (_, i) => (i + 1) / 100);
  expect(sides.sort((a, b) => functions.metal(b) - functions.metal(a))[0]).toBe(
    0.44,
  );
});
