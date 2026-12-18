import { journal, t } from "../journal.js";
import { runCase } from "../assessment.js";
import { describeRunFailure } from "../../../editor/text.js";
import type { RunRequest } from "../../../execution/protocol.js";
import type { Attempt } from "./progress.js";

export type Challenge = "parityCode" | "signCode";
export function isChallenge(id: string): id is Challenge {
  return id === "parityCode" || id === "signCode";
}
export function inputs(id: Challenge) {
  return id === "parityCode" ? [8, 7, 0, -4, -3, 1] : [-4, 3, 0, -1, 1, 12];
}
function messages(id: Challenge) {
  return id === "parityCode"
    ? [t("Even", "Pair"), t("Odd", "Impair")]
    : [t("Negative", "Négatif"), t("Positive", "Positif"), t("Zero", "Nul")];
}
export function expected(id: Challenge, n: number) {
  const words = messages(id);
  return words[
    id === "parityCode" ? (n % 2 === 0 ? 0 : 1) : n < 0 ? 0 : n > 0 ? 1 : 2
  ]!;
}
const prompt = () => t("Enter an integer", "Entrez un entier");
function program(id: Challenge, conditions: string[]) {
  const [first, second, third] = messages(id);
  return [
    "Algorithme " + (id === "parityCode" ? "Parite" : "Signe"),
    "Début",
    `  Écrire("${prompt()}")`,
    "  Lire(n)",
    `  Si ${conditions[0]} Alors`,
    `    Écrire(n, "${first}")`,
    ...(id === "signCode"
      ? [`  Sinon Si ${conditions[1]} Alors`, `    Écrire(n, "${second}")`]
      : []),
    "  Sinon",
    `    Écrire(n, "${third ?? second}")`,
    "  Fin Si",
    "Fin",
  ].join("\n");
}
export function decisionRequest(
  id: Challenge,
  conditions: string[],
  n: number,
): RunRequest {
  return {
    source: program(id, conditions),
    input: String(n),
    declarations: [
      { table: "TDO", name: "n", definition: "entier", scope: "" },
    ],
  };
}
export function challengeView(id: Challenge) {
  // Only the static template enters the markup. Restore drafts through input.value.
  const fields = [1, 2].map(
    (i) =>
      `<input class="predicate" maxlength="80" autocomplete="off" spellcheck="false" aria-label="Condition ${i}" placeholder="…">`,
  );
  return `<div class="challenge">
 <div class="caps">TDO · n · entier</div>
 <div class="puzzle decision-code"><code>${program(id, fields)}</code></div>
 <div class="try-input"><label>n <input id="sample-n" maxlength="8" autocomplete="off"></label>
 <button class="plain" id="try-case">${t("Run", "Exécuter")}</button>
 <button class="primary" id="check-cases">${t("Check all cases", "Vérifier tous les cas")}</button></div>
 <div class="path-history cases">${inputs(id)
   .map((n) => `<span data-case="${n}">${n}</span>`)
   .join("")}</div>
 <output id="case-result" role="status"></output></div>`;
}
export function mountChallenge(
  root: HTMLElement,
  id: Challenge,
  attempt: Attempt,
  signal: AbortSignal,
  save: () => void,
  complete: () => void,
) {
  const fields = Array.from(
    root.querySelectorAll<HTMLInputElement>(".predicate"),
  );
  const sample = root.querySelector<HTMLInputElement>("#sample-n")!;
  const result = root.querySelector<HTMLOutputElement>("#case-result")!;
  const check = root.querySelector<HTMLButtonElement>("#check-cases")!;
  const run = root.querySelector<HTMLButtonElement>("#try-case")!;
  const done = attempt.position === 1;
  const cases = root.querySelectorAll<HTMLElement>("[data-case]");
  const conditions = (attempt.conditions ??= ["", ""]);
  let pending: AbortController | undefined;
  signal.addEventListener("abort", () => pending?.abort(), { once: true });
  function cancel() {
    pending?.abort();
    run.disabled = check.disabled = false;
    result.textContent = "";
  }
  function resetTests() {
    for (const badge of cases) {
      const n = Number(badge.dataset.case);
      badge.className = done ? "passed" : "";
      badge.textContent = done ? `✓ ${n} → ${expected(id, n)}` : String(n);
    }
  }
  resetTests();
  fields.forEach((field, i) => {
    field.value = conditions[i]!;
    field.readOnly = done;
    field.oninput = () => {
      cancel();
      resetTests();
      field.removeAttribute("aria-invalid");
      conditions[i] = field.value;
      save();
    };
    field.onkeydown = (e) => {
      if (e.key === "Enter") run.click();
    };
  });
  sample.value = attempt.input ?? (id === "parityCode" ? "7" : "0");
  sample.oninput = () => {
    cancel();
    attempt.input = sample.value;
    save();
  };
  sample.onkeydown = (e) => {
    if (e.key === "Enter") run.click();
  };
  async function evaluate(all: boolean) {
    cancel();
    if (!done) resetTests();
    const blank = fields.find((f) => !f.value.trim());
    if (blank) {
      blank.setAttribute("aria-invalid", "true");
      blank.focus();
      result.textContent = t(
        "Fill the missing condition first.",
        "Complète d’abord la condition manquante.",
      );
      return;
    }
    if (!all && !/^[+-]?\d+$/.test(sample.value.trim())) {
      result.textContent = t(
        "Enter an integer for n.",
        "Saisis un entier pour n.",
      );
      sample.focus();
      return;
    }
    const controller = (pending = new AbortController());
    run.disabled = check.disabled = true;
    result.textContent = t("Running…", "Exécution…");
    try {
      for (const n of all ? inputs(id) : [Number(sample.value)]) {
        const trial = await runCase(
          decisionRequest(id, conditions, n),
          controller.signal,
        );
        if (!trial || controller.signal.aborted) return;
        if (trial.result.kind !== "done") {
          result.textContent = describeRunFailure(
            trial.result,
            journal.language,
          );
          return;
        }
        const actual = trial.output
          .trim()
          .split("\n")
          .at(-1)!
          .replace(`${n}, `, "");
        const wanted = expected(id, n);
        const passed = actual === wanted;
        if (all) {
          const badge = root.querySelector<HTMLElement>(`[data-case="${n}"]`)!;
          badge.className = passed ? "passed" : "failed";
          badge.textContent = (passed ? "✓ " : "× ") + n + " → " + actual;
        }
        if (!all || !passed) {
          result.textContent = `n = ${n} → ${actual} · ${passed ? t("Correct", "Correct") : t("Expected ", "Résultat attendu ") + wanted}`;
          return;
        }
      }
      if (!done) complete();
      else
        result.textContent = t(
          "All tests passed.",
          "Tous les tests ont réussi.",
        );
    } catch {
      if (!controller.signal.aborted)
        result.textContent = t(
          "Could not run the program. Try again.",
          "Exécution impossible. Réessaie.",
        );
    } finally {
      if (!controller.signal.aborted) run.disabled = check.disabled = false;
    }
  }
  run.onclick = () => void evaluate(false);
  check.onclick = () => void evaluate(true);
}
