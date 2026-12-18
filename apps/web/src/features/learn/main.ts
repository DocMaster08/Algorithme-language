import "./styles.css";
import { mountWorkspace } from "../../editor/workspace.js";
import {
  describeRunFailure,
  editorText,
  type Language,
} from "../../editor/text.js";
import { matchesOutput, runCase } from "./assessment.js";
import { challenge, lessons, type Bilingual, type Lesson } from "./content.js";
import { activityKey, readProgress, saveProgress } from "./progress.js";

const app = document.querySelector<HTMLElement>("#learn-app")!;
const progress = readProgress();
const languageButtons =
  document.querySelectorAll<HTMLButtonElement>("[data-language]");
let disposeView = () => {};

const t = (en: string, fr: string) => (progress.language === "fr" ? fr : en);
const local = ([en, fr]: Bilingual) => t(en, fr);

function persist() {
  saveProgress(progress);
}

function lessonDone(lesson: Lesson): boolean {
  return lesson.activities.every((activity) =>
    progress.completed.includes(activityKey(lesson.id, activity.id)),
  );
}

function runButton(): string {
  return '<button type="button" class="button button-run" id="learn-run" aria-keyshortcuts="Control+Enter Meta+Enter"><span class="run-icon" aria-hidden="true"></span><span data-run-label></span></button>';
}

function backLink(): string {
  return (
    '<a class="back-link" href="#road"><span aria-hidden="true">←</span> ' +
    t("Learning road", "Parcours") +
    "</a>"
  );
}

function renderRoad() {
  const count = lessons.filter(lessonDone).length;
  const next = lessons.find((lesson) => !lessonDone(lesson));
  const recent = lessons.find(
    (lesson) => lesson.id === progress.lastActivity && !lessonDone(lesson),
  );
  const resume =
    progress.lastActivity === "challenge" && !progress.passedChallenge
      ? "challenge"
      : (recent?.id ?? next?.id ?? "challenge");
  const continueLabel =
    progress.passedChallenge && !next
      ? t("Revisit challenge", "Revoir le défi")
      : progress.lastActivity
        ? t("Continue learning", "Reprendre le parcours")
        : t("Start lesson 1", "Commencer la leçon 1");
  const totalSteps = lessons.reduce(
    (sum, lesson) => sum + lesson.activities.length,
    0,
  );
  const completed = progress.completed.length;
  const activeLesson = lessons.find((lesson) => lesson.id === resume);
  const nextStep =
    activeLesson?.activities[progress.steps[activeLesson.id] ?? 0];
  app.innerHTML = `
    <section class="trail-hero">
      <div class="hero-copy">
        <p class="eyebrow hero-kicker"><span class="map-pin" aria-hidden="true"></span>${t("Unit 01 / Foundations", "Unité 01 / Les bases")}</p>
        <h1 tabindex="-1">${t("First programs", "Premiers programmes")}</h1>
        <p class="hero-summary">${t("Turn a few lines of code into a working program. Write a message, read a value, and build an order calculator.", "Transformez quelques lignes de code en programme. Affichez un message, lisez une valeur et calculez le total d’une commande.")}</p>
        <div class="hero-actions"><a class="trail-button" href="#${resume}">${continueLabel} <span aria-hidden="true">→</span></a>
        ${resume !== "challenge" ? `<a class="skip" href="#challenge">${t("Jump to challenge", "Aller directement au défi")} <span aria-hidden="true">→</span></a>` : ""}</div>
      </div>
    </section>
    <div class="road-layout">
      <section class="itinerary" aria-labelledby="road-title">
        <div class="road-heading"><h2 id="road-title">${t("Learning trail", "Parcours")}</h2>
        <span>${lessons.length} ${t("lessons · 1 challenge", "leçons · 1 défi")}</span></div>
        <p class="mobile-progress">${completed} / ${totalSteps} ${t("activities completed", "activités terminées")}</p>
        <ol class="trail-list">${lessons
          .map((lesson, index) => {
            const earned = lesson.activities.filter((a) =>
              progress.completed.includes(activityKey(lesson.id, a.id)),
            ).length;
            const done = lessonDone(lesson);
            const current = resume === lesson.id;
            return `<li class="trail-stop" data-current="${current}" data-done="${done}">
            <span class="trail-node" aria-hidden="true">${done ? "✓" : String(index + 1).padStart(2, "0")}</span>
            <a class="trail-card" href="#${lesson.id}">
              <span class="trail-card-top"><span class="eyebrow">${local(lesson.topic)}</span>
              ${done || current || earned ? `<span class="stop-state">${done ? t("Complete", "Terminée") : earned ? t("In progress", "En cours") : t("Up next", "À suivre")}</span>` : ""}</span>
              <strong>${local(lesson.title)}</strong><span class="card-summary">${local(lesson.summary)}</span>
              <span class="card-footer"><span class="mini-steps" aria-hidden="true">${lesson.activities.map((a) => `<i class="${progress.completed.includes(activityKey(lesson.id, a.id)) ? "earned" : ""}"></i>`).join("")}</span>
              ${earned} / ${lesson.activities.length} ${t("activities", "activités")} <b aria-hidden="true">→</b></span>
            </a></li>`;
          })
          .join("")}
        <li class="trail-stop summit" data-current="${resume === "challenge"}" data-done="${progress.passedChallenge}">
          <span class="trail-node" aria-hidden="true">⚑</span>
          <a class="trail-card" href="#challenge">
            <span class="trail-card-top"><span class="eyebrow">${t("Unit challenge", "Défi de l’unité")}</span><span class="stop-state">${progress.passedChallenge ? t("Passed", "Réussi") : t("Open", "Accessible")}</span></span>
            <strong>${local(challenge.title)}</strong><span class="card-summary">${t("Read a quantity and a price, then print the total. Test your solution against four orders.", "Lisez une quantité et un prix, puis affichez le total. Testez votre solution avec quatre commandes.")}</span>
          </a></li></ol>
      </section>
      <aside class="trail-journal" aria-labelledby="journal-title">
        <h2 id="journal-title">${t("Trail journal", "Carnet de parcours")}</h2>
        <div class="journal-count"><strong>${completed}</strong><span> / ${totalSteps}</span></div>
        <label for="road-meter">${t("activities completed", "activités terminées")}</label>
        <progress id="road-meter" max="${totalSteps}" value="${completed}"></progress>
        <div class="journal-line"><span>${t("Lessons completed", "Leçons terminées")}</span><b>${count} / ${lessons.length}</b></div>
        <div class="journal-line"><span>${t("Unit challenge", "Défi de l’unité")}</span><b class="challenge-status">${progress.passedChallenge ? t("Passed", "Réussi") : t("To do", "À faire")}</b></div>
        <div class="journal-next"><span class="eyebrow">${progress.passedChallenge && !next ? t("Review", "Révision") : t("Next activity", "Prochaine activité")}</span>
          <a href="#${resume}">${nextStep ? local(nextStep.title) : local(challenge.title)} <span aria-hidden="true">→</span></a></div>
      </aside>
    </div>`;
}

function lessonNavigation(current: string) {
  const entries = [
    ...lessons.map((lesson) => ({
      id: lesson.id,
      label: local(lesson.topic),
      done: lessonDone(lesson),
    })),
    {
      id: "challenge",
      label: t("Challenge", "Défi"),
      done: progress.passedChallenge,
    },
  ];
  return `<nav class="unit-nav" aria-label="${t("Unit lessons", "Leçons de l’unité")}">${entries
    .map(
      (entry, i) =>
        `<a href="#${entry.id}" ${current === entry.id ? 'aria-current="step"' : ""}><span aria-hidden="true">${entry.done ? "✓" : i === lessons.length ? "⚑" : i + 1}</span> ${entry.label}</a>`,
    )
    .join("")}</nav>`;
}

function renderLesson(lesson: Lesson) {
  const lessonIndex = lessons.indexOf(lesson);
  const stepIndex = progress.steps[lesson.id] ?? 0;
  const activity = lesson.activities[stepIndex]!;
  const key = activityKey(lesson.id, activity.id);
  const wasComplete = progress.completed.includes(key);
  const nextLesson = lessons[lessonIndex + 1];
  const last = stepIndex === lesson.activities.length - 1;

  app.innerHTML = `
    ${backLink()}
    <header class="activity-header">
      <p class="activity-count">${t("Lesson", "Leçon")} ${lessonIndex + 1} / ${lessons.length}</p>
      <h1 tabindex="-1">${local(lesson.title)}</h1>
      <p>${local(lesson.summary)}</p>
    </header>
    ${lessonNavigation(lesson.id)}
    <div class="activity-grid">
      <section class="instruction-card" aria-labelledby="activity-title">
        <p class="eyebrow step-caption">${t("Activity", "Activité")} ${stepIndex + 1} / ${lesson.activities.length}</p>
        <div class="step-meter" aria-label="${t("Activity", "Activité")} ${stepIndex + 1} / ${lesson.activities.length}">
          ${lesson.activities.map((item, index) => '<span aria-hidden="true" data-current="' + (index === stepIndex) + '" data-complete="' + progress.completed.includes(activityKey(lesson.id, item.id)) + '"></span>').join("")}
        </div>
        <h2 id="activity-title">${local(activity.title)}</h2>
        <p>${local(activity.explanation)}</p>
        <p class="activity-task">${local(activity.task)}</p>
        ${
          activity.prediction
            ? `
          <fieldset id="prediction">
            <legend>${t("Your prediction", "Votre prévision")}</legend>
            ${activity.prediction.choices.map((choice, index) => `<label class="prediction-option"><input type="radio" name="prediction" value="${index}" ${wasComplete && index === activity.prediction!.answer ? "checked" : ""} /> <code>${choice}</code></label>`).join("")}
          </fieldset>`
            : ""
        }
        <p id="lesson-feedback" class="lesson-feedback" role="status" hidden></p>
        <div class="step-actions">
          ${stepIndex > 0 ? '<button type="button" id="previous-step" class="button button-open">' + t("Previous", "Précédent") + "</button>" : ""}
          <button type="button" id="next-step" class="button button-run" ${wasComplete ? "" : "disabled"}>
            ${last ? (nextLesson ? t("Next lesson", "Leçon suivante") : t("Go to challenge", "Passer au défi")) : t("Continue", "Continuer")}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
      <section class="practice" aria-label="${t("Practice workspace", "Espace de pratique")}">
        <div class="practice-bar"><h2>${t("Try it", "À vous de jouer")}</h2>${runButton()}</div>
        <div id="learn-workspace" class="learn-workspace"></div>
      </section>
    </div>`;

  const feedback = app.querySelector<HTMLElement>("#lesson-feedback")!;
  const forward = app.querySelector<HTMLButtonElement>("#next-step")!;
  const showFeedback = (message: string, good: boolean) => {
    feedback.textContent = message;
    feedback.dataset.good = String(good);
    feedback.hidden = false;
  };

  if (wasComplete)
    showFeedback(t("Activity complete.", "Activité terminée."), true);

  const workspace = mountWorkspace(
    app.querySelector<HTMLElement>("#learn-workspace")!,
    app.querySelector<HTMLButtonElement>("#learn-run")!,
    {
      language: progress.language,
      onChange(draft) {
        progress.drafts[key] = draft;
        persist();
      },
      onFinish(result, output, request) {
        const current = workspace.getDraft();
        if (
          current.source !== request.source ||
          current.input !== request.input
        ) {
          showFeedback(
            t(
              "Run your latest changes to check this activity.",
              "Exécutez vos dernières modifications pour vérifier cette activité.",
            ),
            false,
          );
          return;
        }

        if (result.kind !== "done") {
          showFeedback(describeRunFailure(result, progress.language), false);
          return;
        }
        if (!matchesOutput(output, activity.expected)) {
          const expected =
            t("Expected output", "Résultat attendu") +
            " · " +
            activity.expected;
          const hint = activity.hint
            ? local(activity.hint)
            : t(
                "Check the output, edit your program and run it again.",
                "Vérifiez le résultat, modifiez le programme et relancez-le.",
              );
          showFeedback(expected + "\n" + hint, false);
          return;
        }

        if (activity.prediction) {
          const selected = app.querySelector<HTMLInputElement>(
            "input[name=prediction]:checked",
          );
          if (
            selected === null ||
            Number(selected.value) !== activity.prediction.answer
          ) {
            showFeedback(
              local(activity.prediction.explanation) +
                " " +
                t(
                  "Choose your answer and run again.",
                  "Choisissez votre réponse et exécutez de nouveau.",
                ),
              false,
            );
            return;
          }
        }

        progress.drafts[key] = request;
        if (!progress.completed.includes(key)) progress.completed.push(key);
        persist();
        showFeedback(
          activity.prediction
            ? local(activity.prediction.explanation)
            : t("Activity complete.", "Activité terminée."),
          true,
        );
        app
          .querySelectorAll(".step-meter [data-current=true]")
          .forEach((marker) => marker.setAttribute("data-complete", "true"));
        if (lessonDone(lesson)) {
          app.querySelector(".unit-nav [aria-current] span")!.textContent = "✓";
        }
        forward.disabled = false;
      },
    },
  );

  const previous = lesson.activities[stepIndex - 1];
  const carried =
    activity.carryDraft && previous
      ? progress.drafts[activityKey(lesson.id, previous.id)]
      : undefined;
  workspace.load({
    ...activity.starter,
    ...carried,
    ...progress.drafts[key],
    filename: lesson.id + ".algo",
  });
  disposeView = workspace.dispose;

  const goToStep = (index: number) => {
    progress.steps[lesson.id] = index;
    persist();
    render(true);
  };

  app
    .querySelector("#previous-step")
    ?.addEventListener("click", () => goToStep(stepIndex - 1));
  forward.addEventListener("click", () => {
    if (last) {
      window.location.hash = nextLesson?.id ?? "challenge";
    } else {
      goToStep(stepIndex + 1);
    }
  });
}

function renderChallenge() {
  app.innerHTML = `
    ${backLink()}
    <header class="activity-header">
      <p class="activity-count">${t("Challenge", "Défi")}</p>
      <h1 tabindex="-1">${local(challenge.title)}</h1>
    </header>
    ${lessonNavigation("challenge")}
    <div class="activity-grid challenge-grid">
      <section class="instruction-card" aria-labelledby="challenge-instructions">
        <h2 id="challenge-instructions">${t("Your task", "Votre mission")}</h2>
        <p>${local(challenge.task)}</p>
        <div class="case-grid">
          <div><h3>${t("Sample input", "Exemple d’entrée")}</h3><pre>3\n120</pre></div>
          <div><h3>${t("Expected output", "Résultat attendu")}</h3><pre>360</pre></div>
        </div>
        <div class="hints">
          <button type="button" id="next-hint" class="button button-open" aria-controls="hint-list">${t("Show a hint", "Afficher un indice")}</button>
          <ol id="hint-list" aria-live="polite"></ol>
        </div>
      </section>
      <section class="practice" aria-label="${t("Challenge workspace", "Espace du défi")}">
        <div class="practice-bar">
          <h2>${t("Your solution", "Votre solution")}</h2>
          <div class="practice-actions">
            ${runButton()}
            <button type="button" id="check-solution" class="button button-check">${t("Check solution", "Vérifier la solution")}</button>
          </div>
        </div>
        <div id="learn-workspace" class="learn-workspace"></div>
        <section class="check-feedback" id="check-feedback" aria-label="${t("Challenge result", "Résultat du défi")}" aria-live="polite" hidden>
          <h3 id="check-status"></h3>
          <div id="check-details"></div>
        </section>
      </section>
    </div>`;

  const run = app.querySelector<HTMLButtonElement>("#learn-run")!;
  const check = app.querySelector<HTMLButtonElement>("#check-solution")!;
  const feedback = app.querySelector<HTMLElement>("#check-feedback")!;
  const outcome = app.querySelector<HTMLElement>("#check-status")!;
  const details = app.querySelector<HTMLElement>("#check-details")!;
  const hint = app.querySelector<HTMLButtonElement>("#next-hint")!;
  const hintList = app.querySelector("#hint-list")!;
  let nextHint = 0;
  let grading: AbortController | undefined;
  const workspace = mountWorkspace(
    app.querySelector<HTMLElement>("#learn-workspace")!,
    run,
    {
      language: progress.language,
      onChange(draft) {
        progress.drafts.challenge = draft;
        persist();
      },
    },
  );
  workspace.load({
    ...challenge.starter,
    ...progress.drafts.challenge,
    filename: "commande.algo",
  });
  disposeView = () => {
    grading?.abort();
    workspace.dispose();
  };

  function showResult(state: "checking" | "passed" | "retry", message: string) {
    feedback.hidden = false;
    feedback.dataset.result = state;
    outcome.textContent = message;
    details.replaceChildren();
    if (state === "passed") {
      app.querySelector(".unit-nav [aria-current] span")!.textContent = "✓";
      const link = document.createElement("a");
      link.href = "#road";
      link.className = "back-link";
      link.textContent = t(
        "View your learning trail →",
        "Voir votre parcours →",
      );
      details.append(link);
    }
  }

  if (progress.passedChallenge) {
    showResult(
      "passed",
      t(
        "Challenge passed. First programs is complete.",
        "Défi réussi. L’étape Premiers programmes est terminée.",
      ),
    );
  }

  hint.addEventListener("click", () => {
    const item = document.createElement("li");
    item.textContent = local(challenge.hints[nextHint++]!);
    hintList.append(item);
    hint.disabled = nextHint === challenge.hints.length;
    hint.textContent = hint.disabled
      ? t("All hints shown", "Tous les indices sont affichés")
      : t("Show next hint", "Afficher l’indice suivant");
  });

  check.addEventListener("click", async () => {
    if (grading) return;
    workspace.stop();
    const submitted = workspace.getDraft();
    const controller = new AbortController();
    grading = controller;
    run.disabled = true;
    check.disabled = true;
    showResult(
      "checking",
      t("Checking your solution…", "Vérification de votre solution…"),
    );

    try {
      for (const [index, test] of challenge.cases.entries()) {
        const checked = await runCase(
          { source: submitted.source, input: test.input },
          controller.signal,
        );
        if (!checked) return;
        const { result, output } = checked;
        if (result.kind === "done" && matchesOutput(output, test.expected))
          continue;

        showResult(
          "retry",
          t("Try again · Case", "Réessayez · Cas") +
            " " +
            (index + 1) +
            " / " +
            challenge.cases.length,
        );
        const comparison = document.createElement("div");
        comparison.className = "case-grid case-comparison";
        for (const [label, value] of [
          [t("Input", "Entrée"), test.input],
          [t("Expected", "Attendu"), test.expected],
          [
            t("Your output", "Votre résultat"),
            output.slice(0, 1000) || t("No output", "Aucun résultat"),
          ],
        ] as const) {
          const panel = document.createElement("div");
          const heading = document.createElement("h4");
          heading.textContent = label;
          const pre = document.createElement("pre");
          pre.textContent = value;
          panel.append(heading, pre);
          comparison.append(panel);
        }
        details.append(comparison);
        const guidance = document.createElement("p");
        guidance.textContent =
          result.kind === "done"
            ? t(
                "Check what your ecrire line prints. The case expects just one line with the total.",
                "Vérifiez ce que votre ligne ecrire affiche. Le cas attend une seule ligne contenant le total.",
              )
            : describeRunFailure(result, progress.language);
        details.append(guidance);
        if (
          result.kind === "diagnostic" &&
          workspace.getDraft().source === submitted.source
        ) {
          workspace.showError(
            describeRunFailure(result, progress.language),
            result.diagnostic.span,
          );
        }
        return;
      }

      if (workspace.getDraft().source !== submitted.source) {
        showResult(
          "retry",
          t(
            "Check again to test your latest changes.",
            "Vérifiez à nouveau pour tester vos dernières modifications.",
          ),
        );
        return;
      }
      progress.passedChallenge = true;
      progress.drafts.challenge = workspace.getDraft();
      persist();
      showResult(
        "passed",
        t(
          "4 of 4 cases passed. First programs is complete!",
          "4 cas sur 4 réussis. L’étape Premiers programmes est terminée !",
        ),
      );
    } catch {
      if (!controller.signal.aborted)
        showResult("retry", editorText[progress.language].workerError);
    } finally {
      if (!controller.signal.aborted) {
        grading = undefined;
        run.disabled = false;
        check.disabled = false;
      }
    }
  });
}

function render(focus = false) {
  disposeView();
  disposeView = () => {};
  document.documentElement.lang = progress.language;
  document.title = t("Learn · Algorithme", "Apprendre · Algorithme");
  document.querySelector("#nav-playground")!.textContent = t(
    "Playground",
    "Bac à sable",
  );
  document.querySelector("#nav-learn")!.textContent = t("Learn", "Apprendre");
  document
    .querySelector(".site-nav")!
    .setAttribute("aria-label", t("Main navigation", "Navigation principale"));
  document
    .querySelector(".language-switch")!
    .setAttribute("aria-label", t("Lesson language", "Langue des leçons"));
  for (const button of languageButtons) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.language === progress.language),
    );
  }

  const route = window.location.hash.slice(1);
  const lesson = lessons.find(({ id }) => id === route);
  if (lesson || route === "challenge") {
    progress.lastActivity = route;
    persist();
  }

  if (lesson) renderLesson(lesson);
  else if (route === "challenge") renderChallenge();
  else renderRoad();

  if (focus) {
    window.scrollTo(0, 0);
    app.querySelector<HTMLElement>("h1")!.focus({ preventScroll: true });
  }
}

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    const language = button.dataset.language as Language;
    if (progress.language === language) return;
    progress.language = language;
    persist();
    render();
  });
}

window.addEventListener("hashchange", () => render(true));
render();
