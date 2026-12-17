import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { SourceSpan } from "../frontend/token.js";
import type {
  AlgoType,
  ArrayAlgoType,
  RecordAlgoType,
} from "../semantics/types.js";

type PrimitiveValue = bigint | number | boolean | string;

export interface CompositeValue {
  readonly type: ArrayAlgoType | RecordAlgoType;
  readonly entries: Map<string, Value>;
}

export type Value = PrimitiveValue | CompositeValue;

export function initialValue(type: AlgoType): Value | undefined {
  return type.kind === "primitive" ? undefined : { type, entries: new Map() };
}

export function finiteReal(value: number, span: SourceSpan): number {
  if (!Number.isFinite(value)) {
    throw new RuntimeError(
      "Real arithmetic produced a non-finite value.",
      span,
    );
  }

  return value;
}

function copyValue(value: Value): Value {
  if (typeof value !== "object") {
    return value;
  }

  const entries = new Map<string, Value>();
  for (const [key, element] of value.entries) {
    entries.set(key, copyValue(element));
  }

  return { type: value.type, entries };
}

export function storeValue(
  value: Value,
  type: AlgoType,
  span: SourceSpan,
): Value {
  if (
    type.kind === "primitive" &&
    type.name === "REEL" &&
    typeof value === "bigint"
  ) {
    return finiteReal(Number(value), span);
  }

  return copyValue(value);
}
