import { plot } from "./bac/charts.js";
import type { Scene } from "./mission.js";
import { t } from "../journal.js";

export function diagram(
  { tiles, sheet, ruler, stack, chart, triangle }: Scene,
  interactive: boolean,
  mistake?: number,
) {
  if (chart) return plot(chart);
  if (stack)
    return `<div class="call-stack">${stack.map((s, i) => `<span style="--i:${i}">${s}</span>`).join("")}</div>`;
  if (triangle)
    return `<div class="pascal">${[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], triangle.row].map((row, i) => `<div>${row.map((x, j) => `<span class="${!triangle.active ? "" : i === 4 && [triangle.active - 1, triangle.active].includes(j) ? "parent" : i === 5 && j === triangle.active ? "active" : ""}">${x}</span>`).join("")}</div>`).join("")}</div>`;
  if (ruler) {
    const [a, b, group] = ruler;
    return `<div class="ribbons">${[a, b].map((n) => `<div><b>${n}</b><div>${Array.from({ length: n }, (_, i) => `<i class="${group && Math.floor(i / group) % 2 ? "alternate" : ""}"></i>`).join("")}</div></div>`).join("")}</div>`;
  }
  function item(i: number, body: string, active: boolean) {
    const cls = `class="diagram-item ${active ? "selected" : ""} ${mistake === i ? "miss" : ""}"`;
    return interactive
      ? `<button type="button" data-pick="${i}" ${cls}>${body}</button>`
      : `<div ${cls}>${body}</div>`;
  }
  if (tiles) {
    const { items, cursor, marked, name, columns } = tiles;
    if (columns)
      return `<div class="bac-grid" style="--cols:${columns}">${items.map((v, i) => item(i, `<small>${Math.floor(i / columns)},${i % columns}</small><strong>${v}</strong>`, !!marked?.includes(i))).join("")}</div>`;
    return `<div class="tile-panel"><b>${name}</b><div class="data-tape">${items.map((v, i) => item(i, `${tiles.hideIndices ? "" : `<small>${cursor === i ? "▼ " : ""}${i}</small>`}<strong>${v}</strong>`, cursor === i || !!marked?.includes(i))).join("")}</div>
  ${cursor === items.length ? `<span class="at-end">→ ${t("End of file", "Fin de fichier")}</span>` : ""}</div>`;
  }
  if (sheet)
    return `<div class="record-sheet"><b>${sheet.title}</b>${sheet.fields.map(([k, v], i) => item(i, `<span>${k}</span><strong>${v}</strong>`, sheet.active === i)).join("")}</div>`;
  return "";
}
