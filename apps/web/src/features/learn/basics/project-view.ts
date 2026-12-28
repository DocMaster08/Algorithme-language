import { traceButton } from "../../playground/launch.js";
import { traceRequest } from "../../playground/trace-request.js";
import type { RunRequest } from "../../../execution/protocol.js";
import { followUp } from "./reader/followups.js";
import { criteria } from "../../../grading/rubrics.js";
import { assessMethods, requirements, type Summary } from "@algo/grading";
import {
  matches,
  usedRoutines,
  type PreparedChallenge,
} from "@algo/challenge-engine";
import type { Driver } from "../../../grading/routines.js";
import "../../../grading/styles.css";
import type { Text } from "../course.js";
import { download } from "../../../account/saves.js";
import { assembleDeclarations } from "@algo/core";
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
  redraw: () => void,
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
      redraw();
      root.querySelector("h1")?.focus();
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
  });
}

export function editorMarkup(
  fac: boolean,
  tests: [string, string][],
  href: string,
  label: string,
  routines = false,
) {
  return ` <section class="method-check"><h2>${t("Method requirements", "Méthode attendue")}</h2><ul></ul></section>
 <div class="project-actions"><strong>${routines ? t("Your routines", "Tes modules") : t("Your program", "Ton programme")} · ${fac ? "V2 Faculté" : "V1 Lycée"}</strong>
 <button class="plain" id="export-project">${t("Save .algo", "Enregistrer .algo")}</button>
 <button class="plain" id="run-project"><span data-run-label>${t("Run", "Exécuter")}</span></button>
 <button class="primary" id="check-project">${t("Check all cases", "Vérifier tous les cas")}</button></div>
 ${fac ? "" : '<div class="project-tables"></div>'}
 <div class="project-editor"></div>
 <div class="project-results"><div class="path-history cases">${tests.map((_, i) => `<span>${t("Case", "Cas")} ${i + 1}</span>`).join("")}</div>
 <p id="project-feedback" role="status"></p>
 <a class="primary" id="next-step" href="${href}" hidden>${label} →</a></div>`;
}

export interface ExerciseLinks {
  libraries: string[];
  required: string[];
  blocked: boolean;
  record: (
    kind: "run" | "check",
    success: boolean,
    detail: string,
    draft: Draft,
  ) => void;
}
interface Exercise {
  links?: ExerciseLinks;
  record?: ExerciseLinks["record"];

  kind: "project" | "challenge";
  driver?: Driver;
  challenge?: PreparedChallenge;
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
  {
    kind,
    links,
    record = links?.record,
    challenge,
    driver,
    id,
    attempt,
    draft,
    signal,
    save,
    fac,
    tests,
    task,
  }: Exercise,
) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const run = get<HTMLButtonElement>("#run-project"),
    check = get<HTMLButtonElement>("#check-project");
  const feedback = get("#project-feedback"),
    next = get("#next-step");
  const rules = challenge
    ? requirements(challenge.definition.methods)
    : criteria(kind, id);
  get(".method-check").hidden = !rules.length;
  const list = get(".method-check ul");
  const checklist = rules.map((rule) => {
    const li = document.createElement("li");
    li.textContent = local(rule.label);
    list.append(li);
    return li;
  });
  function showChecks(results?: boolean[]) {
    checklist.forEach((li, i) => {
      li.className = results ? (results[i] ? "met" : "missing") : "";
      li.textContent =
        (results ? (results[i] ? "✓ " : "× ") : "") + local(rules[i]!.label);
    });
  }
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
    const passed = attempt.position === 1 && attempt.methodChecked === true;
    showChecks(passed ? rules.map(() => true) : undefined);
    badges.forEach((b) => (b.className = passed ? "passed" : ""));
    next.hidden = !passed;
    feedback.textContent = passed
      ? local(task.success)
      : attempt.position === 1
        ? t(
            "Your previous completion is saved. Check again to review your method.",
            "Ta réussite précédente est conservée. Relance les tests pour vérifier ta méthode.",
          )
        : local(task.start);
  }
  let failed: RunRequest | undefined;
  const inspect = traceButton(
    () => {
      workspace.stop();
      tables?.mark();
      return (
        failed ??
        traceRequest(
          prepare({
            source: draft.source,
            input: draft.input,
            ...(driver ? { driver } : {}),
            ...(fac ? {} : { declarations: draft.declarations }),
          }),
        )
      );
    },
    { signal, markRow: (row) => tables?.mark(row) },
  );
  run.after(inspect);
  function selectTrace(request?: RunRequest, index = 0) {
    failed = request ? structuredClone(traceRequest(request)) : undefined;
    inspect.textContent = failed
      ? t("Trace failed case ", "Suivre l’échec du cas ") + (index + 1)
      : t("Trace my input", "Suivre mon entrée");
  }
  selectTrace();
  function cancel() {
    pending?.abort();
    pending = undefined;
    inspect.disabled = run.disabled = !!links?.blocked;
    check.textContent = t("Check all cases", "Vérifier tous les cas");
  }
  function edited() {
    selectTrace();
    cancel();
    attempt.position = 0;
    attempt.methodChecked = false;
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
        !!driver,
        !!challenge?.contract,
      );
  function prepare(request: RunRequest): RunRequest {
    if (!challenge) return request;
    const first = challenge.tests[0]!;
    return {
      ...request,
      exercise: {
        french: journal.language === "fr",
        ...(links ? { libraries: links.libraries } : {}),
        ...(challenge.contract ? { contract: challenge.contract } : {}),
        test:
          request.input === first.input
            ? first
            : { ...challenge.definition.cases[0]!, input: request.input },
      },
    };
  }
  const workspace = mountWorkspace(container, run, {
    language: journal.language,
    onFinish(result, output, request) {
      selectTrace();
      record?.(
        "run",
        result.kind === "done",
        result.kind === "done"
          ? output
          : describeRunFailure(result, journal.language),
        {
          source: request.source,
          input: request.input,
          declarations: [...(request.declarations ?? [])],
        },
      );
    },
    prepareRun: prepare,
    driver,
    ...(tables
      ? { declarations: () => draft.declarations, markRow: tables.mark }
      : {}),
    onChange(request, field) {
      draft.input = request.input;
      if (field === "source") {
        draft.source = request.source;
        tables?.update(request.source);
        edited();
      } else {
        selectTrace();
        save();
      }
    },
  });
  workspace.load({ ...draft, filename: id + ".algo" });
  get<HTMLButtonElement>("#export-project").onclick = () => {
    const assembled = fac
      ? undefined
      : assembleDeclarations(
          draft.source,
          draft.declarations,
          !!driver || !!challenge?.contract,
        );
    if (assembled?.issue) {
      tables?.mark(assembled.issue.row);
      workspace.showError(assembled.issue.message);
      return;
    }
    download(id + ".algo", assembled?.source ?? draft.source, "text/plain");
  };
  if (challenge?.contract) {
    container.querySelector("#input-help")!.textContent = t(
      "Enter a call on line 1. Add one line per Lire below.",
      "Écris un appel sur la première ligne puis une ligne par Lire.",
    );
    container.querySelector(".input-command")!.textContent =
      challenge.contract.name + "(…)";
  }
  status();
  if (links?.blocked) inspect.disabled = run.disabled = check.disabled = true;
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
      feedback.textContent =
        driver || challenge?.contract
          ? t(
              "Write the required routines first.",
              "Écris les modules demandés.",
            )
          : t(
              "Write your algorithm in the empty editor first.",
              "Écris d’abord ton algorithme dans l’éditeur vide.",
            );
      workspace.focusSource();
      return;
    }
    workspace.stop();
    tables?.mark();
    const controller = (pending = new AbortController());
    selectTrace();
    inspect.disabled = run.disabled = true;
    check.textContent = t("Stop checking", "Arrêter les tests");
    badges.forEach((b) => (b.className = ""));
    const runs: Summary[] = [];
    const snapshot = structuredClone(draft);
    let passed = false;
    showChecks();
    try {
      for (const [i, [input, answer]] of tests.entries()) {
        feedback.textContent =
          t("Checking case ", "Vérification du cas ") +
          (i + 1) +
          " / " +
          tests.length;
        const request: RunRequest = {
          source: draft.source,
          input,
          trace: true,
          ...(challenge
            ? {
                exercise: {
                  french: journal.language === "fr",
                  ...(links ? { libraries: links.libraries } : {}),
                  test: challenge.tests[i]!,
                  ...(challenge.contract
                    ? { contract: challenge.contract }
                    : {}),
                },
              }
            : {}),
          ...(fac ? {} : { declarations: draft.declarations }),
          ...(driver ? { driver } : {}),
        };
        const trial = await runCase(request, controller.signal);
        if (!trial || controller.signal.aborted) return;
        const badge = badges[i]!;
        if (trial.result.kind !== "done") {
          selectTrace(request, i);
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
        if (
          challenge
            ? !trial.result.actual ||
              !matches(challenge.tests[i]!.expected, trial.result.actual)
            : actual !== answer
        ) {
          selectTrace(request, i);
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
        if (!trial.result.summary) throw Error("Missing method trace");
        runs.push(trial.result.summary);
        badge.className = "passed";
      }
      const checks = assessMethods(rules, runs);
      showChecks(checks);
      if (checks.includes(false)) {
        feedback.textContent = [
          t(
            "The output matches. These steps still need work.",
            "Les résultats sont corrects. Il reste à vérifier ces étapes.",
          ),
          ...rules
            .filter((_, i) => !checks[i])
            .map((rule) => "• " + local(rule.label)),
        ].join("\n");
        next.hidden = true;
        return;
      }
      const used = usedRoutines(runs);
      const missing = links?.required.filter((name) => !used.includes(name));
      if (missing?.length) {
        feedback.textContent =
          t(
            "Use the linked routines to produce your result. ",
            "Utilise les modules liés pour produire le résultat. ",
          ) + missing.join(", ");
        return;
      }
      passed = true;
      attempt.methodChecked = true;
      attempt.completed = true;
      const projectHelp = root.querySelector("#project-help");
      if (projectHelp && kind === "project")
        projectHelp.innerHTML = followUp(id as ProjectId)!.help(
          !!attempt.retryDraft,
          true,
        );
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
        record?.("check", passed, feedback.textContent ?? "", snapshot);
        cancel();
        if (feedback.getBoundingClientRect().bottom > innerHeight)
          get(".project-results").scrollIntoView({ block: "nearest" });
      }
    }
  };
}
