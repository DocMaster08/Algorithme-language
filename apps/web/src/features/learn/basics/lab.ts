import { t } from "../journal.js";
import { continuation } from "./continuation.js";
import { finished, type Attempt } from "./progress.js";
import type { RunRequest } from "../../../execution/protocol.js";

type LabId = keyof typeof continuation;
const lines = ["n ← n + 1", "Écrire(n)", "Lire(n)"];
const instructions = continuation.program.answer.map((index) => lines[index]!);
export function scoreRequest(input: string): RunRequest {
  return {
    source: ["Algorithme Score", "Début", ...instructions, "Fin"].join("\n"),
    input,
    declarations: [
      { table: "TDO", name: "n", definition: "entier", scope: "" },
    ],
  };
}
export const rollRequest: RunRequest = {
  source: "Algorithme DeSix\nDébut\nÉcrire(Aléa(1, 6))\nFin",
  input: "",
  declarations: [],
};

export function nextPrompt(id: LabId, position: number) {
  switch (id) {
    case "groups":
      return t(
        "Three trays are full. How many loose counters remain?",
        "Trois plateaux sont remplis. Combien de jetons restent en dehors ?",
      );
    case "logic":
      return position === 1
        ? t(
            "OU needs at least one Vrai. Will the lamp light?",
            "Pour OU, un seul Vrai suffit. La lampe s’allume-t-elle ?",
          )
        : t("ET needs both inputs to be Vrai.", "ET exige deux valeurs Vrai.");
    case "text":
      return t("Which character comes next?", "Quel caractère vient ensuite ?");
    case "program":
      return position === 1
        ? t(
            "The score is in n. Increase it by one.",
            "Le score est dans n. Augmente-le de un.",
          )
        : t(
            "Send the new value to the screen.",
            "Envoie la nouvelle valeur à l’écran.",
          );
    case "numbers":
      return t(
        "Count one side of the square.",
        "Compte les cases sur un côté du carré.",
      );
    case "codes":
      return t(
        "Now go from the code to its character.",
        "Passe maintenant du code au caractère.",
      );
    case "locate":
      return t(
        "Where does the first “an” begin?",
        "Où commence le premier « an » ?",
      );
    case "convert":
      return position === 1
        ? t(
            "Can the text be converted to a number?",
            "Peut-on convertir ce texte en nombre ?",
          )
        : t(
            "Convert the text, then add one.",
            "Convertis le texte puis ajoute un.",
          );
    case "slice":
      return t(
        "Tap the first letter outside the selection on the right.",
        "Touche la première lettre à exclure à droite.",
      );
  }
}
function strip(text: string, from = 0, end = 0, remove = false) {
  return (
    '<div class="letters">' +
    [...text]
      .map(
        (c, i) =>
          `<span class="${i >= from && i < end ? (remove ? "cut" : "selected") : ""}">${c}<small>${i}</small></span>`,
      )
      .join("") +
    "</div>"
  );
}
function numberLine(mark: number) {
  return `<div class="ticks-line" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<span class="${i === mark ? "pin" : ""}">${i === 0 ? "3" : i === 10 ? "4" : ""}</span>`).join("")}</div>`;
}
const cell = (name: string, value: string) =>
  `<div class="lab-cell"><small>${name}</small><strong>${value || "…"}</strong></div>`;
function inputForm(run: boolean) {
  return `<form id="number-form"><label>${t("Keyboard", "Clavier")}<input id="typed" type="text" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="${run ? "8" : "1 – 20"}" aria-describedby="response"></label><button class="primary">${run ? t("Run", "Exécuter") : t("Send", "Envoyer")} →</button></form>`;
}
export function labActivity(id: LabId, state: Attempt, initial: number) {
  const p = state.position,
    done = finished(id, state),
    answers = continuation[id].answer;
  const board = (code: string, body: string) =>
    `<div class="experiment"><code class="formula">${code}</code>${body}</div>`;
  // A turn may reuse the same option index as an earlier turn.
  function option(i: number, label: string, used = false) {
    const correct = done && answers.at(-1) === i;
    return `<button type="button" class="token ${used || correct ? "good" : state.mistake === i ? "miss" : ""}" data-pick="${i}" ${done || used ? "disabled" : ""}>${label}</button>`;
  }
  const choices = (values: string[]) =>
    `<div class="lab-options ${values.some((v) => v.length > 6) ? "long-options" : ""}">${values.map((v, i) => option(i, v)).join("")}</div>`;
  const flow = (...items: string[]) =>
    `<div class="lab-flow">${items.join('<span aria-hidden="true">→</span>')}</div>`;
  const badges = (values: string[]) =>
    `<div class="lab-badges">${values.map((v, i) => `<code class="${i < p ? "solved" : i === p ? "active" : ""}">${v}</code>`).join("")}</div>`;
  switch (id) {
    case "groups": {
      const trays = [5, 5, 5, 2]
        .map(
          (n) =>
            `<span class="${n === 2 ? "loose" : ""}">${"<b></b>".repeat(n)}</span>`,
        )
        .join("");
      return (
        board(
          `17 DIV 5 = ${p ? 3 : "?"} · 17 MOD 5 = ${done ? 2 : "?"}`,
          `<div class="trays" aria-label="${t("Three groups of five and two loose counters", "Trois groupes de cinq et deux jetons isolés")}">${trays}</div>`,
        ) + choices(["5", "2", "3"])
      );
    }
    case "real": {
      const tenth = done ? 4 : (state.tenth ?? 0);
      const value = (3 + tenth / 10).toFixed(1);
      const slider = `<div class="litres"><output for="amount" id="litres">${value} L</output><input type="range" id="amount" min="0" max="10" value="${tenth}" aria-label="${t("Litres per person", "Litres par personne")}" aria-valuetext="${value} L" ${done ? "disabled" : ""}>${numberLine(-1)}</div>`;
      return (
        board("17 / 5 = " + (done ? "3.4" : "?"), slider) +
        (done
          ? ""
          : `<button class="primary" id="check-amount">${t("Check my share", "Vérifier ma part")}</button>`)
      );
    }
    case "logic":
      return (
        board(
          "booléen",
          `<div class="lamps">${["NON Vrai", "Vrai OU Faux", "Vrai ET Faux"].map((v, i) => `<div class="${i === p ? "active" : ""}"><span class="${i < p ? (i === 1 ? "on" : "off") : ""}"></span><code>${v}</code><b>${i < p ? (i === 1 ? "Vrai" : "Faux") : "?"}</b></div>`).join("")}</div>`,
        ) + choices(["Vrai", "Faux"])
      );
    case "symbol":
      return (
        board("TDO · c · caractère", cell("c", done ? '"7"' : "")) +
        choices(["7", '"17"', '"7"'])
      );
    case "text":
      return (
        board(
          "TDO · classe · chaîne",
          strip("3SI".slice(0, p).padEnd(3, "·"), 0, p),
        ) +
        `<div class="lab-options">${["I", "3", "S"].map((v, i) => option(i, v, answers.slice(0, p).includes(i))).join("")}</div>`
      );
    case "read":
      return board(
        "Lire(n)",
        flow(
          done
            ? cell(t("Keyboard", "Clavier"), String(initial))
            : inputForm(false),
          cell("n · entier", done ? String(initial) : ""),
        ),
      );
    case "assign":
      return (
        board(
          "n ← 24",
          flow(
            cell(t("Before", "Avant") + " · n", String(initial)),
            cell(t("After", "Après") + " · n", done ? "24" : ""),
          ),
        ) + choices([String(initial), "24", String(initial + 24)])
      );
    case "write":
      return (
        board(
          'Écrire("Score", n, n + 1)',
          flow(
            cell("n", "24"),
            cell(t("Screen", "Écran"), done ? "Score, 24, 25" : "?"),
          ),
        ) + choices(["Score, 24, 24", "Score, n, n + 1", "Score, 24, 25"])
      );
    case "program": {
      const source = `<div class="puzzle lab-code"><code>Algorithme Score</code><code>Début</code>${instructions.map((v, i) => `<code class="${i === p ? "slot" : ""}">　${i < p ? v : "···"}</code>`).join("")}<code>Fin</code></div>`;
      const controls = done
        ? `${inputForm(true)}<div class="lab-cell"><small>${t("Screen", "Écran")}</small><output id="result" aria-live="polite"></output></div>`
        : lines
            .map((v, i) => option(i, v, answers.slice(0, p).includes(i)))
            .join("");
      return `<div class="split">${source}<div class="stack"><span class="caps">TDO · n · entier</span>${controls}</div></div>`;
    }
    case "numbers":
      return p === 0
        ? board("Arrondi(3.8)", numberLine(8)) + choices(["3", "4", "3.8"])
        : board(
            "Arrondi(3.8) = 4 · RacineCarré(16) = " + (done ? "4" : "?"),
            '<div class="unit-square">' + "<b></b>".repeat(16) + "</div>",
          ) + choices(["8", "16", "4"]);
    case "dice":
      return done
        ? board(
            "Aléa(1, 6)",
            `<output id="result" class="die" aria-live="polite"></output><button id="roll" class="plain">${t("Roll again", "Relancer")}</button>`,
          )
        : board("Aléa(?, ?)", '<div class="faces">⚀ ⚁ ⚂ ⚃ ⚄ ⚅</div>') +
            choices(["Aléa(1, 6)", "Aléa(0, 6)", "Aléa(1, 7)"]);
    case "truncate":
      return (
        board(
          "Ent(3.8)",
          `<div class="fraction">3<span class="${done ? "cut" : ""}">.8</span></div>`,
        ) + choices(["4", "0.8", "3"])
      );
    case "codes":
      return (
        board(
          p ? "Chr(67)" : 'Ord("B")',
          `<div class="letters ascii">${["A", "B", "C"].map((v, i) => `<span class="${(p && i === 1) || (done && i === 2) ? "selected" : ""}">${v}<small>${65 + i}</small></span>`).join("")}</div>`,
        ) + choices(p ? ['"C"', '"B"', '"A"'] : ["65", "66", "67"])
      );
    case "locate":
      return (
        board(
          p ? 'Long(ch) = 6 · Pos("an", ch)' : "Long(ch)",
          strip("banane", 1, done ? 3 : 0),
        ) + choices(p ? ["1", "2", "3"] : ["5", "4", "6"])
      );
    case "convert":
      return (
        board(
          p === 0
            ? "ConvCh(24)"
            : p === 1
              ? 'EstNum("24")'
              : 'Valeur("24") + 1',
          badges(['"24"', "Vrai", "25"].map((v, i) => (i < p ? v : "?"))),
        ) +
        choices(
          p === 0
            ? ['"24"', "24", "Vrai"]
            : p === 1
              ? ["Faux", "Vrai", "24"]
              : ['"241"', "24", "25"],
        )
      );
    case "slice":
      if (done)
        return board(
          "Sous_chaine(ch, 2, 5)",
          strip("banane", 2, 5) + '<code class="excerpt">“nan”</code>',
        );
      return board(
        `Sous_chaine(ch, ${p ? "2" : "d"}, f)`,
        `<div class="letters">${[..."banane"].map((v, i) => option(i, `${v}<small>${i}</small>`, p > 0 && i === 2)).join("")}</div>`,
      );
    case "erase":
      return (
        board(
          "Effacer(ch, 2, 5)",
          strip("banane", 2, 5, true) + (done ? strip("bae") : ""),
        ) + choices(['"nan"', '"bae"', '"ba"'])
      );
    case "upper":
      return (
        board(
          'classe ← "3si"',
          flow(
            cell("classe", "3si"),
            cell(t("Screen", "Écran"), done ? "3SI" : "?"),
          ),
        ) + choices(["Long(classe)", 'Pos("s", classe)', "Majus(classe)"])
      );
  }
}
