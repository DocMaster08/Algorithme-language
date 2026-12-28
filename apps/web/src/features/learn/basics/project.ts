import { editorMarkup, mountExercise } from "./project-view.js";
import { followUp } from "./reader/followups.js";
import { chapterFor } from "./outline.js";
import {
  projectCases,
  projectSteps,
  restoreDraft,
  type ProjectId,
} from "./projects.js";
import type { Attempt } from "./progress.js";
import { local, t } from "../journal.js";
export function projectView(
  root: HTMLElement,
  id: ProjectId,
  attempt: Attempt,
  signal: AbortSignal,
  save: () => void,
  back: string,
  previous: string,
  redraw: () => Promise<void>,
) {
  const chapter = chapterFor(id);
  const fac = chapter.track === "fac";
  const task = projectSteps[id];
  const extra = followUp(id);
  const help = extra?.help;
  const retry = extra && attempt.retryDraft ? extra : undefined;
  const tests = retry?.tests ?? projectCases[id];
  const [sample, expected] = tests[0]!;
  const draft = retry
    ? attempt.retryDraft!
    : (attempt.draft ??= restoreDraft(null));
  const title = local(retry?.title ?? task.title);
  document.title = title + " · Algorithme";
  root.innerHTML = `<div class="crumb-line">${back}<span>${chapter.level} · ${t("Chapter", "Chapitre")} ${chapter.part}</span></div>
 <article class="project">
 <div class="project-intro"><div><div class="caps">${t("Chapter project · Write it yourself", "Projet de fin de chapitre · À toi d’écrire")}</div>
 <h1 tabindex="-1">${title}</h1><p>${local(retry?.prompt ?? task.prompt)}</p>
 ${
   help
     ? '<div id="project-help">' + help(!!retry, attempt.completed) + "</div>"
     : `
 <p>${fac ? t("Write the complete V2 program. Put Const, Types and Var sections as needed before Début. Use Run with your input, then Check all cases.", "Écris le programme V2 complet. Place les sections Const, Types et Var nécessaires avant Début. Essaie tes entrées avec « Exécuter », puis vérifie tous les cas.") : t("Declare your variables in the TDO and any new types in the TDNT. Write the full program, from Algorithme and its name through Début and Fin. Use Run with your own input, then Check all cases to test your solution.", "Déclare tes variables dans le TDO et tes nouveaux types dans le TDNT. Écris le programme complet avec Algorithme, son nom, Début et Fin. Utilise « Exécuter » avec tes entrées, puis « Vérifier tous les cas » pour tester ta solution.")}</p>
 <details><summary>${t("Hint", "Indice")}</summary><p>${local(task.hint)}</p></details>`
 }</div>
 <div class="example-io"><div><small>${t("Example input", "Exemple d’entrée")}</small><pre>${sample}</pre></div><div><small>${t("Expected output", "Sortie attendue")}</small><pre>${expected}</pre></div></div></div>
 ${editorMarkup(fac, tests, chapter.recap, t("Chapter recap", "Bilan du chapitre"))}</article>
 <div class="step-actions"><a href="${previous}">← ${t("Previous step", "Étape précédente")}</a></div>`;
  const reveal = root.querySelector<HTMLButtonElement>("#project-solution");
  if (reveal)
    reveal.onclick = () => {
      attempt.retryDraft = restoreDraft(null);
      attempt.position = 0;
      attempt.methodChecked = false;
      save();
      void redraw().then(() => root.querySelector("h1")?.focus());
    };
  mountExercise(root, {
    kind: "project",
    id,
    attempt,
    draft,
    signal,
    save,
    fac,
    tests,
    task,
    onPassed() {
      const panel = root.querySelector("#project-help");
      if (panel && help) panel.innerHTML = help(!!attempt.retryDraft, true);
    },
  });
}
