import { t, local } from "../../journal.js";
import { chapterFor, type Chapter, steps, type StepId } from "../course.js";
import { stepRoute } from "../route.js";
import { saveProgress, type Progress } from "../progress.js";
import { isReview, isPage, pages, type PageId } from "./curriculum.js";
import { explanation, esc, listing } from "./blocks.js";
import { bindExercise, exercise, startStudy } from "./exercise.js";

import { isProject } from "../projects.js";
const title = (id: StepId) => esc(local(steps[id].title));
function done(progress: Progress, ids: StepId[]) {
  return ids.filter((id) => progress.attempts[id]?.completed).length;
}
function stateLabel(progress: Progress, id: StepId) {
  const a = progress.attempts[id];
  if (a?.completed)
    return a.study?.tested
      ? t("Tested", "Validé au test")
      : isProject(id)
        ? t("Mastered", "Maîtrisé")
        : t("Complete", "Terminé");
  if (a?.study?.revealed) return t("Needs practice", "À retravailler");
  if (a) return t("In progress", "En cours");
  if (isProject(id)) return t("Project", "Projet");
  if (isReview(id)) return t("10 questions", "10 questions");
  return "";
}
function index(progress: Progress, ids: StepId[], current?: PageId) {
  return ids
    .map((id, i) => {
      const completed = progress.attempts[id]?.completed;
      const state = stateLabel(progress, id);
      return `<a href="${stepRoute(id)}" class="book-link ${completed ? "checked" : ""}" ${id === current ? 'aria-current="step"' : ""}>
 <span class="book-num">${completed ? "✓" : String(i + 1).padStart(2, "0")}</span>
 <span>${title(id)}${!current ? `<small>${esc(local(isProject(id) ? steps[id].start : steps[id].prompt))}</small>` : ""}</span>
 ${!current ? `<span class="book-state ${state ? "" : "empty"}">${state || "→"}</span>` : ""}</a>`;
    })
    .join("");
}
export function overviewChapter(progress: Progress, chapter: Chapter) {
  const ids = chapter.steps;
  const count = done(progress, ids);
  return `<details class="book-overview" ${count === ids.length ? "" : "open"}>
 <summary><strong>${t("Chapter", "Chapitre") + " " + chapter.number + " · " + local(chapter.title)}</strong><span>${count} / ${ids.length}</span></summary>
 <div class="book-quick"><a href="#read/${chapter.number}">${t("Read chapter", "Lire le chapitre")}</a>
 <a href="${stepRoute(ids.find(isReview)!)}">${t("Test your knowledge", "Teste tes acquis")} →</a>
 ${count === ids.length ? '<a href="' + chapter.recap + '">' + t("Recap", "Bilan") + "</a>" : ""}</div>
 ${index(progress, ids)}</details>`;
}
export function recapLesson() {
  return (
    '<h1 tabindex="-1">' +
    t("From input to output", "De la saisie à l’affichage") +
    '</h1><div class="book-text"><p>' +
    t(
      "Plan the input, the calculation and the output. Declare each object in the TDO. For this ticket program, quantite and total are integers.",
      "Prévois la saisie, le calcul et l’affichage. Déclare chaque objet dans le TDO. Pour cette billetterie, quantite et total sont des entiers.",
    ) +
    "</p>" +
    listing(
      "Algorithme Billets\nDébut\n    Lire(quantite)\n    total ← quantite * 3\n    Écrire(total)\nFin",
    ) +
    "<p>" +
    t(
      "Read the right side of an assignment first. Use DIV for whole groups and MOD for leftovers. When extracting text, count from zero and exclude the end index.",
      "Commence par évaluer le côté droit d’une affectation. DIV donne les groupes complets et MOD le reste. Pour extraire du texte, compte à partir de zéro et exclus la borne finale.",
    ) +
    "</p></div>"
  );
}

export function advanceStudy(progress: Progress, id: PageId, pass: boolean) {
  const a = progress.attempts[id]!;
  if (!pass) {
    a.study = {
      ...startStudy(),
      variant: a.study?.variant === 1 ? 0 : 1,
      revealed: true,
    };
    return;
  }
  a.position++;
  a.study = startStudy();
  if (a.position === pages[id].concepts.length) {
    a.completed = true;
    if (isReview(id)) {
      for (const key of chapterFor(id).steps) {
        if (!isPage(key)) continue;
        if (progress.attempts[key]?.completed) continue;
        progress.attempts[key] = {
          position: pages[key].concepts.length,
          completed: true,
          study: { ...startStudy(), tested: true },
        };
      }
    }
  }
}

export function renderPage(
  root: HTMLElement,
  id: PageId,
  progress: Progress,
  signal: AbortSignal,
) {
  const chapter = chapterFor(id),
    ids = chapter.steps,
    page = pages[id],
    n = ids.indexOf(id),
    review = isReview(id);
  const attempt = progress.attempts[id]!;
  const save = () => saveProgress(progress);
  const next = ids[n + 1]!;
  const previous = ids[n - 1];
  document.title = local(page.title) + " · Algorithme";
  function draw(feedback = "", focus = false) {
    const pos = attempt.position;
    const current = page.concepts[pos];
    const state = (attempt.study ??= startStudy());
    const selected = review ? [] : page.concepts.slice(0, pos);
    const message = feedback
      ? `<div class="book-success" role="status"><strong>✓ ${t("Correct", "Bonne réponse")}</strong> ${esc(feedback)}</div>`
      : "";
    root.innerHTML = `<div class="crumb-line book-crumb">
  <a class="overview-link" href="#course">← ${t("Course overview", "Sommaire du cours")}</a>
  <a class="read-link" href="#read/${chapter.number}">${t("Read chapter", "Lire le chapitre")}</a></div>
  <div class="book-layout">
  <details class="book-menu" ${matchMedia("(min-width: 901px)").matches ? "open" : ""}>
  <summary>${chapter.number + " · " + local(chapter.title)}<small>${done(progress, ids)} / ${ids.length}</small></summary>
  <nav aria-label="${t("Chapter lessons", "Leçons du chapitre")}">${index(progress, ids, id)}</nav></details>
  <article class="book-text book-page">
  <header><div class="book-kicker">3ème SI &nbsp; / &nbsp; ${review ? t("Review", "Bilan") : t("Lesson", "Leçon") + " " + chapter.number + "." + (n + 1)}</div>
  <h1 tabindex="-1">${title(id)}</h1><p>${esc(local(page.goal))}</p></header>
  ${selected.map((c) => "<section>" + explanation(c) + "</section>").join("")}
  <div class="book-current" tabindex="-1">${message}
  ${
    current
      ? `<section>
  ${review ? `<div class="book-kicker">Question ${pos + 1} / ${page.concepts.length}</div><h2>${esc(local(current.heading))}</h2>` : explanation(current)}
  ${exercise(current, state)}</section>`
      : `<div class="book-end"><h2>${state.tested ? t("Passed in the review", "Validé au bilan") : review ? t("Ready for your project", "Place au projet") : t("Lesson complete", "Leçon terminée")}</h2>
  <p>${review ? (id === "decisionReview" ? t("You’ve traced all three forms of Si. Now write the ticket program from scratch.", "Tu as suivi les trois formes de Si. Écris maintenant tout le programme de la billetterie.") : t("You’ve checked all ten skills. Write the duration converter from scratch to finish the chapter.", "Tu as validé les dix compétences. Écris le convertisseur de durée en autonomie pour terminer le chapitre.")) : esc(local(page.goal))}</p>
  <div class="book-actions"><button type="button" data-again>${t("Practise again", "Refaire les exercices")}</button>
  <a class="book-primary" id="next-step" href="${stepRoute(next)}">${title(next)} →</a></div></div>`
  }
  </div>
  <footer>${previous ? `<a href="${stepRoute(previous)}">← ${title(previous)}</a>` : ""}
  ${review ? "" : `<span>${pos} / ${page.concepts.length} ${t("checks passed", "exercices réussis")}</span>`}</footer></article></div>`;
    if (current)
      bindExercise(
        root.querySelector("form.book-question")!,
        current,
        state,
        signal,
        save,
        (pass) => {
          advanceStudy(progress, id, pass);
          save();
          draw(pass ? local(current.questions[state.variant].why) : "", true);
        },
      );
    else
      root.querySelector<HTMLButtonElement>("[data-again]")!.onclick = () => {
        attempt.position = 0;
        attempt.study = startStudy();
        save();
        draw();
        root.querySelector("h1")!.scrollIntoView({ block: "start" });
      };
    const active = root.querySelector<HTMLElement>(
      '.book-menu [aria-current="step"]',
    )!;
    const menu = root.querySelector<HTMLElement>(".book-menu nav")!;
    menu.scrollTop = active.offsetTop - menu.clientHeight / 2;
    if (focus) {
      const target = root.querySelector<HTMLElement>(
        state.revealed ? ".book-solved summary" : ".book-current",
      )!;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    }
  }
  draw();
}
