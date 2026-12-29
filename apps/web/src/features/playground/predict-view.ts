import { t } from "../learn/journal.js";
import {
  feedback,
  assess,
  choices,
  question,
  type Answer,
  type Attempt,
} from "./prediction.js";
import type { Timeline } from "./timeline.js";
import "./reason.css";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text: string,
  css = "",
) {
  const n = document.createElement(tag);
  n.className = css;
  n.textContent = text;
  return n;
}
function button(label: string, run: () => void, css = "") {
  const b = el("button", label, css);
  b.type = "button";
  b.onclick = run;
  return b;
}
export function mountPredict(
  dialog: HTMLDialogElement,
  h: Timeline,
  source: string,
  api: {
    pause: () => void;
    draw: () => void;
    run: () => void;
    seek: (i: number) => void;
    record: (answer: Answer) => void;
  },
) {
  const toggle = dialog.querySelector<HTMLButtonElement>(".xp-toggle")!;
  const calls = dialog.querySelector<HTMLButtonElement>(".xc-toggle")!;
  const panel = dialog.querySelector<HTMLElement>(".xp-panel")!;
  const lines = source.split("\n");
  let refocus = false,
    on = false,
    attempt: Attempt | undefined,
    answer: Answer | undefined,
    unavailable = false;
  const first = new Map<number, boolean>();
  function reset() {
    attempt = answer = undefined;
    unavailable = false;
  }
  function enable(value: boolean) {
    api.pause();
    if (value && dialog.classList.contains("xc-open")) calls.click();
    on = value;
    dialog.classList.toggle("xp-on", on);
    toggle.setAttribute("aria-pressed", String(on));
    if (!value) reset();
    else refocus = true;
    api.draw();
  }
  toggle.onclick = () => enable(!on);
  calls.addEventListener("click", () => {
    if (on) enable(false);
  });
  function arriving() {
    if (!on) return false;
    const p = h.current!;
    answer = undefined;
    unavailable = false;
    if (!attempt) return !!p.prompt;
    const result = assess(h.moments, attempt, h.index);
    if (result === "pending") return false;
    if (result === "unavailable") unavailable = true;
    else {
      answer = result;
      if (!first.has(result.index)) {
        first.set(result.index, result.correct);
        api.record(result);
      }
    }
    attempt = undefined;
    return true;
  }
  function showStep() {
    enable(false);
    toggle.focus({ preventScroll: true });
  }
  function render(blocked: boolean, failed: boolean) {
    toggle.disabled = !h.current || blocked;
    if (!on || !h.current) return;
    const p = h.current;
    refocus ||= panel.contains(document.activeElement);
    const score = [...first.values()].filter(Boolean).length;
    const heading = el("div", "", "xp-head");
    const caption = el("h3", t("Predict", "Prédire"));
    caption.tabIndex = -1;
    caption.id = "xp-question";
    heading.append(
      caption,
      el(
        "span",
        t("First try", "Premier essai") + " · " + score + "/" + first.size,
      ),
    );
    panel.replaceChildren(heading);
    const actions = el("div", "", "xp-actions");
    const next = () => {
      reset();
      if (h.current?.prompt) api.draw();
      else api.run();
    };
    const submit = (guess: string) => {
      if (blocked || !guess.length || attempt) return;
      attempt = { index: h.index, guess };
      api.run();
    };
    const line = (n: number) =>
      el("code", n + "   " + (lines[n - 1]?.trim() ?? ""), "xp-line");
    if (answer) {
      const a = answer;
      const kind = h.moments[a.index]?.prompt?.kind;
      const actual =
        kind === "if" || kind === "loop"
          ? a.actual === "Vrai"
            ? t("Yes", "Oui")
            : t("No", "Non")
          : a.actual;
      caption.textContent = a.correct
        ? t("Correct", "Bonne réponse")
        : t("Compare the values", "Compare les valeurs");
      const pair = el("div", "", "xp-pair");
      for (const [title, value] of [
        [t("Your answer", "Ta réponse"), a.guess],
        [t("Actual", "Résultat"), actual],
      ] as const) {
        const part = el("div", "");
        part.append(el("span", title), el("code", value || '""'));
        pair.append(part);
      }
      pair.classList.toggle("xp-miss", !a.correct);
      const note = feedback(h.moments, a);
      panel.append(pair, el("p", note.text, "xp-why"));
      if (note.review !== undefined) {
        const position = note.review;
        const label =
          t("Review line ", "Revoir la ligne ") +
          h.moments[position]!.explainedLine;
        actions.append(
          button(label, () => {
            showStep();
            api.seek(position);
          }),
        );
      }
      actions.append(button(t("See step", "Voir l’étape"), showStep));
      if (!a.correct)
        actions.append(
          button(t("Retry", "Réessayer"), () => api.seek(a.index)),
        );
      if (!failed && p.phase !== "complete")
        actions.append(
          button(t("Next question", "Question suivante"), next, "xp-primary"),
        );
    } else if (
      failed ||
      unavailable ||
      p.phase === "complete" ||
      attempt ||
      !p.prompt
    ) {
      const message = failed
        ? t(
            "Execution stopped. This step is unscored.",
            "Exécution arrêtée. Cette étape ne compte pas.",
          )
        : unavailable
          ? t(
              "This result cannot be checked reliably. No score change.",
              "Ce résultat ne peut pas être vérifié. Score inchangé.",
            )
          : p.phase === "complete"
            ? t(
                "Run finished. Go back to practice a step again.",
                "Exécution terminée. Reviens en arrière pour refaire une étape.",
              )
            : attempt
              ? t(
                  "Waiting for the call to return. Continue to check your answer.",
                  "En attente du retour de l’appel. Continue pour vérifier ta réponse.",
                )
              : t(
                  "Continue to the next question or breakpoint.",
                  "Continue jusqu’à la prochaine question ou au point d’arrêt.",
                );
      panel.append(el("p", message));
      actions.append(button(t("See step", "Voir l’étape"), showStep));
      if (!failed && p.phase !== "complete")
        actions.append(
          button(
            attempt
              ? t("Resume prediction", "Reprendre la prédiction")
              : t("Find a question", "Trouver une question"),
            attempt ? api.run : next,
            "xp-primary",
          ),
        );
    } else {
      caption.textContent = question(p.prompt);
      const instruction = line(p.line);
      instruction.id = "xp-instruction";
      panel.append(instruction);
      // Phones show one inspector at a time. Keep the current frame available
      // without dismissing the question or discarding a half-typed answer.
      const frame = p.frames[0];
      if (frame?.cells.length) {
        const peek = el("details", "", "xp-peek");
        peek.append(
          el(
            "summary",
            t("Memory before this line", "Mémoire avant cette ligne"),
          ),
        );
        const cells = el("dl", "");
        for (const cell of frame.cells) {
          const value =
            cell.state === "unset"
              ? t("Unset", "Non initialisé")
              : cell.state === "released"
                ? t("Released", "Libéré")
                : cell.state === "unavailable"
                  ? t("Unavailable", "Indisponible")
                  : cell.value;
          cells.append(el("dt", cell.name), el("dd", value));
        }
        peek.append(cells);
        if (p.truncated)
          peek.append(el("p", t("Partial memory view", "Mémoire partielle")));
        panel.append(peek);
      }
      const binary = p.prompt.kind === "if" || p.prompt.kind === "loop";
      const suggestions = el("div", "", "xp-options");
      suggestions.role = "group";
      suggestions.setAttribute("aria-labelledby", "xp-question");
      suggestions.setAttribute("aria-describedby", "xp-instruction");
      if (!binary) {
        const form = el("form", "");
        const field = el("input", "");
        field.setAttribute("aria-describedby", "xp-question xp-instruction");
        field.autocomplete = "off";
        field.maxLength = 256;
        field.required = true;
        field.placeholder = t("Type a prediction", "Ta prédiction");
        field.setAttribute("aria-label", t("Your prediction", "Ta prédiction"));
        const check = el("button", t("Check", "Vérifier"), "xp-primary");
        check.type = "submit";
        form.onsubmit = (e) => {
          e.preventDefault();
          submit(field.value);
        };
        form.append(field, check);
        panel.append(form);
      }
      for (const v of choices(h.moments, h.index))
        suggestions.append(button(v, () => submit(v)));
      suggestions.append(button(t("Skip", "Passer"), api.run, "xp-skip"));
      panel.append(suggestions);
    }
    if (actions.childElementCount) panel.append(actions);
    for (const b of panel.querySelectorAll("button,input"))
      (b as HTMLButtonElement).disabled = blocked;
    panel.scrollTop = 0;
    if (refocus && !blocked) {
      caption.focus({ preventScroll: true });
      caption.scrollIntoView({ block: "nearest" });
      refocus = false;
    }
  }
  return {
    render,
    arriving,
    enable,
    reset,
    asking: () =>
      on && !attempt && !answer && !unavailable && !!h.current?.prompt,
  };
}
