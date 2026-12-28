import { traceButton } from "../../../playground/launch.js";
import type { Summary } from "@algo/grading";
import { stepRoute } from "../route.js";
import { pages, reviewTargets } from "./curriculum.js";
import { splitDeclarations } from "@algo/core";
import { indentation } from "../../../../editor/indent.js";
import { describeRunFailure, editorText } from "../../../../editor/text.js";
import { runCase } from "../../assessment.js";
import { journal, t, local } from "../../journal.js";
import type { Attempt } from "../progress.js";
import { checkAnswer, snippet } from "./check.js";
import { esc, listing } from "./blocks.js";
import type { Concept, Question } from "./model.js";

type Study = NonNullable<Attempt["study"]>;
export const startStudy = (tested = false): Study => ({
  values: [],
  hints: 0,
  variant: 0,
  ...(tested ? { tested: true } : {}),
});
export function revisionLinks(c: Concept) {
  return reviewTargets(c)
    .map(
      (id) =>
        '<p><a class="read-link" href="' +
        stepRoute(id) +
        '">' +
        t("Revisit ", "Revoir ") +
        esc(local(pages[id].title)) +
        " →</a></p>",
    )
    .join("");
}
export function scaffold(q: Question) {
  if (q.scaffold) return listing(q.scaffold);
  if (q.code) {
    const lines = q.answer[0]!.split("\n");
    if (lines.length > 1)
      return listing(
        lines.slice(0, Math.ceil(lines.length / 3)).join("\n") + "\n…",
      );
    const line = lines[0]!;
    const match = line.match(/^(.+?(?:←|\(|\s))\s*\S/);
    return listing(match ? match[1] + "…" : "…");
  }
  if (q.choices) {
    const excluded = q.choices.find((_, i) => String(i) !== q.answer[0]);
    if (excluded && q.choices.length > 2)
      return (
        "<p>" +
        t("Rule out ", "Écarte ") +
        esc(local(excluded.text)) +
        " · " +
        esc(local(excluded.feedback)) +
        "</p>"
      );
    return (
      "<p>" +
      t(
        "Test the first option against the example before deciding.",
        "Vérifie la première proposition sur l’exemple avant de choisir.",
      ) +
      "</p>"
    );
  }
  if (q.answer.length > 1)
    return listing(
      local(q.labels![0]!) +
        " → " +
        q.answer[0] +
        "\n" +
        local(q.labels![1]!) +
        " → …",
    );
  return listing(local(q.labels![0]!) + " → …");
}
export function solution(q: Question) {
  if (q.choices) return esc(local(q.choices[Number(q.answer[0])]!.text));
  if (q.code) return listing(q.answer[0]!);
  return q.answer
    .map(
      (a, i) =>
        "<div>" +
        esc(local(q.labels![i]!)) +
        " → <strong>" +
        esc(a) +
        "</strong></div>",
    )
    .join("");
}
function inputs(q: Question, values: string[]) {
  if (q.trace)
    return (
      '<div class="book-scroll"><table><thead><tr><th>Instruction</th><th>' +
      t("Value after", "Valeur après") +
      "</th></tr></thead><tbody>" +
      q
        .labels!.map(
          (label, i) =>
            `<tr><th scope="row"><label for="trace-${i}">${esc(local(label))}</label></th><td><input id="trace-${i}" type="text" maxlength="10" autocomplete="off" value="${esc(values[i] ?? "")}"></td></tr>`,
        )
        .join("") +
      "</tbody></table></div>"
    );
  if (q.choices)
    return q.choices
      .map(
        (choice, i) =>
          `<label class="book-option"><input type="radio" name="response" value="${i}" ${values[0] === String(i) ? "checked" : ""}>${esc(local(choice.text))}</label>`,
      )
      .join("");
  if (q.code)
    return `<div class="book-editor"><div><label for="book-answer">Algorithme · ${q.practice?.edition === "university" ? "V2" : "V1"}</label>${q.practice || q.code === "updates" || q.code === "set" || q.code === "body" ? '<button type="button" data-arrow>' + t("Insert ←", "Insérer ←") + "</button>" : ""}</div>
 <textarea id="book-answer" spellcheck="false" autocomplete="off" maxlength="${q.practice?.criteria ? 4000 : 600}" autocapitalize="off" rows="${q.practice ? Math.min(18, Math.max(2, q.answer[0]!.split("\n").length)) : q.code === "decision" ? q.answer[0]!.split("\n").length : q.answer[0]!.includes("\n") ? 4 : 2}">${esc(values[0] ?? "")}</textarea></div>`;
  return (
    '<div class="' +
    (q.tdo || q.tdnt ? "book-tdo" : "book-fields") +
    '">' +
    q
      .labels!.map(
        (label, i) =>
          `<label><span>${esc(local(label))}</span><input type="text" maxlength="80" spellcheck="false" autocomplete="off" value="${esc(values[i] ?? "")}"></label>`,
      )
      .join("") +
    "</div>"
  );
}
function exampleCase([input, output]: [string, string], variable = false) {
  return (
    "<p>" +
    t("Replace □ with your code.", "Remplace □ par ton code.") +
    '</p><details open class="book-case"><summary>' +
    t("Sample run", "Exemple d’exécution") +
    "</summary><strong>" +
    t("Input", "Entrée") +
    "</strong>" +
    listing(input || "∅") +
    "<strong>" +
    (variable
      ? t("One possible output", "Une sortie possible")
      : t("Expected output", "Sortie attendue")) +
    "</strong>" +
    listing(output || "∅") +
    "</details>"
  );
}
export function exercise(concept: Concept, state: Study) {
  const q = concept.questions[state.variant];
  const original = concept.questions[state.variant === 0 ? 1 : 0];
  return `<form novalidate class="book-question" aria-labelledby="your-turn">
 ${state.revealed ? `<details class="book-solved" open><summary>${t("Previous solution", "Correction précédente")}</summary>${solution(original)}<p>${esc(local(original.why))}</p></details>` : ""}
 <h3 id="your-turn">${state.revealed ? t("Try a new example", "Essaie un autre exemple") : t("Your turn", "À toi de jouer")}</h3>
 <p id="question-prompt">${esc(local(q.task))}</p>${q.sample ? listing(q.sample) : ""}
 ${q.practice?.criteria ? exampleCase(q.practice.tests[0]!, !!q.practice.accept) : ""}
 ${inputs(q, state.values)}
 ${q.code === "decision" ? '<label class="book-trial">' + t("Try n = ", "Essayer n = ") + '<input type="number" step="1" value="8" data-trial></label>' : ""}
 <div id="answer-feedback" class="book-feedback" role="status"></div>
 <div class="book-actions"><button type="button" data-help></button>
 ${q.code && q.code !== "skeleton" ? '<button type="button" class="book-run">' + t("Run example", "Exécuter") + "</button>" : ""}
 <button class="book-primary" type="submit">${t("Check answer", "Vérifier")}</button></div>
 <div class="book-help" aria-live="polite"></div></form>`;
}

export function exerciseRequest(q: Question, source: string, input: string) {
  if (q.practice?.edition === "university") return { source, input };
  const split = splitDeclarations(source);
  return { source: split.source, declarations: split.rows, input };
}
export function bindExercise(
  form: HTMLFormElement,
  c: Concept,
  state: Study,
  signal: AbortSignal,
  save: () => void,
  advance: (pass: boolean) => void,
) {
  const q = c.questions[state.variant];
  async function evaluate(text: string, input: string) {
    return runCase(
      {
        ...exerciseRequest(q, snippet(q, text).source, input),
        ...(q.practice?.criteria ? { trace: true as const } : {}),
      },
      signal,
    );
  }
  const get = <T extends HTMLElement>(s: string) => form.querySelector<T>(s)!;
  const help = get<HTMLButtonElement>("[data-help]");
  const feedback = get(".book-feedback");
  const hints = get(".book-help");
  const controls = [
    ...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input:not([data-trial]),textarea",
    ),
  ];
  for (const control of controls) {
    control.setAttribute("aria-describedby", "question-prompt");
    control.setAttribute("aria-errormessage", "answer-feedback");
  }
  const editor = form.querySelector("textarea");
  let revision = 0;
  function reset() {
    revision++;
    feedback.textContent = "";
    for (const el of controls) el.removeAttribute("aria-invalid");
  }
  form.oninput = () => {
    reset();
    state.values = q.choices
      ? [get<HTMLInputElement>(":checked").value]
      : controls.map((el) => el.value);
    save();
  };
  function showHints(mistake = false) {
    help.textContent =
      state.hints >= 3
        ? state.revealed
          ? t("Review previous solution", "Revoir la correction précédente")
          : t("Show solution", "Voir la solution")
        : state.hints === 2
          ? t("Partial solution", "Solution partielle")
          : state.hints === 1
            ? t("Another hint", "Autre indice")
            : t("Hint", "Indice");
    hints.innerHTML =
      c.hints
        .slice(0, state.hints)
        .map((h) => "<p>" + esc(local(h)) + "</p>")
        .join("") +
      (state.hints >= 2 && c.workedHint
        ? "<p><strong>" +
          t("Worked step", "Étape expliquée") +
          "</strong> · " +
          esc(local(c.workedHint)) +
          "</p>"
        : "") +
      (state.hints || mistake ? revisionLinks(c) : "") +
      (state.hints >= 3 ? scaffold(q) : "") +
      (state.hints >= 3 && !state.revealed
        ? "<p>" +
          t(
            "Seeing the solution gives you a new example to solve.",
            "Après la correction, tu devras résoudre un nouvel exemple.",
          ) +
          "</p>"
        : "");
  }
  showHints();
  help.onclick = () => {
    if (state.hints >= 3) {
      if (state.revealed) {
        const solution = get<HTMLDetailsElement>(".book-solved");
        solution.open = true;
        solution.querySelector("summary")!.focus();
        solution.scrollIntoView({ block: "nearest" });
        return;
      }
      advance(false);
      return;
    }
    state.hints++;
    save();
    showHints();
    hints.scrollIntoView({ block: "nearest" });
  };
  if (editor) {
    const insert = (
      s: string,
      end = editor.selectionEnd,
      from = editor.selectionStart,
    ) => {
      editor.setRangeText(s, from, end, "end");
      editor.focus();
      editor.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const arrow = form.querySelector<HTMLButtonElement>("[data-arrow]");
    if (arrow) arrow.onclick = () => insert(" ← ");
    let escape = false;
    editor.onkeydown = (e) => {
      if (e.key === "Escape") {
        escape = true;
        return;
      }
      if (e.key === "Shift") return;
      const leave = escape;
      escape = false;
      if (leave) return;
      if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey) return;
      if (
        e.shiftKey &&
        !editor.value
          .slice(editor.selectionStart, editor.selectionEnd)
          .includes("\n")
      )
        return;
      e.preventDefault();
      const change = indentation(
        editor.value,
        editor.selectionStart,
        editor.selectionEnd,
        e.shiftKey,
      );
      insert(change.replacement, change.to, change.from);
      editor.setSelectionRange(change.start, change.end);
    };
    const run = form.querySelector<HTMLButtonElement>(".book-run");
    const sample = () => {
      const { source } = snippet(q, editor.value);
      const variable = q.variable;
      const input =
        q.practice?.tests[0]![0] ??
        (q.code === "decision"
          ? get<HTMLInputElement>("[data-trial]").value
          : q.code === "body"
            ? "3"
            : q.code === "split"
              ? "17"
              : "8");
      const prefix = q.code === "write" ? variable + " ← 8\n" : "";
      const suffix = ["updates", "read", "set"].includes(q.code!)
        ? "\nÉcrire(" + variable + ")"
        : "";
      const request = exerciseRequest(
        q,
        source
          .replace("Début\n", "Début\n" + prefix)
          .replace(/\nFin$/, suffix + "\nFin"),
        input,
      );
      return { request, variable, input, suffix };
    };
    if (run)
      run.after(
        traceButton(
          () => sample().request,
          { signal },
          t("Trace my code", "Suivre mon code"),
        ),
      );
    if (run)
      run.onclick = async () => {
        reset();
        const version = revision;
        const { request, variable, input, suffix } = sample();
        run.disabled = true;
        feedback.textContent = t("Running…", "Exécution en cours…");
        let trial;
        try {
          trial = await runCase(request, signal);
        } catch {
          if (version === revision && !signal.aborted)
            feedback.textContent = editorText[journal.language].workerError;
          return;
        } finally {
          run.disabled = false;
        }
        if (
          !trial ||
          signal.aborted ||
          version !== revision ||
          !form.isConnected
        )
          return;
        const r = trial.result;
        feedback.className = "book-feedback";
        if (r.kind === "done") {
          const label = q.practice
            ? t("Input ", "Entrée ") + input.split("\n").join(" · ") + "\n"
            : q.code === "write"
              ? variable + " = 8 · "
              : ["read", "body", "split", "decision"].includes(q.code!)
                ? t("Input ", "Entrée ") + input + " · "
                : "";
          feedback.textContent =
            label +
            (suffix
              ? t("Final value", "Valeur finale")
              : t("Output", "Sortie")) +
            "\n" +
            trial.output.trimEnd();
        } else {
          const problem =
            r.kind === "error" && r.unavailable
              ? undefined
              : checkAnswer(q, [editor.value]);
          feedback.textContent = problem
            ? local(problem.message)
            : describeRunFailure(r, journal.language);
          feedback.classList.add("invalid");
        }
        feedback.scrollIntoView({ block: "nearest" });
      };
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    reset();
    const issue = checkAnswer(q, state.values);

    if (!issue) {
      if (q.practice) {
        const version = revision;
        const submit = get<HTMLButtonElement>('button[type="submit"]');
        submit.disabled = true;
        feedback.className = "book-feedback";
        feedback.textContent = t("Testing…", "Tests en cours…");
        try {
          const runs: Summary[] = [];
          for (const [input, expected] of q.practice.tests) {
            const trial = await evaluate(state.values[0]!, input);
            if (version !== revision || signal.aborted || !form.isConnected)
              return;
            if (trial?.result.kind === "error" && trial.result.unavailable) {
              feedback.textContent = editorText[journal.language].workerError;
              return;
            }
            if (
              !trial ||
              trial.result.kind !== "done" ||
              !(q.practice.accept
                ? q.practice.accept(input, trial.output.trimEnd())
                : trial.output.trimEnd() === expected)
            ) {
              feedback.className = "book-feedback invalid";
              feedback.textContent =
                t("Input ", "Entrée ") +
                input.split("\n").join(" · ") +
                (q.practice.accept
                  ? t(
                      "\nCheck the bounds, number of cells and sum.",
                      "\nVérifie les bornes, le nombre de cases et la somme.",
                    )
                  : t("\nExpected ", "\nAttendu ") + expected) +
                "\n" +
                (trial?.result.kind === "done"
                  ? t("Your output ", "Ta sortie ") + trial.output.trimEnd()
                  : trial
                    ? describeRunFailure(trial.result, journal.language)
                    : t("Run interrupted.", "Exécution interrompue.")) +
                "\n" +
                local(c.hints[state.hints ? 1 : 0]);
              showHints(true);
              feedback.scrollIntoView({ block: "nearest" });
              return;
            }
            if (trial.result.summary) runs.push(trial.result.summary);
          }
          const failed = q.practice.criteria?.find((c) => !c.pass(runs));
          if (failed) {
            feedback.className = "book-feedback invalid";
            feedback.textContent =
              t(
                "The output matches. Check the method. ",
                "Les résultats sont justes. Vérifie la méthode. ",
              ) + t(...failed.label);
            showHints(true);
            feedback.scrollIntoView({ block: "nearest" });
            return;
          }
        } catch {
          if (version === revision && !signal.aborted)
            feedback.textContent = editorText[journal.language].workerError;
          return;
        } finally {
          submit.disabled = false;
        }
      }
      advance(true);
      return;
    }
    feedback.textContent =
      (issue.line ? t("Line ", "Ligne ") + issue.line + " · " : "") +
      local(issue.message);
    feedback.className = "book-feedback invalid";
    showHints(true);
    const control = controls[issue.field ?? 0]!;
    control.setAttribute("aria-invalid", "true");
    control.focus({ preventScroll: true });
    if (editor && issue.line) {
      const lines = editor.value.split("\n");
      const start = lines
        .slice(0, issue.line - 1)
        .reduce((n, s) => n + s.length + 1, 0);
      editor.setSelectionRange(
        start,
        start + (lines[issue.line - 1]?.length ?? 0),
      );
    }
    control.scrollIntoView({ block: "center" });
  };
}
