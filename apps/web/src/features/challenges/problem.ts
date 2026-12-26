import { commit, newId, persistent } from "./storage.js";
import { isPublic } from "./community-api.js";
import { attachHistory } from "./history.js";
import { loadLibrary, type Sheet } from "./library.js";
import { routineTask } from "./routine-task.js";
import { splitDeclarations } from "@algo/core";
import { local, t } from "../learn/journal.js";
import { relatedTo } from "../learn/connections.js";
import { destinations } from "../learn/destinations.js";
import { chapters, steps } from "../learn/basics/course.js";
import { editorMarkup, mountExercise } from "../learn/basics/project-view.js";
import { routinePlan } from "../../grading/routines.js";
import { entry, save, activeWork } from "./progress.js";
import type { Challenge } from "./model.js";

function workedSolution(p: Challenge) {
  const { source, rows } =
    p.track === "fac"
      ? { source: p.solution, rows: [] }
      : splitDeclarations(p.solution, !!p.localExercise?.contract);
  const panel = document.createElement("section");
  panel.className = "worked-solution";
  panel.innerHTML = `<h2 tabindex="-1">${t("How it works", "Comment ça marche")}</h2>
 <p></p>
 ${rows.length ? `<div class="solution-tables"><table><thead><tr><th>Table</th><th>${t("Scope", "Portée")}</th><th>${t("Name", "Nom")}</th><th>${t("Definition", "Définition")}</th></tr></thead><tbody></tbody></table></div>` : ""}
 <pre><code></code></pre>`;
  panel.querySelector("p")!.textContent = local(p.explanation);
  for (const row of rows) {
    const tr = panel.querySelector("tbody")!.insertRow();
    for (const value of [
      row.table,
      row.scope || t("Main", "Principal"),
      row.name,
      row.definition,
    ])
      tr.insertCell().textContent = value;
  }
  panel.querySelector("code")!.textContent = source;
  return panel;
}

export function problem(
  root: HTMLElement,
  p: Challenge,
  signal: AbortSignal,
  origin: string,
  badge: string,
  level: string,
  render: () => void,
  source: "all" | "community" | "official" = "all",
) {
  const c = chapters.find((c) => c.track === p.track && c.part === p.part)!;
  const related = p.localExercise
    ? undefined
    : relatedTo(
        "challenges",
        p.id,
        p.track,
        new URLSearchParams(location.search).get("lesson"),
      );
  const fac = p.track === "fac";
  const progress = entry(p);
  const plan = p.localExercise ? undefined : routinePlan(p);
  const attempt = activeWork(progress, plan?.starter, p.cases[0]![0]);
  const routine = progress.mode === "routine" ? plan : undefined;
  const [input, output] = p.cases[0]!;
  const shared = isPublic(p.id);
  const privateExercise = p.localExercise && !shared;
  const back = privateExercise
    ? t("My exercises", "Mes exercices")
    : source === "community"
      ? t("Community", "Communauté")
      : source === "official"
        ? t("Official challenges", "Défis officiels")
        : t("All challenges", "Tous les défis");
  const backUrl =
    "#" +
    p.track +
    (privateExercise
      ? "/library"
      : source === "community"
        ? "/community"
        : source === "official"
          ? "/official"
          : "");
  document.title = local(p.title) + " · Algorithme";
  root.innerHTML = `<div class="crumb-line"><a href="${backUrl}">← ${back}</a>
 <a href="./learn.html#read/${c.number}">${level} · ${c.part}. ${local(c.title)} →</a></div>
 <article class="project">
 <div class="project-intro"><div>
 <div class="problem-meta">${badge} ${p.url ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer">${t("Adapted from Bac SI", "Adapté du Bac SI")} · ${origin} →</a>` : origin}</div>
 <h1 tabindex="-1"></h1><p id="prompt"></p>
 <p class="io-guide">${routine ? t("The example shows the complete program’s input and output.", "L’exemple montre les entrées et sorties du programme complet.") : t("Use one line per value. Print only the requested results.", "Utilise une ligne par valeur. Affiche uniquement les résultats demandés.")} ${routine ? "" : fac ? t("Write a full program with inline declarations.", "Écris le programme complet avec ses déclarations.") : t("Use the TDO and TDNT for declarations.", "Utilise le TDO et le TDNT pour les déclarations.")}</p>
 <button class="reveal"></button>
 </div><div class="example-io"><div><small>${t("Example input", "Entrée")}</small><pre></pre></div><div><small>${t("Expected output", "Sortie attendue")}</small><pre></pre></div></div></div>
 ${related ? destinations(related, "challenges", false, local(steps[related.lesson].title)) : ""}
 <section id="solution" hidden></section>
 ${
   plan
     ? `<div class="submission">
 <div role="group" aria-label="${t("Submission", "Réponse")}">
 <button data-mode="routine" aria-pressed="${!!routine}">${t("Routines only", "Modules seuls")}</button>
 <button data-mode="program" aria-pressed="${!routine}">${t("Full program", "Programme complet")}</button>
 </div>
 ${
   routine
     ? `<p>${t("Complete the routines below. Keep their signatures. The supplied program calls them with each test input.", "Complète les modules ci-dessous en gardant leurs signatures. Le programme fourni les appelle avec chaque entrée de test.")} ${fac ? t("Declare local variables before Début.", "Déclare les variables locales avant Début.") : t("Add local variables to the routine’s TDO.", "Ajoute les variables locales dans le TDO du module.")}</p>
 <p class="routine-task"></p>
 <details><summary>${t("See supplied types and calling program", "Voir les types et le programme fournis")}</summary><pre></pre></details>`
     : `<p>${t("Write the entire program. Each mode keeps its own draft.", "Écris le programme complet. Chaque mode conserve son propre brouillon.")}</p>`
 }
 </div>`
     : ""
 }
 ${editorMarkup(fac, p.cases, backUrl, back, !!routine || !!p.localExercise?.contract)}
 <p id="storage-warning" role="alert" hidden>${t("Browser storage is unavailable. Copy your work before leaving this page.", "Enregistrement indisponible. Copie ton travail avant de quitter cette page.")}</p>
 </article>
 <dialog class="reveal-confirm" aria-labelledby="confirm-title"><form method="dialog">
 <h2 id="confirm-title">${t("Reveal the solution?", "Voir la solution ?")}</h2>
 <p>${t("Your draft stays here. This challenge will be marked as viewed. You can still solve it by passing the output and method checks.", "Ton brouillon reste ici. La solution sera marquée comme vue. Tu pourras toujours valider ce défi en validant les résultats et la méthode.")}</p>
 <div><button class="plain" value="cancel" autofocus>${t("Keep trying", "Continuer")}</button>
 <button class="primary" value="show">${t("Show solution", "Voir la solution")}</button></div>
 </form></dialog>`;
  let sheet: Sheet | undefined;
  if (p.localExercise && !shared) {
    try {
      sheet = loadLibrary([]).sheets.find(
        (s) => s.created && s.items.some((item) => item.id === p.id),
      );
      if (sheet && sheet.items.length > 1) {
        const nav = document.createElement("nav");
        nav.className = "sheet-nav";
        nav.setAttribute(
          "aria-label",
          t("Questions on this sheet", "Questions de cette feuille"),
        );
        for (const item of sheet.items) {
          const link = document.createElement("a");
          link.href = "#" + p.track + "/" + item.id;
          link.textContent =
            "Q" + item.number + (item.status === "solved" ? " ✓" : "");
          link.title = local(item.definition.title);
          link.setAttribute(
            "aria-label",
            link.textContent + " · " + link.title,
          );
          if (item.id === p.id) link.setAttribute("aria-current", "page");
          nav.append(link);
        }
        root.querySelector(".crumb-line")!.firstElementChild!.after(nav);
        const next =
          sheet.items[sheet.items.findIndex((i) => i.id === p.id) + 1];
        if (next && sheet.collection) {
          const proceed = root.querySelector<HTMLAnchorElement>("#next-step")!;
          proceed.href = "#" + p.track + "/" + next.id;
          proceed.textContent =
            t("Next question", "Question suivante") +
            " · Q" +
            next.number +
            " →";
        }
      }
    } catch {
      /* The current question can still be open from memory. */
    }
    const guidance = root.querySelector(".io-guide")!;
    guidance.textContent =
      t(
        "Experimental · Checks use the imported solution. They can be wrong and do not affect catalog progress.",
        "Expérimental · Les tests utilisent la solution importée. Ils peuvent être erronés et ne modifient pas ta progression dans le catalogue.",
      ) +
      " " +
      (p.localExercise.contract
        ? t(
            "Complete the routine. Enter a different call in Input to try it.",
            "Complète le module. Modifie l’appel dans les entrées pour le tester.",
          )
        : guidance.textContent);
  }
  if (shared && p.localExercise?.contract)
    root.querySelector(".io-guide")!.textContent = t(
      "Complete the routine with the supplied signature. Change the call in Input to try your own example.",
      "Complète le module en gardant sa signature. Modifie l’appel dans les entrées pour essayer ton propre exemple.",
    );
  root.querySelector("h1")!.textContent = local(p.title);
  root.querySelector("#prompt")!.textContent = local(p.prompt);
  for (const button of root.querySelectorAll<HTMLButtonElement>(
    "[data-mode]",
  )) {
    button.onclick = () => {
      const mode = button.dataset.mode === "routine" ? "routine" : "program";
      if (progress.mode === mode) return;
      progress.mode = mode;
      save(p);
      render();
      root
        .querySelector<HTMLButtonElement>('[data-mode][aria-pressed="true"]')!
        .focus({ preventScroll: true });
    };
  }
  if (routine) {
    root.querySelector(".submission pre")!.textContent =
      routine.driver.source.replace(/\n{3,}/g, "\n\n");
    root.querySelector(".routine-task")!.textContent = routineTask(p.id);
  }
  const examples = root.querySelectorAll(".example-io pre");
  examples[0]!.textContent = input;
  examples[1]!.textContent = output;
  const reveal = root.querySelector<HTMLButtonElement>(".reveal")!;
  const confirm = root.querySelector(
    "dialog.reveal-confirm",
  ) as HTMLDialogElement;
  const panel = root.querySelector<HTMLElement>("#solution")!;
  const label = () => {
    reveal.setAttribute("aria-expanded", String(!panel.hidden));
    reveal.textContent = !panel.hidden
      ? t("Hide solution", "Masquer la solution")
      : progress.completed || progress.revealed
        ? t("View solution", "Voir la solution")
        : t("Give up and see solution", "Abandonner et voir la solution");
  };
  reveal.setAttribute("aria-controls", "solution");
  function persist() {
    if (attempt.completed) progress.completed = true;
    if (routine)
      attempt.edited =
        attempt.draft.source !== routine.starter ||
        attempt.draft.declarations.length > 0;
    root.querySelector<HTMLElement>("#storage-warning")!.hidden = save(p);
    label();
  }
  function show() {
    if (!panel.hasChildNodes())
      panel.append(
        workedSolution(routine ? { ...p, solution: routine.solution } : p),
      );
    panel.hidden = false;
    progress.revealed = true;
    persist();
    panel.querySelector("h2")!.focus({ preventScroll: true });
    reveal.scrollIntoView({ block: "start" });
  }
  reveal.onclick = () => {
    if (!panel.hidden) {
      panel.hidden = true;
      label();
    } else if (progress.completed || progress.revealed) show();
    else {
      confirm.returnValue = "";
      confirm.showModal();
    }
  };
  confirm.onclose = () => {
    if (confirm.returnValue === "show" && !signal.aborted) show();
  };
  label();
  const links = p.localExercise
    ? attachHistory(root, p, progress, signal, render, sheet)
    : undefined;
  mountExercise(root, {
    ...(links ? { links } : {}),
    record:
      links?.record ??
      ((kind, success, detail, draft) => {
        if (!persistent()) return;
        void commit(
          [],
          [
            {
              key: newId(),
              exercise: p.id,
              time: Date.now(),
              kind,
              success,
              detail: detail.slice(0, 2000),
              draft: structuredClone(draft),
              dependencies: [],
            },
          ],
        ).catch(() => window.dispatchEvent(new Event("library-write-error")));
      }),
    kind: "challenge",
    ...(p.localExercise ? { challenge: p.localExercise } : {}),
    ...(routine ? { driver: routine.driver } : {}),
    id: p.id,
    attempt,
    draft: attempt.draft,
    signal,
    save: persist,
    fac,
    tests: p.cases,
    task: {
      start: p.localExercise?.contract
        ? [
            "Run a call to inspect its result. Check all cases to test returned values, changes and required methods.",
            "Exécute un appel pour voir le résultat. Vérifie tous les cas pour tester les valeurs retournées, les modifications et les méthodes demandées.",
          ]
        : [
            "Run with your input, then check all cases. Checks include output and method.",
            "Teste tes entrées puis vérifie tous les cas. Les tests vérifient la sortie et la méthode.",
          ],
      success:
        p.localExercise && !shared
          ? [
              "All local checks passed. This is a provisional result.",
              "Tous les tests locaux sont réussis. Ce résultat est provisoire.",
            ]
          : [
              "All cases passed. Challenge solved!",
              "Tous les tests sont réussis. Défi validé !",
            ],
    },
  });
}
