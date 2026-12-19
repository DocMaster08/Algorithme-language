import { diagram } from "./diagrams.js";
import { hasExample } from "./course-examples.js";
import { local, t } from "../journal.js";
import type { Attempt } from "./progress.js";
import type { Scene, Label } from "./mission.js";
import { getMission, type MissionId } from "./chapters.js";
import type { Frame } from "./traces.js";

export const escapeText = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const label = (v: Label) => escapeText(typeof v === "string" ? v : local(v));
const chip = (s: string) => `<span>${s}</span>`;

function stats(scene: Scene, row: Frame) {
  const tags: string[] = [];
  if (scene.target !== undefined) tags.push("x = " + scene.target);
  if (scene.trail) tags.push("d = " + row.low, "f = " + row.high);
  if (scene.coveredFrom !== undefined)
    tags.push(t("Probes ", "Tests ") + scene.coveredFrom);
  if (row.pass)
    tags.push(
      t("Pass ", "Passage ") + row.pass,
      "b = " + (row.sorted ? "Vrai" : "Faux"),
    );
  if (row.candidate !== undefined) tags.push("posmin = " + row.candidate);
  if (row.fixed && scene.target === undefined)
    tags.push(t("Fixed ", "Placées ") + row.fixed + " / " + row.values.length);
  if (row.found !== undefined) tags.push(row.found ? "Vrai" : "Faux");
  return tags.length
    ? `<div class="trace-stats">${tags.map(chip).join("")}</div>`
    : "";
}

export function cells(
  row: Frame,
  scene: Scene,
  interactive = false,
  mistake?: number,
) {
  const bars = scene.target === undefined;
  const largest = Math.max(...row.values, 1);
  return `<div class="trace-cells ${bars ? "bars" : "cards"}">${row.values
    .map((value, i) => {
      const hidden = scene.coveredFrom !== undefined && i >= scene.coveredFrom;
      const out = i < row.low || i > row.high;
      const focus = row.active.includes(i);
      const fixed = i < row.fixed || (focus && row.found === true);
      const marker = fixed
        ? "✓"
        : row.candidate === i
          ? "min"
          : focus
            ? "▼"
            : out
              ? "×"
              : "";
      const state =
        i === mistake
          ? "miss"
          : fixed
            ? "fixed"
            : out
              ? "away"
              : focus
                ? "active"
                : hidden
                  ? "covered"
                  : "";
      const body = `<span class="trace-mark">${marker}</span><span class="trace-object" style="--height:${bars ? 28 + (59 * value) / largest : 46}px">${hidden ? "?" : value}</span><small>${i}</small>`;
      const aria =
        `T[${i}] · ${hidden ? t("hidden", "cachée") : value}` +
        (fixed
          ? " ✓"
          : out
            ? " ×"
            : focus
              ? t(" selected", " sélectionnée")
              : "");
      return interactive
        ? `<button class="trace-cell ${state}" aria-label="${aria}" data-pick="${i}">${body}</button>`
        : `<div class="trace-cell ${state}">${body}</div>`;
    })
    .join("")}</div>`;
}

export function animateMove(
  root: HTMLElement,
  id: MissionId,
  position: number,
) {
  const { moves, result } = getMission(id);
  const before = moves[position - 1]!;
  const after = moves[position] ?? result;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (
    before.coveredFrom !== undefined &&
    after.coveredFrom !== undefined &&
    after.coveredFrom > before.coveredFrom
  ) {
    root
      .querySelectorAll(".trace-object")
      [before.coveredFrom]?.animate(
        [{ transform: "rotateY(90deg)" }, { transform: "none" }],
        { duration: 320 },
      );
  }
  if (before.trail && after.row && before.row) {
    const { low, high } = before.row;
    const bounds = after.row;
    root.querySelectorAll(".trace-object").forEach((item, i) => {
      if (i >= low && i <= high && (i < bounds.low || i > bounds.high))
        item.animate(
          [
            { background: "#ffdf9c", transform: "scale(1.08)" },
            { background: "#e3ebe8", transform: "none" },
          ],
          { duration: 440 },
        );
    });
  }
  animateExchange(root, before.row, after.row);
}

// Animate only the two objects that exchanged places. Indices stay anchored.
export function animateExchange(container: Element, from?: Frame, to?: Frame) {
  if (!from || !to || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  const changed = to.values.flatMap((v, i) =>
    v !== from.values[i] ? [i] : [],
  );
  if (changed.length !== 2) return;
  const items = container.querySelectorAll<HTMLElement>(".trace-object");
  const [left, right] = changed.map((i) => items[i]!);
  if (!left || !right) return;
  const dx =
    right.getBoundingClientRect().left - left.getBoundingClientRect().left;
  for (const [item, direction] of [
    [left, 1],
    [right, -1],
  ] as const) {
    item.animate(
      [
        { transform: `translateX(${dx * direction}px)` },
        {
          transform: `translate(${(dx * direction) / 2}px,${-18 * direction}px)`,
        },
        { transform: "none" },
      ],
      { duration: 400, easing: "ease-in-out" },
    );
  }
}

export function missionView(id: MissionId, a: Attempt) {
  const { moves, result } = getMission(id);
  const move = moves[a.position];
  const scene: Scene = move ?? result;
  const { slots, code, row, trail } = scene;
  const choices = move?.choices;
  const selectable = !!move && !choices && !move.expected;
  const panel = `<div class="experiment mission-board">
 ${move ? `<div class="trace-question" role="status"><b>${a.position + 1} / ${moves.length}</b> ${escapeText(local(move.question))}</div>` : ""}
 ${diagram(scene, selectable, selectable ? a.mistake : undefined)}
 ${row ? stats(scene, row) + cells(row, scene, selectable, selectable ? a.mistake : undefined) : ""}
 ${trail?.length ? `<div class="probe-trail">${t("Middle indices", "Indices du milieu")} · ${trail.join(" → ")}</div>` : ""}
 ${slots ? `<div class="trace-slots">${slots.map(([key, v]) => `<div><small>${key}</small><strong>${label(v)}</strong></div>`).join("")}</div>` : ""}
 ${code ? `<div class="puzzle decision-code"><code>${escapeText(code)}</code></div>` : ""}
 </div>`;
  if (!move && scene.chart?.strips) {
    return `<div class="experiment strip-lab">
     <label for="strips">${t("Compare both methods. Change the number of strips", "Compare les méthodes. Change le nombre de bandes")} · n = <output class="strip-count"></output></label>
     <input id="strips" type="range" min="1" max="40" value="${scene.chart.strips}">
     <div class="strip-plots"></div></div>`;
  }
  const buttons = move?.expected
    ? `<form class="bac-response"><input id="bac-answer" aria-label="${escapeText(local(move.question)).replaceAll('"', "&quot;")}" placeholder="${t("Your answer", "Ta réponse")}" maxlength="30" autocomplete="off" required aria-invalid="${a.mistake !== undefined}"><button class="primary">${t("Check", "Vérifier")}</button></form>`
    : choices
      ? `<div class="lab-options decision-options trace-options ${choices.some((c) => label(c).length > 14) ? "stacked" : ""}">${choices.map((c, i) => `<button data-pick="${i}" class="token ${a.mistake === i ? "miss" : ""}">${label(c)}</button>`).join("")}</div>`
      : "";
  const lab =
    !move &&
    (hasExample(id) ||
      id === "combine" ||
      id === "sortRace" ||
      id === "searchRace");
  return (
    (row ||
    slots ||
    code ||
    move ||
    scene.pegs ||
    scene.links ||
    scene.stack ||
    scene.ruler ||
    scene.tiles ||
    scene.sheet ||
    scene.chart ||
    scene.triangle
      ? panel + buttons
      : "") + (lab ? '<section class="method-lab"></section>' : "")
  );
}

export function missionFeedback(id: MissionId, a: Attempt) {
  const mission = getMission(id);
  const move = mission.moves[a.position]!;
  if (a.mistake !== undefined) {
    if (move.miss) return local(move.miss);
    const { row } = move;
    if (row && id === "neighbors") {
      const [i, j] = row.active as [number, number];
      const left = row.values[i]!,
        right = row.values[j]!;
      return left > right
        ? t(
            `${left} is greater than ${right}. Move the larger value to the right.`,
            `${left} est supérieur à ${right}. Déplace la plus grande valeur vers la droite.`,
          )
        : t(
            `${left} already comes before ${right}. Keep this pair.`,
            `${left} est déjà avant ${right}. Garde cette paire.`,
          );
    }
    if (row && id === "stopBubble" && a.position > 0)
      return row.sorted
        ? t(
            "No swaps this time. The row is sorted.",
            "Aucune permutation cette fois. Le tableau est trié.",
          )
        : t(
            "A swap set b to Faux. Make one more pass.",
            "Une permutation a mis b à Faux. Fais un autre passage.",
          );
    if (row && move.target !== undefined && move.trail && move.choices) {
      if (row.low > row.high)
        return t(
          "The lower bound is past the upper bound. No index remains.",
          "La borne inférieure dépasse la borne supérieure. Il ne reste aucun indice.",
        );
      const value = row.values[row.active[0]!]!;
      if (value === move.target)
        return t(
          "The middle cell matches. Mark it as found.",
          "La case du milieu convient. Signale le succès.",
        );
      return value < move.target
        ? t(
            "The target is larger. Exclude the middle and everything to its left.",
            "La cible est plus grande. Écarte le milieu et toute sa gauche.",
          )
        : t(
            "The target is smaller. Exclude the middle and everything to its right.",
            "La cible est plus petite. Écarte le milieu et toute sa droite.",
          );
    }
    return local(mission.hint);
  }
  if (a.hint) return local(move.miss ?? mission.hint);
  if (move.expected)
    return t(
      "Type your answer and press Enter or Check.",
      "Saisis ta réponse puis appuie sur Entrée ou Vérifier.",
    );
  if (move.tiles?.columns && !move.choices)
    return t(
      "Select a cell by row, then column.",
      "Repère la ligne puis la colonne et touche la case.",
    );
  if (!move.choices && (move.tiles || move.sheet))
    return move.sheet
      ? t(
          "Select a field in the record.",
          "Sélectionne un champ dans la fiche.",
        )
      : t("Select an item in the row.", "Sélectionne un élément de la ligne.");
  if (move.row && !move.choices)
    return t(
      "Select a cell. Its index is below it.",
      "Choisis une case. Son indice est en dessous.",
    );
  return t(
    "Choose one answer. Use Hint if you need a clue.",
    "Choisis une réponse. Si tu hésites, consulte l’indice.",
  );
}
