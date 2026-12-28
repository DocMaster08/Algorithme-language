import { lessonFor, stepRoute as url, details, isPage } from "./outline.js";
import { openSection, finishNavigation } from "../transition.js";
import { reviews } from "./reviews.js";
import { esc as escapeText, overviewChapter } from "./contents.js";
import mathArt from "./math.svg?url";
import recordArt from "./record.svg?url";
import fileArt from "./file.svg?url";
import modulesArt from "./modules.svg?url";
import searchArt from "./search.svg?url";
import sortArt from "./sort.svg?url";
import grid from "./grid.svg?url";
import { isProject } from "./projects.js";

import cycle from "./cycle.svg?url";
import fork from "./fork.svg?url";

import "./reader/reader.css";
import { mountNavigation } from "../navigation.js";
import { t, local } from "../journal.js";
import { problems } from "../course.js";
import {
  chapters,
  chapterFor,
  path,
  type StepId,
  type Lesson,
  type Chapter,
} from "./outline.js";
import {
  finished,
  fresh,
  loadProgress,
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
      ? local(lesson.title)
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
 ${bac ? '<p class="book-quick"><a class="read-link" href="#bac/series">' + t("Practise the 65 Bac exercises", "S’entraîner sur les 65 exercices du Bac") + " →</a></p>" : ""}
 <div class="contents-title"><h2>${t("Course overview", "Sommaire du cours")}</h2><span>${count(path)} / ${path.length} ${t("steps", "étapes")}<progress max="${path.length}" value="${count(path)}" aria-label="${t("Course progress", "Progression du cours")}"></progress></span></div>
 ${courseChapters.map((c) => overviewChapter(progress, c)).join("")}
 <p class="practice-link">${t("Already know the basics?", "Tu connais déjà les bases ?")} <a href="./practice.html">${t("Practice algorithms", "Entraîne-toi aux algorithmes")} →</a></p>`;
}
async function lessonView(id: StepId, signal: AbortSignal) {
  const index = path.indexOf(id);
  function visit() {
    const current = (progress.attempts[id] ??= fresh());
    progress.last = id;
    saveProgress(progress);
    return current;
  }
  const chapter = chapterFor(id);
  const previous =
    index > 0 && chapterFor(path[index - 1]!).track === chapter.track
      ? path[index - 1]
      : undefined;
  if (isPage(id)) {
    const reader = await openSection(
      root,
      signal,
      () => import("./reader/view.js"),
      t("Opening lesson…", "Ouverture de la leçon…"),
      home(),
    );
    if (reader) {
      visit();
      reader.renderPage(root, id, progress, signal);
    }
    return;
  }
  if (isProject(id)) {
    const project = await openSection(
      root,
      signal,
      () => import("./project.js"),
      t("Opening project…", "Ouverture du projet…"),
      home(),
    );
    if (project)
      project.projectView(
        root,
        id,
        visit(),
        signal,
        () => saveProgress(progress),
        overviewLink() +
          '<a class="read-link" href="#read/' +
          chapter.number +
          '">' +
          t("Read chapter", "Lire le chapitre") +
          "</a>",
        url(previous!),
        render,
      );
    return;
  }
}
function review(number: number) {
  const { title, lines } = reviews[number]!;
  return `<h1 tabindex="-1">${local(title)}</h1><div class="stage summary-code">${lines.map(([code, text]) => `<code>${code}</code><p>${local(text)}</p>`).join("")}</div>`;
}
function recap(chapter: Chapter, recapLesson: () => string) {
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
             `<a class="read-link" href="${url(l.steps[0]!)}">${local(l.title)}</a><p>${escapeText(local(details[l.steps[0]!].success ?? l.goal))}</p>`,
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
 <div class="footer done"><p>${remaining ? local(lessonFor(remaining).title) : chapterLabel(chapter) + t(" complete", " terminé")}</p>
 <a class="primary" href="${target ? url(target) : home()}">${label} →</a></div></article></div>`;
}

async function render() {
  running?.abort();
  const signal = (running = new AbortController()).signal;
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
  const series = /^bac\/series(?:\/(\d+))?$/.exec(hash);
  let track = series
    ? ("bac" as const)
    : (view?.track ?? (hash === "fac" || hash === "bac" ? hash : "course"));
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
  if (series) {
    const workbook = await openSection(
      root,
      signal,
      () => import("./bac/series/view.js"),
      t("Loading exercises…", "Chargement des exercices…"),
      "#bac",
    );
    if (workbook) workbook.renderWorkbook(root, Number(series[1]), signal);
    return;
  }
  if (reading) {
    const view = await openSection(
      root,
      signal,
      () => import("./reading-view.js"),
      t("Opening chapter…", "Ouverture du chapitre…"),
      home(),
    );
    if (!view) return;
    const { chapterReading } = view;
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
  } else if (id) await lessonView(id, signal);
  else if (chapter) {
    const reader = await openSection(
      root,
      signal,
      () => import("./reader/view.js"),
      t("Opening recap…", "Ouverture du bilan…"),
      home(),
    );
    if (reader) recap(chapter, reader.recapLesson);
  } else overview();
}
mountNavigation("learn", render, () =>
  progress.track === "fac" ? "university" : "school",
);
window.addEventListener("hashchange", async () => {
  const task = render(),
    active = running;
  await task;
  if (active === running) finishNavigation(root);
});
await render();
