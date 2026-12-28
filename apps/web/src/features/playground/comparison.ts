import type { RunRequest, RunResult } from "../../execution/protocol.js";
import { startExecution } from "../../execution/runner.js";
import { Timeline, instructionLine, type Moment } from "./timeline.js";

export type Trial = {
  history: Timeline;
  output: string;
  result: RunResult | "limit" | "cancelled";
};
// Each trial owns its worker, virtual files and history. Never advance the
// learner's paused interpreter to collect an alternative execution.
export function trace(
  request: RunRequest,
  signal: AbortSignal,
): Promise<Trial> {
  return new Promise((resolve) => {
    const history = new Timeline();
    let output = "",
      stop: (() => void) | undefined,
      ended = false;
    const finish = (result: Trial["result"]) => {
      if (ended) return;
      ended = true;
      signal.removeEventListener("abort", cancel);
      stop?.();
      resolve({ history, output, result });
    };
    const cancel = () => finish("cancelled");
    if (signal.aborted) return cancel();
    signal.addEventListener("abort", cancel, { once: true });
    try {
      stop = startExecution(request, {
        onOutput: (chunk) => {
          output += chunk;
        },
        onStep(point, next) {
          if (!history.add(point, output.length)) return finish("limit");
          if (point.phase !== "complete") next();
        },
        onFinish: finish,
      });
    } catch {
      finish({
        kind: "error",
        message: "The playground could not run this program.",
      });
    }
  });
}

export interface Visit {
  point: Moment;
  index: number;
  line: number;
  repeat?: number;
}
export function values(p?: Moment) {
  const map = new Map<string, string>();
  if (!p) return map;
  const seen = new Set<string>();
  for (const [i, f] of p.frames.entries()) {
    const prefix = p.depth === 1 ? "" : p.depth - i + " · " + f.name + " · ";
    for (const c of f.cells) {
      const key = prefix + c.name;
      if (seen.has(key)) continue;
      seen.add(key);
      map.set(key, c.value + (c.state === "released" ? " †" : ""));
    }
  }
  return map;
}
// Compare the observed states, excluding source spans and the spelling of
// expressions. A changed expression may still produce the same outcome.
function state(p: Moment) {
  return JSON.stringify([
    p.depth,
    p.frames.map((f) => [
      f.name,
      f.cells.map((c) => [c.name, c.type, c.state, c.value]),
    ]),
    p.heap?.nodes,
    p.inputs,
    p.result,
  ]);
}
export function visits(trial: Trial, filter?: number): Visit[] {
  const rows: Visit[] = [];
  const last = new Map<string, { state: string; index: number }>();
  trial.history.moments.forEach((point, index) => {
    const executed = instructionLine(point);
    const line = executed ?? point.line;
    if (
      filter !== undefined &&
      ((!point.explanation && !point.executedLine) || executed !== filter)
    )
      return;
    const entry: Visit = { point, index, line };
    const action = point.explanation?.action;
    if (
      !point.truncated &&
      !point.heap?.partial &&
      action &&
      ["for", "while", "until"].includes(action.kind)
    ) {
      const key = point.frames[0]!.id + "/" + line;
      const value = state(point);
      const prev = last.get(key);
      if (prev?.state === value) entry.repeat = prev.index;
      last.set(key, { state: value, index });
    }
    rows.push(entry);
  });
  return rows;
}
function decision(p: Moment) {
  const a = p.explanation?.action;
  if (!a) return;
  if ("enter" in a) return a.enter;
  if ("answer" in a) return a.answer;
  if (a.kind === "select") return a.match;
}
export function compare(left: Trial, right: Trial, lines?: [number, number]) {
  const a = visits(left, lines?.[0]),
    b = visits(right, lines?.[1]);
  const count = Math.max(a.length, b.length);
  let first = -1;
  // Comparing just the new output avoids repeatedly scanning a growing log.
  let fromA = 0,
    fromB = 0;
  for (let i = 0; i < count; i++) {
    const l = a[i],
      r = b[i];
    if (
      !l ||
      !r ||
      (!lines && l.line !== r.line) ||
      l.point.phase !== r.point.phase ||
      decision(l.point) !== decision(r.point) ||
      state(l.point) !== state(r.point) ||
      left.output.slice(fromA, l.point.outputEnd) !==
        right.output.slice(fromB, r.point.outputEnd)
    ) {
      first = i;
      break;
    }
    fromA = l.point.outputEnd;
    fromB = r.point.outputEnd;
  }
  return { a, b, count, first };
}
