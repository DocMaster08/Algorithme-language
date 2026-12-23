import { lessonFor, stepRoute as url } from "./route.js";
import { parts } from "./syllabus.js";
import { mountStrips } from "./bac/charts.js";
import { getMission, isMission, reviews } from "./chapters.js";
import { animateMove, escapeText } from "./mission-view.js";
import { hasExample } from "./course-examples.js";
import { mountExample } from "./examples-view.js";
import mathArt from "./math.svg?url";
import recordArt from "./record.svg?url";
import fileArt from "./file.svg?url";
import { mountLab } from "./method-lab.js";
import modulesArt from "./modules.svg?url";
import searchArt from "./search.svg?url";
import sortArt from "./sort.svg?url";
import { isPriceProgram } from "./array-steps.js";
import { mountPrices } from "./price-program.js";
import grid from "./grid.svg?url";
import { isProject } from "./projects.js";
import { projectView } from "./project-view.js";
import { isDemo } from "./loop-steps.js";
import { loopRequest, validateDemo } from "./loops.js";
import cycle from "./cycle.svg?url";
import { isChallenge, mountChallenge } from "./decision-program.js";
import fork from "./fork.svg?url";
import { runCase } from "../assessment.js";
import { isPage } from "./reader/curriculum.js";
import { renderPage, overviewChapter, recapLesson } from "./reader/view.js";
import "./reader/reader.css";
import { mountNavigation } from "../navigation.js";
import { t, local } from "../journal.js";
import { problems } from "../course.js";
import {
  chapters,
  chapterFor,
  lessons,
  steps,
  path,
  type StepId,
  type Lesson,
  type Chapter,
} from "./course.js";
import { activity, feedback } from "./activities.js";
import {
  finished,
  fresh,
  loadProgress,
  pick,
  resume,
  saveProgress,
} from "./progress.js";
import tickets from "./reader/tickets.svg?url";
import compass from "./compass.svg?url";
import "./basics.css";
import "./conditions.css";
import "./loops.css";
import "./arrays.css";
import "./missions.css";
import "./final.css";
import "./reading.css";
import "./bac/bac.css";
import "./fac/fac.css";
import { readLink, inlineReading, chapterReading } from "./reading-view.js";

const root = document.querySelector<HTMLElement>("#app")!;
const third = loadProgress();
const fourth = loadProgress("bac");
const university = loadProgress("fac");
let progress = third;
const home = () => "#" + (progress.track ?? "course");
const count = (ids: StepId[]) =>
  ids.filter((id) => progress.attempts[id]?.completed).length;
const chapterLabel = (c: Chapter) => t("Chapter ", "Chapitre ") + c.part;
function lessonNumber(lesson: Lesson) {
  const c = chapterFor(lesson.steps[0]!);
  return lesson.id === "project"
    ? t("Project", "Projet")
    : c.part + "." + (c.lessons.indexOf(lesson) + 1);
}

let running: AbortController | undefined;
const overviewLink = () =>
  `<a class="overview-link" href="${home()}">← ${t("Course overview", "Sommaire du cours")}</a>`;

const chapterIcons: Record<number, string[]> = {
  2: ["Si", "÷", "±"],
  3: ["↦", "↻", "⟳"],
  4: ["[i]", "7", "▦", "Σ"],
  5: ["↳", "ƒ", "@", "C"],
  6: ["↗", "⇄", "min"],
  7: ["→", "½"],
  8: ["÷", "×", "P", "n!", "∏"],
  9: ["{}", "·", "[ ]", "%"],
  10: ["↦", "r", "w", "rb", "wb"],
};
function overview() {
  document.title = t("Learn", "Apprendre") + " · Algorithme";
  const bac = progress.track === "bac",
    fac = progress.track === "fac";
  const courseChapters = chapters.filter((c) => c.track === progress.track);
  const path = courseChapters.flatMap((c) => c.steps);
  const next = resume(progress, path);
  const lesson = lessonFor(next);
  const started = progress.last !== undefined;
  const showRecap =
    count(path) === path.length && finished(next, progress.attempts[next]!);
  const chapter = showRecap ? courseChapters.at(-1)! : chapterFor(next);
  const action = showRecap
    ? t("See recap", "Voir le bilan")
    : started
      ? t("Continue", "Continuer")
      : t("Start learning", "Commencer");
  const title = showRecap
    ? t("All chapters complete", "Tous les chapitres sont terminés")
    : started
      ? local(steps[next].title)
      : fac
        ? t("Faculté · Algorithms in V2", "Faculté · Algorithmique en V2")
        : bac
          ? t("Bac · Algorithms", "Bac · Algorithmique")
          : t("Your first algorithm", "Ton premier algorithme");
  root.innerHTML = `
 <nav class="years" aria-label="${t("School year", "Année scolaire")}">
 <a href="#course" ${bac || fac ? "" : 'aria-current="page"'}>3ème SI</a>
 <a href="#bac" ${bac ? 'aria-current="page"' : ""}>4ème SI · Bac</a><a href="#fac" ${fac ? 'aria-current="page"' : ""}>Faculté · V2</a></nav>
 <div class="welcome">
 <div class="welcome-text">
 <div class="caps">${chapter.level} &nbsp; / &nbsp; ${chapterLabel(chapter)} &nbsp; · &nbsp; ${local(chapter.title)}</div>
 <h1 tabindex="-1">${title}</h1>
 <p>${showRecap ? t("Revisit a chapter or try a project again.", "Revois un chapitre ou refais un projet.") : started ? local(lesson.goal) : fac ? t("Declare your data in the program, trace recursive calls and build a printer queue with linked cells.", "Déclare tes données dans le programme, suis les appels récursifs et construis une file d’impression avec des cellules chaînées.") : bac ? t("Build on 3ème SI with seven chapters, from matrix diagonals to numerical approximation.", "Prolonge les acquis de 3ème SI en sept chapitres, des diagonales aux approximations numériques.") : t("Start with a ticket price. Learn how to store values, read input and write a program of your own.", "Pars du prix d’un billet. Apprends à mémoriser des valeurs, à lire une saisie et à écrire ton propre programme.")}</p>
 <div class="welcome-action"><a class="begin" href="${showRecap ? chapter.recap : url(next)}">${action} <span>→</span></a>
 ${showRecap ? "" : `<span>${lessonNumber(lesson)} · ${local(lesson.title)}</span>`}</div>
 </div>
 <img src="${[tickets, fork, cycle, grid, modulesArt, sortArt, searchArt, mathArt, recordArt, fileArt, grid, fileArt, sortArt, modulesArt, cycle, mathArt, searchArt, grid, modulesArt, compass, recordArt, cycle, searchArt, fileArt][chapter.number - 1]}" alt="">
 </div>
 <div class="contents-title"><h2>${t("Course overview", "Sommaire du cours")}</h2><span>${count(path)} / ${path.length} ${t("steps", "étapes")}<progress max="${path.length}" value="${count(path)}" aria-label="${t("Course progress", "Progression du cours")}"></progress></span></div>
 ${courseChapters
   .map((c) =>
     c.number === 1
       ? overviewChapter(progress)
       : `<section class="chapter-block"><div class="chapter-title"><h3>${chapterLabel(c)} · ${local(c.title)}</h3><span>${count(c.steps)} / ${c.steps.length}</span>${readLink(c)}${count(c.steps) === c.steps.length ? `<a href="${c.recap}">${t("Recap", "Bilan")} →</a>` : ""}</div>
 <div class="lesson-list">${c.lessons
   .map((l, index) => {
     const finished = count(l.steps);
     const key = l.steps[0]!;
     const questions = (fac || bac) && l.id !== "project";
     const total = questions ? steps[key].answer.length : l.steps.length;
     const position = questions
       ? (progress.attempts[key]?.position ?? 0)
       : finished;
     const done = finished === l.steps.length;
     const icon =
       l.id === "project"
         ? "&lt;/&gt;"
         : bac || fac
           ? parts[c.number - 11]!.icons[index]
           : chapterIcons[c.number]?.[index];
     return `<a class="lesson-row${l.id === "project" ? " final-project" : ""}" href="${url(resume(progress, l.steps))}">
 <span class="lesson-icon" aria-hidden="true">${icon}</span>
 <span class="row-title"><strong><small>${lessonNumber(l)}</small> ${local(l.title)}</strong><span>${local(l.goal)}</span></span>
 <span class="row-progress">${done ? t("✓ Complete", "✓ Terminée") : l.id === "project" ? t("Write code", "Programmer") : `${position} / ${total} ${questions ? "questions" : t("steps", "étapes")}`}<span class="ticks" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${questions ? (done || i < position ? "passed" : "") : progress.attempts[l.steps[i]!]?.completed ? "passed" : ""}"></i>`).join("")}</span></span>
 <span class="chevron" aria-hidden="true">›</span></a>`;
   })
   .join("")}</div></section>`,
   )
   .join("")}
 <p class="practice-link">${t("Already know the basics?", "Tu connais déjà les bases ?")} <a href="./practice.html">${t("Practice algorithms", "Entraîne-toi aux algorithmes")} →</a></p>`;
}
function outline(current: StepId) {
  const chapter = chapterFor(current);
  return `<aside class="outline" aria-label="${chapterLabel(chapter)}">
 ${chapter.lessons
   .map(
     (
       lesson,
     ) => `<div class="unit"><a class="unit-heading" href="${url(resume(progress, lesson.steps))}"><span>${lessonNumber(lesson)} · ${local(lesson.title)}</span> <small>${count(lesson.steps)}/${lesson.steps.length}</small></a>
 ${
   lesson.steps.includes(current)
     ? lesson.steps
         .map(
           (
             id,
           ) => `<a class="step-link" href="${url(id)}" ${id === current ? 'aria-current="step"' : ""}>
 <span class="step-dot ${progress.attempts[id]?.completed ? "passed" : ""}">${progress.attempts[id]?.completed ? "✓" : lesson.steps.indexOf(id) + 1}</span>${local(steps[id].title)}</a>`,
         )
         .join("")
     : ""
 }</div>`,
   )
   .join("")}
 </aside>`;
}

function lessonView(id: StepId) {
  running?.abort();
  const lesson = lessonFor(id),
    index = path.indexOf(id);
  const current = (progress.attempts[id] ??= fresh());
  progress.last = id;
  saveProgress(progress);
  const done = finished(id, current);
  const chapter = chapterFor(id);
  const previous =
    index > 0 && chapterFor(path[index - 1]!).track === chapter.track
      ? path[index - 1]
      : undefined;
  if (isPage(id)) {
    running = new AbortController();
    renderPage(root, id, progress, running.signal);
    return;
  }
  if (isProject(id)) {
    running = new AbortController();
    projectView(
      root,
      id,
      current,
      running.signal,
      () => saveProgress(progress),
      overviewLink() + readLink(chapter),
      url(previous!),
      render,
    );
    return;
  }
  const next = chapter.steps[chapter.steps.indexOf(id) + 1];
  const nextText = !next
    ? t("See recap", "Voir le bilan")
    : lesson.steps.includes(next)
      ? t("Continue", "Continuer")
      : local(lessonFor(next).title);
  const step = steps[id];
  document.title = local(step.title) + " · Algorithme";
  const response = feedback(id, current);
  root.innerHTML = `<div class="crumb-line">${overviewLink()} ${readLink(chapter)} <span>${chapter.level} · ${chapterLabel(chapter)}</span></div>
 <div class="lesson-layout">
 <div class="lesson-area"><article class="student">
 <div class="inner">
 <div class="mini"><span>${lessonNumber(lesson)} &nbsp; ${local(lesson.title)}</span>
 <span class="legend">${
   chapter.track !== "course"
     ? done
       ? t("Complete", "Terminée")
       : t("Activity", "Activité")
     : `${t("Step", "Étape")} ${lesson.steps.indexOf(id) + 1} / ${lesson.steps.length}
 ${lesson.steps.map((k) => `<i class="${progress.attempts[k]?.completed ? "passed" : k === id ? "current" : ""}"></i>`).join("")}`
 }
</span></div>
 <h1 tabindex="-1">${local(step.title)}</h1>
 ${inlineReading(root, lesson, id)}
 <p class="lede"><strong class="caps task-label">${done ? t("Task", "Consigne") : t("Your turn", "À toi")}</strong>${local(step.prompt)}</p>
 <div class="stage">${activity(id, current)}</div></div>
 <div class="footer ${done ? "done" : current.mistake !== undefined ? "wrong" : ""}">
 <p id="response" role="status">${done ? "✓ &nbsp;" : ""}${response}</p>
 ${done ? `<a id="next-step" class="primary" href="${next ? url(next) : chapter.recap}">${nextText} →</a>` : `<button class="light" id="hint">${current.hint ? t("Hide hint", "Masquer l’indice") : t("Hint", "Indice")}</button>`}</div></article>
 <div class="step-actions">${previous ? `<a href="${url(previous)}">← ${t("Previous step", "Étape précédente")}</a>` : ""}
 ${done ? `<button id="retry">↻ ${t("Try again", "Réessayer")}</button>` : ""}</div></div>
 ${outline(id)}</div>`;

  function update(focus?: string) {
    lessonView(id);
    const lab =
      chapter.track !== "course" &&
      root.querySelector<HTMLElement>(".method-lab, .strip-lab");
    if (lab) {
      lab.setAttribute("tabindex", "-1");
      lab.focus({ preventScroll: true });
      root.querySelector(".stage")?.scrollIntoView({ block: "start" });
      return;
    }
    const target = root.querySelector<HTMLElement>(
      focus ??
        (root.querySelector("#next-step")
          ? "#next-step"
          : "#bac-answer, [data-pick]:not(:disabled)"),
    );
    target?.setAttribute("aria-describedby", "response");
    target?.focus({ preventScroll: true });
    const footer = root.querySelector<HTMLElement>(".footer")!;
    if (
      footer.getBoundingClientRect().bottom > window.innerHeight &&
      !focus?.startsWith("input")
    )
      footer.scrollIntoView({ block: "nearest" });
  }
  const typed = root.querySelector<HTMLInputElement>("#bac-answer");
  if (typed && isMission(id)) {
    const move = getMission(id).moves[current.position]!;
    typed.value = current.input ?? "";
    typed.oninput = () => {
      current.input = typed.value;
      typed.removeAttribute("aria-invalid");
      clearMistake();
      saveProgress(progress);
    };
    typed.form!.onsubmit = (e) => {
      e.preventDefault();
      const value = typed.value.trim();
      if (!value) return;
      const correct = value.toUpperCase() === move.expected;
      if (correct) delete current.input;
      pick(id, current, correct ? 0 : 1);
      update();
      const nextInput = root.querySelector<HTMLInputElement>("#bac-answer");
      if (nextInput && !correct) nextInput.select();
    };
  }
  if (done) mountStrips(root);
  for (const button of root.querySelectorAll<HTMLButtonElement>(
    "[data-pick]",
  )) {
    button.onclick = () => {
      const index = Number(button.dataset.pick);
      const before = current.position;
      pick(id, current, index);
      update(
        current.mistake !== undefined ? `[data-pick="${index}"]` : undefined,
      );
      if (isMission(id) && before !== current.position) {
        animateMove(root, id, current.position);
      }
    };
  }
  if (done && (id === "sortRace" || id === "searchRace" || id === "combine")) {
    running = new AbortController();
    mountLab(
      root.querySelector(".method-lab")!,
      id,
      current,
      running.signal,
      () => saveProgress(progress),
    );
  }
  if (done && hasExample(id)) {
    running = new AbortController();
    mountExample(
      root.querySelector(".method-lab")!,
      id,
      current,
      running.signal,
      () => saveProgress(progress),
    );
  }
  function clearMistake() {
    if (current.mistake === undefined) return;
    delete current.mistake;
    root.querySelector(".footer")!.classList.remove("wrong");
    root.querySelector("#response")!.textContent = feedback(id, current);
  }
  if (isChallenge(id) || isPriceProgram(id)) {
    running = new AbortController();
    const save = () => saveProgress(progress);
    const complete = () => {
      current.completed = true;
      current.position = 1;
      delete current.hint;
      update();
    };
    if (isPriceProgram(id))
      mountPrices(root, id, current, running.signal, save, complete);
    else mountChallenge(root, id, current, running.signal, save, complete);
  }
  if (isDemo(id) && done) {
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
      saveProgress(progress);
      output.textContent = "";
    };
    async function runDemo() {
      if (!isDemo(id)) return;
      running?.abort();
      const issue = validateDemo(id, field.value);
      if (issue) {
        output.textContent = issue;
        return;
      }
      const controller = (running = new AbortController());
      output.textContent = "…";
      const trial = await runCase(
        loopRequest(id, field.value),
        controller.signal,
      );
      if (trial && !controller.signal.aborted)
        output.textContent =
          trial.result.kind === "done"
            ? trial.output.trim() || t("(empty string)", "(chaîne vide)")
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
  const hint = root.querySelector<HTMLButtonElement>("#hint");
  if (hint)
    hint.onclick = () => {
      delete current.mistake;
      current.hint = !current.hint;
      update("#hint");
    };
  const retry = root.querySelector<HTMLButtonElement>("#retry");
  if (retry)
    retry.onclick = () => {
      progress.attempts[id] = { ...fresh(), completed: true };
      if (isChallenge(id) || isPriceProgram(id)) {
        progress.attempts[id] = { ...current, position: 0 };
        update(".predicate");
        return;
      }
      update();
    };
}

function review(number: number) {
  const { title, lines } = reviews[number]!;
  return `<h1 tabindex="-1">${local(title)}</h1><div class="stage summary-code">${lines.map(([code, text]) => `<code>${code}</code><p>${local(text)}</p>`).join("")}</div>`;
}
function recap(chapter: Chapter) {
  document.title = t("Chapter recap", "Bilan du chapitre") + " · Algorithme";
  const remaining = chapter.steps.find((k) => !progress.attempts[k]?.completed);
  const following =
    chapters[chapter.number]?.track === chapter.track
      ? chapters[chapter.number]
      : undefined;
  const target =
    remaining ?? (following ? resume(progress, following.steps) : undefined);
  const label = remaining
    ? t("Finish skipped steps", "Finir les étapes restantes")
    : following
      ? chapterLabel(following)
      : t("Back to course", "Retour au cours");
  root.innerHTML = `<div class="recap">${overviewLink()}
 <article class="student"><div class="inner">
 <div class="mini">${chapterLabel(chapter)} · ${t("Recap", "Bilan")} <span>${count(chapter.steps)} / ${chapter.steps.length}</span></div>
 ${
   chapter.track !== "course"
     ? `<h1 tabindex="-1">${local(chapter.title)}</h1><div class="stage summary-code">${chapter.lessons
         .filter((l) => l.id !== "project")
         .map(
           (l) =>
             `<a class="read-link" href="${url(l.steps[0]!)}">${local(l.title)}</a><p>${escapeText(local(steps[l.steps[0]!].success))}</p>`,
         )
         .join("")}</div>`
     : chapter.number === 1
       ? recapLesson()
       : reviews[chapter.number]
         ? review(chapter.number)
         : chapter.number === 4
           ? `<h1 tabindex="-1">${t("From a week to a matrix", "D’une semaine à une matrice")}</h1>
 <p class="lede">${t("Each cell holds one value of the declared type. The TDO can describe an array directly or refer to a type in the TDNT.", "Chaque case contient une valeur du type déclaré. Le TDO peut décrire directement un tableau ou reprendre un type défini dans le TDNT.")}</p>
 <div class="stage summary-code">
 <code>T[0] … T[6]</code><p>${t("One index selects one of seven days. The seven example prices add up to 81965.", "Un indice désigne un jour parmi sept. La somme des sept prix de l’exemple vaut 81965.")}</p>
 <code>T[i,j] · 0 ≤ i ≤ 4 · 0 ≤ j ≤ 6</code><p>${t("Use the product row first, then the day column. The inner loop restarts at 0 for every product.", "Indique la ligne du produit puis la colonne du jour. La boucle interne repart de 0 pour chaque produit.")}</p>
 <code>Pour i de 6 à 0 Pas -1 Faire</code><p>${t("Visiting the indices in reverse leaves the stored prices unchanged.", "Parcourir les indices en sens inverse conserve les prix dans leurs cases.")}</p></div>`
           : chapter.number === 3
             ? `<h1 tabindex="-1">${t("When does the loop stop?", "Quand la boucle s’arrête-t-elle ?")}</h1>
 <div class="stage summary-code"><code>Pour i de 1 à n - 1 Faire</code><p>${t("A known range lets you visit each possible divisor. For 6 the proper divisors sum to 6.", "Une plage connue permet de visiter chaque diviseur possible. Pour 6, la somme des diviseurs propres vaut 6.")}</p>
 <code>Répéter … Jusqu'à n > 0</code><p>${t("Read at least once and stop when the value is positive.", "Lis au moins une fois et arrête-toi dès que la valeur est positive.")}</p>
 <code>Tant que Pos(" ", ch) ≠ -1 Faire</code><p>${t("Check before each deletion. With no spaces, the body runs zero times.", "Teste avant chaque suppression. Sans espace, la boucle fait zéro tour.")}</p></div>`
             : `<h1 tabindex="-1">${t("Which branch runs?", "Quelle branche s’exécute ?")}</h1>
 <p class="lede">${t("Si tests a boolean. A false test skips the body. Sinon gives an alternative. Sinon Si checks another condition only when earlier tests failed.", "Si évalue un booléen. Si le test est faux, le traitement est ignoré. Sinon propose une alternative. Sinon Si évalue une autre condition uniquement si les tests précédents ont échoué.")}</p>
 <div class="stage summary-code"><code>Si n MOD 2 = 0 Alors</code><p>${t("Zero passes this test because its remainder is zero.", "Zéro vérifie cette condition car son reste est nul.")}</p>
 <code>Si n &lt; 0 Alors … Sinon Si n > 0 Alors … Sinon … Fin Si</code><p>${t("Only the first matching branch runs. Test −1, 0 and 1 to check all three outcomes.", "Seule la première branche qui convient s’exécute. Teste −1, 0 et 1 pour vérifier les trois résultats.")}</p></div>`
 }</div>
 <div class="footer done"><p>${remaining ? local(steps[remaining].title) : chapterLabel(chapter) + t(" complete", " terminé")}</p>
 <a class="primary" href="${target ? url(target) : home()}">${label} →</a></div></article></div>`;
}

function render() {
  running?.abort();
  const hash = location.hash.slice(1);
  // Keep bookmarks from the original skill map, including scheduled reviews.
  if (
    hash === "map" ||
    problems.some((p) => p.id === hash || "review/" + p.id === hash)
  ) {
    location.replace("./practice.html" + location.search + location.hash);
    return;
  }
  const id = path.find((k) => url(k) === location.hash);
  const chapter = chapters.find((c) => c.recap === location.hash);
  const reading = chapters.find((c) => hash === `read/${c.number}`);
  const view = id ? chapterFor(id) : (chapter ?? reading);
  let track =
    view?.track ?? (hash === "fac" || hash === "bac" ? hash : "course");
  try {
    if (!hash) {
      const year = localStorage.getItem("algo.learn.year");
      track = year === "fac" ? "fac" : year === "4" ? "bac" : "course";
    }
    if (!reading)
      localStorage.setItem(
        "algo.learn.year",
        track === "fac" ? "fac" : track === "bac" ? "4" : "3",
      );
  } catch {
    /* Bookmarks and year links also work without storage. */
  }
  progress = track === "fac" ? university : track === "bac" ? fourth : third;
  if (reading) {
    document.title = local(reading.title) + " · Algorithme";
    const last = progress.last;
    const back =
      last && reading.steps.includes(last)
        ? `<a class="read-link" href="${url(last)}">${t("Return to activity", "Retour à l’activité")}</a>`
        : "";
    root.innerHTML = `<article class="reader">
    <div class="crumb-line">${overviewLink()}${back}<span>${reading.level} · ${chapterLabel(reading)}</span></div>
    <h1 tabindex="-1">${local(reading.title)}</h1>
    ${chapterReading(reading, (lesson) => url(resume(progress, lesson.steps)))}
    </article>`;
  } else if (id) lessonView(id);
  else if (chapter) recap(chapter);
  else overview();
}
mountNavigation("learn", render, () =>
  progress.track === "fac" ? "university" : "school",
);
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
  root.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
});
render();
