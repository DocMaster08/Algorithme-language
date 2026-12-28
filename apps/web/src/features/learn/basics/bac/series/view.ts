import { readerLayout } from "../../reader/layout.js";
import { traceButton } from "../../../../playground/launch.js";
import { predictionDemo } from "../../../trace-example.js";
import { topicFor } from "../../../connections.js";
import { correction, correctionRequest, shortEuler } from "./correction.js";
import { bindTeaching } from "../../reader/playback.js";
import { local, t } from "../../../journal.js";
import { chapters } from "../../course.js";
import { stepRoute } from "../../route.js";
import { pages } from "../../reader/curriculum.js";
import { block, esc, listing } from "../../reader/blocks.js";
import { exercise, bindExercise, solution } from "../../reader/exercise.js";
import { seriesRoute } from "./inventory.js";
import { workbook } from "./catalog.js";
import {
  advanceExercise,
  freshExercise,
  restartExercise,
  loadWorkbook,
  saveWorkbook,
} from "./progress.js";
import { foundations, extension } from "./related.js";
import type { Entry } from "./kit.js";
import "./series.css";
const parts = chapters.filter((c) => c.track === "bac");
const progress = loadWorkbook();
const attempts = progress.attempts;
const count = (list: Entry[]) =>
  list.filter((e) => attempts[e.no]?.completed).length;
const title = () => t("65 Bac exercises", "65 exercices du Bac");
const label = (no: number) => t("Exercise ", "Exercice ") + no;
const section = (part: number) => workbook.filter((e) => e.part === part);
function row(e: Entry, current?: number) {
  const a = attempts[e.no],
    done = a?.completed;
  const status = done
    ? t("Complete", "Terminé")
    : a?.study.revealed
      ? t("Retry", "À refaire")
      : a
        ? t("In progress", "En cours")
        : e.concept.questions[0].practice
          ? t("Program", "Programme")
          : t("Written", "Sur papier");
  return `<a class="book-link ${done ? "checked" : ""}" href="${seriesRoute(e.no)}" ${current === e.no ? 'aria-current="step"' : ""}>
 <span class="book-num">${String(e.no).padStart(2, "0")}</span>
 <span>${esc(local(e.concept.heading))}${current ? "" : "<small>p. " + e.page + " · " + esc(local(pages[e.lesson].title)) + "</small>"}</span>
 ${current ? (done ? "✓" : "") : '<span class="book-state">' + status + "</span>"}</a>`;
}
function index() {
  const last = progress.last;
  const target =
    last && !attempts[last]?.position
      ? last
      : workbook.find((e) => !attempts[e.no]?.completed)?.no;
  return `<div class="crumb-line"><a class="overview-link" href="#bac">← 4ème SI · Bac</a></div>
 <div class="book-text book-page series-head"><header>
 <div class="book-kicker">${t("Workbook", "Cahier d’exercices")} · V1</div>
 <h1 tabindex="-1">${title()}</h1>
 <p>${t("Follow the printed order or pick a topic. Use Algorithme V1 for the programming tasks, including those originally in Python. Workbook results are separate from your lessons and projects.", "Suis l’ordre du manuel ou choisis un thème. Utilise Algorithme V1 pour les programmes, y compris ceux proposés en Python. Tes résultats ici sont indépendants des leçons et projets.")}</p></header>
 <div class="book-actions"><progress aria-label="${title()}" max="65" value="${count(workbook)}"></progress><strong>${count(workbook)} / 65</strong>
 ${target ? `<a class="book-primary" href="${seriesRoute(target)}">${last ? t("Resume", "Reprendre") : t("Start", "Commencer")} · ${target} →</a>` : ""}</div></div>
 ${parts
   .map((p) => {
     const list = section(p.part);
     return `<details class="book-overview" ${count(list) === list.length ? "" : "open"}><summary><strong>${p.part} · ${esc(local(p.title))}</strong><span>${count(list)} / ${list.length}</span></summary>${list.map((e) => row(e)).join("")}</details>`;
   })
   .join("")}`;
}
export function renderWorkbook(
  root: HTMLElement,
  no: number,
  signal: AbortSignal,
) {
  const entry = workbook[no - 1];
  document.title = (entry ? label(no) + " · " : "") + title() + " · Algorithme";
  if (!entry) {
    root.innerHTML = index();
    root.querySelector("h1")?.focus({ preventScroll: true });
    return;
  }
  const { concept: c, lesson, part, page } = entry;
  const list = section(part);
  const prerequisite = foundations[no];
  const a = (attempts[no] ??= freshExercise());
  progress.last = no;
  const next =
    no < 65
      ? `<a class="book-primary" href="${seriesRoute(no + 1)}">${label(no + 1)} →</a>`
      : `<a class="book-primary" href="${seriesRoute()}">${title()} →</a>`;
  function save() {
    if (!saveWorkbook(progress))
      root.querySelector("[data-warning]")!.textContent = t(
        "This draft could not be saved on this device.",
        "Impossible d’enregistrer ce brouillon sur cet appareil.",
      );
  }
  const layout = readerLayout(root);
  function draw(focus = "h1") {
    const state = a.study,
      q = c.questions[state.variant];
    root.innerHTML = `<div class="crumb-line book-crumb">
 <a class="overview-link" href="${seriesRoute()}">← ${title()}</a>
 <a class="read-link" href="${stepRoute(lesson)}">${t("Lesson", "Leçon")} · ${esc(local(pages[lesson].title))} →</a></div>
 <div class="book-layout">
 <details class="book-menu" ${matchMedia("(min-width: 901px)").matches ? "open" : ""}>
 <summary>${part} · ${esc(local(parts[part - 1]!.title))}<small>${count(list)} / ${list.length}</small></summary>
 <nav aria-label="${title()}">${list.map((e) => row(e, no)).join("")}</nav></details>
 <article class="book-text book-page">
 <header><div class="book-kicker">4ème SI · ${label(no)} / 65 · p. ${page}</div>
 <h1 tabindex="-1">${esc(local(c.heading))}</h1><p>${esc(local(c.explanation))}</p></header>
 <section>${c.blocks.map((b) => block(b)).join("")}
 ${prerequisite ? `<p><a class="read-link" href="${stepRoute(prerequisite)}">3ème SI · ${esc(local(pages[prerequisite].title))} →</a></p>` : ""}</section>
 <p data-warning role="status"></p>
 <div class="book-current" tabindex="-1" role="group" aria-label="${label(no)}">
 ${a.original?.some(Boolean) ? `<details class="book-solved"><summary>${t("Your first draft", "Ton premier brouillon")}</summary><p>${esc(local(c.questions[0].task))}</p>${solution({ ...c.questions[0], answer: a.original.slice(0, c.questions[0].answer.length) })}</details>` : ""}
 ${
   a.position
     ? `<div class="book-end"><h2>${t("Exercise passed", "Exercice réussi")}</h2>
 <p>${esc(local(q.why))}</p>
 <details class="book-solved"><summary>${t("Your answer", "Ta réponse")}</summary><p>${esc(local(q.task))}</p>${q.sample ? listing(q.sample) : ""}${solution({ ...q, answer: state.values.slice(0, q.answer.length) })}</details>
 <details class="book-solved"><summary>${t("Suggested solution", "Correction proposée")}</summary>${solution(q)}</details>
 <div class="book-actions"><button data-again>${t("Practise again", "Refaire l’exercice")}</button>${next}</div></div>`
     : `<section>${q.practice ? '<p class="series-guide">' + t("Use Run example to try the sample, then Check answer for the full tests.", "Utilise Exécuter pour essayer puis Vérifier pour tous les tests.") + "</p>" : ""}${q.practice?.criteria?.length ? `<details class="book-case"><summary>${t("Method checks", "Méthodes vérifiées")}</summary><ul>${q.practice.criteria.map((rule) => "<li>" + esc(local(rule.label)) + "</li>").join("")}</ul></details>` : ""}${exercise(c, state)}</section>`
 }
 </div><footer>${no > 1 ? `<a href="${seriesRoute(no - 1)}">← ${label(no - 1)}</a>` : ""}
 <a href="./challenges.html#${extension(no)}">${t("Extra challenge", "Défi complémentaire")} ↗</a>
 ${no < 65 && !a.position ? `<a href="${seriesRoute(no + 1)}">${label(no + 1)} →</a>` : ""}</footer>
 </article></div>`;
    layout();
    if (a.position || state.revealed) {
      const shown = c.questions[a.position ? state.variant : 0];
      const replay = correction(no, shown);
      const form =
        root.querySelector(".book-question") ??
        root.querySelector(".book-end")!;
      const target = form.querySelectorAll(".book-solved");
      const details = target[target.length - 1]!;
      if (replay) {
        details.insertAdjacentHTML("beforeend", block(replay));
        bindTeaching(
          details as HTMLElement,
          { ...c, blocks: [replay] },
          signal,
        );
      } else if (shown.practice) {
        if (no === 61) {
          const note = document.createElement("p");
          note.textContent = t(
            "The exact run exceeds the recording limit. For a shorter illustration, use n = 2 and a tolerance of 0.01.",
            "La correction dépasse la limite d’enregistrement. Pour une démonstration courte, utilise n = 2 et une tolérance de 0,01.",
          );
          details.append(
            note,
            traceButton(
              () => shortEuler(shown),
              { signal },
              t("Short Euler trace", "Trace courte d’Euler"),
            ),
          );
        }
        details.append(
          traceButton(
            () => correctionRequest(shown),
            { signal },
            t("Trace the solution", "Suivre la correction"),
          ),
        );
      } else {
        const topic = topicFor(lesson);
        if (topic) details.append(predictionDemo(topic, signal));
      }
    }
    if (!a.position)
      bindExercise(
        root.querySelector("form.book-question")!,
        c,
        state,
        signal,
        save,
        (pass) => {
          if (signal.aborted || a.study !== state) return;
          advanceExercise(a, pass);
          draw(".book-current");
        },
      );
    else
      root.querySelector<HTMLButtonElement>("[data-again]")!.onclick = () => {
        restartExercise(a);
        draw(".book-current");
      };
    save();
    const active = root.querySelector<HTMLElement>('[aria-current="step"]');
    if (active && active.parentElement)
      active.parentElement.scrollTop =
        active.offsetTop - active.parentElement.offsetTop;
    root.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    if (focus !== "h1")
      root.querySelector(focus)?.scrollIntoView({ block: "start" });
  }
  draw();
}
