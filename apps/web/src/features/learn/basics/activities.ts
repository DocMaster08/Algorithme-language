import { isMission } from "./chapters.js";
import { missionView, missionFeedback } from "./mission-view.js";
import { isArrayStep } from "./array-steps.js";
import { arrayActivity, arrayPrompt } from "./arrays.js";
import { loopActivity, loopPrompt, isLoop } from "./loops.js";
import { isProject } from "./projects.js";
import {
  conditionalActivity,
  conditionalPrompt,
  isConditional,
} from "./conditions.js";
import { labActivity, nextPrompt } from "./lab.js";
import { continuation } from "./continuation.js";
import { t, local } from "../journal.js";
import { steps, type Step, type StepId } from "./course.js";
import { finished, type Attempt } from "./progress.js";
export function feedback(id: StepId, attempt: Attempt, replay: boolean) {
  const step: Step = steps[id];
  if (replay) return local(step.start);
  if (finished(id, attempt)) return local(step.success);
  if (isMission(id)) return missionFeedback(id, attempt);
  if (attempt.mistake !== undefined) {
    if (id === "draw" && attempt.mistake === 0)
      return t(
        "There’s no inside to shade yet. Draw the outline around a center first.",
        "Il n’y a pas encore de zone à colorier. Trace d’abord un contour autour d’un centre.",
      );
    if (id === "stop" && attempt.mistake === 2)
      return t(
        "How can the tool tell when it’s nice enough? Give it a precise stopping point.",
        "Comment savoir si le dessin est assez joli ? Donne une consigne d’arrêt précise.",
      );
    if (id === "outline" && attempt.position === 1)
      return t(
        "The algorithm has a name. Open its instruction block before closing it.",
        "L’algorithme a un nom. Ouvre le bloc avant de le fermer.",
      );
    if (id === "declare" && attempt.mistake === 1)
      return t(
        "The name is correct. Use the approximation 3.14 in the value field.",
        "Le nom est correct. Utilise l’approximation 3.14 dans le champ de valeur.",
      );
    if (id === "inspect" && attempt.position === 1)
      return t(
        "5 is one particular number. Select the kind of number the cell accepts.",
        "5 est un nombre précis. Choisis le type de nombre que cette case accepte.",
      );
    if (id === "empty" && attempt.mistake === 1)
      return t(
        "A constant would freeze the radius at 5. We want a whole number that can change.",
        "Une constante fixerait le rayon à 5. On veut un nombre entier qui peut changer.",
      );
    if (id === "score" && attempt.mistake === 1)
      return t(
        "3 belongs under content. The type still describes a whole number.",
        "3 est le contenu. Le type indique toujours que la case contient un entier.",
      );
    return local(step.retry ?? step.start);
  }
  if (attempt.hint) return local(step.hint);
  if (attempt.position && isArrayStep(id))
    return arrayPrompt(id, attempt.position) ?? local(step.start);
  if (attempt.position && isLoop(id))
    return loopPrompt(id, attempt.position) ?? local(step.start);
  if (attempt.position && isConditional(id))
    return conditionalPrompt(id, attempt.position) ?? local(step.start);
  if (attempt.position && Object.hasOwn(continuation, id))
    return (
      nextPrompt(id as keyof typeof continuation, attempt.position) ??
      local(step.start)
    );
  if (id === "draw" && attempt.position)
    return attempt.position === 1
      ? t(
          "The center is ready. What can you draw around it?",
          "Le centre est marqué. Que peux-tu tracer autour ?",
        )
      : t(
          "There is an inside now. Finish the disk.",
          "Il y a maintenant un intérieur. Termine le disque.",
        );
  if (id === "outline" && attempt.position)
    return attempt.position === 1
      ? t("Which line opens the instructions?", "Quelle ligne ouvre le bloc ?")
      : t("Close the instruction block.", "Ferme le bloc.");
  if (id === "name" && attempt.position)
    return t("Now select the value.", "Sélectionne maintenant la valeur.");
  if (id === "inspect" && attempt.position)
    return attempt.position === 1
      ? t("Which part gives the type?", "Quel élément indique le type ?")
      : t("Select the current content.", "Sélectionne le contenu actuel.");
  return local(step.start);
}
function disk(phase = 3, r = 64, rad = false) {
  return `<svg viewBox="0 0 226 168" aria-hidden="true">
 ${phase === 0 ? '<g fill="none" stroke="#689687" stroke-width="2" stroke-dasharray="5 5"><circle cx="113" cy="84" r="65"/><path d="M100 84h26M113 71v26"/></g>' : ""}
 ${phase > 1 ? '<circle cx="113" cy="84" r="' + r + '" stroke="#0a6456" stroke-width="3" fill="' + (phase === 3 ? "#b9e694" : "#fffefa") + '"/>' : ""}
 ${rad ? '<path stroke="#12443c" stroke-width="2.5" d="M113 84h' + r + '"/><text x="' + (113 + r / 2) + '" y="74" text-anchor="middle" fill="#0d453b" font-size="16" font-weight="600">r</text><circle cx="' + (113 + r) + '" cy="84" r="4" fill="#12443c"/>' : ""}
 ${phase ? '<circle cx="113" cy="84" r="6" fill="#ffac52" stroke="#153f39" stroke-width="2"/>' : ""}
 </svg>`;
}
const art = (inner: string, caption = "") =>
  '<div class="art">' +
  inner +
  (caption ? '<div class="caps">' + caption + "</div>" : "") +
  "</div>";
const split = (left: string, right: string, big = false) =>
  '<div class="split' + (big ? " big" : "") + '">' + left + right + "</div>";
const panel = (v: string) => '<div class="panel">' + v + "</div>";
const tag = (v: string) => '<span class="caps">' + v + "</span>";
const lock = () =>
  '<span class="lock"><svg viewBox="0 0 20 20"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="8" width="12" height="10" rx="2"/><path d="M6 8V6a4 4 0 0 1 8 0v2M10 12v3"/></g></svg>' +
  t("Constant", "Constante") +
  "</span>";
function outline(position: number) {
  const lines = [
    "Algorithme <em>Disque</em>",
    "Début",
    '<span class="instructions">' +
      t("Drawing steps", "Étapes du dessin") +
      "</span>",
    "Fin",
  ];
  return lines
    .map((line, index) => {
      const placed = index === 2 || position > (index === 3 ? 2 : index);
      return `<span class="line"><small>0${index + 1}</small>${placed ? line : '<span class="placeholder"></span>'}</span>`;
    })
    .join("");
}
const piRow = ["Pi", "Constante de valeur 3.14"] as const;
function table(rows: readonly (readonly [string, string])[]) {
  return `<span class="table-title">TDO · Tableau de déclaration des objets</span><span class="tr th"><span>Objet</span><span>Type / Nature</span></span>${rows.map(([name, type]) => `<span class="tr"><span>${name}</span><span>${type}</span></span>`).join("")}`;
}
const memory = (name: string, type: string, value: string) =>
  panel(
    `<div class="ident">${name}<span>${type}</span></div><div class="memory">${value || "<small>" + t("No value yet", "Aucune valeur") + "</small>"}</div>${tag(t("Memory", "Mémoire"))}`,
  );
export function recapVisual() {
  return split(
    `<div class="tdo">${table([piRow, ["r", "entier"]])}</div>`,
    memory("r", "entier", "5"),
  );
}

export function activity(
  id: StepId,
  attempt: Attempt,
  replay: boolean,
  initial: number,
) {
  if (isProject(id)) throw new Error("Projects use the full editor");
  if (isMission(id)) return missionView(id, attempt);
  if (isArrayStep(id)) return arrayActivity(id, attempt);
  if (isLoop(id)) return loopActivity(id, attempt);
  if (isConditional(id)) return conditionalActivity(id, attempt);
  const done = finished(id, attempt);
  const position = attempt.position;
  const sequence: readonly number[] = steps[id].answer;
  function button(index: number, style: string, content: string) {
    const placed = sequence.slice(0, position).includes(index);
    const state = placed ? "good" : attempt.mistake === index ? "miss" : "";
    return `<button type="button" class="${style} ${state}" data-pick="${index}" ${placed || done ? "disabled" : ""}>${content}</button>`;
  }
  function choices(values: string[], inline = false) {
    return `<div class="${inline ? "quiz" : "stack"}">${values
      .map((v, j) => {
        const mark = sequence.slice(0, position).includes(j)
          ? "✓"
          : String.fromCharCode(65 + j);
        return button(
          j,
          inline ? "token" : "choice",
          (inline ? "" : `<b aria-hidden="true">${mark}</b>`) + v,
        );
      })
      .join("")}</div>`;
  }
  function parts(values: string[], labels: string[]) {
    return `<div class="quiz">${values
      .map((v, j) => {
        const at = sequence.indexOf(j);
        return button(
          j,
          "token",
          `<span class="part">${v}</span>` +
            tag(at < position ? labels[at]! : "?"),
        );
      })
      .join("")}</div>`;
  }
  switch (id) {
    case "draw":
      return split(
        art(
          disk(position),
          [
            t("Drawing area", "Zone de dessin"),
            t("Center marked", "Centre marqué"),
            t("Outline ready", "Contour tracé"),
            t("Disk complete", "Disque terminé"),
          ][position],
        ),
        choices([
          t("Shade the inside", "Colorie l’intérieur"),
          t("Mark the center", "Marque le centre"),
          t(
            "Draw a circle around the center",
            "Trace un cercle autour du centre",
          ),
        ]),
      );
    case "stop":
      return split(
        art(disk(), t("One disk", "Un disque")),
        choices([
          t("Keep drawing forever", "Continue à dessiner sans fin"),
          t("Stop after one shaded disk", "Arrête-toi après un disque colorié"),
          t("Make it nicer", "Rends-le plus joli"),
        ]),
      );
    case "outline":
      return split(
        `<div class="puzzle">${outline(position)}</div>`,
        choices(
          ["Fin", "Algorithme Disque", "Début"].map((v) => `<code>${v}</code>`),
        ),
      );
    case "objects":
      return split(
        button(0, "puzzle", outline(3)),
        button(1, "tdo", table([["…", "…"]])),
      );
    case "compare":
      return (
        split(
          art(disk(3, 28, true), t("Radius 2", "Rayon 2") + " · Pi 3.14"),
          art(disk(3, 68, true), t("Radius 5", "Rayon 5") + " · Pi 3.14"),
        ) + choices([t("The radius", "Le rayon"), "Pi"], true)
      );
    case "name":
      return panel(
        lock() +
          parts(["3.14", "Pi"], [t("Name", "Nom"), t("Value", "Valeur")]),
      );
    case "declare": {
      if (done) return `<div class="tdo">${table([piRow])}</div>`;
      const fields = table([
        [
          `<input maxlength="40" id="object" aria-label="${t("Object name", "Nom de l’objet")}" spellcheck="false" autocomplete="off" placeholder="…">`,
          `Constante de valeur <input maxlength="40" aria-label="${t("Value", "Valeur")}" class="decimal" inputmode="decimal" id="value" placeholder="…">`,
        ],
      ]);
      return `<form class="declaration"><div class="tdo">${fields}</div><button class="primary">${t("Check my row", "Vérifier ma ligne")}</button></form>`;
    }
    case "fixed":
      return (
        `<div class="tdo">${table([piRow])}</div>` +
        split(
          panel(
            (done || attempt.mistake !== undefined
              ? lock()
              : tag(t("Current value", "Valeur actuelle"))) +
              '<div class="large">Pi · 3.14</div>',
          ),
          choices([
            t("Pi becomes 3.15", "Pi prend la valeur 3.15"),
            t("The change is blocked", "La modification est refusée"),
          ]),
        )
      );
    case "radius": {
      const second = done && !replay;
      return (
        split(
          art(
            disk(3, second ? 68 : 28, true),
            t("Drawing ", "Dessin ") + (second ? "2" : "1") + " · Pi 3.14",
          ),
          memory("r", "", second ? "5" : "2"),
        ) +
        `<button class="${second ? "plain" : "primary"}" data-pick="0">${second ? t("Replay", "Revoir") : t("Next drawing →", "Dessin suivant →")}</button>`
      );
    }
    case "inspect":
      return panel(
        tag(t("Memory inspector", "Observation de la mémoire")) +
          parts(
            ["5", "r", "entier"],
            [t("Name", "Nom"), t("Type", "Type"), t("Content", "Contenu")],
          ),
      );
    case "empty":
      return split(
        `<div class="tdo">${table([piRow, ["r", done ? "entier" : "…"]])}</div>`,
        done
          ? memory("r", "entier", "")
          : choices(["5", "Constante de valeur 5", "entier"]),
        true,
      );
    case "score":
      return split(
        memory("score", "entier", done ? "3" : "2"),
        '<div class="stack">' +
          tag(t("Name / Type / Content", "Nom / Type / Contenu")) +
          choices(
            [
              "score · entier · 2",
              "score · 3 · entier",
              "score · entier · 3",
            ].map((line) => `<code>${line}</code>`),
          ) +
          "</div>",
      );
    default:
      return labActivity(id, attempt, initial);
  }
}
