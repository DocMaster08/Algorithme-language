import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { Program } from "../frontend/ast.js";
import type { SourceSpan } from "../frontend/token.js";
import type { SymbolTable } from "../semantics/symbols/symbol-table.js";
import {
  typeName,
  type AlgoType,
  type PrimitiveTypeName,
} from "../semantics/types.js";
import { Interpreter } from "./interpreter.js";
import { formatOutput, parseInput, type InterpreterIO } from "./io.js";
import { isComposite, storeValue, type Value } from "./values.js";

export const MAX_SAMPLE_CELLS = 4096;
export interface ParameterInfo {
  name: string;
  byReference: boolean;
  type: string;
  primitive?: PrimitiveTypeName;
  unsigned?: boolean;
  maxLength?: number;
  bounds: { lower: string; upper: string }[];
}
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
}
export interface Invocation {
  name: string;
  args: ArgumentSample[];
}
export interface Snapshot {
  entries: { index: string; value: string }[];
}
export interface InvocationResult {
  returned?: Snapshot;
  changes: { name: string; before: Snapshot; after: Snapshot }[];
}

function describe(type: AlgoType): Omit<ParameterInfo, "name" | "byReference"> {
  const element = type.kind === "array" ? type.elementType : type;
  const bounds =
    type.kind === "array"
      ? (type.bounds?.map((b) => ({
          lower: String(b.lower),
          upper: String(b.upper),
        })) ?? [])
      : [];
  const supported =
    type.kind !== "array" || bounds.length === 1 || bounds.length === 2;
  return {
    type: typeName(type),
    bounds,
    ...(supported && element.kind === "primitive"
      ? {
          primitive: element.name,
          unsigned: !!element.unsigned,
          ...(element.maxLength !== undefined
            ? { maxLength: Number(element.maxLength) }
            : {}),
        }
      : {}),
  };
}

function decode(
  type: AlgoType,
  sample: ArgumentSample,
  name: string,
  span: SourceSpan,
): Value {
  const { shape, cells } = sample;
  const bounds = type.kind === "array" ? (type.bounds ?? []) : [];
  if (
    shape.length !== bounds.length ||
    shape.some(
      (size, i) =>
        !Number.isSafeInteger(size) ||
        size < 0 ||
        size > MAX_SAMPLE_CELLS ||
        BigInt(size) > bounds[i]!.upper - bounds[i]!.lower + 1n,
    ) ||
    cells.length > MAX_SAMPLE_CELLS ||
    cells.length !== shape.reduce((a, b) => a * b, 1)
  )
    throw new RuntimeError(
      "Invalid dimensions for " + name + ". Check the declared bounds.",
      span,
    );
  const scalar = (text: string, label: string) => {
    const element = type.kind === "array" ? type.elementType : type;
    if (element.kind !== "primitive")
      throw new RuntimeError("Unsupported parameter " + label + ".", span);
    const value = parseInput(text, element, span, label);
    try {
      return storeValue(value, element, span);
    } catch (e) {
      if (e instanceof RuntimeError)
        throw new RuntimeError(
          label + " · " + (e.guidance?.en ?? e.message),
          span,
        );
      throw e;
    }
  };
  if (type.kind !== "array") return scalar(cells[0]!, name);
  const entries = new Map<string, Value>();
  for (const [i, text] of cells.entries()) {
    const index = bounds
      .map((b, j) =>
        String(
          b.lower +
            BigInt(
              shape.length === 1
                ? i
                : j === 0
                  ? Math.floor(i / shape[1]!)
                  : i % shape[1]!,
            ),
        ),
      )
      .join(",");
    entries.set(index, scalar(text, name + "[" + index + "]"));
  }
  return { kind: "composite", type, entries };
}

export function prepareRoutines(
  program: Program,
  symbols: SymbolTable,
  school: boolean,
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
    const result = fn
      ? describe(symbols.lookup(scope, sub.name.normalizedName)!.type)
      : undefined;
    const unsupported =
      parameters.some((p) => !p.primitive) || (result && !result.primitive);
    const info: RoutineInfo = {
      name: sub.name.name,
      parameters,
      ...(result ? { returns: result.type } : {}),
      ...(unsupported
        ? {
            unsupported:
              "Choose a routine with scalar, array or matrix inputs and results. Records, files, pointers and open arrays need a full program.",
          }
        : {}),
    };
    return { info, args, sub };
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
    let remaining = 100000;
    function capture(value: Value): Snapshot {
      if (isComposite(value) && value.entries.size > MAX_SAMPLE_CELLS)
        throw new RuntimeError(
          "Too many result cells to display.",
          sub.name.span,
        );
      const entries = isComposite(value)
        ? [...value.entries]
        : [["", value] as const];
      return {
        entries: entries.map(([index, v]) => {
          const text = formatOutput(v, sub.name.span);
          remaining -= text.length + index.length;
          if (remaining < 0)
            throw new RuntimeError(
              "Routine results exceed the display limit.",
              sub.name.span,
            );
          return { index, value: text };
        }),
      };
    }
    const values: { type: AlgoType; value: Value }[] = [];
    for (const [i, a] of args.entries())
      values.push({
        type: a.type,
        value: decode(a.type, request.args[i]!, a.name.name, a.name.span),
      });
    const refs = args.flatMap((a, i) =>
      a.byReference
        ? [{ i, name: a.name.name, before: capture(values[i]!.value) }]
        : [],
    );
    const interpreter = new Interpreter(symbols, io, school);
    await interpreter.run(program);
    const { result, after } = await interpreter.invoke(sub.name, values);
    return {
      changes: refs.map(({ i, name, before }) => ({
        name,
        before,
        after: capture(after[i]!),
      })),
      ...(result === undefined ? {} : { returned: capture(result) }),
    };
  }
  return { signatures: routines.map((r) => r.info), invoke };
}
