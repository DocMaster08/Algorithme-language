import type { DebugPoint } from "../../execution/protocol.js";
import { t } from "../learn/journal.js";

export type Prompt = NonNullable<DebugPoint["prompt"]>;
export interface Attempt {
  index: number;
  guess: string;
}
export interface Answer extends Attempt {
  end: number;
  actual: string;
  correct: boolean;
}
export function question(prompt: Prompt) {
  switch (prompt.kind) {
    case "assign":
      return (
        t("What will ", "Quelle sera la valeur de ") +
        prompt.target +
        t(" contain after this line?", " après cette ligne ?")
      );
    case "if":
      return t("Is this condition true?", "Cette condition est-elle vraie ?");
    case "loop":
      return t(
        "Will the loop body run now?",
        "Le corps de la boucle va-t-il s’exécuter maintenant ?",
      );
    case "return":
      return t(
        "What value will this call return?",
        "Quelle valeur cet appel va-t-il renvoyer ?",
      );
    case "write":
      return t(
        "What line will appear in the output?",
        "Quelle ligne apparaîtra dans la sortie ?",
      );
  }
}

export function choices(points: readonly DebugPoint[], index: number) {
  const p = points[index]!;
  if (p.prompt?.kind === "if" || p.prompt?.kind === "loop")
    return [t("Yes", "Oui"), t("No", "Non")];
  const frame = p.frames[0]!;
  const options = new Set<string>();
  // Use only facts already visible in memory and earlier steps.
  const add = (v: string) => {
    if (v.length <= 20 && !v.startsWith("{") && v !== "—") options.add(v);
  };
  for (const c of frame.cells)
    if (c.state === "value" && !c.shape) add(c.value);
  for (let i = index; i >= Math.max(0, index - 12); i--) {
    const m = points[i]!;
    const a = m.explanation?.action;
    if (m.frames[0]?.id === frame.id && a?.kind === "assign")
      add(a.change.before);
  }
  return [...options].slice(0, 4);
}

// Keep all significant digits, including integers beyond Number.MAX_SAFE_INTEGER.
function decimal(s: string) {
  const m = /^([+-]?)(\d+)(?:[.,](\d+))?(?:[eE]([+-]?\d{1,4}))?$/.exec(s);
  if (!m) return;
  const digits = (m[2]! + (m[3] ?? "")).replace(/^0+/, "");
  if (!digits) return "0";
  const clean = digits.replace(/0+$/, "");
  return (
    (m[1] === "-" ? "-" : "") +
    clean +
    "e" +
    (Number(m[4] ?? 0) - (m[3]?.length ?? 0) + digits.length - clean.length)
  );
}
export function matches(guess: string, value: string, output = false) {
  if (output) return guess === value || JSON.stringify(value) === guess;
  const s = guess.trim();
  if (s === value) return true;
  if (value.startsWith('"')) return JSON.stringify(guess) === value;
  if (value === "Vrai" || value === "Faux")
    return (
      value === "Vrai" ? /^(true|vrai|yes|oui)$/i : /^(false|faux|no|non)$/i
    ).test(s);
  if (value === "Nil") return /^nil$/i.test(s);
  const n = decimal(value);
  return n !== undefined && decimal(s) === n;
}

// Wait through any nested calls until the frame which posed the question
// reaches its next checkpoint. Never score a callee or a shortened result.
export function assess(
  points: readonly DebugPoint[],
  attempt: Attempt,
  end: number,
): Answer | "pending" | "unavailable" {
  const start = points[attempt.index]!,
    p = points[end]!;
  const prompt = start.prompt;
  if (!prompt || end <= attempt.index) return "unavailable";
  if (p.frames[0]?.id !== start.frames[0]?.id)
    return p.depth > start.depth ? "pending" : "unavailable";
  const e = p.explanation,
    a = e?.action;
  if (!a || p.explainedLine !== start.line || e.abbreviated)
    return "unavailable";
  let actual: string | undefined;
  if (prompt.kind === "if" && a.kind === "if")
    actual = a.answer ? "Vrai" : "Faux";
  if (
    prompt.kind === "loop" &&
    (a.kind === "for" || a.kind === "while" || a.kind === "until")
  )
    actual = a.enter ? "Vrai" : "Faux";
  if (prompt.kind === "assign" && a.kind === "assign") actual = a.change.after;
  if (
    (prompt.kind === "return" || prompt.kind === "assign") &&
    a.kind === "return"
  )
    actual = a.value;
  if (prompt.kind === "write" && a.kind === "write") actual = a.output;
  if (actual === undefined || (a.kind !== "write" && /^\{\d+\}$/.test(actual)))
    return "unavailable";
  return {
    ...attempt,
    end,
    actual,
    correct: matches(attempt.guess, actual, a.kind === "write"),
  };
}

export type Feedback = { text: string; review?: number };
const norm = (s: string) => s.normalize("NFC").toLowerCase();
export function feedback(
  points: readonly DebugPoint[],
  answer: Answer,
): Feedback {
  const { guess, index, end, actual, correct } = answer;
  const result = points[end]!;
  const { action: a, steps } = result.explanation!;
  const frame = points[index]!.frames[0]!;
  const last = steps.at(-1);
  const math = last?.substitution
    ? last.substitution + " = " + last.result
    : "";
  if (!correct) {
    const skipped = steps.find((s) => s.skipped);
    if (skipped)
      return {
        text:
          t(
            "The left operand already decides the result. Skipped ",
            "Le premier opérande suffit à décider du résultat. Expression ignorée ",
          ) +
          skipped.skipped +
          ".",
      };
    const intermediate = steps
      .slice(0, -1)
      .find((s) => matches(guess, s.result));
    if (intermediate && math)
      return {
        text:
          guess +
          t(
            " is an intermediate value for ",
            " est un résultat intermédiaire de ",
          ) +
          intermediate.expression +
          t(". Finish with ", ". Termine par ") +
          math +
          ".",
      };
  }
  switch (a.kind) {
    case "assign": {
      const { target, before, after } = a.change;
      const ref = frame.cells.find((c) => norm(c.name) === norm(a.expression));
      if (
        !correct &&
        ref?.value === after &&
        ref.state === "value" &&
        !ref.shape
      ) {
        // Follow this particular activation. A recursive invocation can have
        // the same variable name and run the same source line.
        for (let i = index; i > 0; i--) {
          const p = points[i]!;
          const seen = p.frames
            .find((f) => f.id === frame.id)
            ?.cells.find((c) => c.name === ref.name);
          if (!seen || seen.value !== after) break;
          const op = p.explanation?.action;
          if (
            p.frames[0]?.id !== frame.id ||
            op?.kind !== "assign" ||
            norm(op.change.target) !== norm(ref.name)
          )
            continue;
          if (op.change.before === after) continue;
          if (
            matches(guess, op.change.before) &&
            op.change.after === after &&
            p.explainedLine !== undefined
          ) {
            const swap = norm(op.expression) === norm(target);
            return {
              review: i,
              text:
                t("Line ", "Ligne ") +
                p.explainedLine +
                t(" replaced ", " a remplacé ") +
                ref.name +
                " = " +
                op.change.before +
                t(" with ", " par ") +
                after +
                ". " +
                target +
                t(
                  " copies the current value of ",
                  " copie la valeur actuelle de ",
                ) +
                ref.name +
                "." +
                (swap
                  ? t(
                      " Save the first value in a temporary variable before swapping.",
                      " Garde la première valeur dans une variable temporaire avant l’échange.",
                    )
                  : ""),
            };
          }
          break;
        }
      }
      const dest = frame.cells.find((c) => norm(c.name) === norm(target));
      if (dest?.byReference && dest.binding?.argument)
        return {
          text:
            "Var · " +
            target +
            t(" and ", " et ") +
            dest.binding.argument +
            t(
              " share the same storage. Both now hold ",
              " partagent la même case. Les deux valent maintenant ",
            ) +
            after +
            ".",
        };
      if (!correct && matches(guess, before))
        return {
          text:
            before +
            t(
              " was the old value. Evaluate ",
              " était l’ancienne valeur. Évalue ",
            ) +
            (math || a.expression) +
            t(", then store ", ", puis range ") +
            after +
            t(" in ", " dans ") +
            target +
            ".",
        };
      if (math)
        return {
          text:
            math +
            t(". Store the result in ", ". Place le résultat dans ") +
            target +
            ".",
        };
      return {
        text:
          target +
          " ← " +
          a.expression +
          t(" stores ", " place ") +
          after +
          t(" in ", " dans ") +
          target +
          ".",
      };
    }
    case "for": {
      const candidate = a.value ?? "—";
      return {
        text:
          a.variable +
          " = " +
          candidate +
          " · " +
          (a.enter
            ? t("The end bound is included.", "La borne finale est incluse.")
            : t(
                "This candidate is outside the range and is never stored.",
                "Ce candidat est hors limites et n’est pas affecté au compteur.",
              )) +
          " " +
          a.first +
          " → " +
          a.last +
          t(" by ", " par pas de ") +
          a.step +
          ".",
      };
    }
    case "while":
    case "until":
    case "if":
      return {
        text:
          (math || a.condition + " = " + (a.answer ? "Vrai" : "Faux")) +
          ". " +
          (a.kind === "until"
            ? t(
                "Jusqu’à stops on true and repeats on false.",
                "Jusqu’à s’arrête si le test est vrai et répète s’il est faux.",
              )
            : a.kind === "while"
              ? t(
                  "TantQue repeats only while the test is true.",
                  "TantQue continue seulement si le test est vrai.",
                )
              : a.answer
                ? t("The Alors branch runs.", "La branche Alors s’exécute.")
                : t(
                    "The Alors branch is skipped.",
                    "La branche Alors est ignorée.",
                  )),
      };
    case "write":
      return {
        text: t(
          "Écrire displays the evaluated values in order, separated by spaces.",
          "Écrire affiche les valeurs calculées dans l’ordre, séparées par des espaces.",
        ),
      };
    case "return":
      return {
        text:
          (math ? math + ". " : "") +
          frame.name +
          t(" returns ", " renvoie ") +
          actual +
          ".",
      };
    default:
      return { text: "" };
  }
}
