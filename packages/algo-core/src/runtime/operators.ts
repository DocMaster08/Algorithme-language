import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { SourceSpan, TokenKind } from "../frontend/token.js";
import { isComposite, finiteReal, type Value } from "./values.js";

type NumericValue = bigint | number;

function isNumeric(value: Value): value is NumericValue {
  return typeof value === "bigint" || typeof value === "number";
}

function compareNumbers(left: NumericValue, right: NumericValue): number {
  // Relational operators compare bigint and number without rounding the bigint.
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

export function valuesEqual(left: Value, right: Value): boolean {
  if (isNumeric(left) && isNumeric(right)) {
    return compareNumbers(left, right) === 0;
  }
  if (isComposite(left) && isComposite(right)) {
    if (left.entries.size !== right.entries.size) return false;
    for (const [key, value] of left.entries) {
      const other = right.entries.get(key);
      if (other === undefined || !valuesEqual(value, other)) return false;
    }
    return true;
  }
  return left === right;
}

export function compareOrdered(
  left: Value,
  right: Value,
  span: SourceSpan,
): number {
  if (isNumeric(left) && isNumeric(right)) {
    return compareNumbers(left, right);
  }
  if (typeof left === "string" && typeof right === "string") {
    const a = [...left],
      b = [...right];
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const delta = a[i]!.codePointAt(0)! - b[i]!.codePointAt(0)!;
      if (delta) return delta;
    }
    return a.length - b.length;
  }
  throw new RuntimeError("Expected numeric or character operands.", span);
}

export function negate(value: Value, span: SourceSpan): NumericValue {
  if (isNumeric(value)) {
    return typeof value === "bigint" ? -value : -value;
  }
  throw new RuntimeError("Expected a numeric operand.", span);
}

export function applyBinary(
  operator: TokenKind,
  left: Value,
  right: Value,
  span: SourceSpan,
): Value {
  switch (operator) {
    case "EQUAL":
      return valuesEqual(left, right);
    case "NOT_EQUAL":
      return !valuesEqual(left, right);
    case "LESS":
      return compareOrdered(left, right, span) < 0;
    case "LESS_EQUAL":
      return compareOrdered(left, right, span) <= 0;
    case "GREATER":
      return compareOrdered(left, right, span) > 0;
    case "GREATER_EQUAL":
      return compareOrdered(left, right, span) >= 0;
    case "CONCAT":
    case "PLUS":
      if (typeof left === "string" && typeof right === "string") {
        return left + right;
      }
      break;
  }

  if (!isNumeric(left) || !isNumeric(right)) {
    throw new RuntimeError("Expected numeric operands.", span);
  }

  if (typeof left === "bigint" && typeof right === "bigint") {
    switch (operator) {
      case "PLUS":
        return left + right;
      case "MINUS":
        return left - right;
      case "STAR":
        return left * right;
      case "DIV":
      case "MOD": {
        if (right === 0n) {
          throw new RuntimeError("Division by zero.", span, {
            en: "The divisor is zero. Check the value on the right of the operator before doing the calculation.",
            fr: "Le diviseur vaut zéro. Vérifiez la valeur à droite de l’opérateur avant de faire le calcul.",
          });
        }
        const magnitude = right < 0n ? -right : right;
        const remainder = ((left % right) + magnitude) % magnitude;
        return operator === "MOD" ? remainder : (left - remainder) / right;
      }
      case "CARET":
        if (right >= 0n) {
          try {
            return left ** right;
          } catch (error) {
            if (!(error instanceof RangeError)) throw error;
            throw new RuntimeError(
              "Integer exponentiation exceeded the runtime limit.",
              span,
            );
          }
        }
        break;
    }
  }

  if (
    (operator === "SLASH" && (right === 0 || right === 0n)) ||
    (operator === "CARET" && (left === 0 || left === 0n) && right < 0)
  ) {
    throw new RuntimeError("Division by zero.", span, {
      en: "The divisor is zero. Check the value on the right of the operator before doing the calculation.",
      fr: "Le diviseur vaut zéro. Vérifiez la valeur à droite de l’opérateur avant de faire le calcul.",
    });
  }

  const x = finiteReal(Number(left), span);
  const y = finiteReal(Number(right), span);
  switch (operator) {
    case "PLUS":
      return finiteReal(x + y, span);
    case "MINUS":
      return finiteReal(x - y, span);
    case "STAR":
      return finiteReal(x * y, span);
    case "SLASH":
      return finiteReal(x / y, span);
    case "CARET":
      if (x < 0 && !Number.isInteger(y)) {
        throw new RuntimeError(
          "A negative base requires an integer exponent.",
          span,
        );
      }
      return finiteReal(x ** y, span);
    default:
      throw new RuntimeError(`Unsupported operator '${operator}'.`, span);
  }
}
