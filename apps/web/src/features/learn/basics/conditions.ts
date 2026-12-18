import { t } from "../journal.js";
import { conditionalSteps } from "./conditional-steps.js";
import type { StepId } from "./course.js";
import { finished, type Attempt } from "./progress.js";
import { challengeView, isChallenge } from "./decision-program.js";

type ConditionalId = keyof typeof conditionalSteps;
export function isConditional(id: StepId): id is ConditionalId {
  return Object.hasOwn(conditionalSteps, id);
}
const gates = [9, 10, 12],
  scores = [10, 11],
  signs = [-4, 3, 0];
const trace = [
  { n: -4, test: 0 },
  { n: 3, test: 0 },
  { n: 3, test: 1 },
  { n: 0, test: 0 },
  { n: 0, test: 1 },
];
const classifications = () => [
  t("Negative", "Négatif"),
  t("Zero", "Nul"),
  t("Positive", "Positif"),
];
const parity = () => [t("Odd", "Impair"), t("Even", "Pair")];
const boolean = (value: boolean) => (value ? "Vrai" : "Faux");

export function conditionalPrompt(id: ConditionalId, p: number) {
  switch (id) {
    case "compareScore":
      return p === 1
        ? t(
            "9 falls short. What happens at exactly 10?",
            "9 ne suffit pas. Que se passe-t-il à 10 exactement ?",
          )
        : t("10 qualifies. What about 12?", "10 suffit. Et avec 12 ?");
    case "reduced":
      return t(
        "At 10 the star was skipped. Now try 11.",
        "À 10, l’étoile a été ignorée. Essaie maintenant 11.",
      );
    case "complete":
      return t(
        "12 took the first branch. Now test 10.",
        "12 a suivi la première branche. Teste maintenant 10.",
      );
    case "pairs":
      return t(
        "8 left no extra counters. How many does 7 leave?",
        "Avec 8, il ne restait aucun jeton. Et avec 7 ?",
      );
    case "branches":
      return t(
        "Fill the other branch for an odd number.",
        "Complète l’autre branche pour un nombre impair.",
      );
    case "line":
      return p === 1
        ? t(
            "−4 is negative. Now classify 3.",
            "−4 est négatif. Classe maintenant 3.",
          )
        : t(
            "3 is positive. Where does 0 belong?",
            "3 est positif. Où placer 0 ?",
          );
    case "route":
      return [
        "",
        t(
          "−4 took the first branch. Start again with 3.",
          "−4 a pris la première branche. Recommence avec 3.",
        ),
        t(
          "3 failed the first test. Try the second.",
          "Le premier test est faux pour 3. Essaie le deuxième.",
        ),
        t(
          "3 took the second branch. Restart with zero.",
          "3 a pris la deuxième branche. Recommence avec zéro.",
        ),
        t(
          "0 failed the first test. Does it pass the second?",
          "Le premier test est faux pour 0. Le second est-il vrai ?",
        ),
      ][p];
  }
}
function numberLine(n: number, center: number) {
  const marks = Array.from({ length: 9 }, (_, i) => center + i - 4);
  return `<div class="axis">${marks.map((x) => `<span class="${x === n ? "marker" : ""} ${x === center ? "boundary" : ""}">${x}</span>`).join("")}</div>`;
}
function code(...lines: string[]) {
  return `<div class="puzzle decision-code">${lines.map((line) => `<code>${line}</code>`).join("")}</div>`;
}
const badge = (s: string) => `<strong class="decision-tag">${s}</strong>`;
function grid(headers: string[], rows: (number | string)[][]) {
  return `<table class="truth"><thead><tr>${headers.map((v) => `<th>${v}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
export function conditionalActivity(id: ConditionalId, state: Attempt) {
  if (isChallenge(id)) return challengeView(id);
  const done = finished(id, state),
    p = state.position;
  const seq = conditionalSteps[id].answer;
  const turn = done ? p - 1 : p;
  const options = (...labels: string[]) =>
    `<div class="lab-options decision-options">${labels.map((v, i) => `<button class="token ${done && seq.at(-1) === i ? "good" : state.mistake === i ? "miss" : ""}" data-pick="${i}" ${done ? "disabled" : ""}>${v}</button>`).join("")}</div>`;
  const board = (body: string) =>
    `<div class="experiment decision">${body}</div>`;
  const history = (items: string[]) =>
    `<div class="path-history">${items
      .slice(0, p)
      .map((item) => `<span>✓ ${item}</span>`)
      .join("")}</div>`;
  switch (id) {
    case "compareScore": {
      const n = gates[turn]!;
      return (
        board(
          badge(`${n} ≥ 10`) +
            numberLine(n, 10) +
            history(gates.map((x) => x + " → " + boolean(x >= 10))),
        ) + options("Vrai", "Faux")
      );
    }
    case "threshold":
      return (
        board(
          badge("score " + (done ? ">" : "?") + " 10") +
            grid(
              ["score", t("Gate", "Porte")],
              [9, 10, 11].map((n) => [n, boolean(n > 10)]),
            ),
        ) + options("≥", "=", ">")
      );
    case "reduced": {
      const n = scores[turn]!;
      return (
        board(
          badge("score ← " + n) +
            code(
              "Si score > 10 Alors",
              '    Écrire("★")',
              "Fin Si",
              'Écrire("✓")',
            ) +
            history(["10 → ✓", "11 → ★ ✓"]),
        ) + options("★ ✓", "✓", "★")
      );
    }
    case "complete": {
      const n = [12, 10][turn];
      return (
        board(
          badge("score ← " + n) +
            code(
              "Si score > 10 Alors",
              '    Écrire("★")',
              "Sinon",
              '    Écrire("●")',
              "Fin Si",
            ) +
            history(["12 → ★", "10 → ●"]),
        ) + options("Alors · ★", "Sinon · ●")
      );
    }
    case "pairs": {
      const n = turn ? 7 : 8;
      return (
        board(
          badge("n ← " + n) +
            `<div class="trays pairs">${"<span><b></b><b></b></span>".repeat(Math.floor(n / 2))}${n % 2 ? '<span class="loose"><b></b></span>' : ""}</div>` +
            history(["8 MOD 2 = 0", "7 MOD 2 = 1"]),
        ) + options("0", "1", "2")
      );
    }
    case "remainder":
      return (
        board(
          grid(
            ["n", "n DIV 2", "n MOD 2", t("Even?", "Pair ?")],
            [8, 7, 0].map((n) => [
              n,
              Math.floor(n / 2),
              n % 2,
              boolean(n % 2 === 0),
            ]),
          ),
        ) + options("n DIV 2 = 0", "n MOD 2 = 0", "n MOD 2 = 1")
      );
    case "branches": {
      const message = (i: number) => `Écrire(n, "${parity()[i]}")`;
      return (
        code(
          "Si n MOD 2 = 0 Alors",
          "    " + (p ? message(1) : "① …"),
          "Sinon",
          "    " + (done ? message(0) : "② …"),
          "Fin Si",
        ) + options(message(0), message(1))
      );
    }
    case "line": {
      const n = signs[turn]!;
      return (
        board(
          badge("n ← " + n) +
            numberLine(n, 0) +
            history(
              signs.map((v, i) => v + " → " + classifications()[seq[i]!]),
            ),
        ) + options(...classifications())
      );
    }
    case "route": {
      const { n, test } = trace[turn]!;
      const labels = classifications();
      const tree = ["Si n &lt; 0", "Sinon Si n > 0", "Sinon"]
        .map((q, i) => {
          const active = !done && i === test;
          const taken = done && i === 2;
          const failed = i < test || (done && i < 2);
          return `<div class="${active ? "testing" : taken ? "taken" : failed ? "skipped" : ""}"><code>${q}</code><span>${active ? "?" : failed ? "Faux" : taken ? "✓" : "→"}</span><b>${labels[[0, 2, 1][i]!]}</b></div>`;
        })
        .join("");
      const past = signs.flatMap((v, i) =>
        p >= [1, 3, 5][i]! ? [v + " → " + labels[[0, 2, 1][i]!]] : [],
      );
      return (
        board(
          badge("n ← " + n) +
            `<div class="trace-tree">${tree}</div>` +
            history(past),
        ) + (done ? "" : options("Vrai", "Faux"))
      );
    }
    case "zero": {
      const [neg, nul, pos] = classifications();
      return (
        board(
          badge("n ← 0") +
            code(
              `Si n &lt; 0 Alors`,
              `    Écrire("${neg}")`,
              `<mark>Sinon Si n ${done ? ">" : "≥"} 0 Alors</mark>`,
              `    Écrire("${pos}")`,
              "Sinon",
              `    Écrire("${nul}")`,
              "Fin Si",
            ) +
            badge("0 → " + (done ? nul : pos)),
        ) + options("n ≥ 0", "n = 0", "n > 0")
      );
    }
  }
}
