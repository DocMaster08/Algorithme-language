import { traceButton } from "../../playground/launch.js";
import { diagram } from "./diagrams.js";
import { journal, t } from "../journal.js";
import { describeRunFailure } from "../../../editor/text.js";
import { runCase } from "../assessment.js";
import type { Attempt } from "./progress.js";
import { lessonRequest, type ExampleId } from "./course-examples.js";
const gradeRows = [
  ["Lina Ben Ali", "G2", "101", "O"],
  ["Amir Salem", "G1", "102", "N"],
  ["Nour Saïd", "G2", "103", "O"],
  ["Rami Kefi", "G4", "104", "O"],
];
import { escapeText } from "./mission-view.js";

type Field = {
  name: string;
  options?: string[];
  min?: number;
  max?: number;
  multiline?: boolean;
  decimal?: boolean;
};
type Example = {
  fields: Field[];
  rows: string[][];
  limit?: number;
  minRows?: number;
  caption: string;
};
const number = (
  name: string,
  min: number,
  max: number,
  decimal = false,
): Field => ({ name, min, max, decimal });
const sex: Field = { name: "sexe", options: ["F", "G"] };
const grades = ["G1", "G2", "G3", "G4"];
const grade = number("moy", 0, 20, true);
function config(id: ExampleId): Example {
  switch (id) {
    case "facDeclare":
      return {
        fields: [number("nb", 0, 1000)],
        rows: [["5"]],
        caption: t("Total fare", "Prix total"),
      };
    case "facPerfect":
      return {
        fields: [number("n", 1, 1000)],
        rows: [["28"]],
        caption: t(
          "Divisor sum and perfect-number test",
          "Somme des diviseurs et test de perfection",
        ),
      };
    case "facSwap":
      return {
        fields: [number("a", -999, 999), number("b", -999, 999)],
        rows: [["3", "8"]],
        caption: t("After swapping", "Après échange"),
      };
    case "facText":
      return {
        fields: [{ name: "ch" }, { name: t("Find", "Chercher") }],
        rows: [["TURBO PASCAL", "PASCAL"]],
        caption: t("Position and match, or 0", "Position et extrait, ou 0"),
      };
    case "facEdit":
      return {
        fields: [number("n", 0, 9999)],
        rows: [["12"]],
        caption: t("New label", "Nouvelle étiquette"),
      };
    case "facComplex":
      return {
        fields: ["x.re", "x.im", "y.re", "y.im"].map((key) =>
          number(key, -100, 100),
        ),
        rows: [["2", "3", "4", "1"]],
        caption: t(
          "Real, then imaginary part",
          "Parties réelle puis imaginaire",
        ),
      };
    case "facHanoi":
      return {
        fields: [number("n", 1, 5)],
        rows: [["3"]],
        caption: t("Moves from A to B", "Déplacements de A vers B"),
      };
    case "facHead":
    case "facLifo":
      return {
        fields: [number("Elem", -999, 999)],
        rows: [["4"], ["8"], ["5"]],
        limit: 12,
        caption:
          id === "facHead"
            ? t("From head to tail", "De la tête à la fin")
            : t("Pop order", "Ordre de dépilement"),
      };
    case "cubes":
      return { fields: [number("n", 1, 100)], rows: [["2"]], caption: "Sₙ" };
    case "fileRanking":
      return {
        fields: [{ name: "nom" }, grade],
        rows: [
          ["Aziz", "19"],
          ["Lina", "12"],
          ["Rim", "15"],
        ],
        minRows: 3,
        limit: 9,
        caption: t("Honours in rank order", "Mentions par ordre de mérite"),
      };
    case "armstrong":
      return {
        fields: [number("T", 100, 999)],
        rows: [["125"], ["153"], ["210"], ["370"]],
        minRows: 4,
        limit: 14,
        caption: t("Armstrong numbers", "Nombres d’Armstrong"),
      };
    case "filePasses":
      return {
        fields: [{ name: t("Animal", "Animal") }],
        rows: [["Lion"], ["Zèbre"], ["Gazelle"]],
        minRows: 3,
        limit: 29,
        caption: "animaux.txt",
      };
    case "insertKey":
    case "shellGap":
      return {
        fields: [number("T", -999, 999)],
        rows: [["8"], ["3"], ["4"], ["1"], ["2"], ["6"], ["7"]],
        minRows: 2,
        limit: 14,
        caption: t("Sorted array", "Tableau trié"),
      };
    case "calls":
      return { fields: [number("n", 0, 30)], rows: [["6"]], caption: "Som(n)" };
    case "thue":
      return {
        fields: [{ name: "U₀", options: ["0", "1"] }, number("n", 3, 8)],
        rows: [["0", "5"]],
        caption: "Thue–Morse",
      };
    case "differences":
      return {
        fields: [number("x", 1, 999), number("y", 1, 999)],
        rows: [["120", "50"]],
        caption: "PGCD",
      };
    case "constantsSeries":
      return { fields: [number("n", 2, 5000)], rows: [["100"]], caption: "πₙ" };
    case "euclidCode":
    case "multiples":
      return {
        fields: [
          number("a", 1, 999),
          number("b", id === "euclidCode" ? 0 : 1, 999),
        ],
        rows: [id === "euclidCode" ? ["15", "27"] : ["6", "8"]],
        caption: id === "euclidCode" ? "PGCD" : "PPCM",
      };
    case "primeStop":
    case "factorTree":
    case "product":
      return {
        fields: [
          number("n", id === "factorTree" ? 2 : 0, id === "product" ? 50 : 999),
        ],
        rows: [[id === "primeStop" ? "21" : id === "factorTree" ? "60" : "4"]],
        caption:
          id === "primeStop"
            ? t(
                "Count divisors / Stop early",
                "Compter les diviseurs / Arrêt anticipé",
              )
            : id === "factorTree"
              ? "Fact"
              : "n!",
      };
    case "studentDate":
      return {
        fields: [
          { name: "nom" },
          { name: "prenom" },
          sex,
          number("jour", 1, 31),
          { name: "mois" },
          number("annee", 1, 9999),
          grade,
        ],
        rows: [
          ["Kéfi", "Nour", "F", "27", "11", "1983", "13.25"],
          ["Ben Ali", "Ali", "G", "3", "02", "1984", "15"],
          ["Salem", "Inès", "F", "1", "10", "1983", "16"],
          ["Kefi", "Aziz", "G", "16", "07", "1983", "14"],
        ],
        minRows: 4,
        limit: 30,
        caption: t("Name, birth year, average", "Prénom, année, moyenne"),
      };
    case "gradeCount":
      return {
        fields: [
          { name: "nom" },
          { name: "grade", options: grades },
          number("code", 0, 999999999),
          { name: "am", options: ["O", "N"] },
        ],
        rows: gradeRows,
        minRows: 4,
        limit: 120,
        caption: t(
          "All employees, count and percentage",
          "Fiches, effectif et pourcentage",
        ),
      };
    case "countBoys":
      return {
        fields: [
          { name: "nom_prenom" },
          sex,
          { name: "date_naissance" },
          ...[1, 2, 3].map((i) => ({ ...grade, name: "note" + i })),
        ],
        rows: [
          ["Nour Kéfi", "F", "27/11/1983", "10", "15", "20"],
          ["Sami Ali", "G", "11/06/1983", "12", "13", "14"],
          ["Rim Salem", "F", "10/04/1983", "15", "13", "10"],
          ["Amir Kefi", "G", "18/02/1984", "10", "18", "14"],
        ],
        minRows: 1,
        limit: 30,
        caption: t(
          "Student records and count of G",
          "Fiches et nombre de garçons",
        ),
      };
    case "readWhole":
    case "averageFile":
      return {
        fields: [{ name: "notes.txt", multiline: true }],
        rows: [["10\n13.5\n14"]],
        caption: id === "readWhole" ? "ch" : "moyenne.txt",
      };
    case "positiveFile":
      return {
        fields: [
          {
            name: t(
              "Integers ending with a negative value",
              "Entiers terminés par un nombre négatif",
            ),
          },
        ],
        rows: [["8 0 13 -1"]],
        caption: "Nombres.FCH",
      };
    case "seekFile":
      return {
        fields: [
          {
            name: t("Cursor position", "Position du pointeur"),
            options: ["0", "1", "2", "3", "4"],
          },
        ],
        rows: [["2"]],
        caption: t("Size and next value", "Taille et prochaine valeur"),
      };
  }
}

export function mountExample(
  root: HTMLElement,
  id: ExampleId,
  attempt: Attempt,
  signal: AbortSignal,
  save: () => void,
) {
  const { fields, rows, minRows = 1, limit = 1, caption } = config(id);
  const staff = id === "gradeCount";
  const defaults = [...rows.flat(), ...(staff ? ["G2"] : [])];
  let values = attempt.example ?? [...defaults];
  const count = () => (values.length - Number(staff)) / fields.length;
  if (!Number.isInteger(count()) || count() < minRows || count() > limit)
    values = [...defaults];
  const { source, declarations } = lessonRequest(id, "");
  root.innerHTML = `<strong>${t("Try your own data", "Essaie tes données")}</strong>
 ${["filePasses", "fileRanking", "readWhole", "averageFile", "countBoys", "positiveFile", "seekFile"].includes(id) ? `<small>${t("These virtual files are created anew on every run.", "Ces fichiers virtuels sont recréés à chaque exécution.")}</small>` : ""}
 <div class="example-trace"></div>
 <form class="example-form"><div class="example-data"></div>
 <div class="example-actions">
 ${limit > 1 ? `<button type="button" class="plain" data-add>+ ${t("Row", "Ligne")}</button><button type="button" class="light" data-remove>${t("Remove last", "Retirer la dernière")}</button>` : ""}
 <button type="button" data-restore class="light">${t("Reset", "Réinitialiser")}</button>
 <button class="primary">${t("Run", "Exécuter")}</button></div></form>
 <div class="lab-error" role="alert"></div><small>${caption}</small><output class="actual-results" role="status"></output>
 <details><summary>${t("Source and declarations", "Code et déclarations")}</summary>
 <div class="price-types">${(declarations ?? []).map((r) => `<div><strong>${r.table}</strong><code>${r.name}</code><span>${escapeText(r.definition)}${r.scope ? " · " + r.scope : ""}</span></div>`).join("")}</div>
 <div class="puzzle decision-code"><code>${escapeText(source)}</code></div></details>`;
  const form = root.querySelector("form")!;
  const table = root.querySelector<HTMLElement>(".example-data")!;
  const trace = root.querySelector<HTMLElement>(".example-trace")!;
  function showData() {
    if (staff) {
      table
        .querySelectorAll(".example-row")
        .forEach((row, i) =>
          row.classList.toggle(
            "matched",
            values[i * fields.length + 1] === values.at(-1),
          ),
        );
    }
    if (id === "seekFile")
      trace.innerHTML = diagram(
        {
          tiles: {
            name: "Nombres.FCH",
            items: ["8", "0", "13", "4"],
            cursor: Number(values[0]),
          },
        },
        false,
      );
  }
  const output = root.querySelector("output")!,
    error = root.querySelector<HTMLElement>(".lab-error")!;
  let run: AbortController | undefined;
  function cancel() {
    run?.abort();
    error.textContent = output.textContent = "";
  }
  signal.addEventListener("abort", cancel, { once: true });
  function edited() {
    cancel();
    if (id === "euclidCode") trace.textContent = "";
    showData();
    attempt.example = values;
    save();
  }
  function field({ name, min, max, decimal, options, multiline }: Field) {
    const input = options
      ? `<select>${options.map((x) => `<option>${x}</option>`).join("")}</select>`
      : multiline
        ? '<textarea rows="4" maxlength="300"></textarea>'
        : min !== undefined
          ? `<input type="number" min="${min}" max="${max}" step="${decimal ? "any" : 1}">`
          : `<input maxlength="${id === "positiveFile" ? 240 : 40}">`;
    return `<label>${name}${input}</label>`;
  }
  function render() {
    table.innerHTML =
      '<div class="example-list">' +
      Array.from(
        { length: count() },
        (_, i) =>
          `<div class="example-row">${limit > 1 ? `<b>[${i}]</b>` : ""}${fields.map(field).join("")}</div>`,
      ).join("") +
      "</div>" +
      (staff
        ? field({ name: t("Find grade", "Grade recherché"), options: grades })
        : "");
    table
      .querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input,select,textarea")
      .forEach((el, i) => {
        el.value = values[i]!;
        el.required = true;
        el.oninput = () => {
          values[i] = el.value;
          edited();
        };
      });
    showData();
    if (limit > 1) {
      form.querySelector<HTMLButtonElement>("[data-add]")!.disabled =
        count() >= limit;
      form.querySelector<HTMLButtonElement>("[data-remove]")!.disabled =
        count() <= minRows;
    }
  }
  function readExample() {
    if (!form.checkValidity() || values.some((v) => !v.trim())) {
      error.textContent = t(
        "Complete all fields within the indicated limits.",
        "Complète tous les champs en respectant les limites.",
      );
      return;
    }
    let lines = Array.from(
      table.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input,select,textarea"),
      (field) => field.value.trim(),
    );
    if (limit > 1) lines.unshift(String(count()));
    if (id === "readWhole" || id === "averageFile") {
      lines = lines[0]!.split(/\r?\n/).map((v) => v.trim());
      if (
        lines.length > 30 ||
        lines.some((v) => !/^\d+(\.\d+)?$/.test(v) || Number(v) > 20)
      ) {
        error.textContent = t(
          "Enter 1–30 marks from 0 to 20, one per line. Use a decimal point.",
          "Saisis 1 à 30 notes de 0 à 20, une par ligne. Utilise le point décimal.",
        );
        return;
      }
      lines.unshift(String(lines.length));
    }
    if (id === "positiveFile") {
      lines = lines[0]!.split(/\s+/);
      if (
        lines.some((v) => !/^-?\d+$/.test(v)) ||
        !lines.some((v) => Number(v) < 0)
      ) {
        error.textContent = t(
          "Separate integers with spaces and include a negative stop value.",
          "Sépare les entiers par des espaces et ajoute une valeur négative pour arrêter.",
        );
        return;
      }
    }
    if (id === "euclidCode") {
      let a = Number(lines[0]),
        b = Number(lines[1]);
      const chain = [`(${a}, ${b})`];
      while (b > 0) {
        [a, b] = [b, a % b];
        chain.push(`(${a}, ${b})`);
      }
      trace.textContent = chain.join(" → ");
    }
    return lessonRequest(id, lines.join("\n"));
  }
  form
    .querySelector("[data-restore]")!
    .before(traceButton(readExample, { signal }));
  async function execute() {
    cancel();
    const request = readExample();
    if (!request) return;
    const current = (run = new AbortController());
    output.textContent = t("Running…", "Exécution…");
    try {
      const trial = await runCase(request, current.signal);
      if (!trial || current.signal.aborted) return;
      output.textContent =
        trial.result.kind === "done"
          ? trial.output.trim() ||
            (id === "fileRanking"
              ? t("No qualifying student", "Aucun élève retenu")
              : id === "armstrong"
                ? t("No matching number", "Aucun nombre correspondant")
                : t("Empty file", "Fichier vide"))
          : describeRunFailure(trial.result, journal.language);
    } catch {
      if (!current.signal.aborted)
        output.textContent = t(
          "Run failed. Try again.",
          "Échec de l’exécution. Réessaie.",
        );
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    void execute();
  };
  form.querySelector<HTMLButtonElement>("[data-restore]")!.onclick = () => {
    values = [...defaults];
    edited();
    render();
    void execute();
  };
  if (limit > 1) {
    form.querySelector<HTMLButtonElement>("[data-add]")!.onclick = () => {
      values.splice(
        count() * fields.length,
        0,
        ...fields.map((f) => f.options?.[0] ?? ""),
      );
      edited();
      render();
      table
        .querySelector<HTMLInputElement>(".example-row:last-of-type input")
        ?.focus();
    };
    form.querySelector<HTMLButtonElement>("[data-remove]")!.onclick = () => {
      values.splice((count() - 1) * fields.length, fields.length);
      edited();
      render();
    };
  }
  render();
  void execute();
}
