import { t, journal } from "../journal.js";
import { describeRunFailure } from "../../../editor/text.js";
import type { Attempt } from "./progress.js";
import { runCase } from "../assessment.js";
import { listing } from "./reader/blocks.js";
import type { RunRequest } from "../../../execution/protocol.js";
export type DemoId = "perfect" | "stopTest" | "clean";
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
export { divisorTrace } from "./reader/divisors.js";
export function demoForm(id: DemoId) {
  const request = loopRequest(id, "");
  const row = request.declarations![0]!;
  return `<div class="loop-demo"><span class="caps">TDO · ${row.name} · ${row.definition}</span>${listing(request.source)}<form id="loop-form"><label>${id === "stopTest" ? t("Integers, one per line", "Entiers, un par ligne") : id === "perfect" ? t("Positive integer n", "Entier positif n") : t("Text ch", "Texte ch")}
 ${id === "stopTest" ? '<textarea rows="3" id="loop-input" maxlength="160"></textarea>' : '<input id="loop-input" maxlength="160" autocomplete="off">'}</label>
 <button class="primary">${t("Run", "Exécuter")} →</button></form><output id="loop-output" role="status"></output></div>`;
}
export function bindDemo(
  root: HTMLElement,
  id: DemoId,
  current: Attempt,
  signal: AbortSignal,
  save: () => void,
) {
  let running: AbortController | undefined;
  signal.addEventListener("abort", () => running?.abort(), { once: true });
  const field = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    "#loop-input",
  )!;
  const output = root.querySelector<HTMLOutputElement>("#loop-output")!;
  field.value =
    current.input ??
    { perfect: "28", stopTest: "-3\n0\n4", clean: "A  B C" }[id];
  field.oninput = () => {
    running?.abort();
    current.input = field.value;
    save();
    output.textContent = "";
  };
  async function runDemo() {
    running?.abort();
    const issue = validateDemo(id, field.value);
    if (issue) {
      output.textContent = issue;
      return;
    }
    const controller = (running = new AbortController());
    output.textContent = t("Running…", "Exécution en cours…");
    const trial = await runCase(
      loopRequest(id, field.value),
      controller.signal,
    );
    if (trial && !controller.signal.aborted)
      output.textContent =
        trial.result.kind === "done"
          ? trial.output.trim() || t("(empty string)", "(chaîne vide)")
          : trial.result.kind === "error" && trial.result.unavailable
            ? describeRunFailure(trial.result, journal.language)
            : t(
                "Check the input and try again.",
                "Vérifie la saisie et réessaie.",
              );
  }
  field.form!.onsubmit = (e) => {
    e.preventDefault();
    void runDemo();
  };
  void runDemo();
}
