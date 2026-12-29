import { download } from "../../account/saves.js";
import { traceButton } from "../playground/launch.js";
import type { RunResult } from "../../execution/protocol.js";
import { orderExample } from "./order.js";
import { indentation } from "../../editor/indent.js";
import { describeRunFailure, editorText } from "../../editor/text.js";
import { runCase } from "./assessment.js";
import type { Problem, Guide } from "./course.js";
import { t, local, journal, record, persist, type Entry } from "./journal.js";

function predictionAction(guide: Guide) {
  if (guide.view === "swap")
    return t(
      "Select two neighboring cards, one at a time, then check your prediction.",
      "Sélectionnez deux cartes voisines l’une après l’autre, puis vérifiez votre prévision.",
    );
  if (guide.view === "chain")
    return t(
      "Select a node in the diagram, then check your prediction.",
      "Sélectionnez un nœud dans le schéma, puis vérifiez votre prévision.",
    );
  return t(
    "Choose one answer, then check your prediction to see each step.",
    "Choisissez une réponse, puis vérifiez votre prévision pour voir chaque étape.",
  );
}

function picture(guide: Guide, index: number, interactive: boolean) {
  const frame = guide.frames[index]!;
  const pick = interactive && (guide.view === "swap" || guide.view === "chain");
  return `<div class="graph preview"><div class="tiles ${guide.view ?? ""}">
 ${frame.cells
   .map((value, i) => {
     const tag = pick && value !== "nil" ? "button" : "span";
     const bar =
       guide.view === "bars"
         ? `<i style="height:${Number(value) * 11}px"></i>`
         : "";
     return `<${tag} class="tile ${frame.focus.includes(i) ? "lit" : ""}" data-index="${i}">${bar}${value}</${tag}>`;
   })
   .join("")}</div></div><div class="range-note">${local(frame.caption)}</div>`;
}

export function practice(
  root: HTMLElement,
  item: Problem,
  review: boolean,
  complete: () => void,
) {
  const entry: Entry = review
    ? {
        stage: "code",
        hints: 0,
        reviews: 0,
        ...journal.entries[item.id]?.review,
      }
    : journal.entries[item.id]!;
  const ordering: string[] = [];
  let frame = 0;
  let selected: number[] = [];
  let pending: AbortController | undefined;
  type Verdict =
    | {
        kind: "error";
        failure: Exclude<RunResult, { kind: "done" }>;
        index: number;
      }
    | { kind: "mismatch"; actual: string; index: number }
    | { kind: "pass"; index: number };
  let result: Verdict | undefined;
  const life = new AbortController();
  let failed: { source: string; input: string; index: number } | undefined;
  function report(verdict: Verdict) {
    switch (verdict.kind) {
      case "error":
        return describeRunFailure(verdict.failure, journal.language);
      case "mismatch":
        return (
          t("Check case ", "Vérifiez le cas ") +
          (verdict.index + 1) +
          " · " +
          t("Your output", "Votre résultat") +
          "\n" +
          (verdict.actual || t("No output", "Aucun résultat"))
        );
      case "pass":
        return (
          t("All cases passed. ", "Tous les cas sont réussis. ") +
          (item.guide
            ? local(item.guide.explanation)
            : t("Challenge complete!", "Défi réussi !"))
        );
    }
  }
  const guide = item.guide;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  function save() {
    if (review) {
      const { draft, hints, backup } = entry;
      journal.entries[item.id]!.review = {
        hints,
        ...(draft !== undefined ? { draft } : {}),
        ...(backup !== undefined ? { backup } : {}),
      };
    }
    persist();
  }
  function focusTask() {
    const h = get("#problem h2");
    h.tabIndex = -1;
    h.focus();
    h.scrollIntoView({ block: "nearest" });
  }
  function show() {
    const step =
      entry.stage === "code" || !guide ? 2 : entry.stage === "observe" ? 1 : 0;
    const stages = [
      t("Predict", "Prévoir"),
      t("Observe", "Observer"),
      t("Practice", "Pratiquer"),
    ];
    root.innerHTML = `<header class="lesson-head"><h1>${local(item.title)}</h1>
   ${guide && !review ? `<ol id="steps">${stages.map((label, i) => `<li ${i === step ? 'aria-current="step"' : ""}><b>${i < step ? "✓" : i + 1}</b>${label}</li>`).join("")}</ol>` : ""}</header>
   <div class="practice-split"><section class="activity" id="problem"></section><section class="source" id="program"></section></div>`;
    const panel = get("#problem");
    if (guide && step < 2) {
      const picking = step === 0;
      const custom = guide.view === "swap" || guide.view === "chain";
      panel.innerHTML = `<p class="kicker">${stages[step]}</p>
     <h2>${picking ? local(guide.question) : entry.prediction === guide.answer ? t("You got it", "Bonne réponse") : t("Trace the example", "Suivez l’exemple")}</h2>
     <p>${picking ? predictionAction(guide) : t("Use Back and Step to follow the highlighted values. Select Try the code when you’re ready.", "Utilisez « Retour » et « Pas » pour suivre les valeurs surlignées. Sélectionnez « Passer au code » quand vous êtes prêt.")}</p>
     <div id="picture"></div>
     ${
       picking
         ? ""
         : `<div class="scrub"><button class="plain" id="prev">← ${t("Back", "Retour")}</button><output></output><button class="plain" id="forward">${t("Step", "Pas")} →</button></div>
     <p>${t("Your prediction", "Votre prévision")} · <b>${guide.options[entry.prediction!]}</b> &nbsp; ${t("Answer", "Réponse")} · <b>${guide.options[guide.answer]}</b></p><p>${local(guide.explanation)}</p>`
     }
     <div class="options"></div>
     <div class="actions"><button class="primary" id="advance">${picking ? t("Check prediction", "Vérifier la prévision") : t("Try the code", "Passer au code")}</button>${picking ? `<button id="skip">${t("Skip to code", "Passer au code")}</button>` : ""}</div>`;
      const next = get<HTMLButtonElement>("#advance");
      if (!picking) get("#picture").setAttribute("aria-live", "polite");
      function draw() {
        get("#picture").innerHTML = picture(guide!, frame, picking);
        if (!picking) {
          get("output").textContent = `${frame + 1} / ${guide!.frames.length}`;
          const active = document.activeElement;
          get<HTMLButtonElement>("#prev").disabled = frame === 0;
          get<HTMLButtonElement>("#forward").disabled =
            frame === guide!.frames.length - 1;
          if (
            active instanceof HTMLButtonElement &&
            panel.contains(active) &&
            active.disabled
          )
            get(frame === 0 ? "#forward" : "#prev").focus({
              preventScroll: true,
            });
        }
      }
      draw();
      function mark() {
        next.disabled = entry.prediction === undefined;
        for (const button of panel.querySelectorAll<HTMLButtonElement>(
          "button[data-index]",
        )) {
          const i = Number(button.dataset.index);
          const active = custom ? selected.includes(i) : entry.prediction === i;
          button.setAttribute("aria-pressed", String(active));
        }
        save();
      }
      if (picking) {
        if (!custom)
          get(".options").innerHTML = guide.options
            .map(
              (o, i) => `<button class="plain" data-index="${i}">${o}</button>`,
            )
            .join("");
        if (entry.prediction !== undefined && custom)
          selected =
            guide.view === "swap"
              ? [entry.prediction, entry.prediction + 1]
              : [entry.prediction];
        for (const button of panel.querySelectorAll<HTMLButtonElement>(
          "button[data-index]",
        )) {
          button.onclick = () => {
            const i = Number(button.dataset.index);
            if (guide.view === "swap") {
              selected =
                selected.length === 1 && Math.abs(selected[0]! - i) === 1
                  ? [selected[0]!, i]
                  : [i];
              if (selected.length === 2)
                entry.prediction = Math.min(...selected);
              else delete entry.prediction;
            } else {
              selected = [i];
              entry.prediction = i;
            }
            mark();
          };
        }
        mark();
        get("#skip").onclick = () => {
          entry.stage = "code";
          save();
          show();
          focusTask();
        };
      } else {
        get("#prev").onclick = () => {
          frame--;
          draw();
        };
        get("#forward").onclick = () => {
          frame++;
          draw();
        };
      }
      next.onclick = () => {
        entry.stage = picking ? "observe" : "code";
        frame = picking ? Math.min(1, guide.frames.length - 1) : 0;
        save();
        show();
        focusTask();
      };
      if (item.id === "gcd" && !picking) {
        const exercise = document.createElement("div");
        next.parentElement!.before(exercise);
        orderExample(exercise, ordering);
      }
      get("#program").innerHTML =
        `<div class="panel-head"><h2>${t("Code to repair", "Code à corriger")}</h2><span class="filename">${item.id}.algo</span></div><pre class="sample"></pre><p class="code-note">${local(item.goal)}</p>`;
      get("pre").textContent = entry.draft ?? item.source;
      if (!picking) {
        const retry = document.createElement("button");
        retry.textContent = t("Predict again", "Prédire à nouveau");
        retry.onclick = () => {
          delete entry.prediction;
          delete entry.stage;
          frame = 0;
          selected = [];
          save();
          show();
          focusTask();
        };
        next.parentElement!.append(retry);
      }
      return;
    }
    panel.innerHTML = `<p class="kicker">${review ? t("Review", "Révision") : guide ? t("Repair the code", "Corriger le code") : t("Challenge", "Défi")}</p>
    <h2>${t("Your task", "Votre mission")}</h2><p>${local(item.goal)}</p>
    <p>${item.source.includes("// ...") ? t("Replace // ... with your instructions. Compare the sample inputs and expected outputs, then select Run all cases.", "Remplacez // ... par vos instructions. Comparez les entrées aux sorties attendues, puis sélectionnez « Tout vérifier ».") : t("Edit the faulty code. Select Run all cases and compare the result with the expected output for each input.", "Corrigez le code. Sélectionnez « Tout vérifier » et comparez le résultat à la sortie attendue pour chaque entrée.")}</p>
    <div class="test-cases">${item.cases.map((_, i) => `<button class="plain" data-test="${i}">${t("Case", "Cas")} ${i + 1}</button>`).join("")}</div>
    <div class="io"><div>${t("Input", "Entrée")}<pre id="in"></pre></div><div>${t("Expected", "Attendu")}<pre id="out"></pre></div></div>
    <div role="status" id="feedback"></div>
    <ol class="tips"></ol><div class="options"><button class="plain" id="hint"></button>
    ${guide && !review ? `<button class="plain" id="example">${t("Review example", "Revoir l’exemple")}</button>` : ""}</div>`;
    const program = get("#program");
    program.innerHTML = `<div class="panel-head"><h2>${t("Your program", "Votre programme")}</h2><span class="filename">${item.id}.algo</span></div>
   <textarea id="draft" aria-label="${editorText[journal.language].sourceLabel}" spellcheck="false" autocapitalize="off" wrap="off"></textarea>
   <div class="code-actions"><button id="check">${t("Run all cases", "Tout vérifier")}</button><button id="export-draft">${t("Save .algo", "Enregistrer .algo")}</button><button id="reset">${t("Restore starter", "Code initial")}</button></div>`;
    const draft = get<HTMLTextAreaElement>("#draft");
    const check = get<HTMLButtonElement>("#check");
    draft.value = entry.draft ?? item.source;
    draft.setAttribute(
      "aria-description",
      editorText[journal.language].keyboard,
    );
    if (!entry.draft && draft.value.includes("// ...")) {
      const at = draft.value.indexOf("// ...");
      draft.setSelectionRange(at, at + 6);
      draft.scrollTop = Math.max(
        0,
        (draft.value.slice(0, at).split("\n").length - 6) * 23,
      );
    }
    let selectedCase = 0;
    const trace = traceButton(
      () => ({ source: draft.value, input: item.cases[selectedCase]![0] }),
      { signal: life.signal },
    );
    const repair = traceButton(
      () => failed && { source: failed.source, input: failed.input },
      { signal: life.signal, repair: () => draft.value },
    );
    check.after(trace, repair);
    function updateRepair() {
      repair.hidden = !failed || failed.source === draft.value;
      if (failed)
        repair.textContent =
          t("Compare repair · Case ", "Comparer la correction · Cas ") +
          (failed.index + 1);
    }
    function choose(i: number) {
      selectedCase = i;
      trace.textContent =
        (result && result.kind !== "pass" && result.index === i
          ? t("Trace failed case ", "Suivre l’échec du cas ")
          : t("Trace case ", "Suivre le cas ")) +
        (i + 1);
      const [input, expected] = item.cases[i]!;
      get("#in").textContent = input;
      get("#out").textContent = expected;
      for (const b of panel.querySelectorAll("button[data-test]"))
        b.setAttribute(
          "aria-pressed",
          String(Number(b.getAttribute("data-test")) === i),
        );
    }
    for (const b of panel.querySelectorAll<HTMLButtonElement>(
      "button[data-test]",
    ))
      b.onclick = () => choose(Number(b.dataset.test));
    choose(result?.index ?? 0);
    const hint = get<HTMLButtonElement>("#hint");
    function tips() {
      get(".tips").replaceChildren(
        ...item.hints.slice(0, entry.hints).map((text) => {
          const li = document.createElement("li");
          li.textContent = local(text);
          return li;
        }),
      );
      hint.hidden = entry.hints >= item.hints.length;
      hint.textContent =
        t("Hint", "Indice") +
        " " +
        (entry.hints + 1) +
        " / " +
        item.hints.length;
    }
    tips();
    hint.onclick = () => {
      entry.hints++;
      tips();
      save();
    };
    if (guide && !review)
      get("#example").onclick = () => {
        if (entry.prediction === undefined) delete entry.stage;
        else entry.stage = "observe";
        frame = 0;
        save();
        show();
        focusTask();
      };
    const status = get("#feedback");
    status.tabIndex = -1;
    function display() {
      status.classList.toggle("good", result?.kind === "pass");
      status.textContent = result ? report(result) : "";
      choose(result?.index ?? selectedCase);
      updateRepair();
    }
    display();
    draft.oninput = () => {
      entry.draft = draft.value;
      result = undefined;
      display();
      save();
    };
    let leave = false;
    draft.onkeydown = (event) => {
      if (event.key === "Escape") {
        leave = true;
        return;
      }
      if (
        event.key === "Tab" &&
        !draft.readOnly &&
        !leave &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        const edit = indentation(
          draft.value,
          draft.selectionStart,
          draft.selectionEnd,
          event.shiftKey,
        );
        draft.setRangeText(edit.replacement, edit.from, edit.to);
        draft.setSelectionRange(edit.start, edit.end);
        draft.dispatchEvent(new Event("input"));
      }
      if (event.key !== "Shift") leave = false;
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        check.click();
      }
    };
    get<HTMLButtonElement>("#export-draft").onclick = () =>
      download(item.id + ".algo", draft.value, "text/plain");
    const reset = get<HTMLButtonElement>("#reset");
    let backup = entry.backup;
    if (backup !== undefined)
      reset.textContent = t("Undo reset", "Annuler la réinitialisation");
    reset.onclick = () => {
      const previous = draft.value;
      draft.value = backup ?? item.source;
      backup = backup === undefined ? previous : undefined;
      if (backup === undefined) delete entry.backup;
      else entry.backup = backup;
      reset.textContent =
        backup === undefined
          ? t("Restore starter", "Code initial")
          : t("Undo reset", "Annuler la réinitialisation");
      draft.dispatchEvent(new Event("input"));
      draft.focus();
    };
    function busy(value: boolean) {
      draft.readOnly = value;
      for (const button of root.querySelectorAll<HTMLButtonElement>(
        "#reset,#example,#hint,[data-test],.xray-launch",
      ))
        button.disabled = value;
      check.textContent = value
        ? t("Stop", "Arrêter")
        : t("Run all cases", "Tout vérifier");
    }
    check.onclick = async () => {
      if (pending) {
        pending.abort();
        pending = undefined;
        busy(false);
        status.textContent = t("Stopped", "Arrêté");
        return;
      }
      const control = new AbortController();
      pending = control;
      busy(true);
      result = undefined;
      display();
      try {
        for (const [index, [input, expected]] of item.cases.entries()) {
          choose(index);
          status.textContent =
            t("Checking", "Vérification") +
            " " +
            (index + 1) +
            " / " +
            item.cases.length;
          const checked = await runCase(
            { source: draft.value, input },
            control.signal,
          );
          if (!checked || control.signal.aborted) return;
          if (checked.result.kind === "error" && checked.result.unavailable) {
            status.textContent = editorText[journal.language].workerError;
            return;
          }
          if (checked.result.kind !== "done") {
            result = {
              kind: "error",
              index,
              failure: checked.result,
            };
            if (checked.result.kind === "diagnostic") {
              const { start, end } = checked.result.diagnostic.span;
              draft.focus();
              draft.setSelectionRange(start.offset, end.offset);
            }
            break;
          }
          const actual = checked.output.replace(/\r?\n$/, "");
          if (actual !== expected) {
            result = {
              kind: "mismatch",
              index,
              actual: actual.slice(0, 400),
            };
            break;
          }
        }
        if (!result) {
          result = {
            kind: "pass",
            index: 0,
          };
          complete();
        }
        if (result.kind !== "pass")
          failed = {
            source: draft.value,
            input: item.cases[result.index]![0],
            index: result.index,
          };
        record(item.id, result.kind === "pass", entry.hints > 0, review);
        display();
        if (document.activeElement === check)
          status.focus({ preventScroll: true });
        if (
          document.activeElement === status ||
          (window.matchMedia("(max-width:760px)").matches &&
            document.activeElement !== draft)
        )
          status.scrollIntoView({ block: "nearest" });
      } catch {
        if (!control.signal.aborted)
          status.textContent = editorText[journal.language].workerError;
      } finally {
        if (pending === control) {
          pending = undefined;
          busy(false);
        }
      }
    };
    busy(!!pending);
  }
  show();
  return {
    dispose: () => {
      life.abort();
      pending?.abort();
    },
    translate: () => {
      pending?.abort();
      pending = undefined;
      show();
    },
  };
}
