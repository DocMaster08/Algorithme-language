import { t } from "../journal.js";
import { loopSteps, isDemo, type DemoId } from "./loop-steps.js";
import { finished, type Attempt } from "./progress.js";
import type { StepId } from "./course.js";
import type { RunRequest } from "../../../execution/protocol.js";

export type LoopId = keyof typeof loopSteps;
export const isLoop = (id: StepId): id is LoopId =>
  Object.hasOwn(loopSteps, id);
export function loopRequest(id: DemoId, input: string): RunRequest {
  const [name, definition] =
    id === "perfect"
      ? ["n, sd, i", "entier"]
      : id === "stopTest"
        ? ["n", "entier"]
        : ["ch", "chaine"];
  const source = {
    perfect: `Algorithme Parfait
Début
  Lire(n)
  sd ← 0
  Pour i de 1 à n - 1 Faire
    Si n MOD i = 0 Alors
      sd ← sd + i
    Fin Si
  Fin Pour
  Si sd = n Alors
    Écrire(n, "${t("perfect", "parfait")}")
  Sinon
    Écrire(n, "${t("not perfect", "non parfait")}")
  Fin Si
Fin`,
    stopTest: `Algorithme Positif
Début
  Répéter
    Lire(n)
  Jusqu'à n > 0
  Écrire(n)
Fin`,
    clean: `Algorithme SuperFlux
Début
  Lire(ch)
  Tant que Pos(" ", ch) ≠ -1 Faire
    Effacer(ch, Pos(" ", ch), Pos(" ", ch) + 1)
  Fin Tant Que
  Écrire(ch)
Fin`,
  }[id];
  return {
    source,
    input,
    declarations: [{ table: "TDO", name, definition, scope: "" }],
  };
}
export function validateDemo(id: DemoId, input: string) {
  if (
    id === "perfect" &&
    (!/^\d+$/.test(input.trim()) || +input < 1 || +input > 10000)
  )
    return t(
      "Use an integer from 1 to 10,000.",
      "Saisis un entier de 1 à 10 000.",
    );
  if (id === "stopTest") {
    const entries = input.split("\n");
    if (entries.some((v) => !/^[-+]?\d+$/.test(v.trim())))
      return t("Enter one integer per line.", "Saisis un entier par ligne.");
    if (!entries.some((v) => +v > 0))
      return t(
        "All entries were rejected. Add a positive integer on a new line.",
        "Toutes les valeurs sont refusées. Ajoute un entier positif sur une nouvelle ligne.",
      );
  }
  if (id === "clean" && !input.length)
    return t("Enter some text.", "Saisis un texte.");
}
export function divisorTrace(n: number) {
  let sd = 0;
  return Array.from({ length: n - 1 }, (_, j) => {
    const i = j + 1,
      r = n % i;
    if (!r) sd += i;
    return { i, r, sd };
  });
}
const words = ["A  B C", "A B C", "AB C", "ABC"];
export function loopPrompt(id: LoopId, p: number) {
  switch (id) {
    case "counter":
      return t("Advance the counter by two.", "Avance le compteur de deux.");
    case "divisor":
      return t(
        "Find the next divisor in order.",
        "Trouve le diviseur suivant dans l’ordre.",
      );
    case "traceFive":
    case "traceSix":
      return t("What is sd after this row?", "Que vaut sd après cette ligne ?");
    case "firstRead":
      return p === 1
        ? t("Read the next value.", "Lis la valeur suivante.")
        : t("Now test the input.", "Teste maintenant la saisie.");
    case "positive":
      return p === 1
        ? t(
            "The next value is 0. Is it positive?",
            "La valeur suivante est 0. Est-elle positive ?",
          )
        : t(
            "Now n is 4. Do you need another input?",
            "Maintenant n vaut 4. Faut-il lire une autre valeur ?",
          );
    case "whileTest":
      return t(
        "Now look at the space between A and B.",
        "Observe maintenant l’espace entre A et B.",
      );
    case "spaces":
      return t(
        "Find the first space in the shorter string.",
        "Trouve le premier espace dans la chaîne raccourcie.",
      );
  }
}
export function loopActivity(id: LoopId, a: Attempt) {
  const p = a.position,
    done = finished(id, a),
    turn = done ? p - 1 : p;
  const answers = loopSteps[id].answer;
  const board = (s: string) => `<div class="experiment decision">${s}</div>`;
  const code = (s: string) =>
    `<div class="puzzle decision-code"><code>${s}</code></div>`;
  const badge = (s: string) => `<span class="decision-tag">${s}</span>`;
  function option(label: string, i: number, placed = false) {
    const state =
      placed || (done && answers.at(-1) === i)
        ? "good"
        : a.mistake === i
          ? "miss"
          : "";
    return `<button type="button" class="token ${state}" data-pick="${i}" ${placed || done ? "disabled" : ""}>${label}</button>`;
  }
  const choices = (values: string[], order = false) =>
    `<div class="lab-options decision-options">${values.map((v, i) => option(v, i, order && answers.slice(0, p).includes(i))).join("")}</div>`;
  if (isDemo(id) && done) {
    const request = loopRequest(id, "");
    const row = request.declarations![0]!;
    return `<div class="loop-demo"><span class="caps">TDO · ${row.name} · ${row.definition}</span>${code(request.source)}<form id="loop-form"><label>${id === "stopTest" ? t("Integers, one per line", "Entiers, un par ligne") : id === "perfect" ? t("Positive integer n", "Entier positif n") : t("Text ch", "Texte ch")}
 ${id === "stopTest" ? '<textarea rows="3" id="loop-input" maxlength="160"></textarea>' : '<input id="loop-input" maxlength="160" autocomplete="off">'}</label>
 <button class="primary">${t("Run", "Exécuter")} →</button></form><output id="loop-output" role="status"></output></div>`;
  }
  switch (id) {
    case "counter":
      return (
        board(
          code("Pour i de 1 à 5 Pas 2 Faire\n  Écrire(i)\nFin Pour") +
            badge(
              "i → " + [1, 3, 5].slice(0, p).join(" → ") + (done ? "" : " ?"),
            ),
        ) + choices(["1", "2", "3", "4", "5"], true)
      );
    case "divisor":
      return (
        board(
          badge("n = 6") +
            code(
              "Pour i de 1 à n - 1 Faire\n  Si n MOD i = 0 Alors\n    …\n  Fin Si\nFin Pour",
            ) +
            badge([1, 2, 3].slice(0, p).join(" + ") || "?"),
        ) + choices(["1", "2", "3", "4", "5", "6"], true)
      );
    case "traceFive":
    case "traceSix": {
      const n = id === "traceFive" ? 5 : 6;
      const rows = divisorTrace(n);
      const prior = rows[p - 1]?.sd ?? 0;
      return (
        board(
          badge(`n = ${n} · sd = ${prior}`) +
            `<code>Si n MOD i = 0 Alors sd ← sd + i</code><table class="truth loop-trace"><thead><tr><th>i</th><th>n MOD i</th><th>sd</th></tr></thead><tbody>${rows.map(({ i, r, sd }, idx) => `<tr class="${idx === p ? "current" : ""}"><td>${i}</td><td>${idx <= p ? r : "·"}</td><td>${idx < p ? sd : idx === p ? "?" : "·"}</td></tr>`).join("")}</tbody></table>`,
        ) + choices(["0", "1", "3", "6"])
      );
    }
    case "perfect":
      return (
        code(
          "sd ← 0\nPour i de 1 à n - 1 Faire\n  Si n MOD i = 0 Alors\n    sd ← ?\n  Fin Si\nFin Pour",
        ) + choices(["i", "sd + 1", "sd + i"])
      );
    case "firstRead": {
      const lines = ["Jusqu'à n > 0", "Répéter", "  Lire(n)"];
      return (
        code(answers.map((i, j) => (j < p ? lines[i] : "···")).join("\n")) +
        choices(lines, true)
      );
    }
    case "positive":
      return (
        board(
          code("Répéter\n  Lire(n)\nJusqu'à n > 0") +
            `<div class="letters">${[-3, 0, 4, 9].map((n, i) => `<span class="${i === turn ? "selected" : i < turn ? "cut" : ""}">${n}</span>`).join("")}</div>` +
            badge(`n = ${[-3, 0, 4][turn]}`),
        ) + choices([t("Read again", "Relire"), t("Stop", "Arrêter")])
      );
    case "stopTest":
      return (
        code("Répéter\n  Lire(n)\nJusqu'à …") +
        choices(["n ≥ 0", "n > 0", "n ≤ 0"])
      );
    case "whileTest":
      return (
        board(
          badge(turn ? 'ch ← "A·B"' : 'ch ← "AB"') +
            code('Tant que Pos(" ", ch) ≠ -1 Faire\n  …\nFin Tant Que'),
        ) + choices([t("Enter", "Entrer"), t("Skip", "Passer")])
      );
    case "spaces":
      return board(
        badge('Pos(" ", ch) = ' + (done ? "−1" : "?")) +
          `<div class="letters">${[...words[p]!].map((v, i) => (done ? `<span class="selected">${v}</span>` : option((v === " " ? "·" : v) + `<small>${i}</small>`, i))).join("")}</div>`,
      );
    case "eraseRange":
      return (
        board(
          badge('ch = "A·B" · p = 1') +
            badge(done ? 'ch = "AB"' : "Effacer(ch, p, ?)"),
        ) + choices(["p + 1", "p", "p + 2"])
      );
    case "clean":
      return (
        code(
          'Tant que Pos(" ", ch) … Faire\n  Effacer(ch, Pos(" ", ch), Pos(" ", ch) + 1)\nFin Tant Que',
        ) + choices(["> 0", "= -1", "≠ -1"])
      );
  }
}
