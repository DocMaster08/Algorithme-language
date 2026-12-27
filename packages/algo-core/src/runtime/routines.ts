import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { Program } from "../frontend/ast.js";
import type { SourceSpan } from "../frontend/token.js";
import type { SymbolTable } from "../semantics/symbols/symbol-table.js";
import { typeName, type AlgoType } from "../semantics/types.js";
import { Files, type FileHandle } from "./files.js";
import { snapshotter } from "./snapshots.js";
import { Interpreter, local } from "./interpreter.js";
import { parseInput, type InterpreterIO } from "./io.js";
import { storeValue, type Value } from "./values.js";

import {
  listLayout,
  describe,
  MAX_SAMPLE_CELLS,
  type ParameterInfo,
} from "./sample-types.js";
export { MAX_SAMPLE_CELLS, type ParameterInfo } from "./sample-types.js";
export interface RoutineInfo {
  name: string;
  parameters: ParameterInfo[];
  returns?: string;
  unsupported?: string;
}
export interface ArgumentSample {
  // Scalars use [] and one value. Collections are row-major from their lower bounds.
  shape: number[];
  cells: string[];
  children?: ArgumentSample[];
  nil?: boolean;
  file?: { path: string; mode: "read" | "write" | "append" | "closed" };
}
export interface SampleOutput {
  parameter: ParameterInfo;
  snapshot(sample: ArgumentSample): Promise<Snapshot>;
}
export interface Invocation {
  name: string;
  args: ArgumentSample[];
  textFiles?: { path: string; text: string }[];
}
export interface Snapshot {
  entries: { index: string; value: string }[];
  /** Stable node identities, in traversal order, for a simple linked list. */
  chain?: number[];
  doublyLinked?: true;
}
export interface InvocationResult {
  returned?: Snapshot;
  changes: { name: string; before: Snapshot; after: Snapshot; file?: true }[];
}

function sharesStorage(type: AlgoType): boolean {
  switch (type.kind) {
    case "pointer":
    case "file":
      return true;
    case "record":
      return [...type.fields.values()].some((f) => sharesStorage(f.type));
    case "array":
      return sharesStorage(type.elementType);
    default:
      return false;
  }
}

function decode(
  root: AlgoType,
  input: ArgumentSample,
  name: string,
  span: SourceSpan,
  files: Files,
): Value {
  let remaining = MAX_SAMPLE_CELLS;
  function fail(message: string): never {
    throw new RuntimeError(message, span);
  }
  function check(
    s: ArgumentSample,
    limits: bigint[],
    label: string,
    structured = false,
  ) {
    const count = s.shape.reduce((a, b) => a * b, 1);
    if (
      s.shape.length !== limits.length ||
      s.shape.some(
        (n, i) =>
          !Number.isSafeInteger(n) ||
          n < 0 ||
          n > MAX_SAMPLE_CELLS ||
          BigInt(n) > limits[i]!,
      ) ||
      count > MAX_SAMPLE_CELLS ||
      (structured ? s.children?.length : s.cells.length) !== count
    )
      fail("Invalid dimensions for " + label + ". Check the declared bounds.");
    return count;
  }
  function decodeItem(
    s: ArgumentSample,
    i: number,
    element: AlgoType,
    label: string,
  ) {
    return read(
      element,
      element.kind === "primitive"
        ? { shape: [], cells: [s.cells[i]!] }
        : s.children![i]!,
      label,
    );
  }
  function read(type: AlgoType, s: ArgumentSample, label: string): Value {
    if (s.nil && type.kind !== "pointer") fail(label + " is not a pointer.");
    switch (type.kind) {
      case "primitive": {
        check(s, [], label);
        if (--remaining < 0)
          fail("Use at most " + MAX_SAMPLE_CELLS + " values per argument.");
        const v = parseInput(s.cells[0]!, type, span, label);
        try {
          return storeValue(v, type, span);
        } catch (e) {
          if (e instanceof RuntimeError) fail(label + " · " + e.message);
          throw e;
        }
      }
      case "record": {
        if (s.shape.length || s.children?.length !== type.fields.size)
          fail("Complete all fields of " + label + ".");
        const entries = new Map<string, Value>();
        let index = 0;
        for (const f of type.fields.values())
          entries.set(
            f.normalizedName,
            read(f.type, s.children[index++]!, label + "." + f.name),
          );
        return { kind: "composite", type, entries };
      }
      case "pointer": {
        if (s.nil) return null;
        const list = listLayout(type);
        if (!list) {
          const nested = type.target.kind === "pointer" ? s.children?.[0] : s;
          if (!nested) fail("Supply a target for " + label + ".");
          return {
            kind: "pointer",
            location: local(
              type.target,
              read(type.target, nested, label + "^"),
            ),
          };
        }
        const element = list.single?.type ?? list.record;
        const count = check(
          s,
          [BigInt(MAX_SAMPLE_CELLS)],
          label,
          element.kind !== "primitive",
        );
        let head: Value = null;
        let successor: Map<string, Value> | undefined;
        for (let i = count - 1; i >= 0; i--) {
          const item = decodeItem(s, i, element, label + "[" + (i + 1) + "]");
          const entries = new Map<string, Value>();
          if (list.single) entries.set(list.single.normalizedName, item);
          else if (typeof item === "object" && item?.kind === "composite")
            for (const [k, v] of item.entries) entries.set(k, v);
          entries.set(list.link.normalizedName, head);
          head = {
            kind: "pointer",
            location: local(list.node, {
              kind: "composite",
              type: list.node,
              entries,
            }),
          };
          if (list.previous) {
            entries.set(list.previous.normalizedName, null);
            successor?.set(list.previous.normalizedName, head);
            successor = entries;
          }
        }
        return head;
      }
      case "array": {
        const count = check(
          s,
          type.bounds?.map((b) => b.upper - b.lower + 1n) ?? [
            BigInt(MAX_SAMPLE_CELLS),
          ],
          label,
          type.elementType.kind !== "primitive",
        );
        const bounds = type.bounds ?? [{ lower: 1n, upper: BigInt(count) }];
        const entries = new Map<string, Value>();
        for (let i = 0; i < count; i++) {
          const coords =
            bounds.length === 1
              ? [i]
              : [Math.floor(i / s.shape[1]!), i % s.shape[1]!];
          const key = coords
            .map((n, j) => String(bounds[j]!.lower + BigInt(n)))
            .join(",");
          entries.set(
            key,
            decodeItem(s, i, type.elementType, label + "[" + key + "]"),
          );
        }
        return { kind: "composite", type: { ...type, bounds }, entries };
      }
      case "file": {
        const { path, mode } = s.file ?? {
          path: label + (type.elementType ? ".dat" : ".txt"),
          mode: "read",
        };
        const handle: FileHandle = { kind: "file", type };
        const records: Value[] = [];
        if (type.elementType) {
          const n = check(
            s,
            [BigInt(MAX_SAMPLE_CELLS)],
            label,
            type.elementType.kind !== "primitive",
          );
          for (let i = 0; i < n; i++)
            records.push(
              decodeItem(s, i, type.elementType, label + "[" + i + "]"),
            );
        } else check(s, [], label);
        files.seed(
          path,
          type,
          type.elementType ? "" : s.cells[0]!,
          records,
          span,
        );
        if (mode !== "closed") {
          const flag = { read: "r", append: "a", write: "w" }[mode];
          files.open(path, handle, flag + (type.elementType ? "b" : ""), span);
        }
        return handle;
      }
      case "nil":
        return null;
    }
  }
  return read(root, input, name);
}

export function prepareRoutines(
  program: Program,
  symbols: SymbolTable,
  school: boolean,
  source: string,
) {
  const routines = program.subprograms.map((sub) => {
    const fn = sub.kind === "FunctionDeclaration";
    const scope = (fn ? "function:" : "procedure:") + sub.name.normalizedName;
    const args = sub.parameters.flatMap((group) =>
      group.names.map((name) => ({
        name,
        byReference: group.byReference,
        type: symbols.lookup(scope, name.normalizedName)!.type,
      })),
    );
    const parameters = args.map((a) => ({
      name: a.name.name,
      byReference: a.byReference,
      ...describe(a.type),
    }));
    const resultType = fn
      ? symbols.lookup(scope, sub.name.normalizedName)!.type
      : undefined;
    const info: RoutineInfo = {
      name: sub.name.name,
      parameters,
      ...(resultType ? { returns: typeName(resultType) } : {}),
    };
    return { info, args, sub, resultType };
  });
  async function invoke(
    request: Invocation,
    io: InterpreterIO,
  ): Promise<InvocationResult> {
    const routine = routines.find((r) => r.info.name === request.name);
    if (!routine)
      throw new RuntimeError(
        "Select a routine declared in this editor.",
        program.span,
      );
    const { args, sub, info } = routine;
    if (info.unsupported || request.args.length !== args.length)
      throw new RuntimeError(
        info.unsupported ?? "The parameter list has changed.",
        sub.name.span,
      );
    const files = new Files();
    for (const { path, text } of request.textFiles ?? [])
      files.seed(
        path,
        { kind: "file", elementType: null },
        text,
        [],
        sub.name.span,
      );
    const capture = snapshotter(sub.name.span);
    const values = args.map((a, i) => ({
      type: a.type,
      value: decode(a.type, request.args[i]!, a.name.name, a.name.span, files),
    }));
    // Value parameters still share pointed-to storage and file handles.
    const tracked = [];
    for (const [i, a] of args.entries()) {
      if (a.byReference || sharesStorage(a.type))
        tracked.push({
          i,
          name: a.name.name,
          before: await capture.value(values[i]!.value, a.type),
        });
    }
    const original = await capture.files(files);
    const interpreter = new Interpreter(symbols, io, school, source, files);
    await interpreter.run(program, true);
    const { result, after } = await interpreter.invoke(sub.name, values);
    if (io.observer) {
      capture.observe(io.observer);
      io.observer.invoked?.(
        request.args.map((a) => (a.nil ? 0 : (a.shape[0] ?? 1))),
      );
    }
    const changes: InvocationResult["changes"] = [];
    for (const { i, name, before } of tracked) {
      const a = args[i]!;
      const current = await capture.value(after[i]!, a.type);
      if (
        a.byReference ||
        a.type.kind === "file" ||
        JSON.stringify(before) !== JSON.stringify(current)
      )
        changes.push({ name, before, after: current });
    }
    for (const [path, contents] of await capture.files(files)) {
      changes.push({
        file: true,
        name: path,
        before: original.get(path) ?? { entries: [] },
        after: contents,
      });
    }
    return {
      changes,
      ...(result === undefined
        ? {}
        : {
            returned: await capture.value(result, routine.resultType!, true),
          }),
    };
  }
  // Encode an independently supplied expectation with the same types and
  // bounds as an invocation. Never run the solution to infer its contents.
  function sampleOutput(name: string, parameter?: string): SampleOutput {
    const routine = routines.find((r) => r.info.name === name);
    const type =
      parameter === undefined
        ? routine?.resultType
        : routine?.args.find((a) => a.name.name === parameter)?.type;
    if (!routine || !type)
      throw Error("Unknown routine output " + (parameter ?? name) + ".");
    const span = routine.sub.name.span;
    const label = parameter ?? name;
    return {
      parameter: { name: label, byReference: false, ...describe(type) },
      async snapshot(sample) {
        const capture = snapshotter(span);
        const files = new Files();
        const value = decode(type, sample, label, span, files);
        if (type.kind === "file")
          return (await capture.files(files)).values().next().value!;
        return capture.value(value, type);
      },
    };
  }
  return { signatures: routines.map((r) => r.info), invoke, sampleOutput };
}
