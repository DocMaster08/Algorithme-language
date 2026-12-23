import {
  assembleDeclarations,
  compile,
  compileRoutines,
  run,
  splitDeclarations,
  type Edition,
  type InterpreterIO,
  type InvocationResult,
  type Result,
  type RoutineInfo,
  type RoutineLibrary,
  type Snapshot,
} from "@algo/core";
import {
  Evidence,
  assessMethods,
  normalizeOutput,
  requirements,
  type Summary,
} from "@algo/grading";
import { paste } from "@algo/testing";
import { explicit, generated, type TestInput } from "./inputs.js";
import {
  challengeSchema,
  MAX_JSON_BYTES,
  type Definition,
  type Expectation,
} from "./schema.js";
export * from "./schema.js";
export { explicit, type TestInput } from "./inputs.js";

export interface PreparedChallenge {
  usedRoutines?: string[];
  definition: Definition;
  edition: Edition;
  contract?: RoutineInfo;
  starter: string;
  tests: (TestInput & { expected: Expectation })[];
}
/** Names of routines whose execution contributed to an observed result. */
export function usedRoutines(runs: readonly Summary[]) {
  return [
    ...new Set(
      runs.flatMap((run) =>
        run.used
          .filter((name) => /^(fn|proc):/.test(name))
          .map((name) => name.slice(name.indexOf(":") + 1)),
      ),
    ),
  ];
}
function snapshot(s: Snapshot) {
  if (s.entries.length === 1 && s.entries[0]!.index === "")
    return s.entries[0]!.value;
  return Object.fromEntries(s.entries.map((e) => [e.index, e.value]));
}
// Keep path maps for sparse outputs. For complete structured literals use
// the declared type, even if the solution produced a different shape.
async function expectedValues(
  library: RoutineLibrary,
  contract: RoutineInfo,
  expected: Expectation,
  input: TestInput,
): Promise<Expectation> {
  type Value = NonNullable<Expectation["returns"]>;
  async function expand(value: Value, name?: string): Promise<Value> {
    const output = library.sampleOutput(contract.name, name);
    const p = output.parameter;
    if (typeof value !== "string") {
      // Earlier prompts requested one path per cell. Accept those paths
      // for lists too, keeping node numbering one-based and unambiguous.
      if (p.list) {
        if (!Object.keys(value).length) return "nil";
        const nodes = new Map<string, string>();
        for (const [key, item] of Object.entries(value)) {
          const path = key.replace(
            /^(?:#?([1-9]\d*)|\[([1-9]\d*)\])(?=\.|$)/,
            "#$1$2",
          );
          if (nodes.has(path)) throw Error("Duplicate list path " + path + ".");
          nodes.set(path, item);
        }
        if (!nodes.has("end")) nodes.set("end", "nil");
        return Object.fromEntries(nodes);
      }
      return value;
    }
    if (!p.pointer && !p.members && !p.bounds.length) return value;
    try {
      return snapshot(await output.snapshot(paste(p, value)));
    } catch (error) {
      throw Error(
        "Expected " +
          (name ?? "return value") +
          " (" +
          p.type +
          ") · " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  }
  const result = { ...expected };
  if (expected.returns !== undefined)
    result.returns = await expand(expected.returns);
  if (expected.changes) {
    const changes = [];
    for (const [name, value] of Object.entries(expected.changes))
      changes.push([name, await expand(value, name)]);
    result.changes = Object.fromEntries(changes);
  }
  if (expected.files) {
    const files = [];
    for (const [path, value] of Object.entries(expected.files)) {
      const index = input.invocation!.args.findIndex(
        (a) => a.file?.path === path,
      );
      const parameter = contract.parameters[index];
      files.push([
        path,
        parameter ? await expand(value, parameter.name) : value,
      ]);
    }
    result.files = Object.fromEntries(files);
  }
  return result;
}

function outcome(
  output: string,
  result?: InvocationResult,
  contract?: RoutineInfo,
  actual?: RoutineInfo,
): Expectation {
  const changes = [],
    files = [];
  for (const change of result?.changes ?? []) {
    if (change.file) {
      files.push([change.name, snapshot(change.after)]);
      continue;
    }
    const index = actual!.parameters.findIndex((p) => p.name === change.name);
    const p = contract!.parameters[index]!;
    // Grade the durable contents of files, not a particular handle cursor.
    if (!p.file) changes.push([p.name, snapshot(change.after)]);
  }
  return {
    output: normalizeOutput(output),
    ...(result?.returned ? { returns: snapshot(result.returned) } : {}),
    ...(changes.length ? { changes: Object.fromEntries(changes) } : {}),
    ...(files.length ? { files: Object.fromEntries(files) } : {}),
  };
}
function sorted(_key: string, v: unknown): unknown {
  return v && typeof v === "object" && !Array.isArray(v)
    ? Object.fromEntries(
        Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
      )
    : v;
}
export function formatOutcome(value: Expectation) {
  const { output, ...rest } = value;
  const normalized = normalizeOutput(output ?? "");
  if (!Object.keys(rest).length) return normalized;
  return JSON.stringify(
    { ...rest, ...(normalized ? { output: normalized } : {}) },
    sorted,
    2,
  );
}
export function matches(expected: Expectation, actual: Expectation) {
  return (
    JSON.stringify(
      { ...expected, output: normalizeOutput(expected.output ?? "") },
      sorted,
    ) ===
    JSON.stringify(
      { ...actual, output: normalizeOutput(actual.output ?? "") },
      sorted,
    )
  );
}

function signature(r: RoutineInfo) {
  return JSON.stringify([
    r.returns ?? null,
    r.parameters.map(({ name, ...rest }) => rest),
  ]);
}
function requireResult<T>(r: Result<T>): T {
  if (!r.ok)
    throw Error(
      "Line " + r.diagnostic.span.start.line + " · " + r.diagnostic.message,
    );
  return r.value;
}
type Evaluation = { actual: Expectation; summary: Summary };
/** Execute in a time-limited worker when source is supplied by a user. */
export async function evaluate(
  source: string,
  edition: Edition,
  test: TestInput,
  contract?: RoutineInfo,
  libraries: readonly string[] = [],
): Promise<Result<Evaluation>> {
  const lines = test.input.split(/\r\n|\r|\n/);
  if (contract) lines.shift();
  if (lines.at(-1) === "") lines.pop();
  let output = "",
    i = 0;
  const observer = new Evidence();
  const io: InterpreterIO = {
    observer,
    readLine: async () => lines[i++],
    writeLine(line) {
      if (output.length + line.length >= 100000)
        throw Error("Output is too large.");
      output += line + "\n";
    },
  };
  if (contract) {
    const compiled = compileRoutines(source, edition, libraries);
    if (!compiled.ok) return compiled;
    const actual = compiled.value.signatures.find(
      (s) => s.name.toLowerCase() === contract.name.toLowerCase(),
    );
    if (!actual || signature(actual) !== signature(contract))
      throw Error(
        "Keep the signature of " +
          contract.name +
          ", including parameter types, order, Var and return type.",
      );
    const request = test.invocation ?? explicit(test, contract).invocation!;
    const called = await compiled.value.invoke(
      { ...request, name: actual.name },
      io,
    );
    if (!called.ok) return called;
    return {
      ok: true,
      value: {
        actual: outcome(output, called.value, contract, actual),
        summary: observer.summary(),
      },
    };
  }
  const compiled = compile(source, edition, libraries);
  if (!compiled.ok) return compiled;
  const result = await run(compiled.value.program, io);
  if (!result.ok) return result;
  return {
    ok: true,
    value: { actual: outcome(output), summary: observer.summary() },
  };
}

export async function prepareChallenge(
  raw: unknown,
): Promise<PreparedChallenge> {
  if (new TextEncoder().encode(JSON.stringify(raw)).length > MAX_JSON_BYTES)
    throw Error("Challenge definition is too large.");
  const parsed = challengeSchema.safeParse(raw);
  if (!parsed.success)
    throw Error(
      parsed.error.issues
        .slice(0, 3)
        .map((issue) => issue.path.join(".") + " · " + issue.message)
        .join("\n"),
    );
  const definition = parsed.data;
  if (
    new TextEncoder().encode(JSON.stringify(definition)).length > MAX_JSON_BYTES
  )
    throw Error("Challenge exceeds the size limit after applying defaults.");
  const { track, solution, methods, cases, generation, routine } = definition;
  const edition = track === "fac" ? "university" : "school";
  let source = solution;
  if (edition === "school") {
    const split = splitDeclarations(solution, !!routine);
    const assembled = assembleDeclarations(split.source, split.rows, !!routine);
    if (assembled.issue) throw Error(assembled.issue.message);
    source = assembled.source;
  }
  let lib: RoutineLibrary | undefined,
    contract: RoutineInfo | undefined,
    starter = "";
  if (routine) {
    lib = requireResult(compileRoutines(source, edition));
    contract = lib.signatures.find((s) => s.name === routine);
    if (!contract) throw Error("Missing reference routine " + routine + ".");
    starter = lib.starter(routine);
  }
  const tests: PreparedChallenge["tests"] = [];
  const runs: Summary[] = [];
  const distinct = new Set<string>();
  let budget = 1000000;
  async function verify(test: TestInput, expect?: Expectation) {
    const n = tests.length + 1;
    const evaluation = await evaluate(source, edition, test, contract);
    if (!evaluation.ok)
      throw Error(
        (evaluation.diagnostic.phase === "runtime" ? "Case " + n + " · " : "") +
          "Line " +
          evaluation.diagnostic.span.start.line +
          " · " +
          evaluation.diagnostic.message,
      );
    const { actual, summary } = evaluation.value;
    if (summary.actions.includes("random"))
      throw Error("Reference solutions must be reproducible. Remove Aléa.");
    if (expect && !matches(expect, actual))
      throw Error(
        "Reference mismatch in case " +
          n +
          " · obtained " +
          formatOutcome(actual).slice(0, 500),
      );

    const checked = { ...test, expected: expect ?? actual };
    budget -= JSON.stringify(checked).length;
    if (budget < 0) throw Error("Reduce the size of this test suite.");
    const lines = test.input.split(/\r\n|\r|\n/);
    if (test.invocation) lines.shift();
    if (lines.at(-1) === "") lines.pop();
    distinct.add(JSON.stringify([lines, test.invocation], sorted));
    tests.push(checked);
    runs.push(summary);
  }
  for (const c of cases) {
    let test: TestInput, expected: Expectation;
    try {
      test = explicit(c, contract);
      expected =
        lib && contract
          ? await expectedValues(lib, contract, c.expect, test)
          : c.expect;
    } catch (error) {
      throw Error(
        "Case " +
          (tests.length + 1) +
          " · " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
    await verify(test, expected);
  }
  if (generation)
    for (const test of generated(generation, contract)) await verify(test);
  if (distinct.size < 3)
    throw Error("Supply at least three distinct test inputs.");
  if (
    !tests.some(
      ({ expected: e }) =>
        e.output || e.returns !== undefined || e.changes || e.files,
    )
  )
    throw Error("No observable result across the test suite.");
  const checks = assessMethods(requirements(methods), runs);
  if (checks.includes(false))
    throw Error(
      "Reference solution or test coverage fails: " +
        methods.filter((_, i) => !checks[i]).join(", "),
    );
  return {
    definition,
    edition,
    starter,
    usedRoutines: usedRoutines(runs),
    tests,
    ...(contract ? { contract } : {}),
  };
}

/** The web runner streams individual trials for feedback and cancellation.
 * Other consumers can run the very same checks as one local assessment. */
export async function grade(challenge: PreparedChallenge, source: string) {
  const runs: Summary[] = [],
    cases: boolean[] = [];
  for (const test of challenge.tests) {
    const { actual, summary } = requireResult(
      await evaluate(source, challenge.edition, test, challenge.contract),
    );
    cases.push(matches(test.expected, actual));
    runs.push(summary);
  }
  const methods = assessMethods(
    requirements(challenge.definition.methods),
    runs,
  );
  return {
    passed: cases.every(Boolean) && methods.every(Boolean),
    cases,
    methods,
  };
}
