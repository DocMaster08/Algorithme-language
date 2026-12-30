import { normalizeOutput, type Summary } from "@algo/grading";
import { criteria } from "../../../grading/rubrics.js";
import type { RunRequest, RunResult } from "../../../execution/protocol.js";
import type { Answer, Attempt, FrozenTask } from "./attempt.js";
import { categories, type Group } from "./rubric.js";
import type { Question } from "./generate.js";

export type Trial = { output: string; result: RunResult };
export type Execute = (
  request: RunRequest,
  signal: AbortSignal,
) => Promise<Trial>;
export type Part = {
  group: Group;
  max: number;
  passed: number;
  count: number;
  earned: number;
};
export type Failure = {
  index: number;
  actual: string;
  error?: "timeout" | "output" | Extract<RunResult, { kind: "diagnostic" }>;
};
export type Mark = {
  earned: number;
  parts: Part[];
  methods: boolean[];
  disputed: boolean;
  failure?: Failure;
  blank: boolean;
  constant: boolean;
};
export type Report = { version: 1; total: number; marks: Mark[] };
export function requestFor(
  answer: Answer,
  task: FrozenTask,
  input: string,
  school: boolean,
): RunRequest {
  return {
    source: answer.source,
    input,
    ...(school ? { declarations: answer.declarations } : {}),
    ...(task.driver ? { driver: task.driver } : {}),
  };
}
function part(group: Group, max: number, passed: number, count: number): Part {
  if (!count) throw Error("Empty marking group");
  return { group, max, passed, count, earned: (max * passed) / count };
}
function check(signal: AbortSignal) {
  if (signal.aborted) throw new DOMException("Interrupted", "AbortError");
}
function classify(error: Extract<RunResult, { kind: "error" }>) {
  if (
    !error.unavailable &&
    error.message === "Execution stopped after 10 seconds."
  )
    return "timeout" as const;
  if (
    !error.unavailable &&
    error.message.startsWith("Output exceeded the playground's")
  )
    return "output" as const;
  // Worker load errors, missing evidence and unexpected engine faults are
  // infrastructure failures. No zero or partial paper is persisted.
  throw Error("Grading interrupted");
}

export async function markQuestion(
  q: Question,
  task: FrozenTask,
  answer: Answer,
  school: boolean,
  execute: Execute,
  signal: AbortSignal,
): Promise<Mark> {
  check(signal);
  const { tests, rubric } = task;
  const groups = task.categories ?? categories(q, tests.length);
  const rules = task.task.methods.length ? criteria("challenge", q.id) : [];
  if (
    (task.methodVersion ?? 1) !== 1 ||
    rules.length !== task.task.methods.length ||
    groups.length !== tests.length
  )
    throw Error("Unsupported marking scheme");
  const blank =
    !answer.source.trim() ||
    answer.source.replace(/\s/g, "") === task.starter.replace(/\s/g, "");
  const parts = [
    part(
      "trace",
      rubric.trace,
      Number(normalizeOutput(answer.trace) === normalizeOutput(task.trace)),
      1,
    ),
  ];
  const results = new Map<string, boolean>();
  const summaries: Summary[] = [];
  const outputs = new Set<string>();
  let failure: Failure | undefined;
  let stop = blank;
  for (const [index, [input, expected]] of tests.entries()) {
    check(signal);
    if (results.has(input)) continue;
    results.set(input, false);
    if (stop) continue;
    const { output, result } = await execute(
      { ...requestFor(answer, task, input, school), trace: true },
      signal,
    );
    check(signal);
    const actual = normalizeOutput(output);
    const failed: Failure = { index, actual: actual.slice(0, 2048) };
    if (result.kind === "done") {
      if (!result.summary) throw Error("Missing execution evidence");
      summaries.push(result.summary);
      outputs.add(actual);
      if (actual === normalizeOutput(expected)) {
        results.set(input, true);
        continue;
      }
    } else if (result.kind === "diagnostic") {
      failed.error = result;
      stop = result.diagnostic.phase !== "runtime";
    } else failed.error = classify(result);
    // Prefer a short reproducible input. Preserve the full frozen case by index.
    if (!failure || input.length < tests[failure.index]![0].length)
      failure = failed;
  }
  const constant =
    summaries.length > 0 &&
    outputs.size === 1 &&
    new Set(tests.map((test) => test[1])).size > 1 &&
    summaries.every((s) => !s.used.includes("input"));
  const methods = rules.map(
    (rule) => !constant && summaries.length > 0 && rule.pass(summaries),
  );
  const scored = rubric.groups.filter((g) => g !== "method" || rules.length);
  for (const group of scored) {
    const points = rubric.code / scored.length;
    if (group === "method")
      parts.push(
        part(group, points, methods.filter(Boolean).length, methods.length),
      );
    else {
      const inputs = [
        ...new Set(
          tests.filter((_, i) => groups[i] === group).map((test) => test[0]),
        ),
      ];
      parts.push(
        part(
          group,
          points,
          constant ? 0 : inputs.filter((input) => results.get(input)).length,
          inputs.length,
        ),
      );
    }
  }
  const earned = parts.reduce((n, p) => n + p.earned, 0);
  return {
    parts,
    earned,
    blank,
    methods,
    constant,
    disputed: !blank && !failure && !constant && methods.includes(false),
    ...(failure ? { failure } : {}),
  };
}

export async function grade(
  a: Attempt,
  execute: Execute,
  signal: AbortSignal,
  progress?: (index: number) => void,
): Promise<Report> {
  if (!a.submitted) throw Error("Cannot mark a live exam");
  if (a.result) return a.result;
  const marks: Mark[] = [];
  for (const [i, q] of a.paper.questions.entries()) {
    check(signal);
    progress?.(i);
    marks.push(
      await markQuestion(
        q,
        a.tasks[i]!,
        a.answers[i]!,
        a.paper.settings.track !== "fac",
        execute,
        signal,
      ),
    );
  }
  check(signal);
  return {
    version: 1,
    marks,
    total: Math.round(marks.reduce((n, m) => n + m.earned, 0) * 100) / 100,
  };
}
