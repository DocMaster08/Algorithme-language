import type { Transfer, Operation, Explanation } from "@algo/core";
import type { DebugPoint } from "../../execution/protocol.js";
import { t } from "../learn/journal.js";

// Dynamic values only appear as text between tags. The controls and their
// event handlers stay mounted when the timeline moves.
const text = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const arrow = '<span class="xv-arrow" aria-hidden="true">→</span>';
function box(label: string, value: string, accent = false) {
  return `<div class="xv-box${accent ? " xv-dest" : ""}"><small>${text(label)}</small><code>${text(value || '""')}</code></div>`;
}
function transfer(change: Transfer, from: string, expression: string) {
  const old =
    change.before === "—" ? t("Unset", "Non initialisé") : change.before;
  return `<div class="xv-flow">${box(from, expression)}${arrow}<div class="xv-box xv-dest"><small>${text(change.target)}</small><code><span class="xv-old">${text(old)} → </span>${text(change.after)}</code></div></div>`;
}

function calculations(e: Explanation) {
  if (!e.steps.length) return "";
  return `<ol class="xv-calc" aria-label="${t("Evaluation order", "Ordre de calcul")}">${e.steps
    .map((s, i) => {
      const show = s.substitution && s.substitution !== s.expression;
      const skip =
        s.skipped === undefined
          ? ""
          : `<small>${t("Skipped", "Non évalué")} · <code>${text(s.skipped)}</code></small>`;
      return `<li style="--i:${i}"><span aria-hidden="true">${i + 1}</span><div><code>${text(s.expression)}</code>${show ? ` <span>→</span> <code>${text(s.substitution!)}</code>` : ""}${skip}</div><b>→ <code>${text(s.result)}</code></b></li>`;
    })
    .join("")}</ol>`;
}
function path(value: string, destination: string, active: boolean) {
  return `<span class="xv-path${active ? " xv-taken" : ""}"><code>${value}</code> → ${destination}${active ? ` <span aria-label="${t("chosen", "choisi")}" role="img">✓</span>` : ""}</span>`;
}
function verdict(iteration: number, enter: boolean, more?: string) {
  const msg = enter
    ? t("Iteration ", "Tour ") + iteration
    : t("Exit after ", "Sortie après ") +
      iteration +
      (iteration === 1 ? t(" iteration", " tour") : t(" iterations", " tours"));
  return `<div class="xv-decision${enter ? "" : " xv-exit"}"><span class="xv-turn" aria-hidden="true">${enter ? "↻" : "↪"}</span><strong>${msg}</strong>${more ? `<code>${text(more)}</code>` : ""}</div>`;
}
function diagram(a: Operation): [string, string] {
  switch (a.kind) {
    case "assign":
      return [
        t("Assignment", "Affectation"),
        transfer(a.change, t("Evaluate", "Évaluer"), a.expression),
      ];
    case "read":
      return [
        t("Read input", "Lecture"),
        a.changes
          .map((c, i) => transfer(c, "Lire · " + (i + 1), c.after))
          .join(""),
      ];
    case "write":
      return [
        t("Write output", "Affichage"),
        `<div class="xv-flow">${box(t("Values", "Valeurs"), a.values.map((s) => s || '""').join("  ·  "))}${arrow}${box("Écrire", a.output, true)}</div>`,
      ];
    case "repeat":
      return [
        "Répéter",
        `<div class="xv-intro"><b>↻ 1</b><p>${t("Run the body once before testing the exit condition.", "Exécute le corps une fois avant de tester la condition de sortie.")}</p></div>`,
      ];
    case "until":
    case "while": {
      const until = a.kind === "until";
      return [
        until ? "Jusqu’à" : "TantQue",
        `<div class="xv-flow">${box(until ? t("After the body", "Après le corps") : t("Before the body", "Avant le corps"), a.condition)}${arrow}${box(t("Result", "Résultat"), a.answer ? "Vrai" : "Faux", true)}</div>${verdict(a.iteration, a.enter)}`,
      ];
    }
    case "for": {
      const test =
        a.value === null
          ? t("Out of range", "Hors intervalle")
          : a.value + (a.descending ? " ≥ " : " ≤ ") + a.last;
      const range = a.first + " → " + a.last;
      return [
        "Pour",
        `<div class="xv-loop">${box(a.variable, range)}${box(t("Step size", "Pas"), a.step)}${box(t("Test", "Test"), test, true)}</div>${verdict(a.iteration, a.enter, a.enter ? a.variable + " ← " + a.value : undefined)}`,
      ];
    }
    case "if": {
      const alternative =
        a.otherwise === "elseif"
          ? "Sinon Si"
          : a.otherwise === "else"
            ? "Sinon"
            : "FinSi";
      return [
        t("Condition", "Condition"),
        `<div class="xv-fork"><code>${text(a.condition)}</code><div>${path("Vrai", "Alors", a.answer)}${path("Faux", alternative, !a.answer)}</div></div>`,
      ];
    }
    case "select": {
      const name = a.match ?? (a.hasElse ? "Sinon" : "FinSelon");
      return [
        "Selon",
        `<div class="xv-flow">${box(a.expression, a.value)}${arrow}${box(a.match === null ? t("No match", "Aucun cas") : t("Matching case", "Cas retenu"), name, true)}</div><p class="xv-note">${t("Labels tested", "Étiquettes testées")} · ${a.checks}</p>`,
      ];
    }
    case "return":
      return [
        t("Return", "Retour"),
        box(t("Returned value", "Valeur renvoyée"), a.value, true),
      ];
  }
}

export function explain(point: DebugPoint) {
  const e = point.explanation;
  if (!e) {
    const done = point.phase !== "before";
    return {
      title: done
        ? t("End of block", "Fin du bloc")
        : t("Next instruction", "Prochaine instruction"),
      body: `<div class="xv-intro"><b>${t("Line ", "Ligne ")}${point.line}</b><p>${done ? t("Inspect the final values or go back one step.", "Examine les valeurs finales ou reviens en arrière.") : t("Step through the highlighted line to see what it does.", "Exécute la ligne surlignée avec « Pas suivant » pour voir son effet.")}</p></div>`,
    };
  }
  const [title, body] = diagram(e.action);
  const note = e.abbreviated
    ? `<p class="xv-note">${t("Some details are shortened.", "Certains détails sont abrégés.")}</p>`
    : "";
  const parents = e.parents.length
    ? `<div class="xv-nesting">${e.parents.map((p) => `<span><code>${text(p.name)}</code> · ${t("iteration ", "tour ")}${p.iteration}</span>`).join(" › ")}</div>`
    : "";
  return { title, body: parents + body + calculations(e) + note };
}

export function mountExplanation(dialog: HTMLDialogElement) {
  const area = dialog.querySelector<HTMLElement>(".xv-stage")!;
  const heading = dialog.querySelector<HTMLElement>(".xv-title")!;
  const origin = dialog.querySelector<HTMLElement>(".xv-origin")!;
  const expand = dialog.querySelector<HTMLButtonElement>(".xv-expand")!;
  const swap = dialog.querySelector<HTMLButtonElement>(".xv-swap")!;
  function updateControls() {
    const big = dialog.classList.contains("xv-big");
    const memory = dialog.classList.contains("xv-data");
    expand.setAttribute("aria-expanded", String(big));
    expand.title = big
      ? t("Restore panels", "Rétablir les panneaux")
      : t("Expand explanation", "Agrandir l’explication");
    expand.setAttribute("aria-label", expand.title);
    swap.textContent = memory
      ? t("Explanation", "Explication")
      : t("Memory & output", "Mémoire et sortie");
  }
  swap.onclick = () => {
    dialog.classList.toggle("xv-data");
    dialog.classList.remove("xv-big");
    updateControls();
  };
  expand.onclick = () => {
    dialog.classList.toggle("xv-big");
    dialog.classList.remove("xv-data");
    updateControls();
  };
  updateControls();
  let last: DebugPoint | undefined;
  return (point: DebugPoint) => {
    if (last === point) return;
    last = point;
    const scene = explain(point);
    heading.textContent = scene.title;
    area.setAttribute(
      "aria-label",
      t("Step explanation", "Explication de l’étape") +
        " · " +
        scene.title +
        (point.explainedLine
          ? t(" · line ", " · ligne ") + point.explainedLine
          : ""),
    );
    origin.textContent =
      point.explainedLine === undefined
        ? ""
        : t("Line ", "Ligne ") + point.explainedLine;
    area.innerHTML = scene.body;
    area.scrollTop = 0;
  };
}
