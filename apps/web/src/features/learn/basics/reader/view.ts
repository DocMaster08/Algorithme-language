import { predictionDemo } from "../../trace-example.js";
import { readerLayout } from "./layout.js";
import { topicFor } from "../../connections.js";
import { destinations, prerequisite } from "../../destinations.js";
import { inventory, seriesRoute } from "../bac/series/inventory.js";
import { bindTeaching } from "./playback.js";
import { extraPractice } from "./labs.js";
import { t, local } from "../../journal.js";
import { chapterFor } from "../course.js";
import { stepRoute } from "../route.js";
import { creditReview, saveProgress, type Progress } from "../progress.js";
import { isReview, pages, type PageId } from "./curriculum.js";
import { explanation, esc, listing } from "./blocks.js";
import { bindExercise, exercise, startStudy } from "./exercise.js";

import { title, done, index } from "../contents.js";

export { overviewChapter } from "../contents.js";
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
  if (a.position >= pages[id].concepts.length) return;
  const tested = a.study?.tested;
  if (!pass) {
    if (a.study?.revealed) return;
    a.study = {
      ...startStudy(tested),
      variant: 1,
      revealed: true,
    };
    return;
  }
  a.position++;
  a.study = startStudy(tested);
  if (a.position === pages[id].concepts.length) {
    a.completed = true;
    creditReview(progress, id);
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
  const topic = topicFor(id);
  const attempt = progress.attempts[id]!;
  const save = () => saveProgress(progress);
  const next = ids[n + 1]!;
  const previous = ids[n - 1];
  document.title = local(page.title) + " · Algorithme";
  const layout = readerLayout(root);
  function draw(feedback = "", focus = false) {
    const pos = attempt.position;
    const current = page.concepts[pos];
    const state = (attempt.study ??= startStudy());
    const selected = review ? [] : page.concepts.slice(0, pos);
    const message = feedback
      ? `<div class="book-success" role="status"><strong>✓ ${t("Correct", "Bonne réponse")}</strong> ${esc(feedback)}</div>`
      : "";
    root.innerHTML = `<div class="crumb-line book-crumb">
  <a class="overview-link" href="#${chapter.track}">← ${t("Course overview", "Sommaire du cours")}</a>
  <a class="read-link" href="#read/${chapter.number}">${t("Read chapter", "Lire le chapitre")}</a></div>
  <div class="book-layout">
  <details class="book-menu" ${matchMedia("(min-width: 901px)").matches ? "open" : ""}>
  <summary>${chapter.part + " · " + local(chapter.title)}<small>${done(progress, ids)} / ${ids.length}</small></summary>
  <nav aria-label="${t("Chapter lessons", "Leçons du chapitre")}">${index(progress, ids, id)}</nav></details>
  <article class="book-text book-page">
  <header><div class="book-kicker">${chapter.level} &nbsp; / &nbsp; ${review ? t("Review", "Bilan") : t("Lesson", "Leçon") + " " + chapter.part + "." + (n + 1)}</div>
  <h1 tabindex="-1">${title(id)}</h1>
<p>${esc(local(page.goal))}</p>
 ${
   chapter.track === "bac" && !review
     ? '<nav class="book-quick" aria-label="' +
       t("Bac exercises", "Exercices du Bac") +
       '">' +
       inventory
         .filter((e) => e.lesson === id)
         .map(
           (e) =>
             '<a href="' +
             seriesRoute(e.no) +
             '">' +
             t("Exercise ", "Exercice ") +
             e.no +
             "</a>",
         )
         .join("") +
       "</nav>"
     : ""
 }
 ${topic ? prerequisite(topic, title) : ""}</header>
  ${selected.map((c) => "<section>" + explanation(c) + "</section>").join("")}
  <div class="book-current" tabindex="-1" role="group" aria-label="${t("Current step", "Étape en cours")}">${message}
  ${
    current
      ? `<section>
  ${review ? `<div class="book-kicker">Question ${pos + 1} / ${page.concepts.length}</div><h2>${esc(local(current.heading))}</h2>` : explanation(current, true)}
  ${review ? "" : '<div class="book-demo"></div>'}${exercise(current, state)}</section>`
      : `<div class="book-end"><h2>${state.tested ? t("Passed in the review", "Validé au bilan") : review ? t("Ready for your project", "Place au projet") : t("Lesson complete", "Leçon terminée")}</h2>
  <p>${review ? t("You’ve passed the review. Write the full program for the project to finish this chapter.", "Tu as réussi le bilan. Écris le programme complet du projet pour terminer ce chapitre.") : esc(local(page.goal))}</p>
  <div class="book-actions"><button type="button" data-again>${t("Practise again", "Refaire les exercices")}</button>
  <a class="book-primary" id="next-step" href="${stepRoute(next)}">${title(next)} →</a></div></div>`
  }
  </div>
  ${topic ? destinations(topic, "learn", !current) : ""}
  <footer>${previous ? `<a href="${stepRoute(previous)}">← ${title(previous)}</a>` : ""}
  ${review ? "" : `<span>${pos} / ${page.concepts.length} ${t("checks passed", "exercices réussis")}</span>`}</footer></article></div>`;
    if (topic && !review)
      root
        .querySelector(".book-page header")!
        .after(predictionDemo(topic, signal));
    layout();
    if (current && !review) {
      const slot = root.querySelector<HTMLElement>(".book-demo")!;
      bindTeaching(
        root.querySelector<HTMLElement>(".book-current")!,
        current,
        signal,
      );
      extraPractice(id, slot, attempt, signal, save);
    }
    if (current)
      bindExercise(
        root.querySelector("form.book-question")!,
        current,
        state,
        signal,
        save,
        (pass) => {
          if (attempt.study !== state || signal.aborted) return;
          advanceStudy(progress, id, pass);
          save();
          draw(pass ? local(current.questions[state.variant].why) : "", true);
        },
      );
    else
      root.querySelector<HTMLButtonElement>("[data-again]")!.onclick = () => {
        attempt.position = 0;
        attempt.study = startStudy(state.tested);
        save();
        draw();
        const heading = root.querySelector("h1")!;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: "start" });
      };
    if (current && attempt.completed) {
      const optional = document.createElement("div");
      optional.className = "book-end";
      optional.textContent = !state.tested
        ? t(
            "Your lesson credit is saved. You can practise this check without losing it.",
            "La leçon reste validée. Tu peux t’entraîner sur cet exercice sans perdre ta validation.",
          )
        : t(
            "Passed in the review. Your saved practice is optional.",
            "Validé au bilan. Tes exercices enregistrés restent facultatifs.",
          );
      root.querySelector(".book-current")!.append(optional);
    }
    if (!current)
      extraPractice(
        id,
        root.querySelector<HTMLElement>(".book-end")!,
        attempt,
        signal,
        save,
      );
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
