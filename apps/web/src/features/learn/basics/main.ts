import { runCase } from "../assessment.js";
import { scoreRequest, rollRequest } from "./lab.js";
import { mountNavigation } from "../navigation.js";
import { t, local } from "../journal.js";
import { problems } from "../course.js";
import { lessons, steps, path, type StepId, type Lesson } from "./course.js";
import { activity, feedback, recapVisual } from "./activities.js";
import {
  checkDeclaration,
  checkInput,
  finished,
  fresh,
  loadProgress,
  pick,
  resume,
  saveProgress,
} from "./progress.js";
import compass from "./compass.svg?url";
import "./basics.css";

const root = document.querySelector<HTMLElement>("#app")!;
const progress = loadProgress();
const count = (ids: StepId[]) =>
  ids.filter((id) => progress.attempts[id]?.completed).length;
const lessonFor = (id: StepId) => lessons.find((l) => l.steps.includes(id))!;
const url = (id: StepId) => "#" + lessonFor(id).id + "/" + id;

const lessonNumber = (lesson: Lesson) => "1." + (lessons.indexOf(lesson) + 1);
let replay = false;
let running: AbortController | undefined;
const overviewLink = () =>
  `<a class="overview-link" href="#course">← ${t("Course overview", "Sommaire du cours")}</a>`;

function overview() {
  document.title = t("Learn", "Apprendre") + " · Algorithme";
  const next = resume(progress);
  const lesson = lessonFor(next);
  const started = progress.last !== undefined;
  const showRecap =
    count(path) === path.length && finished(next, progress.attempts[next]!);
  const action = showRecap
    ? t("See recap", "Voir le bilan")
    : started
      ? t("Continue", "Continuer")
      : t("Start learning", "Commencer");
  const title = showRecap
    ? t("Chapter 1 complete", "Chapitre 1 terminé")
    : started
      ? local(steps[next].title)
      : t("Your first algorithm", "Ton premier algorithme");
  root.innerHTML = `
 <div class="welcome">
 <div class="welcome-text">
 <div class="caps">3ème SI &nbsp; / &nbsp; ${t("Chapter 1", "Chapitre 1")} &nbsp; · &nbsp; ${t("Foundations", "Les bases")}</div>
 <h1 tabindex="-1">${title}</h1>
 <p>${showRecap ? t("Review your first programs, from declarations to built-in functions.", "Revois tes premiers programmes, des déclarations aux fonctions prédéfinies.") : started ? local(lesson.goal) : t("Draw a disk step by step. Use the same drawing to discover constants and variables.", "Dessine un disque étape par étape. Utilise ce même dessin pour découvrir les constantes et les variables.")}</p>
 <div class="welcome-action"><a class="begin" href="${showRecap ? "#recap" : url(next)}">${action} <span>→</span></a>
 ${showRecap ? "" : `<span>${lessonNumber(lesson)} · ${local(lesson.title)}</span>`}</div>
 </div>
 <img src="${compass}" alt="">
 </div>
 <div class="contents-title"><h2>${t("Course overview", "Sommaire du cours")}</h2><span>${count(path)} / ${path.length} ${t("steps", "étapes")}<progress max="${path.length}" value="${count(path)}" aria-label="${t("Course progress", "Progression du cours")}"></progress></span></div>
 <div class="lesson-list">${lessons
   .map((l, index) => {
     const finished = count(l.steps);
     const icon = [
       '<svg viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="2"><circle cx="25" cy="25" r="18" stroke-dasharray="3 3"/><path d="M25 25h18a18 18 0 1 1-18-18" fill="#bfe8b4"/><circle cx="25" cy="25" r="3" fill="#f4b76c"/></svg>',
       "π",
       '<svg viewBox="0 0 50 50" stroke="currentColor" stroke-width="2" fill="none"><rect x="8" y="11" width="34" height="28" rx="6"/><path d="M9 20h32M16 15.5h3M23 15.5h3M16 29h18M29 24l5 5-5 5"/></svg>',
       "01",
       "⇄",
       "ƒ",
     ][index];
     return `<a class="lesson-row" href="${url(resume(progress, l.steps))}">
 <span class="lesson-icon" aria-hidden="true">${icon}</span>
 <span class="row-title"><strong><small>${lessonNumber(l)}</small> ${local(l.title)}</strong><span>${local(l.goal)}</span></span>
 <span class="row-progress">${finished === l.steps.length ? t("✓ Complete", "✓ Terminée") : `${finished} / ${l.steps.length} ${t("steps", "étapes")}`}<span class="ticks" aria-hidden="true">${l.steps.map((id) => `<i class="${progress.attempts[id]?.completed ? "passed" : ""}"></i>`).join("")}</span></span>
 <span class="chevron" aria-hidden="true">›</span></a>`;
   })
   .join("")}</div>
 <p class="practice-link">${t("Already know the basics?", "Tu connais déjà les bases ?")} <a href="./practice.html">${t("Practice algorithms", "Entraîne-toi aux algorithmes")} →</a></p>`;
}
function outline(current: StepId) {
  return `<aside class="outline" aria-label="${t("Chapter 1", "Chapitre 1")}">
 ${lessons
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
  const read = progress.attempts.read;
  const initial = Number(read?.input);
  const seed =
    read?.position === 1 &&
    Number.isInteger(initial) &&
    initial >= 1 &&
    initial <= 20
      ? initial
      : 8;
  const lesson = lessonFor(id),
    index = path.indexOf(id);
  const current = (progress.attempts[id] ??= fresh());
  progress.last = id;
  saveProgress(progress);
  const done = finished(id, current);
  const previous = path[index - 1],
    next = path[index + 1];
  const nextText = !next
    ? t("See recap", "Voir le bilan")
    : lesson.steps.includes(next)
      ? t("Continue", "Continuer")
      : local(lessonFor(next).title);
  const step = steps[id];
  document.title = local(step.title) + " · Algorithme";
  const response = feedback(id, current, replay);
  root.innerHTML = `<div class="crumb-line">${overviewLink()} <span>3ème SI · ${t("Chapter 1", "Chapitre 1")}</span></div>
 <div class="lesson-layout">
 <div class="lesson-area"><article class="student">
 <div class="inner">
 <div class="mini"><span>${lessonNumber(lesson)} &nbsp; ${local(lesson.title)}</span>
 <span class="legend">${t("Step", "Étape")} ${lesson.steps.indexOf(id) + 1} / ${lesson.steps.length}
 ${lesson.steps.map((k) => `<i class="${progress.attempts[k]?.completed ? "passed" : k === id ? "current" : ""}"></i>`).join("")}</span></div>
 <h1 tabindex="-1">${local(step.title)}</h1>
 <p class="lede">${local(step.prompt)}</p>
 <div class="stage">${activity(id, current, replay, seed)}</div></div>
 <div class="footer ${done ? "done" : current.mistake !== undefined ? "wrong" : ""}">
 <p id="response" role="status">${done && !replay ? "✓ &nbsp;" : ""}${response}</p>
 ${done ? `<a id="next-step" class="primary" href="${next ? url(next) : "#recap"}">${nextText} →</a>` : id === "radius" ? "" : `<button class="light" id="hint">${current.hint ? t("Hide hint", "Masquer l’indice") : t("Hint", "Indice")}</button>`}</div></article>
 <div class="step-actions">${previous ? `<a href="${url(previous)}">← ${t("Previous step", "Étape précédente")}</a>` : ""}
 ${done ? `<button id="retry">↻ ${t("Try again", "Réessayer")}</button>` : ""}</div></div>
 ${outline(id)}</div>`;

  function update(focus?: string) {
    lessonView(id);
    const target = root.querySelector<HTMLElement>(
      focus ??
        (root.querySelector("#next-step")
          ? "#next-step"
          : "[data-pick]:not(:disabled)"),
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
  for (const button of root.querySelectorAll<HTMLButtonElement>(
    "[data-pick]",
  )) {
    button.onclick = () => {
      const index = Number(button.dataset.pick);
      if (id === "radius" && done) replay = !replay;
      else pick(id, current, index);
      update(
        current.mistake !== undefined || replay
          ? `[data-pick="${index}"]`
          : undefined,
      );
    };
  }
  function clearMistake() {
    if (current.mistake === undefined) return;
    delete current.mistake;
    root.querySelector(".footer")!.classList.remove("wrong");
    root.querySelector("#response")!.textContent = feedback(id, current, false);
  }
  const amount = root.querySelector<HTMLInputElement>("#amount");
  if (amount && !done) {
    amount.oninput = () => {
      current.tenth = amount.valueAsNumber;
      const label = (3 + current.tenth / 10).toFixed(1) + " L";
      amount.setAttribute("aria-valuetext", label);
      root.querySelector("#litres")!.textContent = label;
      clearMistake();
      saveProgress(progress);
    };
    root.querySelector<HTMLButtonElement>("#check-amount")!.onclick = () => {
      pick(id, current, amount.valueAsNumber);
      update(current.mistake === undefined ? undefined : "#amount");
    };
  }
  const input = root.querySelector<HTMLInputElement>("#typed");
  const result = root.querySelector<HTMLOutputElement>("#result");
  async function execute() {
    if (!result) return;
    running?.abort();
    if (input && !/^[+-]?\d+$/.test(input.value.trim())) {
      result.textContent = t("Enter an integer", "Saisis un entier");
      input.setAttribute("aria-invalid", "true");
      return;
    }
    running = new AbortController();
    result.textContent = "…";
    const request = input ? scoreRequest(input.value.trim()) : rollRequest;
    const output = await runCase(request, running.signal);
    if (output)
      result.textContent =
        output.result.kind === "done"
          ? output.output.trim()
          : t("Run failed", "Échec de l’exécution");
  }
  if (input) {
    input.value = current.input ?? (id === "program" ? String(seed) : "");
    if (current.mistake !== undefined)
      input.setAttribute("aria-invalid", "true");
    input.oninput = () => {
      current.input = input.value;
      input.removeAttribute("aria-invalid");
      if (result) {
        running?.abort();
        result.textContent = "—";
      }
      clearMistake();
      saveProgress(progress);
    };
    input.form!.onsubmit = (e) => {
      e.preventDefault();
      if (id === "read") {
        current.input = input.value;
        checkInput(current);
        update(current.mistake === undefined ? undefined : "input#typed");
      } else void execute();
    };
  }
  const roll = root.querySelector<HTMLButtonElement>("#roll");
  if (roll) roll.onclick = execute;
  if (result) void execute();
  const form = root.querySelector<HTMLFormElement>(".declaration");
  if (form) {
    for (const [j, field] of form.querySelectorAll("input").entries()) {
      field.value = progress.fields[j] ?? "";
      field.setAttribute("aria-describedby", "response");
      if (current.mistake === j) field.setAttribute("aria-invalid", "true");
      field.oninput = () => {
        progress.fields[j] = field.value;
        form.querySelector("[aria-invalid]")?.removeAttribute("aria-invalid");
        clearMistake();
        saveProgress(progress);
      };
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      checkDeclaration(current, progress.fields);
      update(
        current.mistake === undefined
          ? undefined
          : current.mistake === 0
            ? "input#object"
            : "input#value",
      );
    };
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
      if (id === "declare") progress.fields = ["", ""];
      replay = false;
      update(
        id === "declare"
          ? "input#object"
          : id === "read"
            ? "input#typed"
            : id === "real"
              ? "#amount"
              : undefined,
      );
    };
}

function recap() {
  document.title = t("Chapter recap", "Bilan du chapitre") + " · Algorithme";
  const remaining = path.find((k) => !progress.attempts[k]?.completed);
  root.innerHTML = `<div class="recap">${overviewLink()}
 <article class="student"><div class="inner">
 <div class="mini">${t("Chapter 1 · Recap", "Chapitre 1 · Bilan")} <span>${count(path)} / ${path.length}</span></div>
 <h1 tabindex="-1">${t("From a name to a result", "Du nom au résultat")}</h1><p class="lede">${t("An algorithm has a name, ordered instructions and an end. The TDO describes the objects it uses.", "Un algorithme a un nom, des instructions ordonnées et une fin. Le TDO décrit les objets utilisés.")}</p>
 <div class="stage">${recapVisual()}<p>${t("Pi stayed at 3.14. The radius r held 2, then 5. Its type stayed entier.", "Pi est restée à 3.14. Le rayon r a contenu 2 puis 5. Son type est resté entier.")}</p>
 <div class="summary-code"><code>Lire(n) → n ← n + 1 → Écrire(n)</code><p>${t("Read a value, update the variable, then display it. Entering 8 gives 9.", "Lis une valeur, modifie la variable puis affiche-la. Si tu saisis 8, tu obtiens 9.")}</p>
 <code>Sous_chaine("banane", 2, 5) → "nan"</code><p>${t("The slice includes position 2 and stops before position 5.", "L’extrait commence à la position 2 et s’arrête avant la position 5.")}</p></div></div></div>
 <div class="footer done"><p>${remaining ? local(steps[remaining].title) : t("You’ve finished all six lessons.", "Tu as terminé les six leçons.")}</p>
 <a class="primary" href="${remaining ? url(remaining) : "#course"}">${remaining ? t("Finish skipped steps", "Finir les étapes restantes") : t("Back to course", "Retour au cours")} →</a></div></article></div>`;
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
  if (id) lessonView(id);
  else if (hash === "recap") recap();
  else overview();
}
mountNavigation("learn", render);
window.addEventListener("hashchange", () => {
  replay = false;
  render();
  window.scrollTo(0, 0);
  root.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
});
render();
