import { t } from "../journal.js";
import { arraySteps, isPriceProgram, type ArrayId } from "./array-steps.js";
import { finished, type Attempt } from "./progress.js";
import {
  weekly,
  products,
  sum,
  weekType,
  matrixType,
  address,
  priceView,
} from "./price-program.js";

export function arrayPrompt(id: ArrayId, p: number) {
  switch (id) {
    case "arrayIndex":
      return p === 1
        ? t(
            "Now select the fourth cell.",
            "Sélectionne maintenant la quatrième case.",
          )
        : t("Finish with the last cell.", "Termine par la dernière case.");
    case "namedArray":
    case "namedMatrix":
      return t(
        "Use this type name in the TDO.",
        "Reprends ce nom de type dans le TDO.",
      );
    case "fillWeek":
      return (
        t("Place the next price in T[", "Place le prix suivant dans T[") +
        p +
        "]."
      );
    case "weekSum":
      return (
        t("Add the highlighted price to ", "Ajoute le prix surligné à ") +
        sum(weekly.slice(0, p)) +
        "."
      );
    case "coordinates":
      return (
        t("Find M", "Repère M") +
        address(arraySteps.coordinates.answer[p]!) +
        "."
      );
    case "nestedBounds":
      return t(
        "Now visit all seven days.",
        "Parcours maintenant les sept jours.",
      );
    case "nextRow":
      return p === 2
        ? t(
            "The first row is full. Where does j restart?",
            "La première ligne est pleine. Où reprend j ?",
          )
        : t("Which cell comes next?", "Quelle case vient ensuite ?");
  }
}
const board = (html: string) =>
  `<div class="experiment array-board">${html}</div>`;
const code = (s: string) =>
  `<div class="puzzle decision-code"><code>${s}</code></div>`;
const tag = (s: string) => `<span class="decision-tag">${s}</span>`;
function declaration(table: string, name: string, definition: string) {
  return `<div class="array-declaration"><b>${table}</b><code>${name}</code><span>${definition || "?"}</span></div>`;
}
export function arrayActivity(id: ArrayId, a: Attempt) {
  if (isPriceProgram(id)) return priceView(id);
  const p = a.position;
  const done = finished(id, a);
  const seq = arraySteps[id].answer;
  const selected = seq.slice(0, p);
  function button(i: number, body: string, active = false, label = "") {
    const state = a.mistake === i ? "miss" : active ? "good" : "";
    return `<button type="button" data-pick="${i}" class="token ${state}" ${label ? `aria-label="${label}"` : ""} ${done ? "disabled" : ""}>${body}</button>`;
  }
  const choices = (...options: string[]) =>
    `<div class="lab-options decision-options ${options.some((v) => v.length > 18) ? "stacked" : ""}">${options.map((v, i) => button(i, v, done && seq.at(-1) === i)).join("")}</div>`;
  function strip(values: (string | number)[], interactive = false) {
    return `<div class="week-strip">${values
      .map((v, i) => {
        const content = `<strong>${v}</strong><small>T[${i}]</small>`;
        if (interactive) return button(i, content, selected.includes(i));
        return `<span class="${i === p && !done ? "now" : i < p ? "stored" : ""}">${content}</span>`;
      })
      .join("")}</div>`;
  }
  function matrix() {
    const fill = id === "nextRow";
    const current = fill ? 4 + p : seq[p - 1];
    const headers = weekly
      .map(
        (_, j) =>
          `<b class="${current !== undefined && j === current % 7 ? "axis-lit" : ""}">${j}</b>`,
      )
      .join("");
    return `<div class="array-grid"><b>i/j</b>${headers}${products
      .map((v, i) => {
        const row = Math.floor(i / 7);
        const rowTag =
          i % 7 === 0
            ? `<b class="${current !== undefined && row === Math.floor(current / 7) ? "axis-lit" : ""}">${row}</b>`
            : "";
        const stored = fill && i < 5 + p;
        const value = fill && !stored ? "·" : String(v);
        return (
          rowTag +
          button(
            i,
            value,
            stored || selected.includes(i),
            (fill ? "T" : "M") + address(i) + " · " + value,
          )
        );
      })
      .join("")}</div>`;
  }
  switch (id) {
    case "elementType":
      return board(
        tag(t("Integer cells", "Cases de type entier")) +
          strip([7, -4, done ? 12 : '"12"', 0, 18], true),
      );
    case "arrayIndex":
      return board(
        tag(p ? "T[" + seq[p - 1] + "] = " + weekly[seq[p - 1]!] : "T[?]") +
          strip(weekly, true),
      );
    case "directArray":
      return (
        board(declaration("TDO", "T", done ? weekType : "")) +
        choices("Tableau de 6 entiers", weekType, "Tableau de 7 réels")
      );
    case "namedArray":
      return (
        board(
          declaration("TDNT", "Semaine", p ? weekType : "") +
            (p ? declaration("TDO", "T", done ? "Semaine" : "") : ""),
        ) +
        (p
          ? choices("Semaine", "T", "entier")
          : choices("entier", "Tableau de 6 entiers", weekType))
      );
    case "weekRange":
      return (
        board(
          code(
            `Pour i de ${done ? "0 à 6" : "? à ?"} Faire\n  Lire(T[i])\nFin Pour`,
          ),
        ) + choices("1 à 7", "0 à 7", "0 à 6")
      );
    case "fillWeek":
      return board(
        tag(
          done
            ? t("Week loaded", "Semaine remplie")
            : `i = ${p} · ${t("Input", "Saisie")} = ${weekly[p]}`,
        ) +
          strip(
            weekly.map((v, i) => (i < p ? v : "…")),
            true,
          ),
      );
    case "weekSum": {
      const i = done ? p - 1 : p;
      const prior = sum(weekly.slice(0, i));
      const price = weekly[i]!;
      const values = [prior, prior + price * 2];
      values.splice(seq[i]!, 0, prior + price);
      return (
        board(
          tag(`${prior} + ${price} = ${done ? prior + price : "?"}`) +
            strip(weekly) +
            `<div class="array-meter"><span style="width:${(100 * sum(weekly.slice(0, p))) / sum(weekly)}%"></span></div><small>${p} / 7 · s = ${sum(weekly.slice(0, p))}</small>`,
        ) + choices(...values.map(String))
      );
    }
    case "coordinates":
      return board(
        tag(done ? "M[4,6] = 57" : "M" + address(seq[p]!)) + matrix(),
      );
    case "directMatrix":
      return (
        board(declaration("TDO", "M", done ? matrixType : "")) +
        choices(
          matrixType,
          "Tableau de 7 lignes et 5 colonnes d’entiers",
          "Tableau de 4 lignes et 6 colonnes d’entiers",
        )
      );
    case "namedMatrix":
      return (
        board(
          declaration("TDNT", "TAB", p ? matrixType : "") +
            (p ? declaration("TDO", "T", done ? "TAB" : "") : ""),
        ) +
        (p
          ? choices("entier", "T", "TAB")
          : choices(weekType, matrixType, "Tableau de 35 entiers"))
      );
    case "nestedBounds":
      return (
        board(
          code(
            `Pour i de 0 à ${p ? 4 : "?"} Faire\n  Pour j de 0 à ${done ? 6 : "?"} Faire\n    Lire(T[i,j])\n  Fin Pour\nFin Pour`,
          ),
        ) + choices("6", "4", p ? "7" : "5")
      );
    case "nextRow":
      return board(
        tag(t("Last read", "Dernière lecture") + " · T" + address(4 + p)) +
          matrix(),
      );
    case "grandTotal":
      return (
        board(
          code(
            `${done ? "s ← 0" : "①"}\nPour i de 0 à 4 Faire\n  ${done ? "" : "②\n  "}Pour j de 0 à 6 Faire\n    ${done ? "" : "③\n    "}s ← s + T[i,j]\n  Fin Pour\nFin Pour`,
          ),
        ) + choices("①", "②", "③")
      );
  }
}
