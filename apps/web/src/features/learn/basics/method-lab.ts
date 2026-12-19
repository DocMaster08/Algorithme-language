import { journal, t } from "../journal.js";
import { describeRunFailure } from "../../../editor/text.js";
import { runCase } from "../assessment.js";
import type { Attempt } from "./progress.js";
import { demoRequest, type Method } from "./programs.js";
import { ordered } from "./searching.js";
import { sortedSample } from "./sorting.js";
import {
  bubbleTrace,
  selectionTrace,
  comparisonFrames,
  searchTrace,
  type Frame,
} from "./traces.js";
import { animateExchange, cells, escapeText } from "./mission-view.js";

type Lab = "combine" | "sortRace" | "searchRace";
function name(method: Method) {
  return {
    combination: "Combinaison",
    bubble: "TriBulle",
    selection: "TriSel",
    sequential: "RechSeq",
    binary: "RechDich",
  }[method];
}
function listing(method: Method) {
  const { source, declarations } = demoRequest(method, []);
  return `<details><summary>${name(method)} · ${t("Source and declarations", "Code et déclarations")}</summary>
 <div class="price-types">${declarations!.map((r) => `<div><strong>${r.table}</strong><code>${r.name}</code><span>${r.definition}${r.scope ? " · " + r.scope : ""}</span></div>`).join("")}</div>
 <div class="puzzle decision-code"><code>${escapeText(source)}</code></div></details>`;
}
function decision(method: Method, frame: Frame, target?: number) {
  const { values, active, low, high, fixed } = frame;
  const index = active[0];
  if (index === undefined) return "";
  const value = values[index]!;
  if (method === "sequential" || method === "binary") {
    const test = `T[${index}] = ${value}`;
    if (value === target) return test + t(" · Found", " · Trouvé");
    if (method === "sequential")
      return (
        test +
        (low === high
          ? t(" · Last miss", " · Dernier échec")
          : t(" · Move right", " · Avancer"))
      );
    return (
      test + (value < target! ? ` · d ← ${index + 1}` : ` · f ← ${index - 1}`)
    );
  }
  const other = active[1]!;
  const second = values[other]!;
  if (method === "bubble") {
    return (
      `${value} ${value > second ? ">" : "≤"} ${second} · ` +
      (value > second ? t("Swap", "Permuter") : t("Keep", "Garder"))
    );
  }
  const next = second < value ? other : index;
  return (
    `posmin ← ${next}` +
    (other === values.length - 1
      ? t(` · Fix index ${fixed}`, ` · Fixer l’indice ${fixed}`)
      : "")
  );
}
export function mountLab(
  root: HTMLElement,
  id: Lab,
  attempt: Attempt,
  signal: AbortSignal,
  save: () => void,
) {
  const combination = id === "combine",
    search = id === "searchRace";
  const methods: Method[] = combination
    ? ["combination"]
    : search
      ? ["sequential", "binary"]
      : ["bubble", "selection"];
  const defaults = combination
    ? ["5", "2"]
    : search
      ? [ordered.join(" "), "14"]
      : [sortedSample.join(" "), ""];
  const data = (attempt.lab ??= [...defaults]);
  const rule = combination
    ? t("Choose 1 ≤ p ≤ n ≤ 12.", "Choisis 1 ≤ p ≤ n ≤ 12.")
    : search
      ? t(
          "Use 5–8 sorted integers from 0 to 99 and a target from 0 to 99.",
          "Utilise 5 à 8 entiers triés de 0 à 99 et une cible de 0 à 99.",
        )
      : t(
          "Enter 5–8 integers from 0 to 99.",
          "Saisis 5 à 8 entiers de 0 à 99.",
        );
  const play = t("Play", "Lire"),
    pause = t("Pause", "Pause");
  root.innerHTML = `<strong>${combination ? t("Try another team", "Essaie une autre équipe") : t("Run side by side", "Comparaison pas à pas")}</strong>
 <form class="lab-data"><label>${combination ? "n" : t("Values", "Valeurs")}<input maxlength="40" autocomplete="off"></label>
 ${search || combination ? `<label>${search ? "x" : "p"}<input maxlength="2" inputmode="numeric"></label>` : ""}
 <button class="primary">${combination ? t("Run", "Exécuter") : t("Load", "Charger")}</button></form>
 <div class="lab-presets"><button class="light" data-reset>${t("Reset", "Réinitialiser")}</button>
 ${combination ? "" : `<button class="light" data-alt>${search ? t("First cell", "Première case") : t("Reverse", "Inverser")}</button><button class="light" data-extra>${search ? t("Missing value", "Valeur absente") : t("Shuffle", "Mélanger")}</button>`}</div>
 <small>${rule}</small><div class="lab-error" role="alert"></div>
 ${
   !combination
     ? `<div class="race" hidden>
 <div class="lanes"></div><div class="race-verdict" role="status"></div>
 <div class="race-actions"><button data-back class="plain" aria-label="${t("Previous comparison", "Comparaison précédente")}">←</button>
 <button data-play class="primary">${play}</button>
 <button data-forward class="plain" aria-label="${t("Next comparison", "Comparaison suivante")}">→</button>
 <input type="range" min="0" aria-label="${t("Comparison", "Comparaison")}"><output></output></div>
 <small>${search ? t("The arrow marks the next probe. Crosses mark discarded cells.", "La flèche indique le prochain test. Les croix signalent les cases éliminées.") : t("Arrows show the next comparison. A check marks a fixed position.", "Les flèches indiquent la comparaison suivante. Une coche marque une position fixée.")}</small></div>`
     : ""
 }
 <div class="actual-results" role="status"></div>
 ${methods.map(listing).join("")}`;
  const get = <T extends HTMLElement = HTMLElement>(q: string) =>
    root.querySelector<T>(q)!;
  const inputs = Array.from(
    root.querySelectorAll<HTMLInputElement>(".lab-data input"),
  );
  const result = get(".actual-results"),
    error = get(".lab-error"),
    race = get(".race");
  const toggle = get<HTMLButtonElement>("[data-play]"),
    slider = get<HTMLInputElement>("[type=range]");
  let timer: number | undefined;
  let running: AbortController | undefined;
  let frames: Frame[][] = [];
  let position = 0,
    last = 0;
  let target: number | undefined;
  function stop() {
    clearInterval(timer);
    timer = undefined;
    if (toggle) toggle.textContent = play;
  }
  function clear() {
    stop();
    running?.abort();
    if (race) race.hidden = true;
    result.textContent = error.textContent = "";
  }
  signal.addEventListener("abort", clear, { once: true });
  function draw(next: number) {
    const old = position;
    position = next;
    if (next === last) stop();
    slider.value = String(next);
    get("output").textContent = `${next} / ${last}`;
    get<HTMLButtonElement>("[data-back]").disabled = next === 0;
    get<HTMLButtonElement>("[data-forward]").disabled = next === last;
    const [left, right] = frames.map((list) => list.length - 1) as [
      number,
      number,
    ];
    const winner =
      left === right
        ? t("Tie", "Égalité")
        : name(methods[left < right ? 0 : 1]!);
    const metric = search
      ? t("probes", "tests")
      : t("comparisons", "comparaisons");
    get(".race-verdict").textContent =
      next === last
        ? (left === right ? winner : t(winner + " wins", winner + " gagne")) +
          " · " +
          t(
            `${left} vs ${right} ${metric}`,
            `${left} contre ${right} ${metric}`,
          )
        : "";
    get(".lanes").innerHTML = frames
      .map((list, index) => {
        const current = list[Math.min(next, list.length - 1)]!;
        const status = search
          ? current.found === undefined
            ? `[${current.low}, ${current.high}]`
            : current.found
              ? "Vrai"
              : "Faux"
          : `${current.swaps} ${t("swaps", "échanges")}`;
        const note =
          next === 0
            ? t("Ready", "Départ")
            : next >= list.length
              ? t("Finished", "Terminé")
              : decision(methods[index]!, list[next - 1]!, target);
        return `<section><header><b>${name(methods[index]!)}</b><span>${current.comparisons} ${search ? t("probes", "tests") : t("comparisons", "comparaisons")}</span><span>${status}</span></header>${cells(current, search ? { target: target! } : {})}<div class="race-note">${escapeText(note)}</div></section>`;
      })
      .join("");
    if (!search && Math.abs(next - old) === 1)
      get(".lanes")
        .querySelectorAll("section")
        .forEach((lane, i) =>
          animateExchange(lane, frames[i]![old], frames[i]![next]),
        );
  }
  if (!combination) {
    get("[data-back]").onclick = () => {
      stop();
      draw(position - 1);
    };
    get("[data-forward]").onclick = () => {
      stop();
      draw(position + 1);
    };
    slider.oninput = () => {
      stop();
      draw(Number(slider.value));
    };
    toggle.onclick = () => {
      if (timer !== undefined) {
        stop();
        return;
      }
      if (position === last) draw(0);
      toggle.textContent = pause;
      timer = window.setInterval(() => draw(position + 1), 800);
    };
  }
  async function load() {
    clear();
    const values = combination
      ? data.map(Number)
      : data[0]!
          .trim()
          .split(/[\s,]+/)
          .map(Number);
    target = search ? Number(data[1]) : undefined;
    const valid = combination
      ? data.every((v) => /^\d{1,2}$/.test(v)) &&
        values[1]! >= 1 &&
        values[1]! <= values[0]! &&
        values[0]! <= 12
      : /^\s*\d{1,2}(?:(?:\s*,\s*|\s+)\d{1,2}){4,7}\s*$/.test(data[0]!) &&
        (!search ||
          (/^\d{1,2}$/.test(data[1]!) &&
            values.every((v, i) => !i || v >= values[i - 1]!)));
    if (!valid) {
      error.textContent = t("Check your input. ", "Vérifie la saisie. ") + rule;
      return;
    }
    if (!combination) {
      frames = (
        search
          ? [
              searchTrace(values, target!, false),
              searchTrace(values, target!, true),
            ]
          : [bubbleTrace(values), selectionTrace(values)]
      ).map(comparisonFrames);
      position = 0;
      last = Math.max(...frames.map((list) => list.length)) - 1;
      slider.max = String(last);
      race.hidden = false;
      draw(0);
    }
    const controller = (running = new AbortController());
    result.textContent = t("Running…", "Exécution…");
    const lines: string[] = [];
    try {
      for (const method of methods) {
        const trial = await runCase(
          demoRequest(method, values, target),
          controller.signal,
        );
        if (!trial || controller.signal.aborted) return;
        if (trial.result.kind !== "done") {
          result.textContent = describeRunFailure(
            trial.result,
            journal.language,
          );
          return;
        }
        lines.push(
          name(method) + " → " + trial.output.trim().split("\n").join("  "),
        );
      }
      result.textContent = lines.join("\n");
    } catch {
      if (!controller.signal.aborted)
        result.textContent = t(
          "Run failed. Try again.",
          "Échec de l’exécution. Réessaie.",
        );
    }
  }
  function set(values: string[]) {
    inputs.forEach((el, i) => {
      el.value = data[i] = values[i]!;
    });
    save();
    void load();
  }
  inputs.forEach((el, i) => {
    el.oninput = () => {
      clear();
      data[i] = el.value;
      save();
    };
  });
  get("form").onsubmit = (e) => {
    e.preventDefault();
    void load();
  };
  get("[data-reset]").onclick = () => set(defaults);
  if (!combination) {
    get("[data-alt]").onclick = () => {
      const row = data[0]!.trim().split(/[\s,]+/);
      set(search ? [data[0]!, row[0]!] : [row.reverse().join(" ")]);
    };
    get("[data-extra]").onclick = () => {
      const row = data[0]!.trim().split(/[\s,]+/);
      if (search) {
        let missing = 0;
        const used = new Set(row.map(Number));
        while (used.has(missing)) missing++;
        set([data[0]!, String(missing)]);
      } else {
        for (let i = row.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [row[i], row[j]] = [row[j]!, row[i]!];
        }
        set([row.join(" ")]);
      }
    };
  }
  set(data);
}
