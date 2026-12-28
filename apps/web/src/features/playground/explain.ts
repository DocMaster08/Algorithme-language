import { notices } from "./heap-model.js";
import { instructionLine } from "./timeline.js";
import { callStep, scopeOf, signature } from "./call-model.js";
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

export function explain(point: DebugPoint, previous?: DebugPoint) {
  const scene = explainStep(point, previous);
  const warnings = point.heap ? notices(point.heap) : [];
  if (!warnings.length) return scene;
  return {
    ...scene,
    body:
      warnings.map((w) => `<p class="xh-warning">⚠ ${text(w)}</p>`).join("") +
      scene.body,
  };
}
function explainStep(point: DebugPoint, previous?: DebugPoint) {
  const { entering, returning, leaving, receiver, returned } = callStep(
    point,
    previous,
  );
  const flow = (a: string, b: string, shared = false) =>
    `<div class="xc-transfer"><code>${text(a)}</code>${shared ? '<span aria-hidden="true">↔</span>' : arrow}<code>${text(b)}</code></div>`;
  const resumed =
    leaving && receiver
      ? flow(
          signature(leaving) + (returned === undefined ? "" : " = " + returned),
          signature(receiver),
        )
      : "";
  if (entering && !returning) {
    const args = scopeOf(entering).parameters;
    const rows = args
      .map((c) =>
        flow(
          c.binding!.argument ?? t("Input", "Entrée"),
          (c.byReference ? "Var " : t("Copy · ", "Copie · ")) +
            c.name +
            " = " +
            c.binding!.initial,
          c.byReference,
        ),
      )
      .join("");
    const from = point.frames[1];
    return {
      title: entering.recursion
        ? t("Recursive call", "Appel récursif")
        : t("Call", "Appel"),
      body:
        resumed +
        flow(
          from ? signature(from) : t("Start", "Début"),
          signature(entering),
        ) +
        rows,
    };
  }
  const scene = operationScene(point);
  let body = scene.body;
  if (returning) {
    const parent = point.frames[1];
    const result = point.result === undefined ? t("End", "Fin") : point.result;
    const route = flow(
      signature(returning) + " · " + result,
      parent ? signature(parent) : t("Result", "Résultat"),
    );
    body = route + (point.explanation ? body : "");
  } else if (leaving && !point.explanation) {
    return {
      title: t("Back in the caller", "Retour à l’appelant"),
      body:
        resumed +
        scopeOf(leaving)
          .parameters.filter((c) => c.byReference)
          .map((c) =>
            flow(
              "Var " + c.name,
              (c.binding!.argument ?? c.name) + " = " + c.value,
            ),
          )
          .join(""),
    };
  }
  return { title: scene.title, body: resumed + body };
}

function operationScene(point: DebugPoint) {
  const change = point.heap?.event;
  if (change) {
    const alloc = change.kind === "allocate";
    const addr = "@" + change.id;
    return {
      title: alloc ? t("Allocation", "Allocation") : t("Release", "Libération"),
      body: `<div class="xv-flow">${box(alloc ? t("Pointer", "Pointeur") : change.target, alloc ? change.target : addr)}${arrow}${box(alloc ? t("New address", "Nouvelle adresse") : change.target, alloc ? addr : "Nil", true)}</div><p class="xv-note">${alloc ? t("The pointer now holds the address of a new cell.", "Le pointeur contient maintenant l’adresse d’une nouvelle cellule.") : t("Other aliases to this address can no longer be followed.", "Les autres pointeurs vers cette adresse ne sont plus utilisables.")}</p>`,
    };
  }
  const e = point.explanation;
  if (!e) {
    if (point.executedLine)
      return {
        title: t("Instruction executed", "Instruction exécutée"),
        body: `<div class="xv-intro"><b>${t("Line ", "Ligne ")}${point.executedLine}</b><p>${t("Check memory and output for changes.", "Observe les changements en mémoire et dans la sortie.")}</p></div>`,
      };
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
  return (point: DebugPoint, previous?: DebugPoint) => {
    if (last === point) return;
    last = point;
    const scene = explain(point, previous);
    const line = instructionLine(point);
    heading.textContent = scene.title;
    area.setAttribute(
      "aria-label",
      t("Step explanation", "Explication de l’étape") +
        " · " +
        scene.title +
        (line ? t(" · line ", " · ligne ") + line : ""),
    );
    origin.textContent = line === undefined ? "" : t("Line ", "Ligne ") + line;
    area.innerHTML = scene.body;
    area.scrollTop = 0;
  };
}
