import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { SourceSpan } from "../frontend/token.js";
import type {
  AlgoType,
  ArrayAlgoType,
  RecordAlgoType,
} from "../semantics/types.js";

type PrimitiveValue = bigint | number | boolean | string;

export interface Location {
  readonly type: AlgoType;
  read(span: SourceSpan): Promise<Value | undefined>;
  write(value: Value, span: SourceSpan): Promise<void>;
}

export interface PointerValue {
  readonly kind: "pointer";
  // All aliases share this handle, including copies in records.
  location: Location | null;
}

export interface CompositeValue {
  readonly kind: "composite";
  readonly type: ArrayAlgoType | RecordAlgoType;
  readonly entries: Map<string, Value>;
}

import type { FileHandle } from "./files.js";
export type Value =
  FileHandle | PrimitiveValue | CompositeValue | PointerValue | null;

export function initialValue(type: AlgoType): Value | undefined {
  if (type.kind === "file") return { kind: "file", type };
  if (type.kind === "pointer") return null;
  if (
    type.kind === "record" ||
    (type.kind === "array" && type.bounds !== null)
  ) {
    return { kind: "composite", type, entries: new Map() };
  }
}

export function isComposite(value: Value | undefined): value is CompositeValue {
  return (
    value !== null && typeof value === "object" && value.kind === "composite"
  );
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
  if (!isComposite(value)) {
    return value;
  }

  const entries = new Map<string, Value>();
  for (const [key, element] of value.entries) {
    entries.set(key, copyValue(element));
  }

  return { kind: "composite", type: value.type, entries };
}

export function checkLimit(value: Value, type: AlgoType, span: SourceSpan) {
  if (type.kind !== "primitive") return;
  if (type.unsigned && typeof value === "bigint" && value < 0n)
    throw new RuntimeError("An entier non signé cannot be negative.", span);
  if (
    type.maxLength !== undefined &&
    typeof value === "string" &&
    [...value].length > type.maxLength
  )
    throw new RuntimeError(
      `This string can hold at most ${type.maxLength} characters.`,
      span,
    );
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

  if (
    type.kind === "primitive" &&
    type.name === "ENTIER" &&
    typeof value === "number"
  ) {
    if (!Number.isSafeInteger(value))
      throw new RuntimeError(
        "Expected a whole number. Use Ent or Arrondi.",
        span,
      );
    value = BigInt(value);
  }
  checkLimit(value, type, span);
  return copyValue(value);
}
