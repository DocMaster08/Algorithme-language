import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { SourceSpan } from "../frontend/token.js";
import { finiteReal, type Value } from "./values.js";

function numeric(text: string) {
  return (
    /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text.trim()) &&
    Number.isFinite(Number(text))
  );
}

// The string operations use half-open, zero-based offsets, counted in code points.
export function calculate(
  name: string,
  args: Value[],
  span: SourceSpan,
): Value {
  const [x, y, z] = args;
  const text = String(x);
  function fail(message: string, fr: string): never {
    throw new RuntimeError(message, span, { en: message, fr });
  }
  switch (name) {
    case "sin":
      return finiteReal(Math.sin(Number(x)), span);
    case "cos":
      return finiteReal(Math.cos(Number(x)), span);
    case "min":
    case "max": {
      if (typeof x === "bigint" && typeof y === "bigint")
        return (name === "min" ? x < y : x > y) ? x : y;
      return finiteReal(Math[name](Number(x), Number(y)), span);
    }
    case "abs":
      return typeof x === "bigint" ? (x < 0n ? -x : x) : Math.abs(Number(x));
    case "ent":
      return typeof x === "bigint" ? x : BigInt(Math.trunc(Number(x)));
    case "arrondi":
      return typeof x === "bigint" ? x : BigInt(Math.round(Number(x)));
    case "racinecarre":
    case "racinecarree":
    case "racine_carre":
    case "racine_carree":
      if (Number(x) < 0)
        fail(
          "RacineCarré needs a non-negative number.",
          "RacineCarré attend un nombre positif ou nul.",
        );
      return finiteReal(Math.sqrt(Number(x)), span);
    case "alea": {
      const lo = x as bigint,
        hi = y as bigint;
      if (hi < lo)
        fail(
          "Aléa needs the lower bound first.",
          "Indiquez la borne inférieure en premier dans Aléa.",
        );
      const width = hi - lo + 1n;
      if (width > BigInt(Number.MAX_SAFE_INTEGER))
        fail(
          "The Aléa range is too large.",
          "L’intervalle de Aléa est trop grand.",
        );
      return lo + BigInt(Math.floor(Math.random() * Number(width)));
    }
    case "ord":
      if ([...text].length !== 1)
        fail(
          "Ord expects a single character.",
          "Ord attend un seul caractère.",
        );
      return BigInt(text.codePointAt(0)!);
    case "chr": {
      const n = Number(x);
      if (n < 0 || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff))
        fail(
          "Invalid character code for Chr.",
          "Code de caractère invalide pour Chr.",
        );
      return String.fromCodePoint(n);
    }
    case "long":
      return BigInt([...text].length);
    case "pos": {
      const offset = String(y).indexOf(text);
      return offset < 0 ? -1n : BigInt([...String(y).slice(0, offset)].length);
    }
    case "str":
    case "convch":
      return text;
    case "estnum":
      return numeric(text);
    case "valeur":
      if (!numeric(text))
        fail(
          "Valeur expects numeric text. Check with EstNum first.",
          "Valeur attend une chaîne numérique. Vérifiez-la avec EstNum.",
        );
      return /^[+-]?\d+$/.test(text.trim())
        ? BigInt(text.trim())
        : Number(text);
    case "majus":
      return text.toUpperCase();
    case "souschaine":
    case "sous_chaine":
    case "effacer": {
      const chars = [...text],
        start = Number(y),
        end = Number(z);
      if (start < 0 || start > end || end > chars.length)
        fail(
          "Use 0 ≤ start ≤ end ≤ Long(text). The end is excluded.",
          "Utilisez 0 ≤ début ≤ fin ≤ Long(ch). La fin est exclue.",
        );
      if (name !== "effacer") return chars.slice(start, end).join("");
      chars.splice(start, end - start);
      return chars.join("");
    }
    default:
      throw new RuntimeError("Unknown built-in function.", span);
  }
}
