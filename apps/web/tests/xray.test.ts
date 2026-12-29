import {
  trace,
  compare,
  visits,
  values,
} from "../src/features/playground/comparison.js";
import { reasoningExamples } from "../src/features/playground/reason-examples.js";
import {
  assess,
  choices,
  matches,
  feedback,
  type Answer,
} from "../src/features/playground/prediction.js";
import { solutions } from "../src/features/learn/basics/reader/followups.js";
import { facPrograms } from "../src/features/learn/basics/fac/programs.js";
import {
  notices,
  views,
  followChain,
  operation,
} from "../src/features/playground/heap-model.js";
import { heapExamples } from "../src/features/playground/heap-examples.js";
import { it, expect, vi } from "vitest";
import {
  compile,
  run,
  splitDeclarations,
  type DebugSnapshot,
} from "@algo/core";
import {
  fields,
  matrix,
  axis,
  focusKey,
  follow,
  slot,
  structures,
  vector,
} from "../src/features/playground/structure-model.js";
import {
  callStep,
  scopeOf,
  signature,
} from "../src/features/playground/call-model.js";
import { callExamples } from "../src/features/playground/call-examples.js";
import { structureExamples } from "../src/features/playground/structure-examples.js";
import { scoreExample } from "../src/features/playground/score-example.js";
import { explain } from "../src/features/playground/explain.js";
import { Timeline, MAX_POINTS } from "../src/features/playground/timeline.js";
import { startExecution } from "../src/execution/runner.js";
import type {
  DebugPoint,
  RunMessage,
  RunRequest,
} from "../src/execution/protocol.js";

// Run the real worker protocol in-process. Record each output boundary, then
// release the live interpreter by exactly one step.
async function record(request: RunRequest, debug = true) {
  const history = new Timeline();
  let output = "";
  const messages: RunMessage[] = [];
  const worker = globalThis as unknown as {
    onmessage: (e: { data: unknown }) => Promise<void>;
  };
  vi.stubGlobal("onmessage", undefined);
  vi.stubGlobal("postMessage", (m: RunMessage) => {
    messages.push(m);
    if (m.kind === "output") output += m.text;
    if (m.kind === "step") {
      history.add(m.point, output.length);
      if (m.point.phase !== "complete")
        queueMicrotask(() => void worker.onmessage({ data: null }));
    }
  });
  try {
    vi.resetModules();
    await import("../src/execution/worker.js");
    await worker.onmessage({ data: { ...request, debug } });
    return { history, output, last: messages.at(-1)! };
  } finally {
    vi.unstubAllGlobals();
  }
}
const code = `Algorithme Somme
Var i,s: Entier
Début
 Lire(s)
 Pour i De 1 à 2 Faire
  s ← s + i
  Écrire(s)
 FinPour
Fin`;
const cell = (p: DebugPoint, name: string, frame = 0) =>
  p.frames[frame]!.cells.find((c) => c.name === name);

it("suspends before a read, detaches memory and leaves ordinary execution intact", async () => {
  const program = compile(code);
  if (!program.ok) throw Error(program.diagnostic.message);
  const readLine = vi.fn(async () => "2");
  const snapshots: DebugSnapshot[] = [];
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  let paused!: () => void;
  const ready = new Promise<void>((resolve) => {
    paused = resolve;
  });
  const execution = run(program.value.program, {
    readLine,
    writeLine: () => {},
    debug: async (point) => {
      snapshots.push(point);
      if (snapshots.length === 1) {
        paused();
        await gate;
      }
    },
  });
  await ready;
  expect(readLine).not.toHaveBeenCalled();
  resume();
  expect((await execution).ok).toBe(true);
  expect(readLine).toHaveBeenCalledTimes(1);
  expect(snapshots[0]!.frames[0]!.cells.every((c) => c.state === "unset")).toBe(
    true,
  );
  expect(snapshots.at(-1)!.phase).toBe("complete");
  expect(snapshots.slice(1).every((p) => !p.stops)).toBe(true);
});
it.each([false, true])(
  "steps through repeated lines using editor coordinates (school %s)",
  async (school) => {
    const { source, rows } = splitDeclarations(
      code.replace("Var i,s:", "Var\n i, s :"),
    );
    expect(rows).toHaveLength(1);
    const { history, output, last } = await record({
      ...(school ? { source, declarations: rows } : { source: code }),
      input: "2",
    });
    expect(last).toMatchObject({ kind: "done" });
    const offset = school ? 1 : 0;
    expect(history.moments.map((p) => p.line + offset)).toEqual([
      4, 5, 6, 7, 5, 6, 7, 5, 9,
    ]);
    expect([...history.executable].map((l) => l + offset)).toEqual([
      4, 5, 6, 7,
    ]);
    expect(output).toBe("3\n5\n");
    history.toggle(5 - offset);
    history.toggle(1);
    expect(history.breakpoints.size).toBe(1);
    history.seek(4);
    expect(history.atBreakpoint).toBe(true);
    expect(output.slice(0, history.current!.outputEnd)).toBe("3\n");
    expect(cell(history.current!, "s")?.value).toBe("3");
    history.seek(0);
    expect(history.current!.inputs).toBe(0);
    history.seek(8);
    expect(history.current!.inputs).toBe(1);
    expect(history.latest).toBe(true);
    expect(cell(history.current!, "s")?.value).toBe("5");
    history.toggle(5 - offset);
    expect(history.breakpoints.size).toBe(0);
  },
);
it("records conditions, skipped paths and final loop tests", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Test
Var i: Entier
Début
 i ← 0
 Répéter
 i ← i + 1
 Jusqu'à i = 2
 TantQue i < 3 Faire
 i ← i + 1
 FinTantQue
 Si i < 0 Alors
 Écrire(0)
 Sinon Si i = 3 Alors
 Écrire(i)
 FinSi
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  expect(history.executable.has(12)).toBe(true);
  expect(history.moments.map((p) => p.line)).toEqual([
    4, 5, 6, 7, 6, 7, 8, 9, 8, 11, 13, 14, 16,
  ]);
});
it("keeps recursive frames distinct and reports the result before unwinding", async () => {
  const { history, last, output } = await record({
    source: `Algorithme Test
Fonction Total(n: Entier): Entier
Début
 Si n = 0 Alors
 Retourner 0
 FinSi
 Total ← n + Total(n-1)
Fin
Début
 Écrire(Total(3))
Fin`,
    input: "",
  });
  expect(last).toMatchObject({ kind: "done" });
  const exits = history.moments.filter((p) => p.phase === "return");
  expect(exits.map((p) => p.result)).toEqual(["0", "1", "3", "6"]);
  expect(
    exits[0]!.frames.map((f) => [f.kind, f.recursion ?? 0, f.site?.start.line]),
  ).toEqual([
    ["function", 3, 7],
    ["function", 2, 7],
    ["function", 1, 7],
    ["function", 0, 10],
    ["global", 0, undefined],
  ]);
  history.seek(1);
  expect(history.displayLine).toBe(10);
  expect(history.current?.line).toBe(4);
  expect(exits[0]!.frames.map((f) => f.id)).toEqual([5, 4, 3, 2, 1]);
  expect(cell(exits[0]!, "n", 1)?.value).toBe("1");
  expect(output).toBe("6\n");
});
it("reflects a Var mutation in both frames and supports a standalone invocation", async () => {
  const proc = `Procédure Inc(Var x: Entier)
Début
 x ← x + 1
Fin`;
  const { history, last } = await record({
    source: `Algorithme Test
Var a: Entier
${proc}
Début
 a ← 7
 Inc(a)
Fin`,
    input: "",
  });
  expect(last).toMatchObject({ kind: "done" });
  const exit = history.moments.find((p) => p.phase === "return")!;
  expect(cell(exit, "x")).toMatchObject({ byReference: true, value: "8" });
  expect(cell(exit, "a", 1)?.value).toBe("8");
  const standalone = await record({
    input: "",
    source: proc,
    routine: { name: "Inc", args: [{ shape: [], cells: ["7"] }] },
  });
  expect(standalone.last).toMatchObject({ kind: "done" });
  expect(
    standalone.history.moments.map((p) => [p.line, p.phase, p.depth]),
  ).toEqual([
    [3, "before", 1],
    [4, "complete", 1],
  ]);
  expect(standalone.history.moments[0]!.hasRoutines).toBe(true);
  expect(cell(standalone.history.current!, "x")?.binding).toEqual({
    initial: "7",
  });
  expect(standalone.history.current!.frames[0]?.kind).toBe("procedure");
  expect(standalone.history.current!.frames[0]?.site).toBeUndefined();
  expect(cell(standalone.history.current!, "x")?.value).toBe("8");
});
it("keeps the last valid state on failure and tracks pointer aliases without copying live references", async () => {
  const { history, last } = await record({
    source: `Algorithme Test
Types Ptr : ^Chaine
Var p,q : Ptr
Début
 Allouer(p)
 p^ ← "Tunis"
 q ← p
 q^ ← "Sousse"
 Libérer(q)
 Écrire(p^)
Fin`,
    input: "",
  });
  expect(last.kind).toBe("diagnostic");
  expect(history.current?.line).toBe(10);
  expect(history.displayLine).toBe(9);
  history.seek(1);
  expect(history.displayLine).toBe(5);
  history.seek(history.moments.length - 1);
  expect(cell(history.current!, "p")).toMatchObject({
    value: "@1",
    state: "released",
  });
  expect(cell(history.current!, "q")?.value).toBe("Nil");
  history.seek(3);
  expect(cell(history.current!, "q")?.value).toBe("@1");
  expect(cell(history.current!, "@1^")?.value).toBe('"Tunis"');
});
it("bounds large arrays, immutable history and invalid seeks", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Test
Types Tab : Tableau[1..140] de Entier
Var T: Tab
 i: Entier
Début
 Pour i De 1 à 140 Faire
 T[i] ← i
 FinPour
 T[1] ← 42
Fin`,
  });
  expect(last.kind).toBe("done");
  expect(history.current?.truncated).toBe(true);
  expect(history.current!.frames[0]!.cells.length).toBeLessThanOrEqual(128);
  expect(cell(history.current!, "T[1]")?.value).toBe("42");
  expect(cell(history.current!, "i")).toBeDefined();
  const partial = structures(history.current!.frames[0]!)[0]!;
  expect(slot(partial, "139").value).toBe("?");
  const tail = structures(history.moments.at(-3)!.frames[0]!)[0]!;
  expect(slot(tail, "140")).toMatchObject({ value: "140", access: "write" });
  expect(vector(tail)!.indices.values).toContain("140");
  history.seek(2);
  expect(cell(history.current!, "T[1]")?.value).toBe("1");
  history.seek(-1);
  history.seek(Infinity);
  expect(history.index).toBe(2);
  const capped = new Timeline();
  for (let i = 0; i < MAX_POINTS; i++) capped.add(history.current!, 0);
  expect(capped.add(history.current!, 0)).toBe(false);
  expect(capped.moments).toHaveLength(MAX_POINTS);
  expect(
    new Timeline().add(
      { ...history.current!, result: "x".repeat(8_000_000) },
      0,
    ),
  ).toBe(false);
});
it("suspends the worker timeout during inspection and discards duplicate or stale resumes", () => {
  const postMessage = vi.fn(),
    terminate = vi.fn(),
    onFinish = vi.fn();
  class MockWorker {
    postMessage = postMessage;
    terminate = terminate;
    onmessage!: (e: unknown) => void;
    constructor() {
      worker = this;
    }
  }
  let worker!: MockWorker;
  vi.useFakeTimers();
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Worker", MockWorker);
  try {
    let release!: () => void;
    const start = () =>
      startExecution(
        { source: code, input: "2" },
        {
          onOutput: vi.fn(),
          onFinish,
          onStep: (_, r) => {
            release = r;
          },
        },
      );
    const pause = () =>
      worker.onmessage({ data: { kind: "step", point: { phase: "before" } } });
    const stop = start();
    pause();
    vi.advanceTimersByTime(60_000);
    expect(terminate).not.toHaveBeenCalled();
    release();
    release();
    expect(postMessage.mock.calls).toHaveLength(2);
    vi.advanceTimersByTime(10_001);
    expect(onFinish).toHaveBeenCalledOnce();
    stop();
    const cancel = start();
    pause();
    cancel();
    release();
    expect(postMessage.mock.calls).toHaveLength(3);
    expect(terminate).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});

it("visits a cyclic record once, preserving exact integers and independent field states", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Cycle
Types
 Cellule = Structure
 Elem : Entier
 Suiv : ^Cellule
 Fin Structure
 Liste = ^Cellule
Var p: Liste
Début
 Allouer(p)
 p^.Elem ← 9007199254740993
 p^.Suiv ← p
 p^.Elem ← 12
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  expect(history.current!.truncated).toBe(false);
  expect(history.current!.frames[0]!.cells).toHaveLength(4);
  expect(cell(history.current!, "@1^.Suiv")?.value).toBe("@1");
  expect(cell(history.current!, "@1^.Elem")?.value).toBe("12");
  history.seek(3);
  expect(cell(history.current!, "@1^.Elem")?.value).toBe("9007199254740993");
});

it("does not count memory inspections as reads in grading evidence", async () => {
  const request = { source: code, input: "3", trace: true } as const;
  const normal = await record(request, false);
  const debug = await record(request);
  expect(normal.last).toMatchObject({
    kind: "done",
    summary: expect.any(Object),
  });
  expect(normal.history.moments).toHaveLength(0);
  expect(debug.history.moments.length).toBeGreaterThan(1);
  expect(debug.last).toEqual(normal.last);
  expect(debug.output).toEqual(normal.output);
});

it("maps syntax errors without inventing an initial snapshot", async () => {
  const { last, history } = await record({
    source: "Algorithme Test\nDébut\n Écrire(\nFin",
    input: "",
  });
  expect(last).toMatchObject({
    kind: "diagnostic",
    diagnostic: { phase: "syntax", span: { start: { line: 4 } } },
  });
  expect(history.index).toBe(-1);
  expect(history.current).toBeUndefined();
});

it.each([true, false])(
  "traces actual assignments, read and write boundaries (school %s)",
  async (school) => {
    const { source, rows } = splitDeclarations(
      code.replace("Var i,s:", "Var\n i, s :"),
    );
    const { history, last } = await record({
      ...(school ? { source, declarations: rows } : { source: code }),
      input: "2",
    });
    expect(last.kind).toBe("done");
    const points = history.moments;
    expect(points[0]!.explanation).toBeUndefined();
    expect(points[1]!.explanation?.action).toEqual({
      kind: "read",
      changes: [{ target: "s", before: "—", after: "2" }],
    });
    expect(points[3]!.explainedLine).toBe(school ? 5 : 6);
    expect(points[3]!.explanation?.action).toEqual({
      kind: "assign",
      expression: "s + i",
      change: { target: "s", before: "2", after: "3" },
    });
    expect(points[4]!.explanation?.action).toEqual({
      kind: "write",
      values: ["3"],
      output: "3",
    });
    expect(points[6]!.explanation?.action).toMatchObject({
      change: { before: "3", after: "5" },
    });
    history.seek(3);
    expect(history.current!.explanation).toEqual(points[3]!.explanation);
  },
);
it("records repeated targets, unchanged writes and exact output with literal markup", async () => {
  const { history, last } = await record({
    input: "2\n8",
    source: `Algorithme Test
Var x : Entier
Début
 Lire(x,x)
 x ← x
 Écrire("<b>", x)
Fin`,
  });
  expect(last.kind).toBe("done");
  expect(history.moments[1]!.explanation?.action).toMatchObject({
    changes: [
      { before: "—", after: "2" },
      { before: "2", after: "8" },
    ],
  });
  expect(history.moments[2]!.explanation?.action).toMatchObject({
    change: { before: "8", after: "8" },
  });
  expect(explain(history.current!).body).toContain("&lt;b&gt;");
  expect(explain(history.current!).body).not.toContain("<b> 8");
  expect(history.current!.explanation?.action).toEqual({
    kind: "write",
    values: ["<b>", "8"],
    output: "<b> 8",
  });
});

it("reduces compound expressions in evaluation order, including short circuits", async () => {
  const { history, last, output } = await record({
    input: "",
    source: `Algorithme Test
Var x: Entier
Début
 x ← 2
 x ← -(x + 1) * 4
 Écrire(x < 0 OU 8 Div 0 > 9)
 Écrire(Faux ET 8 Div 0 = 4)
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  expect(output).toBe("Vrai\nFaux\n");
  expect(history.moments[2]!.explanation?.steps).toEqual([
    { expression: "x + 1", substitution: "2 + 1", result: "3" },
    { expression: "-(x + 1)", substitution: "−3", result: "-3" },
    { expression: "-(x + 1) * 4", substitution: "(-3) * 4", result: "-12" },
  ]);
  expect(history.moments[3]!.explanation?.steps.at(-1)).toMatchObject({
    skipped: "8 Div 0 > 9",
    result: "Vrai",
  });
  expect(explain(history.moments[4]!).body).toContain("8 Div 0 = 4");
  expect(history.moments[4]!.explanation?.steps).toEqual([
    expect.objectContaining({ skipped: "8 Div 0 = 4", result: "Faux" }),
  ]);
});
it("keeps calculations local across nested calls and uses the real function result once", async () => {
  const { last, history, output } = await record({
    input: "",
    source: `Algorithme Test
Var x: Entier
Fonction Suivant(a: Entier): Entier
Début
 x ← x + 1
 Retourner a + 1
Fin
Début
 x ← 0
 Écrire(2 * 4 + Suivant(3),x)
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  expect(output).toBe("12 1\n");
  expect(
    history.moments
      .find((p) => p.phase === "return")!
      .explanation?.steps.map((s) => s.expression),
  ).toEqual(["a + 1"]);
  expect(history.current!.explainedLine).toBe(10);
  expect(history.current!.explanation?.steps.map((s) => s.result)).toEqual([
    "8",
    "4",
    "12",
  ]);
});

it("traces a false test, an else-if and the actual alternative without running skipped statements", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Test
Var x: Entier
Début
 x ← 5
 Si x < 0 Alors
 Écrire(1)
 Sinon Si x = 0 Alors
 Écrire(2)
 Sinon
 Écrire(3)
 FinSi
 Si x > 0 Alors
 Écrire(4)
 FinSi
 Si x = 0 Alors
 Écrire(5)
 FinSi
Fin`,
  });
  expect(last.kind).toBe("done");
  const tests = history.moments.filter(
    (p) => p.explanation?.action.kind === "if",
  );
  expect(tests.map((p) => [p.explainedLine, p.line])).toEqual([
    [5, 7],
    [7, 10],
    [12, 13],
    [15, 18],
  ]);
  expect(tests.map((p) => p.explanation!.action)).toEqual([
    { kind: "if", condition: "x < 0", answer: false, otherwise: "elseif" },
    { kind: "if", condition: "x = 0", answer: false, otherwise: "else" },
    { kind: "if", condition: "x > 0", answer: true, otherwise: "end" },
    { kind: "if", condition: "x = 0", answer: false, otherwise: "end" },
  ]);
  expect(explain(tests[0]!).body).toContain("Sinon Si");
  expect(explain(tests[0]!).body).toContain("x &lt; 0");
});
it.each([
  ["4", "3..5", 3],
  ["1", "1", 1],
  ["9", null, 3],
] as const)(
  "shows which Selon label matched %s",
  async (input, match, checks) => {
    const { history, last } = await record({
      input,
      source: `Algorithme Test
Var n : Entier
Début
 Lire(n)
 Selon n Faire
 1,2 : Écrire(1)
 3..5 : Écrire(2)
 Sinon : Écrire(3)
 FinSelon
Fin`,
    });
    expect(last).toMatchObject({ kind: "done" });
    const p = history.moments[2]!;
    expect(p.explanation?.action).toEqual({
      kind: "select",
      expression: "n",
      value: input,
      checks,
      match,
      hasElse: true,
    });
    expect(explain(p).body).toContain(match ?? "Sinon");
  },
);

it.each([
  [5, 1, -2, ["5", "3", "1"], "-1"],
  [1, 4, 2, ["1", "3"], "5"],
  [5, 1, 1, [], "5"],
] as const)(
  "shows Pour %i to %i with step %i, including final failed test",
  async (start, end, step, indices, exit) => {
    const { history, last } = await record({
      input: "",
      source: `Algorithme Test
Var i : Entier
Début
 Pour i De ${start} à ${end} Par Pas De ${step} Faire
 Écrire(i)
 FinPour
Fin`,
    });
    expect(last).toMatchObject({ kind: "done" });
    const points = history.moments.filter(
      (p) => p.explanation?.action.kind === "for",
    );
    expect(points.map((p) => p.explanation?.action)).toMatchObject([
      ...indices.map((value, i) => ({ value, iteration: i + 1, enter: true })),
      { value: exit, iteration: indices.length, enter: false },
    ]);
    expect(history.current!.explanation!.parents).toEqual([]);
    expect(cell(history.current!, "i")?.value).toBe(indices.at(-1) ?? "—");
    expect(explain(history.current!).body).toContain(step < 0 ? "≥" : "≤");
  },
);
it("displays character counters and carries the correct nested iteration on replay", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Test
Var
 c : Caractere
 i : Entier
Début
 Pour c De 'A' à 'B' Faire
 Pour i De 1 à 2 Faire
 Écrire(c,i)
 FinPour
 FinPour
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  const actions = history.moments.filter(
    (p) => p.explanation?.action.kind === "write",
  );
  expect(
    actions.map((p) => p.explanation?.parents.map((l) => l.iteration)),
  ).toEqual([
    [1, 1],
    [1, 2],
    [2, 1],
    [2, 2],
  ]);
  expect(actions[2]!.explanation!.parents[0]!.name).toBe('c = "B"');
  expect(explain(actions[2]!).body).toContain('c = "B"');
});

it.each(["0", "2"])(
  "tests TantQue before entering with n = %s",
  async (input) => {
    const { history, last } = await record({
      input,
      source: `Algorithme Test
Var n: Entier
Début
 Lire(n)
 TantQue n > 0 Faire
 n ← n - 1
 FinTantQue
 Écrire(n)
Fin`,
    });
    expect(last.kind).toBe("done");
    const decisions = history.moments.filter(
      (p) => p.explanation?.action.kind === "while",
    );
    expect(decisions).toHaveLength(Number(input) + 1);
    expect(decisions.at(-1)!.explanation?.action).toMatchObject({
      enter: false,
      answer: false,
      iteration: Number(input),
    });
    expect(decisions.at(-1)!.line).toBe(8);
    expect(decisions.at(-1)!.explanation?.steps[0]?.substitution).toBe("0 > 0");
    expect(explain(decisions.at(-1)!).body).toContain("Faux");
    if (input === "2") {
      expect(decisions[0]!.explanation?.action).toMatchObject({
        enter: true,
        answer: true,
        iteration: 1,
      });
      expect(history.moments[3]!.explanation?.parents).toEqual([
        { name: "TantQue", iteration: 1 },
      ]);
    }
  },
);

it.each(["1", "3"])(
  "enters Répéter unconditionally then exits only when Jusqu'à is true for %s",
  async (input) => {
    const { last, history, output } = await record({
      input,
      source: `Algorithme Test
Var n: Entier
Début
 Lire(n)
 Répéter
 n ← n - 1
 Jusqu'à n = 0
 Écrire(n)
Fin`,
    });
    expect(last.kind).toBe("done");
    expect(output).toBe("0\n");
    const first = history.moments[2]!;
    expect(first.explanation?.action).toEqual({ kind: "repeat" });
    expect(first.explanation?.steps).toEqual([]);
    expect(explain(first).title).toBe("Répéter");
    const checks = history.moments.filter(
      (p) => p.explanation?.action.kind === "until",
    );
    expect(checks).toHaveLength(Number(input));
    expect(checks.at(-1)!.explanation?.action).toMatchObject({
      enter: false,
      answer: true,
      iteration: Number(input),
    });
    expect(checks.at(-1)!.line).toBe(8);
    expect(checks.at(-1)!.explainedLine).toBe(7);
    if (input === "3") {
      expect(checks[0]!.explanation?.action).toMatchObject({
        enter: true,
        answer: false,
        iteration: 2,
      });
      expect(checks[0]!.line).toBe(6);
    }
  },
);

it.each([false, true])(
  "explains both paths in the Playground score example (school %s)",
  async (school) => {
    const { input, source } = scoreExample;
    const split = splitDeclarations(source);
    const { history, last, output } = await record(
      school
        ? { input, source: split.source, declarations: split.rows }
        : { input, source },
    );
    expect(last).toMatchObject({ kind: "done" });
    expect(output).toBe("Score 3\nScore 13\nScore 17\n");
    const paths = history.moments.filter(
      (p) => p.explanation?.action.kind === "if",
    );
    expect(paths.map((p) => p.explanation!.action)).toMatchObject([
      { answer: false },
      { answer: true },
      { answer: false },
    ]);
    const bonus = history.moments.find(
      (p) => p.explanation?.steps.length === 2,
    )!;
    expect(bonus.explainedLine).toBe(school ? 7 : 9);
    expect(bonus.explanation?.steps.map((s) => s.result)).toEqual(["10", "13"]);
    for (const p of history.moments)
      expect(explain(p).body).not.toMatch(/undefined|\[object Object\]/);
  },
);

it("keeps negative bases grouped when substituting operands", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Test
Var x : Entier
Début
 x ← -2
 Écrire(x ** 2)
Fin`,
  });
  expect(last.kind).toBe("done");
  expect(history.current!.explanation!.steps[0]).toMatchObject({
    substitution: "(-2) ** 2",
    result: "4",
  });
});
it("abbreviates long calculations and literal strings while keeping the actual result", async () => {
  const formula = Array(20).fill("1").join(" + ");
  const { history, last, output } = await record({
    input: "",
    source: `Algorithme Test
Var n : Entier
Début
 n ← ${formula}
 Écrire(n, "${"a".repeat(400)}")
Fin`,
  });
  expect(last.kind).toBe("done");
  const e = history.moments[1]!.explanation!;
  expect(e.abbreviated).toBe(true);
  expect(e.steps).toHaveLength(12);
  expect(e.steps.at(-1)?.result).toBe("20");
  expect(history.current!.explanation!.abbreviated).toBe(true);
  expect(output).toBe("20 " + "a".repeat(400) + "\n");
});
it("shows the routine result and never attaches a failed assignment to saved history", async () => {
  const routine = await record({
    input: "",
    source: `Fonction DoubleValeur(n:Entier):Entier
Début
 Retourner 2 * n
Fin`,
    routine: { name: "DoubleValeur", args: [{ shape: [], cells: ["4"] }] },
  });
  expect(routine.last.kind).toBe("done");
  expect(routine.history.current!.explanation?.action).toEqual({
    kind: "return",
    value: "8",
  });
  expect(routine.history.current!.explainedLine).toBe(3);
  const failing = await record({
    input: "",
    source: `Algorithme Test
Var n : Entier
Début
 n ← 0
 n ← 7 Div n
Fin`,
  });
  expect(failing.last.kind).toBe("diagnostic");
  expect(failing.history.current!.line).toBe(5);
  expect(failing.history.current!.explainedLine).toBe(4);
  expect(failing.history.current!.explanation!.action).toMatchObject({
    kind: "assign",
    change: { after: "0" },
  });
});

it.each([true, false])(
  "shows array bounds, resolved accesses and same-value writes (school %s)",
  async (school) => {
    const { history, last } = await record({
      source: `Algorithme Test
Type
 Tab = Tableau [0..4] de Entier
Var
 T : Tab
 i : Entier
Début
 i ← 1
 Lire(T[i+1])
 T[i] ← T[i+1]
 T[i] ← T[i] + 0
 Écrire(T[1])
Fin`,
      input: "7",
      ...(school ? { declarations: [] } : {}),
    });
    expect(last).toMatchObject({ kind: "done" });
    const at = (i: number) =>
      structures(
        history.moments[i]!.frames[0]!,
        history.moments[i - 1]?.frames[0],
      )[0]!;
    expect(vector(at(0))!.cells.map((c) => c.value)).toEqual([
      "—",
      "—",
      "—",
      "—",
      "—",
    ]);
    expect(slot(at(2), "2")).toMatchObject({
      value: "7",
      old: "—",
      access: "write",
      changed: true,
    });
    expect(focusKey(at(3))).toBe("1");
    expect(slot(at(3), "2").access).toBe("read");
    expect(slot(at(4), "1")).toMatchObject({ access: "both", changed: false });
    expect(slot(at(5), "1").access).toBe("read");
    history.seek(2);
    expect(slot(at(2), "1").value).toBe("—");
  },
);
it("keeps sparse and nonzero index windows bounded and exact", () => {
  const page = axis(["-7", "9007199254740999"], 12, "9007199254740997");
  expect(page.values).toContain("9007199254740997");
  expect(page.values.length).toBeLessThanOrEqual(12);
  expect(axis(["-7", "19"], 12).values[0]).toBe("-7");
  expect(axis(["1", "0"], 12).values).toEqual([]);
});
it("shows a write through a Var alias on the caller array", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Test
Types Tab : Tableau[4..6] de Entier
Var T : Tab
Procédure Fixer(Var x : Entier)
Début
 x ← 17
Fin
Début
 Fixer(T[5])
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  const pos = history.moments.findIndex((p) => p.phase === "return");
  expect(cell(history.moments[pos]!, "x")?.binding).toEqual({
    argument: "T[5]",
    initial: "—",
  });
  const caller = structures(
    history.moments[pos]!.frames[1]!,
    history.moments[pos - 1]!.frames[1],
  )[0]!;
  expect(vector(caller)!.indices.values).toEqual(["4", "5", "6"]);
  expect(slot(caller, "5")).toMatchObject({
    access: "write",
    value: "17",
    changed: true,
  });
});

it.each([true, false])(
  "maps rectangular rows and columns without transposing indices (school %s)",
  async (school) => {
    const start = school ? 0 : 2,
      left = school ? 0 : 5;
    const type = school
      ? "Tableau de 2 lignes et 3 colonnes d’entiers"
      : "Tableau[2..3,5..7] de Entier";
    const split = splitDeclarations(`Algorithme Test
Var
 M : ${type}
 i,j : Entier
Début
 i ← ${start}
 j ← ${left}
 M[i+1,j] ← 9
 M[i,j+2] ← M[i+1,j] + 2
 Écrire(M[i,j+2])
Fin`);
    const source = school
      ? split.source
      : `Algorithme Test
Var
 M : ${type}
 i,j : Entier
` + split.source.slice(split.source.indexOf("Début"));
    const { history, last, output } = await record({
      source,
      input: "",
      ...(school ? { declarations: split.rows } : {}),
    });
    expect(last).toMatchObject({ kind: "done" });
    expect(output).toBe("11\n");
    const selected = structures(
      history.moments[4]!.frames[0]!,
      history.moments[3]!.frames[0]!,
    )[0]!;
    const grid = matrix(selected)!;
    expect(grid.rows.values).toEqual([String(start), String(start + 1)]);
    expect(grid.columns.values).toEqual([
      String(left),
      String(left + 1),
      String(left + 2),
    ]);
    expect(grid.cells.map((line) => line.map((c) => c.value))).toEqual([
      ["—", "—", "11"],
      ["9", "—", "—"],
    ]);
    expect(grid.cells[0]![2]).toMatchObject({ access: "write", changed: true });
    expect(grid.cells[1]![0]).toMatchObject({ access: "read", changed: false });
    expect(focusKey(selected)).toBe(start + "," + (left + 2));
  },
);
it("pages each matrix axis independently and follows writes far from the origin", async () => {
  const { history, last } = await record({
    input: "",
    source: `Algorithme Test
Var M : Tableau[1..60,1..90] de Entier
Début
 M[59,89] ← 3
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  const m = structures(history.current!.frames[0]!)[0]!;
  const auto = matrix(m)!;
  expect(auto.rows.values).toContain("59");
  expect(auto.columns.values).toContain("89");
  expect(auto.cells.flat().find((c) => c.key === "59,89")!.value).toBe("3");
  const moved = matrix(m, 0n, 0n)!;
  expect(moved.cells.flat()).toHaveLength(48);
  expect(moved.cells[0]![0]!.key).toBe("1,1");
  expect(matrix(m, 0n)!.columns.current).toBe(auto.columns.current);
});

it.each([true, false])(
  "renders all declared fields, follows copies and preserves older records (school %s)",
  async (school) => {
    const source = `Algorithme Test
Type
 Produit = Enregistrement
  Nom : Chaine
  Stock : Entier
 Fin Enregistrement
Var
 p,q : Produit
Début
 p.Stock ← 4
 p.Nom ← "Cahier"
 q ← p
 q.Stock ← q.Stock - 1
 Écrire(p.Stock,q.Stock)
Fin`;
    const split = splitDeclarations(source);
    const { history, last, output } = await record({
      input: "",
      ...(school
        ? { source: split.source, declarations: split.rows }
        : { source }),
    });
    expect(last).toMatchObject({ kind: "done" });
    expect(output).toBe("4 3\n");
    const at = (i: number) =>
      structures(
        history.moments[i]!.frames[0]!,
        history.moments[i - 1]?.frames[0],
      );
    expect(fields(at(0)[0]!).map((v) => [v.name, v.item.value])).toEqual([
      ["Nom", "—"],
      ["Stock", "—"],
    ]);
    expect(fields(at(1)[0]!)[1]!.item).toMatchObject({
      value: "4",
      access: "write",
    });
    expect(follow(at(3))!.root.name).toBe("q");
    expect(follow(at(3), "p")!.root.access).toBe("read");
    expect(fields(follow(at(4))!)[1]!.item).toMatchObject({
      value: "3",
      old: "4",
      changed: true,
      access: "both",
    });
    expect(fields(at(4)[0]!)[1]!.item.value).toBe("4");
    history.seek(3);
    expect(fields(at(3)[1]!)[1]!.item.value).toBe("4");
  },
);
it("navigates arrays of records with a nested array and follows the innermost write", async () => {
  const { last, history } = await record({
    source: `Algorithme Test
Types
 Notes = Tableau[1..2] de Entier
 Eleve = Structure
  Nom: Chaine
  Resultats: Notes
 Fin Structure
 Classe = Tableau[1..3] de Eleve
Var C : Classe
Début
 C[2].Nom ← "Nour"
 C[2].Resultats[1] ← 15
 Écrire(C[2].Nom,C[2].Resultats[1])
Fin`,
    input: "",
  });
  expect(last).toMatchObject({ kind: "done" });
  const items = structures(history.moments[2]!.frames[0]!);
  expect(items.map((s) => s.root.name)).toEqual([
    "C",
    "C[2]",
    "C[2].Resultats",
  ]);
  expect(follow(items)?.root.name).toBe("C[2].Resultats");
  expect(slot(items[0]!, "2").cell).toBe(items[1]!.root);
  expect(fields(items[1]!)[1]!.item.cell).toBe(items[2]!.root);
  expect(slot(items[2]!, "1")).toMatchObject({ value: "15", access: "write" });
});

it.each(["swap", "grid", "report"] as const)(
  "runs the %s example with matching diagrams in both editions",
  async (key) => {
    const { source, input } = structureExamples[key];
    const v1 = splitDeclarations(source);
    expect(v1.rows.length).toBeGreaterThan(0);
    const expected = { swap: "9 7\n", grid: "15\n", report: "14 15\n" };
    for (const request of [
      { source: v1.source, declarations: v1.rows, input },
      { source, input },
    ]) {
      const { history, last, output } = await record(request);
      expect(last).toMatchObject({ kind: "done" });
      expect(output).toBe(expected[key]);
      const frames = history.moments.map((p, i) =>
        structures(p.frames[0]!, history.moments[i - 1]?.frames[0]),
      );
      if (key === "grid") {
        const grid = matrix(frames.at(-1)![0]!)!;
        expect(
          grid.cells
            .flat()
            .map((c) => c.value)
            .join(""),
        ).toBe("123456789");
        expect(
          frames
            .filter((f) => f[0]!.root.access === "read")
            .map((f) => focusKey(f[0]!)),
        ).toEqual(["0,0", "1,1", "2,2"]);
      } else if (key === "swap") {
        const swap = frames.find((f) => f[0]!.root.access === "both")![0]!;
        expect(slot(swap, "0")).toMatchObject({
          old: "7",
          value: "9",
          access: "write",
        });
        expect(slot(swap, "4").access).toBe("read");
      } else {
        const final = frames.at(-1)!;
        expect(fields(follow(final, "T[0]")!)[1]!.item.value).toBe("14");
        expect(fields(follow(final, "copie")!)[1]!.item.value).toBe("15");
      }
    }
  },
);

it("preserves dynamic allocation bounds and only records real reads", async () => {
  const { history, last, output } = await record({
    input: "",
    source: `Algorithme Test
Var p : ^Tableau de Entier
Début
 Allouer(p, 5)
 p^[4] ← 7
 Écrire(Vrai OU p^[3] = 1)
 Écrire(p^[4])
 Libérer(p)
Fin`,
  });
  expect(last).toMatchObject({ kind: "done" });
  expect(output).toBe("Vrai\n7\n");
  const views = history.moments.map((m) => structures(m.frames[0]!));
  expect(views[0]).toHaveLength(0);
  expect(vector(views[1]![0]!)!.indices.values).toEqual([
    "1",
    "2",
    "3",
    "4",
    "5",
  ]);
  expect(slot(views[2]![0]!, "4").access).toBe("write");
  expect(focusKey(views[3]![0]!)).toBeUndefined();
  expect(slot(views[4]![0]!, "4").access).toBe("read");
  expect(views[5]).toHaveLength(0);
});
it.each(["swap", "grid", "report"] as const)(
  "keeps grading and output unchanged while inspecting %s",
  async (key) => {
    const request = { ...structureExamples[key], trace: true } as const;
    const normal = await record(request, false),
      debugged = await record(request);
    expect(normal.last).toMatchObject({
      kind: "done",
      summary: expect.any(Object),
    });
    expect(debugged.last).toEqual(normal.last);
    expect(debugged.output).toBe(normal.output);
  },
);
it("keeps the final touched record visible in a large collection", async () => {
  const { last, history } = await record({
    source: `Algorithme Test
Type
 Fiche = Enregistrement
  n : Entier
 Fin Enregistrement
 Ensemble = Tableau [1..75] de Fiche
Var T : Ensemble
 i : Entier
Début
 Pour i De 1 à 75 Faire
 T[i].n ← i
 FinPour
 Écrire(T[75].n)
Fin`,
    input: "",
  });
  expect(last.kind).toBe("done");
  const items = structures(history.current!.frames[0]!);
  expect(follow(items)!.root.name).toBe("T[75]");
  expect(fields(follow(items)!)[0]!.item).toMatchObject({
    value: "75",
    access: "read",
  });
});

it("keeps both operands visible when an earlier array fills the recording budget", async () => {
  const { last, history } = await record({
    input: "",
    source: `Algorithme Test
Types Tab = Tableau [1..130] de Entier
Var A,B: Tab
 i: Entier
Début
 Pour i De 1 à 130 Faire
 A[i] ← i
 FinPour
 B[129] ← A[130]
Fin`,
  });
  expect(last.kind).toBe("done");
  const items = structures(history.current!.frames[0]!);
  expect(history.current!.frames[0]!.cells.length).toBeLessThanOrEqual(128);
  expect(slot(items[0]!, "130")).toMatchObject({
    access: "read",
    value: "130",
  });
  expect(slot(items[1]!, "129")).toMatchObject({
    access: "write",
    value: "130",
  });
  expect(follow(items)!.root.name).toBe("B");
});

it("highlights the executed instruction through replay without moving breakpoints", async () => {
  const { history: h } = await record({ source: code, input: "2" });
  h.toggle(5);
  h.seek(0);
  expect(h.displayLine).toBe(4);
  h.seek(1);
  expect(h.displayLine).toBe(4);
  expect(h.atBreakpoint).toBe(true);
  h.seek(3);
  expect(h.displayLine).toBe(6);
  expect(h.current?.line).toBe(7);
  h.seek(h.moments.length - 1);
  expect(h.displayLine).toBe(5);
});

it.each([true, false])(
  "keeps copied and shared bindings separate in the trace (school %s)",
  async (school) => {
    const demo = callExamples.passing;
    const { source, rows } = splitDeclarations(demo.source);
    const req = {
      ...demo,
      ...(school ? { source, declarations: rows } : {}),
      trace: true,
    };
    const { history: h, output, last } = await record(req);
    expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
    expect(last).toEqual((await record(req, false)).last);
    const entry = h.moments.find((p) => p.depth === 2)!;
    const exit = h.moments.find((p) => p.phase === "return")!;
    expect(entry.frames[0]!.site?.start.line).toBe(school ? 5 : 7);
    expect(entry.frames[1]!.kind).toBe(school ? "main" : "global");
    expect(cell(exit, "copie")).toMatchObject({
      binding: { argument: "a", initial: "2" },
      byReference: false,
      value: "3",
    });
    expect(cell(exit, "cible")).toMatchObject({
      binding: { argument: "b", initial: "10" },
      byReference: true,
      value: "13",
    });
    expect(cell(entry, "cible")?.value).toBe("10");
    expect(cell(exit, "a", 1)?.value).toBe("2");
    expect(cell(exit, "b", 1)?.value).toBe("13");
    expect(output.trim()).toMatch(/^2\s*13$/);
    h.seek(h.moments.indexOf(exit) + 1);
    expect(h.displayLine).toBe(school ? 5 : 7);
  },
);

it("distinguishes local names, globals, parameters and the function result", async () => {
  const { history: h, last } = await record({
    source: `Algorithme Portee
Var x, total:Entier
Début
 x ← 5
 total ← 0
 Écrire(Plus(x))
Fin
Fonction Plus(n:Entier):Entier
Var x: Entier
Début
 x ← n+1
 total ← total+x
 Plus ← total
Fin`,
    input: "",
  });
  expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
  const exit = h.moments.find((p) => p.phase === "return")!;
  const { locals, result, parameters } = scopeOf(exit.frames[0]!);
  expect(parameters.map((p) => p.name)).toEqual(["n"]);
  expect(locals).toMatchObject([
    { name: "x", value: "6", shadowsGlobal: true },
  ]);
  expect(result).toMatchObject({ name: "Plus", value: "6" });
  expect(cell(exit, "x", 1)?.value).toBe("5");
  expect(cell(exit, "total", 1)?.value).toBe("6");
});

it.each([false, true])(
  "shows each recursive call and each returned value in order (school %s)",
  async (school) => {
    const req = {
      ...callExamples.recursive,
      ...(school ? { declarations: [] } : {}),
      trace: true,
    };
    const { history: h, output, last } = await record(req);
    expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
    expect(output).toBe("6\n");
    expect(last).toEqual((await record(req, false)).last);
    const steps = h.moments.map((p, i) => callStep(p, h.moments[i - 1]));
    expect(
      steps.flatMap((s) => (s.entering ? [signature(s.entering)] : [])),
    ).toEqual(["Total(3)", "Total(2)", "Total(1)", "Total(0)"]);
    expect(
      steps.flatMap((s) =>
        s.leaving ? [[s.returned, signature(s.receiver!)]] : [],
      ),
    ).toEqual([
      ["0", "Total(1)"],
      ["1", "Total(2)"],
      ["3", "Total(3)"],
      ["6", "Somme"],
    ]);
    const i = steps.findIndex((s) => s.returned === "1");
    const scene = explain(h.moments[i]!, h.moments[i - 1]);
    expect(scene.body).toContain("Total(1) = 1");
    expect(scene.body).toContain("Total(2)");
    h.seek(i);
    expect(h.displayLine).toBe(11);
    h.seek(i - 2);
    expect(h.displayLine).toBe(9);
  },
);
it("resumes the caller between sibling calls at the same depth", async () => {
  const { history: h, output } = await record({
    source: callExamples.recursive.source.replace(
      "Total(3)",
      "Total(0) + Total(1)",
    ),
    input: "",
  });
  expect(output).toBe("1\n");
  const jump = h.moments
    .map((p, i) => callStep(p, h.moments[i - 1]))
    .find((s) => s.entering && s.leaving)!;
  expect(signature(jump.leaving!)).toBe("Total(0)");
  expect(signature(jump.entering!)).toBe("Total(1)");
  expect(jump.receiver?.name).toBe("Somme");
  expect(jump.entering!.recursion).toBeUndefined();
});

it("bounds deep recursion and retains the actual depth and entry arguments", async () => {
  const { history: h, output } = await record({
    source: callExamples.recursive.source.replace("Total(3)", "Total(19)"),
    input: "",
  });
  const base = h.moments.find((p) => p.phase === "return")!;
  expect(base.frames).toHaveLength(16);
  expect(base.truncated).toBe(true);
  expect(base.depth).toBe(21);
  expect(base.frames[0]?.recursion).toBe(19);
  expect(signature(base.frames.at(-1)!)).toBe("Total(15)");
  expect(output).toBe("190\n");
});
it("escapes argument text in the entry and return diagrams", async () => {
  const { history: h } = await record({
    source: `Algorithme Salut
Début
 Écrire(Echo("<demo>"))
Fin
Fonction Echo(s:Chaine):Chaine
Début
 Retourner s
Fin`,
    input: "",
  });
  expect(h.moments[0]?.hasRoutines).toBe(true);
  for (const [i, p] of h.moments.entries()) {
    if (!i) continue;
    const body = explain(p, h.moments[i - 1]).body;
    expect(body).toContain("&lt;demo&gt;");
    expect(body).not.toContain("<demo>");
  }
});

it("records one allocated cell for two aliases and snapshots both sides of release", async () => {
  const req = {
    source: `Algorithme Partage
Var p,q : ^Entier
Début
 Allouer(p)
 p^ ← 7
 q ← p
 q^ ← 9
 Libérer(q)
Fin`,
    input: "",
    trace: true,
  };
  const { history: h, last } = await record(req);
  expect(last).toMatchObject({ kind: "done" });
  expect(last).toEqual((await record(req, false)).last);
  expect(h.moments[0]!.heap?.roots.map((r) => r.to)).toEqual([null, null]);
  expect(h.moments[1]!.heap?.event).toEqual({
    kind: "allocate",
    target: "p",
    id: 1,
  });
  const alias = h.moments[3]!.heap!;
  expect(alias.roots.map((r) => r.to)).toEqual([1, 1]);
  expect(alias.nodes).toMatchObject([{ id: 1, data: [{ value: "7" }] }]);
  expect(h.moments[4]!.heap!.nodes[0]!.data[0]!.value).toBe("9");
  expect(h.current!.heap).toMatchObject({
    live: 0,
    event: { kind: "release", target: "q", id: 1 },
    nodes: [],
    roots: [
      { name: "p", to: 1, released: true },
      { name: "q", to: null },
    ],
  });
  expect(h.displayLine).toBe(8);
  expect(JSON.parse(JSON.stringify(h.current!.heap))).toEqual(h.current!.heap);
});

it.each([false, true])(
  "follows insertion, bypass and release with editor coordinates (school %s)",
  async (school) => {
    const demo = heapExamples.links;
    const { source, rows } = splitDeclarations(demo.source);
    const req = school ? { source, declarations: rows, input: "" } : demo;
    const { history: h, last, output } = await record(req);
    expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
    expect(output).toBe("25\n");
    const path = (i: number) => {
      const heap = h.moments[i]!.heap!;
      const first = views(heap)[0]!;
      if (first.kind === "memory") throw Error("Expected a list");
      return followChain(heap, first.root, first.field);
    };
    expect(path(0).nodes).toHaveLength(0);
    expect(path(7).nodes.map((n) => n.id)).toEqual([1, 2]);
    expect(path(8).nodes.map((n) => n.data[0]!.value)).toEqual([
      "12",
      "25",
      "37",
    ]);
    expect(path(10).nodes.map((n) => n.id)).toEqual([1, 2]);
    expect(path(8).end).toBe("nil");
    expect(h.current!.heap?.live).toBe(0);
  },
);
it("stops at a cycle even with a custom field name and a long path", async () => {
  const req = {
    source: `Algorithme Cercle
Type Maillon = Enregistrement
 x:Entier
 lien:^Maillon
Fin Enregistrement
Var debutListe,temp: ^Maillon
 i: Entier
Début
 Pour i De 1 à 12 Faire
  Allouer(temp)
  temp^.x ← i
  temp^.lien ← debutListe
  debutListe ← temp
 FinPour
 temp ← debutListe
 TantQue temp^.lien # Nil Faire
   temp ← temp^.lien
 FinTQ
 temp^.lien ← debutListe
Fin`,
    input: "",
  };
  const { history: h, last } = await record(req);
  expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
  const heap = h.current!.heap!;
  const chain = followChain(heap, heap.roots[0]!, "lien");
  expect(chain.nodes).toHaveLength(12);
  expect(chain.end).toBe("cycle");
  expect(chain.target).toBe(12);
  expect(heap.nodes).toHaveLength(12);
});

function moves(h: Timeline) {
  return h.moments.flatMap((point, i) => {
    const heap = point.heap;
    if (!heap) return [];
    const view = views(heap)[0]!;
    if (view.kind === "memory") return [];
    const op = operation(
      view,
      followChain(heap, view.root, view.field),
      h.moments[i - 1]?.heap,
    );
    return op ? [[op.kind, op.node.id, op.node.data[0]!.value]] : [];
  });
}
it.each([true, false])(
  "detects pushes and pops through a Var alias in either edition (school %s)",
  async (school) => {
    const demo = heapExamples.stack;
    const { source, rows } = splitDeclarations(demo.source);
    const req = school ? { source, declarations: rows, input: "" } : demo;
    const { history: h, last, output } = await record(req);
    expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
    expect(moves(h)).toEqual([
      ["push", 1, "4"],
      ["push", 2, "7"],
      ["pop", 2, "7"],
      ["pop", 1, "4"],
    ]);
    expect(output).toBe("7\n4\n");
    expect(h.current?.heap?.live).toBe(0);
  },
);
it("recognizes the Faculté stack lesson with repeated values", async () => {
  const { history: h, last } = await record({
    source: facPrograms.facLifo,
    input: "2\n8\n8",
  });
  expect(last).toMatchObject({ kind: "done" });
  expect(moves(h)).toEqual([
    ["push", 1, "8"],
    ["push", 2, "8"],
    ["pop", 2, "8"],
    ["pop", 1, "8"],
  ]);
});

it.each([false, true])(
  "enqueues on link, dequeues at head and clears the final tail (school %s)",
  async (school) => {
    const demo = heapExamples.queue;
    const { source, rows } = splitDeclarations(demo.source);
    const req = school ? { source, declarations: rows, input: "" } : demo;
    const { history: h, last, output } = await record(req);
    expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
    expect(moves(h)).toEqual([
      ["enqueue", 1, "4"],
      ["enqueue", 2, "7"],
      ["dequeue", 1, "4"],
      ["dequeue", 2, "7"],
    ]);
    expect(output).toBe("4\n7\n");
    expect(h.current!.heap?.roots.map((r) => r.to)).toEqual([null, null, null]);
    expect(h.current!.heap?.live).toBe(0);
  },
);
it("follows the actual printer exercise with its front and rear inside a record", async () => {
  const { history: h, last } = await record({
    source: solutions.facPrint,
    input: "5\n5\n8\n0\n0\n0",
  });
  expect(last).toMatchObject({ kind: "done" });
  expect(moves(h)).toEqual([
    ["enqueue", 1, "5"],
    ["enqueue", 2, "8"],
    ["dequeue", 1, "5"],
    ["dequeue", 2, "8"],
  ]);
});

it.each([true, false])(
  "reports only the loss of the final alias and keeps rewind clean (school %s)",
  async (school) => {
    const demo = heapExamples.lost;
    const { source, rows } = splitDeclarations(demo.source);
    const req = {
      ...(school ? { source, declarations: rows, input: "" } : demo),
      trace: true,
    };
    const { last, history: h, output } = await record(req);
    expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
    expect(last).toEqual((await record(req, false)).last);
    expect(output).toBe("12\n");
    expect(h.current!.heap).toMatchObject({ live: 1, lost: [1], lostCount: 1 });
    expect(explain(h.current!).body).toContain("@1");
    h.seek(h.moments.length - 2);
    expect(notices(h.current!.heap!)).toEqual([]);
    expect(h.current!.heap?.nodes[0]?.data[0]?.value).toBe("12");
  },
);
it("detects unreachable cycles and releases without confusing stale links with Nil", async () => {
  const source = heapExamples.links.source.split("    Allouer(milieu)")[0]!;
  const loop = await record({
    source: source + "    tete^.Suiv^.Suiv ← tete\n    tete ← Nil\nFin",
    input: "",
  });
  expect(loop.history.current?.heap?.lost).toEqual([1, 2]);
  const stale = await record({
    source:
      source +
      "    milieu ← tete^.Suiv\n    Libérer(milieu)\n    Écrire(tete^.Suiv^.Valeur)\nFin",
    input: "",
  });
  expect(stale.last.kind).toBe("diagnostic");
  const graph = stale.history.current!.heap!;
  expect(graph.nodes[0]!.links).toMatchObject([
    { name: "Suiv", to: 2, released: true },
  ]);
  expect(graph.lost).toBeUndefined();
  expect(notices(graph)[0]).toContain("@1^.Suiv → @2");
});
it("does not report leaked memory for a pointer in transit through a return", async () => {
  const { history: h, last } = await record({
    input: "",
    source: `Algorithme Transit
Var x:^Entier
Début
 x ← Creer()
 Libérer(x)
Fin
Fonction Creer():^Entier
Var local:^Entier
Début
 Allouer(local)
 Retourner local
Fin`,
  });
  expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
  expect(h.moments.some((p) => p.heap?.lost)).toBe(false);
  expect(h.current?.heap?.live).toBe(0);
});
it("bounds graph size and withholds leak claims on a partial graph", async () => {
  const { history: h, last } = await record({
    source: facPrograms.facHead.replace(
      "  TantQue Tete # Nil Faire",
      "  Tete ← Tete^.Suiv\n  TantQue Tete # Nil Faire",
    ),
    input: "67\n" + "5\n".repeat(67),
  });
  expect(last).toMatchObject({ kind: "done" });
  const truncated = h.moments.find((p) => p.heap?.partial)!;
  expect(truncated.heap!.nodes.length).toBeLessThanOrEqual(64);
  expect(truncated.heap?.lost).toBeUndefined();
  expect(h.current?.heap?.lost).toEqual([67]);
});

it.each([true, false])(
  "shows allocation and release diagrams for the shared address demo (school %s)",
  async (school) => {
    const demo = heapExamples.alias;
    const { source, rows } = splitDeclarations(demo.source);
    const {
      history: h,
      last,
      output,
    } = await record(school ? { source, declarations: rows, input: "" } : demo);
    expect(last).toMatchObject({ kind: "done" });
    expect(output).toBe("9\n");
    expect(explain(h.moments[1]!).body).toContain("@1");
    const release = h.moments[6]!;
    expect(release.heap?.event?.kind).toBe("release");
    expect(notices(release.heap!)[0]).toContain("p → @1");
    expect(notices(h.current!.heap!)).toHaveLength(0);
  },
);

it("keeps an address reachable through a saved record until the file is replaced", async () => {
  const {
    history: h,
    last,
    output,
  } = await record({
    source: `Algorithme Archive
Type Fiche = Enregistrement
 ptr : ^Entier
Fin Enregistrement
Var
 info : Fiche
 f: Fichier de Fiche
Début
 Allouer(info.ptr)
 info.ptr^ ← 8
 Ouvrir("archive",f,"wb")
 Écrire(f,info)
 Fermer(f)
 info.ptr ← Nil
 Ouvrir("archive",f,"rb")
 Lire(f,info)
 Écrire(info.ptr^)
 Fermer(f)
 info.ptr ← Nil
 Ouvrir("archive",f,"wb")
 Fermer(f)
Fin`,
    input: "",
  });
  expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
  expect(output).toBe("8\n");
  expect(
    h.moments.filter((m) => m.prompt?.kind === "write").map((m) => m.line),
  ).toEqual([17]);
  expect(h.moments[6]!.heap?.lost).toBeUndefined();
  expect(h.current?.heap?.lost).toEqual([1]);
});
it("includes an allocated routine input at its first stop", async () => {
  const { history: h, last } = await record({
    source: `Procédure Maj(p: ^Entier)
Début
 p^ ← 7
Fin`,
    routine: { name: "Maj", args: [{ shape: [], cells: ["2"] }] },
    input: "",
  });
  expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
  expect(h.moments[0]?.heap?.live).toBe(1);
  expect(h.current?.heap?.nodes[0]?.data[0]?.value).toBe("7");
});

it.each([false, true])(
  "asks before executing and grades the exact replay visit (school %s)",
  async (school) => {
    const { source, rows } = splitDeclarations(
      code.replace("Var i,s:", "Var\n i, s :"),
    );
    const { history: h } = await record(
      school
        ? { source, declarations: rows, input: "2" }
        : { source: code, input: "2" },
    );
    const m = h.moments;
    expect(m[0]?.prompt).toBeUndefined();
    expect(m[1]?.prompt).toEqual({ kind: "loop" });
    expect(m[2]?.prompt).toEqual({ kind: "assign", target: "s" });
    expect(choices(m, 2)).not.toContain("3");
    expect(assess(m, { index: 2, guess: "3" }, 3)).toMatchObject({
      correct: true,
      actual: "3",
    });
    expect(assess(m, { index: 5, guess: "3" }, 6)).toMatchObject({
      correct: false,
      actual: "5",
    });
    expect(assess(m, { index: 6, guess: "5" }, 7)).toMatchObject({
      correct: true,
    });
    expect(assess(m, { index: 7, guess: "Non" }, 8)).toMatchObject({
      correct: true,
    });
    expect(m.at(-1)?.prompt).toBeUndefined();
  },
);
it("waits through recursion and grades the frame which asked", async () => {
  const { history: h } = await record(callExamples.recursive);
  const m = h.moments;
  expect(assess(m, { index: 0, guess: "6" }, 1)).toBe("pending");
  expect(assess(m, { index: 0, guess: "6" }, m.length - 1)).toMatchObject({
    correct: true,
  });
  const index = m.findIndex((p) => p.prompt?.kind === "return");
  expect(assess(m, { index, guess: "6" }, m.length - 2)).toMatchObject({
    correct: true,
  });
});
it("compares exact integers, decimals, booleans and literal output without running guesses", () => {
  expect(matches("9007199254740992", "9007199254740993")).toBe(false);
  expect(matches("0003,50", "3.5")).toBe(true);
  expect(matches("2e3", "2000")).toBe(true);
  expect(matches("Vrai", "Faux")).toBe(false);
  expect(matches("true", "Vrai")).toBe(true);
  expect(matches("012", "12", true)).toBe(false);
  expect(matches("1+2", "3")).toBe(false);
  expect(matches(" chat ", '" chat "')).toBe(true);
});

it.each([false, true])(
  "traces a failed swap to the prior write using visible code lines (school %s)",
  async (school) => {
    const demo = reasoningExamples.swapGuess;
    const split = splitDeclarations(demo.source);
    const { history: h } = await record(
      school
        ? { source: split.source, declarations: split.rows, input: "" }
        : demo,
    );
    const m = h.moments;
    expect(choices(m, 3)).toContain("5");
    const answer = assess(m, { index: 3, guess: "5" }, 4) as Answer;
    expect(answer).toMatchObject({ correct: false, actual: "8" });
    const note = feedback(m, answer);
    expect(note.review).toBe(3);
    expect(note.text).toContain(school ? "5 replaced" : "7 replaced");
    expect(note.text).toContain("x = 5");
    expect(feedback(m, { ...answer, guess: "42" }).review).toBeUndefined();
  },
);
it("explains intermediate calculations and short circuits from the real trace", async () => {
  const { history: h } = await record({
    input: "",
    source: `Algorithme Calcul
Var x:Entier
Début
 x ← 3+2*5
 Si (x=0) ET (1 Div 0 = 1) Alors
   Écrire(1)
 FinSi
Fin`,
  });
  const why = (index: number, guess: string) =>
    feedback(
      h.moments,
      assess(h.moments, { index, guess }, index + 1) as Answer,
    ).text;
  expect(why(0, "10")).toContain("intermediate");
  expect(why(1, "Yes")).toContain("Skipped");
});
it("asks about loop continuation, including the inverted Jusqu’à test", async () => {
  const { history: h } = await record({
    input: "",
    source: `Algorithme Tours
Var x:Entier
Début
 x ← 1
 Répéter
  x ← x+1
 Jusqu'à x=2
 TantQue x<3 Faire
  x ← x+1
 FinTQ
Fin`,
  });
  const m = h.moments;
  const pos = m.findIndex((p) => p.explanation?.action.kind === "until");
  const answer = assess(m, { index: pos - 1, guess: "Yes" }, pos) as Answer;
  expect(answer.correct).toBe(false);
  expect(feedback(m, answer).text).toContain("Jusqu’à");
  expect(assess(m, { index: pos, guess: "Oui" }, pos + 1)).toMatchObject({
    correct: true,
  });
  expect(
    assess(m, { index: m.length - 2, guess: "Non" }, m.length - 1),
  ).toMatchObject({ correct: true });
});
it("leaves overly long output and unrelated steps unscored", async () => {
  const { history: h } = await record({
    input: "",
    source: 'Algorithme Texte\nDébut\n Écrire("' + "a".repeat(170) + '")\nFin',
  });
  expect(assess(h.moments, { index: 0, guess: "a" }, 1)).toBe("unavailable");
});

async function trial(req: RunRequest) {
  const { history, output, last } = await record(req);
  if (last.kind === "output" || last.kind === "step")
    throw Error("missing end");
  return { history, output, result: last };
}
it.each([false, true])(
  "compares the stalled and repaired search by step and by loop visit (school %s)",
  async (school) => {
    const demo = reasoningExamples.searchGuess;
    const split = splitDeclarations(demo.source);
    const req = school
      ? { source: split.source, declarations: split.rows, input: "1" }
      : demo;
    const left = await trial(req);
    const right = await trial({
      ...req,
      source: req.source.replace("gauche ← milieu", "gauche ← milieu + 1"),
    });
    expect(left.result, JSON.stringify(left.result)).toMatchObject({
      kind: "done",
    });
    expect(left.output).toBe("0 4\n");
    expect(right.output).toBe("1 1\n");
    const all = compare(left, right);
    expect(all.a[all.first]!.line).toBe(school ? 10 : 12);
    const loop = school ? 7 : 9;
    const visits = compare(left, right, [loop, loop]);
    expect(visits.a).toHaveLength(5);
    expect(visits.b).toHaveLength(2);
    expect(visits.first).toBe(1);
    expect(values(visits.b[1]?.point).get("gauche")).toBe("1");
    expect(compare(left, left).first).toBe(-1);
  },
);
it("replays random draws consistently in both comparison workers", async () => {
  const req = {
    source:
      "Algorithme Hasard\nDébut\n Écrire(Aléa(1,100000),Aléa(1,100000))\nFin",
    input: "",
    debugSeed: 18,
  };
  const one = await trial(req),
    two = await trial(req);
  expect(one.result).toMatchObject({ kind: "done" });
  expect(one.output).toBe(two.output);
  expect(compare(one, two).first).toBe(-1);
  expect((await trial({ ...req, debugSeed: 19 })).output).not.toBe(one.output);
});
it("distinguishes a failed variant and a changed output even when memory is identical", async () => {
  const req = { source: "Algorithme Test\nDébut\n Écrire(1)\nFin", input: "" };
  const left = await trial(req);
  const right = await trial({
    ...req,
    source: req.source.replace("(1)", "(2)"),
  });
  expect(compare(left, right).first).toBe(1);
  const bad = await trial({ ...req, source: "Algorithme" });
  expect(bad.result).toMatchObject({ kind: "diagnostic" });
  expect(compare(left, bad).b).toEqual([]);
});
it("recognizes repeated visible loop state without treating it as proof of a hang", async () => {
  const { history } = await record({ source: code, input: "3" });
  const p = history.moments.find((m) => m.explanation?.action.kind === "for")!;
  const repeated = new Timeline();
  repeated.add(p, 0);
  repeated.add(p, 0);
  const rows = visits({ history: repeated, output: "", result: "limit" });
  expect(rows[1]!.repeat).toBe(0);
});
it("terminates an alternative worker on cancellation and ignores late events", async () => {
  const controller = new AbortController();
  const terminate = vi.fn();
  class WorkerMock {
    terminate = terminate;
    postMessage = vi.fn();
  }
  vi.useFakeTimers();
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Worker", WorkerMock);
  try {
    const pending = trace({ source: code, input: "1" }, controller.signal);
    controller.abort();
    expect((await pending).result).toBe("cancelled");
    expect(terminate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});

it.each([false, true])(
  "can repair a lost value with a temporary in the experiment (school %s)",
  async (school) => {
    const demo = reasoningExamples.swapGuess;
    const split = splitDeclarations(demo.source);
    const req = school
      ? { source: split.source, declarations: split.rows, input: "" }
      : demo;
    const original = await trial(req);
    const fixed = await trial({
      ...req,
      source: req.source
        .replace("x ← y", "tmp ← x\n    x ← y")
        .replace("y ← x", "y ← tmp"),
    });
    expect(original.output).toBe("8 8\n");
    expect(fixed.output).toBe("8 5\n");
    const write = school ? 7 : 9;
    expect(compare(original, fixed, [write, write + 1]).first).toBe(0);
  },
);

import {
  listingSource,
  traceRequest,
} from "../src/features/playground/trace-request.js";
import { catalog } from "../src/features/challenges/catalog.js";
import { routinePlan } from "../src/grading/routines.js";
import { compileRoutines } from "@algo/core";
import { explicit } from "@algo/challenge-engine";
it("replays the student's failed input without any answer or grading metadata", async () => {
  const sample = { input: "7", expected: { output: "hidden" } };
  const req = traceRequest({
    source: code,
    input: "7",
    trace: true,
    definition: { solution: "hidden" },
    exercise: { french: false, test: sample },
  });
  expect(JSON.stringify(req)).not.toContain("hidden");
  expect(req).not.toHaveProperty("trace");
  const traced = await record(req);
  expect(traced.output).toBe("8\n10\n");
  expect(traced.history.current?.phase).toBe("complete");
  expect((await record({ ...req, input: "11" })).output).toBe("12\n14\n");
});
it("preserves the routine invocation but reparses an edited call for What if", async () => {
  const source =
    "Fonction Plus(n : Entier) : Entier\nDébut\n Retourner n + 1\nFin";
  const build = compileRoutines(source, "university");
  if (!build.ok) throw Error(build.diagnostic.message);
  const contract = build.value.signatures[0]!;
  const input = "Plus(4)";
  const req = traceRequest({
    source,
    input,
    exercise: { french: true, contract, test: explicit({ input }, contract) },
  });
  for (const n of [4, 6]) {
    const replay = await record({ ...req, input: "Plus(" + n + ")" });
    expect(replay.last, JSON.stringify(replay.last)).toMatchObject({
      kind: "done",
    });
    expect(
      replay.history.moments.some((p) => p.prompt?.kind === "return"),
    ).toBe(true);
    expect(replay.history.current?.result).toBe(String(n + 1));
  }
});
it("maps routine-only submissions and the visible fixed caller to the same listing", async () => {
  const p = catalog.find((c) => c.id === "fibZero")!;
  const { driver, solution } = routinePlan(p)!;
  const req = traceRequest({ source: solution, input: p.cases[0]![0], driver });
  const replay = await record(req);
  expect(replay.last, JSON.stringify(replay.last)).toMatchObject({
    kind: "done",
  });
  const lines = listingSource(req).split("\n");
  expect(
    replay.history.moments.some((m) => m.line > solution.split("\n").length),
  ).toBe(true);
  expect(replay.history.moments.some((m) => m.depth > 1)).toBe(true);
  expect(replay.history.moments.every((m) => !!lines[m.line - 1]?.trim())).toBe(
    true,
  );
});

import { drillFor } from "../src/features/profile/drills.js";
import {
  skills,
  promptId,
  predictionSkill,
} from "../src/features/playground/revision.js";
it.each(skills)(
  "starts the %s drill at a gradable question in both editions",
  async (skill) => {
    for (const school of [true, false]) {
      let previous: string | undefined;
      for (const alternate of [false, true]) {
        const {
          line,
          topic,
          request,
          alternate: chosen,
        } = drillFor(skill, school, previous);
        expect(chosen).toBe(alternate);
        const id = promptId(request.source.split("\n")[line - 1]!);
        expect(id).not.toBe(previous);
        previous = id;
        expect(topic).toBeDefined();
        const { history: h, last } = await record(request);
        expect(last, JSON.stringify(last)).toMatchObject({ kind: "done" });
        const index = h.moments.findIndex((p) => p.line === line && p.prompt);
        expect(index, JSON.stringify({ line, request })).toBeGreaterThanOrEqual(
          0,
        );
        const answer = assess(h.moments, { index, guess: "?" }, index + 1);
        if (typeof answer === "string") throw Error(answer);
        expect(predictionSkill(h.moments, answer)).toBe(skill);
      }
    }
  },
);
