import type { Text } from "../course.js";
import { mountWorkspace } from "../../../editor/workspace.js";
import editorStyles from "../../../editor/styles.css?inline";
import { describeRunFailure } from "../../../editor/text.js";
import { declarationTables } from "../../declarations.js";
import { runCase } from "../assessment.js";
import { journal, t, local } from "../journal.js";
import { chapterFor } from "./course.js";
import {
  normalizeOutput,
  projectCases,
  projectSteps,
  restoreDraft,
  type Draft,
  type ProjectId,
} from "./projects.js";
import type { Attempt } from "./progress.js";

export function projectView(
  root: HTMLElement,
  id: ProjectId,
  attempt: Attempt,
  signal: AbortSignal,
  save: () => void,
  back: string,
  previous: string,
) {
  const chapter = chapterFor(id);
  const fac = chapter.track === "fac";
  const task = projectSteps[id];
  const tests = projectCases[id];
  const [sample, expected] = tests[0]!;
  const draft = (attempt.draft ??= restoreDraft(null));
  document.title = local(task.title) + " · Algorithme";
  root.innerHTML = `<div class="crumb-line">${back}<span>${chapter.level} · ${t("Chapter", "Chapitre")} ${chapter.part}</span></div>
 <article class="project">
 <div class="project-intro"><div><div class="caps">${t("Chapter project · Write it yourself", "Projet de fin de chapitre · À toi d’écrire")}</div>
 <h1 tabindex="-1">${local(task.title)}</h1><p>${local(task.prompt)}</p>
 <p>${fac ? t("Write the complete V2 program. Put Const, Types and Var sections as needed before Début. Use Run with your input, then Check all cases.", "Écris le programme V2 complet. Place les sections Const, Types et Var nécessaires avant Début. Essaie tes entrées avec « Exécuter », puis vérifie tous les cas.") : t("Declare your variables in the TDO and any new types in the TDNT. Write the full program, from Algorithme and its name through Début and Fin. Use Run with your own input, then Check all cases to test your solution.", "Déclare tes variables dans le TDO et tes nouveaux types dans le TDNT. Écris le programme complet avec Algorithme, son nom, Début et Fin. Utilise « Exécuter » avec tes entrées, puis « Vérifier tous les cas » pour tester ta solution.")}</p>
 <details><summary>${t("Hint", "Indice")}</summary><p>${local(task.hint)}</p></details></div>
 <div class="example-io"><div><small>${t("Example input", "Exemple d’entrée")}</small><pre>${sample}</pre></div><div><small>${t("Expected output", "Sortie attendue")}</small><pre>${expected}</pre></div></div></div>
 ${editorMarkup(fac, tests, chapter.recap, t("Chapter recap", "Bilan du chapitre"))}</article>
 <div class="step-actions"><a href="${previous}">← ${t("Previous step", "Étape précédente")}</a></div>`;
  mountExercise(root, { id, attempt, draft, signal, save, fac, tests, task });
}

export function editorMarkup(
  fac: boolean,
  tests: [string, string][],
  href: string,
  label: string,
) {
  return ` <div class="project-actions"><strong>${t("Your program", "Ton programme")} · ${fac ? "V2 Faculté" : "V1 Lycée"}</strong>
 <button class="plain" id="run-project"><span data-run-label>${t("Run", "Exécuter")}</span></button>
 <button class="primary" id="check-project">${t("Check all cases", "Vérifier tous les cas")}</button></div>
 ${fac ? "" : '<div class="project-tables"></div>'}
 <div class="project-editor"></div>
 <div class="project-results"><div class="path-history cases">${tests.map((_, i) => `<span>${t("Case", "Cas")} ${i + 1}</span>`).join("")}</div>
 <p id="project-feedback" role="status"></p>
 <a class="primary" id="next-step" href="${href}" hidden>${label} →</a></div>`;
}

interface Exercise {
  id: string;
  attempt: Attempt;
  draft: Draft;
  signal: AbortSignal;
  save: () => void;
  fac: boolean;
  tests: [string, string][];
  task: { start: Text; success: Text };
}

export function mountExercise(
  root: HTMLElement,
  { id, attempt, draft, signal, save, fac, tests, task }: Exercise,
) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const run = get<HTMLButtonElement>("#run-project"),
    check = get<HTMLButtonElement>("#check-project");
  const feedback = get("#project-feedback"),
    next = get("#next-step");
  const badges = root.querySelectorAll<HTMLElement>(".cases span");
  // Isolate the Playground theme and IDs from Learn and the syntax guide.
  const shadow = get(".project-editor").attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent =
    editorStyles +
    "\n:host{--surface:#fffefa;--border:#dedfd8;--accent:#12685b;--editor:#151c2d;display:block;min-width:0} .editor-panel{height:420px}";
  const container = document.createElement("div");
  shadow.append(style, container);
  let pending: AbortController | undefined;
  function status() {
    const passed = attempt.position === 1;
    badges.forEach((b) => (b.className = passed ? "passed" : ""));
    next.hidden = !passed;
    feedback.textContent = local(passed ? task.success : task.start);
  }
  function cancel() {
    pending?.abort();
    pending = undefined;
    run.disabled = false;
    check.textContent = t("Check all cases", "Vérifier tous les cas");
  }
  function edited() {
    cancel();
    attempt.position = 0;
    tables?.mark();
    status();
    save();
  }
  const tables = fac
    ? undefined
    : declarationTables(
        get(".project-tables"),
        draft.declarations,
        draft.source,
        edited,
        journal.language === "fr",
      );
  const workspace = mountWorkspace(container, run, {
    language: journal.language,
    ...(tables
      ? { declarations: () => draft.declarations, markRow: tables.mark }
      : {}),
    onChange(request, field) {
      draft.input = request.input;
      if (field === "source") {
        draft.source = request.source;
        tables?.update(request.source);
        edited();
      } else save();
    },
  });
  workspace.load({ ...draft, filename: id + ".algo" });
  status();
  signal.addEventListener(
    "abort",
    () => {
      cancel();
      workspace.dispose();
    },
    { once: true },
  );
  check.onclick = async () => {
    if (pending) {
      cancel();
      status();
      return;
    }
    if (!draft.source.trim()) {
      feedback.textContent = t(
        "Write your algorithm in the empty editor first.",
        "Écris d’abord ton algorithme dans l’éditeur vide.",
      );
      workspace.focusSource();
      return;
    }
    workspace.stop();
    tables?.mark();
    const controller = (pending = new AbortController());
    run.disabled = true;
    check.textContent = t("Stop checking", "Arrêter les tests");
    badges.forEach((b) => (b.className = ""));
    try {
      for (const [i, [input, answer]] of tests.entries()) {
        feedback.textContent =
          t("Checking case ", "Vérification du cas ") +
          (i + 1) +
          " / " +
          tests.length;
        const trial = await runCase(
          fac ? { source: draft.source, input } : { ...draft, input },
          controller.signal,
        );
        if (!trial || controller.signal.aborted) return;
        const badge = badges[i]!;
        if (trial.result.kind !== "done") {
          badge.className = "failed";
          const message = describeRunFailure(trial.result, journal.language);
          feedback.textContent = message;
          if (trial.result.kind === "diagnostic") {
            tables?.mark(trial.result.row);
            workspace.showError(
              message,
              trial.result.row === undefined
                ? trial.result.diagnostic.span
                : undefined,
            );
          } else workspace.showError(message);
          return;
        }
        const actual = normalizeOutput(trial.output);
        if (actual !== answer) {
          badge.className = "failed";
          feedback.textContent = [
            badge.textContent,
            t("Input", "Entrée"),
            input,
            t("Expected output", "Sortie attendue"),
            answer,
            t("Your output", "Ta sortie"),
            actual.slice(0, 500) || t("(empty)", "(vide)"),
          ].join("\n");
          return;
        }
        badge.className = "passed";
      }
      attempt.completed = true;
      attempt.position = 1;
      save();
      status();
    } catch {
      if (!controller.signal.aborted)
        feedback.textContent = t(
          "Could not run the tests. Try again.",
          "Impossible de lancer les tests. Réessaie.",
        );
    } finally {
      if (pending === controller) {
        cancel();
        if (feedback.getBoundingClientRect().bottom > innerHeight)
          get(".project-results").scrollIntoView({ block: "nearest" });
      }
    }
  };
}
