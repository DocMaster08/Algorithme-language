import type { ExecutionObserver } from "./observer.js";
import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { SourceSpan } from "../frontend/token.js";
import type { AlgoType, PrimitiveAlgoType } from "../semantics/types.js";
import type { Value } from "./values.js";

export interface InterpreterIO {
  readonly random?: () => number;
  readonly debug?: import("./debug.js").DebugHook;
  readonly observer?: ExecutionObserver;
  readLine(): Promise<string | undefined>;
  writeLine(line: string): void;
}

export function formatOutput(value: Value, span: SourceSpan): string {
  if (typeof value === "boolean") {
    return value ? "Vrai" : "Faux";
  }
  if (typeof value === "object") {
    throw new RuntimeError("ecrire requires a primitive value.", span);
  }
  return String(value);
}

export async function readInput(
  io: InterpreterIO,
  type: AlgoType,
  span: SourceSpan,
): Promise<Value> {
  if (type.kind !== "primitive") {
    throw new RuntimeError("lire requires a primitive target.", span);
  }

  const line = await io.readLine();
  if (line === undefined) {
    throw new RuntimeError("Unexpected end of input in lire.", span, {
      en: "lire needs another value. Supply one input line for each value the program reads.",
      fr: "lire attend une autre valeur. Saisissez une ligne pour chaque valeur lue par le programme.",
    });
  }
  return parseInput(line, type, span);
}

export function parseInput(
  line: string,
  type: PrimitiveAlgoType,
  span: SourceSpan,
  label?: string,
): Value {
  const trimmed = line.trim();
  switch (type.name) {
    case "ENTIER":
      if (/^[+-]?\d+$/.test(trimmed)) return BigInt(trimmed);
      break;
    case "REEL":
      if (/^[+-]?\d+(?:\.\d+)?$/.test(trimmed)) {
        const value = Number(trimmed);
        if (Number.isFinite(value)) return value;
      }
      break;
    case "BOOLEEN":
      if (trimmed.toLowerCase() === "vrai") return true;
      if (trimmed.toLowerCase() === "faux") return false;
      break;
    case "CARACTERE":
      if ([...line].length === 1) return line;
      break;
    case "CHAINE":
      return line;
  }
  const example = {
    ENTIER: "42",
    REEL: "3.5",
    BOOLEEN: "vrai",
    CARACTERE: "a",
  }[type.name];
  if (label)
    throw new RuntimeError(
      `${label} expects ${type.name.toLowerCase()}. Try ${example}.`,
      span,
    );
  throw new RuntimeError(
    `Invalid ${type.name.toLowerCase()} input in lire.`,
    span,
    {
      en: `lire expects a value of type ${type.name.toLowerCase()} on this input line. Try ${example}.`,
      fr: `lire attend une valeur de type ${type.name.toLowerCase()} sur cette ligne d’entrée. Essayez ${example}.`,
    },
  );
}
