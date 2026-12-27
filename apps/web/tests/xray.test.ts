import { it, expect, vi } from "vitest";
import {
  compile,
  run,
  splitDeclarations,
  type DebugSnapshot,
} from "@algo/core";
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
