import type { RunRequest } from "../../../execution/protocol.js";
import { describeRunFailure } from "../../../editor/text.js";
import { runCase } from "../assessment.js";
import { journal, t } from "../journal.js";
import type { Attempt } from "./progress.js";
import type { PriceId } from "./array-steps.js";

export const weekly = [12500, 5410, 3000, 4320, 10235, 44500, 2000];
// The book specifies the shape but no individual prices for Activity 2.
export const products = Array.from(
  { length: 35 },
  (_, k) => 10 * (1 + Math.floor(k / 7)) + (k % 7) + 1,
);
export const weekType = "Tableau de 7 entiers";
export const matrixType = "Tableau de 5 lignes et 7 colonnes d’entiers";
export const sum = (values: number[]) =>
  values.reduce((total, x) => total + x, 0);
export const example = (id: PriceId) =>
  id === "weekProgram" ? weekly : products;
export const address = (k: number) => `[${Math.floor(k / 7)},${k % 7}]`;

export function priceCases(id: PriceId) {
  const values = example(id);
  return [
    values,
    values.map((_, i) => (i === values.length - 1 ? 50 : 0)),
    values.map((_, i) => (i === 0 ? 7 : i % 5)),
  ];
}
function program(id: PriceId, [cell, update]: string[]) {
  const loop = (line: string) =>
    id === "weekProgram"
      ? `  Pour i de 0 à 6 Faire
    ${line}
  Fin Pour`
      : `  Pour i de 0 à 4 Faire
    Pour j de 0 à 6 Faire
      ${line}
    Fin Pour
  Fin Pour`;
  return `Algorithme Somme
Début
${loop(`Lire(${cell})`)}
  s ← 0
${loop(`s ← ${update}`)}
  Écrire(s)
Fin`;
}
function priceDeclarations(
  id: PriceId,
): NonNullable<RunRequest["declarations"]> {
  const matrix = id === "matrixProgram";
  const declarations: NonNullable<RunRequest["declarations"]> = [
    {
      table: "TDO",
      name: "T",
      definition: matrix ? "TAB" : weekType,
      scope: "",
    },
    {
      table: "TDO",
      name: matrix ? "i, j, s" : "i, s",
      definition: "entier",
      scope: "",
    },
  ];
  return matrix
    ? [
        { table: "TDNT", name: "TAB", definition: matrixType, scope: "" },
        ...declarations,
      ]
    : declarations;
}
export function priceRequest(
  id: PriceId,
  fields: string[],
  values: number[],
): RunRequest {
  return {
    source: program(id, fields),
    input: values.join("\n"),
    declarations: priceDeclarations(id),
  };
}
export function priceView(id: PriceId) {
  const matrix = id === "matrixProgram";
  const template = program(
    id,
    [t("Price cell", "Case du prix"), t("New sum", "Nouvelle somme")].map(
      (label) =>
        `<input class="predicate" aria-label="${label}" spellcheck="false" autocomplete="off" maxlength="72" placeholder="…">`,
    ),
  );
  const declarations = priceDeclarations(id);
  const labels = Array.from({ length: 7 }, (_, i) => `<b>${i}</b>`).join("");
  return `<div class="prices challenge">
 <div class="price-types">${declarations.map((r) => `<div><strong>${r.table}</strong><code>${r.name}</code><span>${r.definition}</span></div>`).join("")}</div>
 <div class="puzzle decision-code"><code>${template}</code></div>
 <div class="price-heading"><strong>${matrix ? t("Products × days", "Produits × jours") : t("Daily prices", "Prix par jour")}</strong><button type="button" class="light" id="restore-prices">${t("Reset prices", "Rétablir les prix")}</button></div>
 <div class="price-inputs ${matrix ? "many" : "single"}">${matrix ? "<b>i/j</b>" : ""}${labels}
 ${example(id)
   .map(
     (_, i) =>
       `${matrix && i % 7 === 0 ? `<b>${i / 7}</b>` : ""}<label><small>${i}</small><input aria-label="T${matrix ? address(i) : "[" + i + "]"}" inputmode="numeric" maxlength="8" autocomplete="off"></label>`,
   )
   .join("")}</div>
 <div class="try-input"><button id="run-prices" class="plain">${t("Run with these prices", "Tester ces prix")}</button><button id="check-prices" class="primary">${t("Check all cases", "Vérifier tous les cas")}</button></div>
 <output id="price-output" role="status"></output></div>`;
}
export function mountPrices(
  root: HTMLElement,
  id: PriceId,
  a: Attempt,
  signal: AbortSignal,
  save: () => void,
  complete: () => void,
) {
  const fields = Array.from(
    root.querySelectorAll<HTMLInputElement>(".prices .predicate"),
  );
  const cells = Array.from(
    root.querySelectorAll<HTMLInputElement>(".price-inputs input"),
  );
  const output = root.querySelector<HTMLOutputElement>("#price-output")!;
  const check = root.querySelector<HTMLButtonElement>("#check-prices")!;
  const run = root.querySelector<HTMLButtonElement>("#run-prices")!;
  const code = (a.expressions ??= ["", ""]);
  const prices = (a.prices ??= example(id).map(String));
  let pending: AbortController | undefined;
  function cancel() {
    pending?.abort();
    pending = undefined;
    output.textContent = "";
    run.disabled = check.disabled = false;
  }
  signal.addEventListener("abort", cancel, { once: true });
  function bind(inputs: HTMLInputElement[], values: string[]) {
    inputs.forEach((input, i) => {
      input.value = values[i]!;
      input.oninput = () => {
        cancel();
        values[i] = input.value;
        input.removeAttribute("aria-invalid");
        save();
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") run.click();
      };
    });
  }
  bind(fields, code);
  bind(cells, prices);
  if (a.position === 1) fields.forEach((field) => (field.readOnly = true));
  root.querySelector<HTMLButtonElement>("#restore-prices")!.onclick = () => {
    cancel();
    example(id).forEach((v, i) => {
      prices[i] = cells[i]!.value = String(v);
      cells[i]!.removeAttribute("aria-invalid");
    });
    save();
  };
  async function evaluate(all: boolean) {
    cancel();
    const blank = fields.find((f) => !f.value.trim());
    const invalid =
      blank ?? (!all && cells.find((c) => !/^\d+$/.test(c.value.trim())));
    if (invalid) {
      invalid.focus();
      invalid.setAttribute("aria-invalid", "true");
      output.textContent = blank
        ? t("Fill both expressions first.", "Complète les deux expressions.")
        : t(
            "Enter a nonnegative whole price.",
            "Saisis un prix entier positif ou nul.",
          );
      return;
    }
    const controller = (pending = new AbortController());
    run.disabled = check.disabled = true;
    output.textContent = t("Running…", "Exécution…");
    try {
      for (const values of all ? priceCases(id) : [prices.map(Number)]) {
        const trial = await runCase(
          priceRequest(id, code, values),
          controller.signal,
        );
        if (!trial || controller.signal.aborted) return;
        if (trial.result.kind !== "done") {
          output.textContent = describeRunFailure(
            trial.result,
            journal.language,
          );
          return;
        }
        const actual = trial.output.trim();
        const expected = sum(values);
        if (actual !== String(expected)) {
          const rows = Array.from({ length: values.length / 7 }, (_, i) =>
            values.slice(i * 7, i * 7 + 7).join("  "),
          );
          output.textContent = [
            t("Check these prices", "Vérifie ces prix"),
            ...rows,
            t("Expected ", "Somme attendue ") +
              expected +
              t(" · Your total ", " · Ta somme ") +
              (actual || "—"),
          ].join("\n");
          return;
        }
        if (!all) {
          output.textContent = t("✓ Total ", "✓ Somme ") + actual;
          return;
        }
      }
      if (!a.position) complete();
      else
        output.textContent = t(
          "All three tests passed.",
          "Les trois tests ont réussi.",
        );
    } catch {
      if (!controller.signal.aborted)
        output.textContent = t(
          "Run failed. Try again.",
          "Échec de l’exécution. Réessaie.",
        );
    } finally {
      if (controller === pending) run.disabled = check.disabled = false;
    }
  }
  run.onclick = () => void evaluate(false);
  check.onclick = () => void evaluate(true);
}
