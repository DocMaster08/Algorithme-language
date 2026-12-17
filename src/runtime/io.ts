import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { SourceSpan } from "../frontend/token.js";
import type { AlgoType } from "../semantics/types.js";
import type { Value } from "./values.js";

export interface InterpreterIO {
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
    throw new RuntimeError("Unexpected end of input in lire.", span);
  }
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
  throw new RuntimeError(
    `Invalid ${type.name.toLowerCase()} input in lire.`,
    span,
  );
}
