import { t, local } from "../../learn/journal.js";
import { el } from "../publication.js";
import type { Track } from "../../learn/basics/outline.js";
import type { FrozenTask } from "./attempt.js";
import type { Question } from "./generate.js";
export const marks = (n: number) => n + (n === 1 ? " pt" : " pts");
export function instructions(
  task: FrozenTask["task"],
  track: Track,
  q: Question,
  i: number,
) {
  const part = el("article", "", "exam-question");
  part.append(
    el("h2", String(i + 1) + ". " + local(task.title) + " · " + marks(q.marks)),
    el("p", local(task.prompt)),
  );
  const pair = el("div", "", "exam-example");
  for (const [label, text] of [
    [t("Sample input", "Exemple d’entrée"), task.example[0]],
    [t("Expected output", "Sortie attendue"), task.example[1]],
  ] as const) {
    const col = el("div");
    col.append(el("strong", label), el("pre", text || "—"));
    pair.append(col);
  }
  part.append(
    pair,
    el(
      "h3",
      t("A. Trace by hand", "A. Trace manuelle") +
        " · " +
        marks(task.traceMarks),
    ),
    el(
      "p",
      t(
        "Write the exact output for this input.",
        "Donne la sortie exacte pour cette entrée.",
      ),
    ),
    el("pre", task.traceInput || "—"),
  );
  part.append(
    el(
      "h3",
      (task.headers
        ? t("B. Complete the routines", "B. Complète les modules")
        : t("B. Write the program", "B. Écris le programme")) +
        " · " +
        marks(task.codeMarks),
    ),
  );
  if (task.headers) {
    part.append(
      el(
        "p",
        t(
          "Use these signatures with the supplied caller.",
          "Respecte ces signatures et utilise le programme fourni.",
        ),
      ),
      el("pre", task.headers.join("\n")),
      el("pre", task.caller),
    );
  } else
    part.append(
      el(
        "p",
        track === "fac"
          ? t(
              "Include inline declarations.",
              "Inclus les déclarations dans le programme.",
            )
          : t(
              "Include your declaration tables.",
              "Ajoute tes tableaux de déclaration.",
            ),
      ),
    );
  const rules = el("ul");
  for (const label of task.methods) rules.append(el("li", local(label)));
  part.append(rules);
  return part;
}
