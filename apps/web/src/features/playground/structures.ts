import type { DebugPoint } from "../../execution/protocol.js";
import { drawHeap } from "./heap.js";
import { views, type View } from "./heap-model.js";
import type { DebugFrame } from "@algo/core";
import { t } from "../learn/journal.js";
import {
  focusKey,
  follow,
  structures,
  fields,
  matrix,
  vector,
  slot,
  type Structure,
  type axis,
} from "./structure-model.js";

type Slot = ReturnType<typeof slot>;
type Axis = ReturnType<typeof axis>;
const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  style: string,
  value = "",
) => {
  const node = document.createElement(tag);
  node.className = style;
  node.textContent = value;
  return node;
};
function button(className: string, title: string, label: string) {
  const node = el("button", className, label);
  node.type = "button";
  node.title = title;
  node.setAttribute("aria-label", title);
  return node;
}
function address(s: Structure, c: Slot) {
  if (s.shape.kind === "record") {
    const field = s.shape.fields.find((f) => f.key === c.key);
    return s.root.name + "." + (field?.name ?? c.key);
  }
  return s.root.name + "[" + c.key + "]";
}
function caption(s: Structure, c: Slot) {
  const activity =
    c.access === "both"
      ? t("Read and written", "Lu et écrit")
      : c.access === "write"
        ? t("Written", "Écrit")
        : c.access === "read"
          ? t("Read", "Lu")
          : c.changed
            ? t("Changed", "Modifié")
            : "";
  const value = c.cell?.shape
    ? c.cell.type
    : c.cell?.state === "released"
      ? c.value + t(" · released", " · libéré")
      : c.value === "?"
        ? t("Not recorded", "Non enregistré")
        : c.value === "—"
          ? t("Unset", "Non initialisé")
          : c.value;
  return [
    activity,
    address(s, c),
    c.changed && !c.cell?.shape ? c.old + " → " + value : value,
  ]
    .filter(Boolean)
    .join(" · ");
}
function summary(s: Structure) {
  const shape = s.shape;
  if (shape.kind === "record")
    return (
      s.root.type +
      " · " +
      shape.size +
      "/" +
      shape.fieldCount +
      " " +
      t("fields", "champs")
    );
  return (
    (shape.bounds.length === 1
      ? t("Array", "Tableau")
      : t("Matrix", "Matrice")) +
    " · " +
    shape.bounds.map(([lo, hi]) => lo + "…" + hi).join(" × ") +
    " · " +
    shape.element
  );
}

export function mountStructures(dialog: HTMLDialogElement) {
  const program = dialog.querySelector<HTMLElement>(".xr-program")!;
  const toggle = button("xs-switch", "", "");
  const panel = el("section", "xs-panel");
  panel.id = "xs-panel";
  panel.setAttribute(
    "aria-label",
    t("Data structures", "Structures de données"),
  );
  toggle.setAttribute("aria-controls", panel.id);
  program.querySelector(".xr-pane-head")!.append(toggle);
  program.append(panel);
  const head = el("div", "xs-head");
  const select = el("select", "xs-select");
  select.setAttribute(
    "aria-label",
    t("Structure to inspect", "Structure à examiner"),
  );
  const info = el("span", "xs-info"),
    pages = el("div", "xs-pages");
  const body = el("div", "xs-body");
  const detail = el("div", "xs-detail");
  detail.tabIndex = 0;
  const compact = window.matchMedia("(max-width:710px)");
  const fold = button(
    "xs-fold",
    t("Hide structures", "Masquer les structures"),
    "−",
  );
  head.append(select, info, pages, fold);
  panel.append(head, body, detail);
  let big = false,
    hidden = false;
  let list: Structure[] = [],
    pin: string | undefined;
  let point: DebugPoint, previous: DebugPoint | undefined;
  let options: View[] = [];
  let lens: View | undefined;
  let selected: Structure | undefined;
  let frameId: number | undefined;
  let horizontal: bigint | undefined, vertical: bigint | undefined;
  function layout() {
    const exists = !!selected || !!lens;
    const full = exists && big;
    const shown = exists && (full || (!compact.matches && !hidden));
    toggle.hidden = !exists;
    panel.hidden = !shown;
    program.classList.toggle("xs-split", shown && !full);
    program.classList.toggle("xs-full", full);
    toggle.textContent = full ? "Code" : "Structures";
    toggle.title = full
      ? t("Show code", "Afficher le code")
      : t("Inspect structures", "Examiner les structures");
    toggle.setAttribute("aria-label", toggle.title);
    toggle.setAttribute("aria-expanded", String(shown));
    if (shown) reveal();
  }
  toggle.onclick = () => {
    big = !big;
    hidden = false;
    layout();
  };
  fold.onclick = () => {
    big = false;
    hidden = true;
    layout();
    toggle.focus();
  };
  compact.onchange = layout;
  layout();
  function reveal() {
    const item = body.querySelector<HTMLElement>(".xs-current");
    if (!item || !body.clientWidth) return;
    const table = item.closest("table");
    if (table) {
      const r = (item.closest("tr") as HTMLTableRowElement).rowIndex;
      const col = (item.closest("td") as HTMLTableCellElement).cellIndex;
      Array.from(table.rows).forEach((row, i) =>
        Array.from(row.cells).forEach((c, k) =>
          c.classList.toggle(
            c.tagName === "TH" ? "xs-axis" : "xs-axis-cell",
            i === r || k === col,
          ),
        ),
      );
    }
    const rect = item.getBoundingClientRect(),
      bounds = body.getBoundingClientRect();
    if (
      rect.left < bounds.left + (table ? 42 : 6) ||
      rect.right > bounds.right - 6
    )
      body.scrollLeft +=
        rect.left - bounds.left - (bounds.width - rect.width) / 2;
    if (
      rect.top < bounds.top + (table ? 24 : 6) ||
      rect.bottom > bounds.bottom - 6
    )
      body.scrollTop +=
        rect.top - bounds.top - (bounds.height - rect.height) / 2;
  }
  function pagination(
    axis: Axis,
    axisName: "indices" | "rows" | "columns",
    move: (p: bigint) => void,
  ) {
    if (axis.pages <= 1n) return;
    const dimension =
      axisName === "rows"
        ? t("rows", "lignes")
        : axisName === "columns"
          ? t("columns", "colonnes")
          : "indices";
    const prev = button(
      "xs-prev",
      t("Previous ", "Précédent · ") + dimension,
      "‹",
    );
    const next = button("xs-next", t("Next ", "Suivant · ") + dimension, "›");
    const index = el(
      "span",
      "xs-page",
      String(axis.current + 1n) + "/" + axis.pages,
    );
    prev.disabled = axis.current === 0n;
    next.disabled = axis.current + 1n === axis.pages;
    const travel = (n: bigint, dir: string) => {
      move(n);
      body.scrollTop = body.scrollLeft = 0;
      paint();
      const group = pages.querySelector<HTMLElement>(
        '[data-axis="' + axisName + '"]',
      )!;
      (
        group.querySelector<HTMLButtonElement>("." + dir + ":enabled") ??
        group.querySelector<HTMLButtonElement>("button:enabled")
      )?.focus({ preventScroll: true });
    };
    prev.onclick = () => travel(axis.current - 1n, "xs-prev");
    next.onclick = () => travel(axis.current + 1n, "xs-next");
    const group = el("div", "xs-pager");
    group.dataset.axis = axisName;
    group.append(prev, index, next);
    pages.append(group);
  }
  function tile(s: Structure, c: Slot, current: string | undefined) {
    const nested = c.cell?.shape;
    const inner =
      nested?.kind === "record"
        ? list.find((item) => item.root === c.cell)
        : undefined;
    const preview = inner
      ? fields(inner).find((f) => f.item.cell && !f.item.cell.shape)?.item.value
      : undefined;
    const label =
      caption(s, c) +
      (preview ? " · " + preview : "") +
      (nested ? t(" · Open", " · Ouvrir") : "");
    const node = button("xs-tile", label, "");
    node.dataset.key = c.key;
    node.classList.toggle("xs-nested", !!nested);
    if (c.access) node.dataset.access = c.access;
    node.classList.toggle("xs-updated", c.changed);
    node.classList.toggle("xs-blank", !c.cell);
    node.classList.toggle("xs-current", current === c.key);
    node.append(
      el("span", "xs-index", c.key),
      el("strong", "xs-value", preview ?? (nested ? c.cell!.type : c.value)),
    );
    const inspect = () => {
      body.querySelector(".xs-current")?.classList.remove("xs-current");
      node.classList.add("xs-current");
      body
        .querySelector<HTMLButtonElement>(".xs-tile[tabindex='0']")
        ?.setAttribute("tabindex", "-1");
      node.tabIndex = 0;
      detail.textContent = label;
      reveal();
    };
    node.onclick = () => {
      if (!nested) {
        inspect();
        return;
      }
      pin = c.cell!.name;
      choose();
      select.focus({ preventScroll: true });
    };
    node.onfocus = inspect;
    return node;
  }
  function paint() {
    const s = selected;
    if (!s) return;
    const focus = focusKey(s);
    const previousKey = body.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.key
      : undefined;
    info.textContent = info.title = summary(s);
    detail.scrollTop = 0;
    const active = [...s.entries.keys()]
      .map((k) => slot(s, k))
      .filter((c) => c.access || c.changed);
    detail.textContent = active.length
      ? active
          .slice(0, 4)
          .map((c) => caption(s, c))
          .join("   ·   ") + (active.length > 4 ? " …" : "")
      : t(
          "Select a cell to inspect its value.",
          "Sélectionne une case pour voir sa valeur.",
        );
    pages.replaceChildren();
    body.replaceChildren();
    const line = vector(s, horizontal);
    if (line) {
      pagination(line.indices, "indices", (p) => (horizontal = p));
      const strip = el("div", "xs-vector");
      for (const c of line.cells) strip.append(tile(s, c, focus));
      if (!line.cells.length)
        strip.textContent = t("Empty array", "Tableau vide");
      body.append(strip);
    }
    const grid = matrix(s, vertical, horizontal);
    if (grid) {
      pagination(grid.rows, "rows", (p) => (vertical = p));
      pagination(grid.columns, "columns", (p) => (horizontal = p));
      const table = el("table", "xs-matrix");
      // Fixed table layout needs an explicit minimum. Intrinsic sizing on
      // percentage-width cells can make the browser allocate enormous columns.
      table.style.minWidth = 2.7 + grid.columns.values.length * 3.2 + "rem";
      table.setAttribute("aria-label", t("Matrix ", "Matrice ") + s.root.name);
      const top = table.createTHead().insertRow();
      top.append(el("th", "xs-corner", "↘"));
      for (const col of grid.columns.values) {
        const th = el("th", "", col);
        th.scope = "col";
        top.append(th);
      }
      const rows = table.createTBody();
      grid.cells.forEach((line, i) => {
        const tr = rows.insertRow();
        const th = el("th", "", grid.rows.values[i]!);
        th.scope = "row";
        tr.append(th);
        for (const c of line) tr.insertCell().append(tile(s, c, focus));
      });
      body.append(table);
    }
    if (s.shape.kind === "record") {
      const record = el("div", "xs-fields");
      for (const field of fields(s)) {
        const card = tile(s, field.item, focus);
        card.querySelector(".xs-index")!.textContent = field.name;
        card
          .querySelector(".xs-index")!
          .append(el("small", "xs-type", field.type));
        record.append(card);
      }
      if (s.shape.fields.length < s.shape.fieldCount)
        record.append(
          el(
            "span",
            "xs-note",
            t("Some fields are omitted.", "Certains champs sont omis."),
          ),
        );
      body.append(record);
    }
    const tiles = Array.from(
      body.querySelectorAll<HTMLButtonElement>(".xs-tile"),
    );
    if (horizontal !== undefined || vertical !== undefined) {
      const shown = active.filter((c) =>
        tiles.some((tile) => tile.dataset.key === c.key),
      );
      detail.textContent = shown.length
        ? shown
            .slice(0, 4)
            .map((c) => caption(s, c))
            .join("   ·   ")
        : t(
            "Select a cell on this page.",
            "Sélectionne une case de cette page.",
          );
    }
    const entry =
      tiles.find((n) => n.classList.contains("xs-current")) ?? tiles[0];
    for (const tile of tiles) tile.tabIndex = tile === entry ? 0 : -1;
    const refocus =
      previousKey !== undefined
        ? tiles.find((n) => n.dataset.key === previousKey)
        : undefined;
    body.onkeydown = (event) => {
      if (
        !(event.target instanceof HTMLButtonElement) ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const current = tiles.indexOf(event.target);
      const stride = grid?.columns.values.length ?? 1;
      const next = (
        {
          ArrowRight: current + 1,
          ArrowLeft: current - 1,
          ArrowUp: current - stride,
          ArrowDown: current + stride,
          Home: 0,
          End: tiles.length - 1,
        } as Record<string, number>
      )[event.key];
      if (next === undefined) return;
      event.stopPropagation();
      event.preventDefault();
      tiles[next]?.focus({ preventScroll: true });
    };
    if (previousKey !== undefined)
      (refocus ?? select).focus({ preventScroll: true });
    layout();
  }
  function choose() {
    info.classList.remove("xh-alert");
    const autoStructure = follow(list);
    const autoLens =
      options[0]?.kind === "memory" &&
      autoStructure?.shape.kind === "array" &&
      autoStructure.root.access
        ? undefined
        : options[0];
    lens = pin ? options.find((v) => v.key === pin) : autoLens;
    selected = lens ? undefined : follow(list, pin);
    horizontal = vertical = undefined;
    if (!selected && !lens) {
      layout();
      return;
    }
    select.replaceChildren(
      new Option("Auto · " + (autoLens?.label ?? autoStructure!.root.name), ""),
      ...options.map((v) => new Option(v.label, v.key)),
      ...list.map((s) => new Option(s.root.name, s.root.name)),
    );
    select.value = pin ?? "";
    if (lens) {
      pages.replaceChildren();
      drawHeap(body, info, detail, point, previous?.heap, lens, reveal);
      layout();
    } else paint();
  }
  select.onchange = () => {
    pin = select.value || undefined;
    choose();
  };
  return {
    draw(
      frame: DebugFrame,
      before: DebugFrame | undefined,
      current: DebugPoint,
      prior?: DebugPoint,
    ) {
      point = current;
      previous = prior;
      options = point.heap ? views(point.heap) : [];
      list = structures(frame, before);
      if (
        !options.some((v) => v.key === pin) &&
        (frameId !== frame.id || !list.some((s) => s.root.name === pin))
      )
        pin = undefined;
      frameId = frame.id;
      choose();
    },
    dispose() {
      compact.onchange = null;
    },
  };
}
