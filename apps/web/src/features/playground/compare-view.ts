import { listingSource } from "./trace-request.js";
import { t, journal } from "../learn/journal.js";
import { describeRunFailure } from "../../editor/text.js";
import type { RunRequest } from "../../execution/protocol.js";
import {
  trace,
  compare,
  values,
  visits,
  type Visit,
  type Trial,
} from "./comparison.js";
import "./compare.css";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = "",
  css = "",
) {
  const n = document.createElement(tag);
  n.textContent = text;
  n.className = css;
  return n;
}
function button(title: string, action: () => void, css = "") {
  const b = el("button", title, css);
  b.type = "button";
  b.onclick = action;
  return b;
}
const originals = () => [
  t("Original", "Original"),
  t("Experiment", "Expérience"),
];
function report(run: Trial) {
  const result = run.result;
  if (typeof result === "string")
    return t("Recording limit reached", "Limite d’enregistrement atteinte");
  if (result.kind !== "done")
    return describeRunFailure(result, journal.language);
  return t("Finished", "Terminé");
}
function describe(visit: Visit | undefined, lines: string[]) {
  if (!visit) return t("No matching step", "Aucune étape correspondante");
  const { index, line, repeat } = visit;
  const action = visit.point.explanation?.action;
  let label =
    t("Step ", "Étape ") + (index + 1) + t(" · Line ", " · Ligne ") + line;
  if (action && "enter" in action)
    label += action.enter
      ? t(" · Enter", " · Entrée")
      : t(" · Exit", " · Sortie");
  if (action?.kind === "if") label += action.answer ? " · Vrai" : " · Faux";
  if (repeat !== undefined)
    label +=
      t(
        " · Same visible state as step ",
        " · Même état visible qu’à l’étape ",
      ) +
      (repeat + 1);
  return label + "\n" + (lines[line - 1]?.trim() ?? "");
}
function results(
  area: HTMLElement,
  trials: [Trial, Trial],
  sources: string[],
  start: number,
) {
  const lines = sources.map((s) => s.split("\n"));
  const names = originals();
  const pair = el("div", "", "xi-pair");
  const code: HTMLElement[] = [];
  const selects: HTMLSelectElement[] = [];
  trials.forEach((run, i) => {
    const side = el("section", "", "xi-side");
    side.append(el("h3", names[i]));
    const message = el(
      "p",
      report(run) + " · " + run.history.moments.length + t(" steps", " étapes"),
    );
    if (typeof run.result === "string" || run.result.kind !== "done")
      message.className = "xi-error";
    const select = el("select");
    select.setAttribute(
      "aria-label",
      names[i] + t(" · Line to follow", " · Ligne à suivre"),
    );
    const counts = new Map<number, number>();
    for (const v of visits(run)) {
      if (v.point.explanation || v.point.executedLine)
        counts.set(v.line, (counts.get(v.line) ?? 0) + 1);
    }
    for (const [n, count] of [...counts].sort(([a], [b]) => a - b)) {
      select.add(
        new Option(
          n +
            " × " +
            count +
            " · " +
            (lines[i]![n - 1]?.trim().slice(0, 65) ?? ""),
          String(n),
        ),
      );
    }
    const loop = visits(run).find(
      (v) => v.point.explanation && "enter" in v.point.explanation.action,
    );
    if (loop) select.value = String(loop.line);
    selects.push(select);
    const instruction = el("pre", "", "xi-instruction");
    instruction.tabIndex = 0;
    code.push(instruction);
    const summary = el("div", "", "xi-result");
    const returned = run.history.current?.result;
    const output = el(
      "pre",
      (run.output || "—") + (returned === undefined ? "" : "\n↳ " + returned),
    );
    output.tabIndex = 0;
    summary.append(el("strong", t("Final output", "Sortie finale")), output);
    side.append(message, summary, select, instruction);
    pair.append(side);
  });
  const nav = el("div", "", "xi-nav");
  const range = el("input");
  range.type = "range";
  range.min = "0";
  range.setAttribute(
    "aria-label",
    t("Comparison step", "Étape de comparaison"),
  );
  const status = el("span", "", "xi-status");
  status.tabIndex = -1;
  status.setAttribute("role", "status");
  const grid = el("div", "", "xi-table");
  grid.tabIndex = 0;
  grid.role = "region";
  grid.ariaLabel = t("Compared values", "Valeurs comparées");
  const mode = el("select");
  mode.setAttribute("aria-label", t("Compare by", "Comparer par"));
  mode.add(new Option(t("By step", "Par étape"), "step"));
  mode.add(new Option(t("By line visit", "Par passage"), "line"));
  mode.options[1]!.disabled = selects.some((s) => !s.options.length);
  let rows = compare(...trials);
  const first = button(t("First difference", "Premier écart"), () =>
    move(rows.first),
  );
  const prev = button("←", () => move(range.valueAsNumber - 1)),
    next = button("→", () => move(range.valueAsNumber + 1));
  prev.setAttribute("aria-label", t("Previous pair", "Paire précédente"));
  next.setAttribute("aria-label", t("Next pair", "Paire suivante"));
  const count = el("span");
  function move(index: number) {
    const i = Math.max(0, Math.min(rows.count - 1, index));
    range.value = String(i);
    count.textContent = (rows.count ? i + 1 : 0) + " / " + rows.count;
    range.setAttribute("aria-valuetext", count.textContent);
    const focused = document.activeElement;
    prev.disabled = !i;
    next.disabled = i + 1 >= rows.count;
    if (
      (focused === prev && prev.disabled) ||
      (focused === next && next.disabled)
    )
      range.focus({ preventScroll: true });
    const l = rows.a[i],
      r = rows.b[i];
    code[0]!.textContent = describe(l, lines[0]!);
    code[1]!.textContent = describe(r, lines[1]!);
    const left = values(l?.point),
      right = values(r?.point);
    const keys = [...new Set([...left.keys(), ...right.keys()])];
    const changed = (k: string) => left.get(k) !== right.get(k);
    keys.sort((a, b) => Number(changed(b)) - Number(changed(a)));
    const table = el("table");
    const title = table.createTHead().insertRow();
    for (const s of [t("Variable", "Variable"), ...names])
      title.append(el("th", s));
    const body = table.createTBody();
    const row = (name: string, a?: string, b?: string) => {
      const tr = body.insertRow();
      if (a !== b) tr.className = "xi-change";
      const label = el("th", name);
      label.scope = "row";
      if (a !== b)
        label.append(el("span", t(" (different)", " (différent)"), "xr-sr"));
      tr.append(label, el("td", a ?? "—"), el("td", b ?? "—"));
    };
    if (l?.point.result !== undefined || r?.point.result !== undefined)
      row(t("Return", "Retour"), l?.point.result, r?.point.result);
    const soFar = (trial: Trial, v?: Visit) =>
      v ? trial.output.slice(0, v.point.outputEnd) : undefined;
    if (l?.point.outputEnd || r?.point.outputEnd)
      row(
        t("Output so far", "Sortie à cette étape"),
        soFar(trials[0], l),
        soFar(trials[1], r),
      );
    for (const k of keys) row(k, left.get(k), right.get(k));
    if (!body.rows.length) row(t("No values yet", "Aucune valeur"));
    grid.replaceChildren(table);
    grid.scrollTop = 0;
    const partial = [l, r].some(
      (v) => v?.point.truncated || v?.point.heap?.partial,
    );
    status.textContent =
      t("Pair ", "Paire ") +
      count.textContent +
      " · " +
      (rows.first >= 0
        ? t("First difference at ", "Premier écart au rang ") + (rows.first + 1)
        : t(
            "No difference in the recorded pairs",
            "Aucun écart dans les paires enregistrées",
          )) +
      (partial ? t(" · Partial view", " · Vue partielle") : "");
  }
  function align() {
    const byLine = mode.value === "line";
    for (const s of selects) s.hidden = !byLine;
    rows = compare(
      ...trials,
      byLine
        ? [Number(selects[0]!.value), Number(selects[1]!.value)]
        : undefined,
    );
    first.disabled = rows.first < 0;
    range.max = String(Math.max(0, rows.count - 1));
    range.disabled = rows.count < 2;
    move(rows.first < 0 ? start : rows.first);
  }
  mode.onchange = align;
  for (const s of selects) s.onchange = align;
  range.oninput = () => move(range.valueAsNumber);
  nav.append(mode, first, status);
  const travel = el("div", "", "xi-travel");
  travel.append(prev, range, count, next);
  area.replaceChildren(nav, pair, travel, grid);
  align();
}

export function mountComparison(
  parent: HTMLDialogElement,
  request: RunRequest,
  repairDeclarations?: RunRequest["declarations"],
) {
  let tables = repairDeclarations;
  const dialog = el("dialog", "", "xi-dialog");
  dialog.setAttribute("aria-labelledby", "xi-title");
  const title = el("h2", t("What if?", "Et si ?"));
  title.id = "xi-title";
  const head = el("header");
  const close = button(t("Back to X-Ray", "Retour à X-Ray"), () =>
    dialog.close(),
  );
  const edit = button(t("Edit copy", "Modifier la copie"), editor);
  const run = button(t("Compare", "Comparer"), runBoth, "xi-primary");
  const cancel = button(t("Stop comparison", "Arrêter la comparaison"), editor);
  head.append(title, edit, run, cancel, close);
  const area = el("div", "", "xi-area");
  dialog.append(head, area);
  parent.after(dialog);
  let task: AbortController | undefined;
  let start = 0;
  const original = el("textarea"),
    variant = el("textarea"),
    input = el("textarea");
  original.value = variant.value = request.source;
  input.value = request.input;
  original.readOnly = true;
  original.spellcheck = variant.spellcheck = false;
  const copy = el("div", "", "xi-edit");
  const names = originals();
  for (const [i, box] of [original, variant].entries()) {
    const label = el("label", names[i]);
    box.setAttribute("aria-label", names[i] + t(" code", " · Code"));
    label.append(box);
    copy.append(label);
  }
  const inputs = el(
    "label",
    t("Experiment input", "Entrées de l’expérience"),
    "xi-input",
  );
  inputs.append(input);
  const help = el(
    "p",
    t(
      "Edit a copy. Both runs start at the beginning. Your draft and paused run stay unchanged.",
      "Modifie une copie. Les deux exécutions repartent du début. Ton code et l’exécution en pause restent intacts.",
    ) +
      (repairDeclarations
        ? t(
            " The repair starts with its own declaration tables. Reset restores the original tables.",
            "La correction utilise ses propres tableaux de déclaration. Réinitialiser rétablit les tableaux d’origine.",
          )
        : request.declarations
          ? t(
              " Both use the same declaration tables.",
              " Les deux utilisent les mêmes tableaux de déclaration.",
            )
          : "") +
      (request.driver
        ? t(
            " The provided caller stays fixed.",
            " Le programme appelant fourni reste identique.",
          )
        : "") +
      (request.routine
        ? t(
            " Routine arguments stay fixed.",
            " Les arguments du module restent identiques.",
          )
        : ""),
  );
  const reset = button(t("Reset copy", "Réinitialiser la copie"), () => {
    variant.value = request.source;
    tables = undefined;
    input.value = request.input;
    variant.focus();
  });
  const footer = el("div", "", "xi-foot");
  footer.append(inputs, reset);
  const issue = el("p", "", "xi-error");
  issue.setAttribute("role", "alert");
  function editor() {
    task?.abort();
    task = undefined;
    edit.hidden = cancel.hidden = true;
    run.hidden = false;
    area.className = "xi-area xi-editing";
    issue.hidden = true;
    area.replaceChildren(help, copy, footer, issue);
    if (dialog.open) variant.focus();
  }
  async function runBoth() {
    if (
      variant.value.length > 100000 ||
      variant.value.split("\n").length > 3000 ||
      input.value.length > 100000
    ) {
      issue.textContent = t(
        "Use up to 3,000 source lines and 100,000 characters per field.",
        "Limite de 3 000 lignes de code et de 100 000 caractères par champ.",
      );
      issue.hidden = false;
      return;
    }
    run.hidden = true;
    cancel.hidden = false;
    const current = new AbortController();
    task = current;
    const progress = el(
      "p",
      t("Recording both executions…", "Enregistrement des deux exécutions…"),
    );
    progress.setAttribute("role", "status");
    area.replaceChildren(progress);
    cancel.focus();
    const other = {
      ...request,
      source: variant.value,
      input: input.value,
      ...(tables ? { declarations: tables } : {}),
    };
    const trials = await Promise.all([
      trace(request, current.signal),
      trace(other, current.signal),
    ]);
    if (current.signal.aborted || !dialog.open) return;
    task = undefined;
    cancel.hidden = true;
    edit.hidden = false;
    area.className = "xi-area xi-results";
    results(
      area,
      trials,
      [listingSource(request), listingSource(other)],
      start,
    );
    area.querySelector<HTMLElement>(".xi-status")!.focus();
  }
  dialog.onclose = () => {
    task?.abort();
    task = undefined;
    area.replaceChildren();
    if (parent.open)
      parent.querySelector<HTMLButtonElement>(".xi-toggle")?.focus();
  };
  return {
    compareRepair(source: string) {
      start = 0;
      variant.value = source;
      editor();
      dialog.showModal();
      void runBoth();
    },
    open(index: number, line: number) {
      start = index;
      editor();
      dialog.showModal();
      variant.focus();
      const lines = variant.value.split("\n");
      const pos = lines
        .slice(0, line - 1)
        .reduce((n, s) => n + s.length + 1, 0);
      const y = Math.max(
        0,
        (line - 4) * parseFloat(getComputedStyle(variant).lineHeight),
      );
      variant.setSelectionRange(pos, pos + (lines[line - 1]?.length ?? 0));
      variant.scrollTop = original.scrollTop = y;
    },
    dispose() {
      task?.abort();
      dialog.remove();
    },
  };
}
