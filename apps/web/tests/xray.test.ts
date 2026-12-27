import { it, expect, vi } from "vitest";
import {
  compile,
  run,
  splitDeclarations,
  type DebugSnapshot,
} from "@algo/core";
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
