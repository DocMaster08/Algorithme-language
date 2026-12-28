import template from "./binary.html?raw";
import { traceButton } from "../playground/launch.js";
import { journal, record, persist } from "./journal.js";
import { describeRunFailure } from "../../editor/text.js";
import type { RunResult } from "../../execution/protocol.js";
import { runCase } from "./assessment.js";
import { fresh, restore, save as storeProgress } from "./progress.js";
import { isUpdate, readTrace, searchProgram, type Trace } from "./search.js";

const node = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
export function binary(
  root: HTMLElement,
  review: boolean,
  complete: () => void,
) {
  root.innerHTML = template;
  const previous = journal.entries.find9?.review?.draft;
  let state = review
    ? previous
      ? restore(previous)
      : fresh(journal.language)
    : restore();
  state.language = journal.language;
  const save = (progress: typeof state) => {
    if (!review) storeProgress(progress);
    else if (!reviewComplete) {
      journal.entries.find9!.review = {
        draft: JSON.stringify(progress),
        hints: 0,
      };
      persist();
    }
  };
  let reviewComplete = false;
  let trace: Trace | undefined;
  let failure: Exclude<RunResult, { kind: "done" }> | "assignment" | undefined;
  let pending: AbortController | undefined;
  const t = (en: string, fr: string) => (state.language === "fr" ? fr : en);
  const action = node<HTMLButtonElement>("action");
  const life = new AbortController();
  const inspect = traceButton(
    () => ({
      source: searchProgram(state.line, state.second, true),
      input: "",
    }),
    { signal: life.signal },
  );
  action.after(inspect);
  const input = node<HTMLInputElement>("line");
  const choices = ["first", "second", "both"] as const;
  const radios = choices.map((choice) => {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "prediction";
    radio.value = choice;
    const caption = document.createElement("span");
    label.append(radio, caption);
    node("choices").append(label);
    radio.addEventListener("change", () => {
      state.choice = choice;
      save(state);
      render();
    });
    return { radio, caption };
  });

  function drawTrace() {
    const container = node("trace");
    container.replaceChildren();
    if (!trace) return;
    const table = document.createElement("table");
    table.createCaption().textContent = t(
      "Start of each iteration",
      "Début de chaque itération",
    );
    const header = table.createTHead().insertRow();
    for (const title of [
      t("Iteration", "Tour"),
      "lo",
      "milieu",
      "hi",
      t("Comparison", "Comparaison"),
    ]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = title;
      header.append(th);
    }
    const body = table.createTBody();
    trace.rows.forEach((row, i) => {
      const tr = body.insertRow();
      for (const value of [i + 1, row.lo, row.mid, row.hi, `${row.value} < 9`])
        tr.insertCell().textContent = String(value);
    });
    container.append(table);
  }

  function drawArray() {
    const lo = trace?.lo ?? "1";
    node("cell2").textContent = String(state.second);
    for (const pos of [1, 2]) {
      const cell = node("cell" + pos);
      const predicted =
        state.stage === "predict" &&
        (state.choice === "both" || state.choice === choices[pos - 1]);
      cell.classList.toggle("predicted", predicted);
      cell.classList.toggle("discarded", lo === "2" && pos === 1);
      const markers = [];
      if (String(pos) === lo) markers.push("lo");
      if (pos === 1 && lo === "1") markers.push("milieu");
      if (pos === 2) markers.push("hi");
      const labels = node("labels" + pos);
      labels.textContent =
        lo === "2" && pos === 1
          ? t("ruled out", "écartée")
          : markers.join(" · ");
      labels.classList.toggle("pointer", markers.length > 0);
    }
    node("range-note").textContent =
      state.stage === "predict" && state.choice
        ? t(
            "Outlined cells show your prediction.",
            "Le contour indique votre prévision.",
          )
        : trace?.outcome === "repeat"
          ? t(
              "Same bounds on both iterations · lo: 1 → 1",
              "Mêmes bornes aux deux tours · lo : 1 → 1",
            )
          : lo === "2"
            ? t(
                "One candidate remains · lo: 1 → 2",
                "Une seule position restante · lo : 1 → 2",
              )
            : trace?.outcome === "outside"
              ? t(
                  "Lower bound outside the array",
                  "Borne inférieure hors du tableau",
                )
              : t(
                  "lo and hi mark the ends of the search range.",
                  "lo et hi délimitent la zone de recherche.",
                );
  }

  function feedback() {
    if (failure === "assignment")
      return t(
        "Edit one assignment to lo, for example lo <- milieu followed by your adjustment.",
        "Modifiez une affectation à lo, par exemple lo <- milieu suivi de votre modification.",
      );
    if (failure) return describeRunFailure(failure, state.language);
    if (!trace) return "";
    switch (trace.outcome) {
      case "repeat":
        if (state.stage === "edit")
          return t(
            "The lower bound is still 1. Replay from the start after changing the update.",
            "La borne inférieure vaut toujours 1. Modifiez la ligne, puis rejouez depuis le début.",
          );
        if (state.choice === "second")
          return t(
            "You picked the range we want. Which part of the assignment would make that happen?",
            "Vous avez choisi la zone souhaitée. Comment modifier l’affectation pour l’obtenir ?",
          );
        if (state.choice === "both")
          return t(
            "You spotted the repeat. Which position can you safely discard?",
            "Vous avez repéré la répétition. Quelle position pouvez-vous écarter ?",
          );
        return t(
          "Position 2 is still inside the range. Which position did the comparison actually rule out?",
          "La position 2 est toujours dans la zone de recherche. Quelle position la comparaison permet-elle d’écarter ?",
        );
      case "outside":
        return t(
          `lo became ${trace.lo}. Keep the candidate inside positions 1 and 2.`,
          `lo vaut maintenant ${trace.lo}. Gardez la position candidate entre 1 et 2.`,
        );
      case "found":
        return t(
          "Position 2 contains 9. The search found its target. When the middle value is too small, move the lower bound past it.",
          "La position 2 contient 9. La cible est trouvée. Quand la valeur du milieu est trop petite, avancez la borne inférieure au-delà de cette position.",
        );
      case "absent":
        return t(
          "Position 2 contains 12. The final equality check fails, so 9 is absent.",
          "La position 2 contient 12. Le dernier test d’égalité échoue : 9 est absent.",
        );
    }
  }

  function render() {
    const predict = state.stage === "predict",
      edit = state.stage === "edit";
    const stage = predict ? 0 : edit ? 2 : 1;
    node("topic").textContent = t(
      "Searching  /  Binary search",
      "Recherche  /  Recherche dichotomique",
    );
    node("title").textContent = t("Find 9", "Trouver 9");
    node("intro").textContent = t(
      "Two sorted values. Follow the bounds as the search runs.",
      "Deux valeurs triées. Suivez les bornes pendant la recherche.",
    );
    const stages = [
      t("Predict", "Prévoir"),
      t("Observe", "Observer"),
      t("Repair", "Corriger"),
    ];
    node("steps").ariaLabel = t("Lesson progress", "Progression de la leçon");
    node("steps").replaceChildren(
      ...stages.map((label, i) => {
        const el = document.createElement("li");
        const number = document.createElement("b");
        number.textContent = i < stage ? "✓" : String(i + 1);
        if (i === stage) el.setAttribute("aria-current", "step");
        el.append(number, label);
        return el;
      }),
    );
    node("array-title").textContent = t("Search space", "Zone de recherche");
    node("target").textContent = t("Target = 9", "Cible = 9");
    node("index").textContent = t("Index", "Indice");
    node("value").textContent = t("Value", "Valeur");
    drawArray();
    node("compare").classList.toggle("active-line", state.stage === "repeat");
    node("update").classList.toggle("active-line", state.stage !== "repeat");
    node("source-title").textContent = t("Search loop", "Boucle de recherche");
    node("full-label").textContent = t(
      "Full Algorithme program",
      "Programme Algorithme complet",
    );
    node("full-code").textContent = searchProgram(state.line, state.second);
    node("readonly-line").textContent = state.line;
    node("readonly-line").hidden = edit;
    inspect.hidden = predict;
    inspect.disabled = !!pending;
    inspect.textContent = t("Trace the search", "Suivre la recherche");
    input.hidden = !edit;
    input.readOnly = !!pending;
    input.ariaLabel = t(
      "Edit the lower bound update",
      "Modifier la borne inférieure",
    );
    if (input.value !== state.line) input.value = state.line;
    node("stage-label").textContent =
      t("Step", "Étape") + " " + (stage + 1) + " / 3";
    node("task").textContent = predict
      ? t("Which positions will remain?", "Quelles positions resteront ?")
      : edit
        ? t("Repair the update", "Corrigez l’affectation")
        : t("The range repeats", "La zone de recherche se répète");
    node("directions").textContent = predict
      ? t(
          "Look at the highlighted line. Choose the positions that will still be in the search range after it runs.",
          "Observez la ligne surlignée. Choisissez les positions qui resteront dans la zone de recherche après son exécution.",
        )
      : edit
        ? t(
            "The array is sorted, and 4 is smaller than 9. Edit the highlighted line to move lo past the position you just ruled out.",
            "Le tableau est trié et 4 est inférieur à 9. Modifiez la ligne surlignée pour avancer lo au-delà de la position écartée.",
          )
        : t(
            "milieu was 1, so lo <- milieu set lo to 1 again. The next iteration compares 4 with 9 again.",
            "milieu valait 1. L’instruction lo <- milieu a donc remis 1 dans lo. Au tour suivant, on compare encore 4 à 9.",
          );
    const labels = [
      t("1 only", "1 seulement"),
      t("2 only", "2 seulement"),
      t("Both positions", "Les deux positions"),
    ];
    const group = node<HTMLFieldSetElement>("choices");
    group.hidden = !predict;
    group.disabled = !!pending;
    group.setAttribute("aria-labelledby", "task");
    radios.forEach(({ radio, caption }, i) => {
      radio.checked = state.choice === choices[i];
      caption.textContent = labels[i]!;
    });
    drawTrace();
    node("feedback").textContent = feedback();
    node("feedback").classList.toggle(
      "good",
      trace?.outcome === "found" || trace?.outcome === "absent",
    );
    action.textContent = pending
      ? t("Running…", "Exécution…")
      : predict
        ? t("Run one step", "Exécuter un pas")
        : edit
          ? t("Replay from the start", "Rejouer depuis le début")
          : t("Edit the line", "Modifier la ligne");
    action.disabled = !!pending || (predict && !state.choice);
    const other = node<HTMLButtonElement>("other");
    other.hidden =
      !edit || !(trace?.outcome === "found" || trace?.outcome === "absent");
    other.textContent =
      state.second === 9
        ? t("Try [4, 12]", "Essayer [4, 12]")
        : t("Try [4, 9]", "Essayer [4, 9]");
    node("restart").hidden = predict;
    node("restart").textContent = t("Restart lesson", "Recommencer la leçon");
  }

  async function replay(restoring = false) {
    if (pending) return;
    trace = undefined;
    failure = undefined;
    if (!isUpdate(state.line)) {
      failure = "assignment";
      render();
      return;
    }
    const controller = new AbortController();
    pending = controller;
    render();
    try {
      const source = searchProgram(state.line, state.second, true);
      const checked = await runCase({ source, input: "" }, controller.signal);
      if (!checked || controller.signal.aborted) return;
      if (checked.result.kind === "done") {
        trace = readTrace(checked.output);
        if (state.stage === "predict") state.stage = "repeat";
        state.replayed = true;
        if (state.stage === "edit") {
          const success =
            trace.outcome === "found" || trace.outcome === "absent";
          if (!restoring || !journal.entries.find9?.passed)
            record("find9", success, false, review);
          if (success) {
            reviewComplete = review;
            complete();
          }
        }
      } else {
        failure = checked.result;
        if (failure.kind === "diagnostic") {
          // The inline editor is a single line, without the harness indentation.
          const detail = failure.diagnostic;
          if (
            source.split("\n")[detail.span.start.line - 1] ===
            "            " + state.line
          ) {
            const pos = {
              ...detail.span.start,
              line: 1,
              column: Math.max(1, detail.span.start.column - 12),
            };
            failure = {
              ...failure,
              diagnostic: { ...detail, span: { start: pos, end: pos } },
            };
          }
        }
      }
    } catch {
      if (!controller.signal.aborted)
        failure = {
          kind: "error",
          message: "The playground could not run this program.",
        };
    } finally {
      if (pending === controller) {
        pending = undefined;
        save(state);
        render();
        if (state.stage === "repeat")
          node("task").focus({ preventScroll: true });
      }
    }
  }

  action.addEventListener("click", () => {
    if (state.stage === "repeat") {
      state.stage = "edit";
      state.replayed = false;
      trace = undefined;
      failure = undefined;
      save(state);
      render();
      input.focus();
      input.select();
    } else void replay();
  });
  input.addEventListener("input", () => {
    state.line = input.value;
    state.replayed = false;
    trace = undefined;
    failure = undefined;
    save(state);
    render();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) void replay();
  });
  node("other").addEventListener("click", () => {
    state.second = state.second === 9 ? 12 : 9;
    state.replayed = false;
    save(state);
    void replay();
  });
  node("restart").addEventListener("click", () => {
    pending?.abort();
    pending = undefined;
    reviewComplete = false;
    state = fresh(state.language);
    trace = undefined;
    failure = undefined;
    save(state);
    render();
    node("task").focus();
  });
  render();
  if (state.stage === "repeat" || state.replayed) void replay(true);
  return {
    dispose: () => {
      life.abort();
      pending?.abort();
      pending = undefined;
    },
    translate: () => {
      state.language = journal.language;
      save(state);
      render();
    },
  };
}
