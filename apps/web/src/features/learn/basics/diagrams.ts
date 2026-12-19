import { plot } from "./bac/charts.js";
import type { Scene } from "./mission.js";
import { t } from "../journal.js";

export function diagram(
  { tiles, sheet, ruler, stack, chart, triangle, pegs, links }: Scene,
  interactive: boolean,
  mistake?: number,
) {
  if (pegs)
    return `<div class="towers">${pegs.map((discs, i) => `<div><div class="peg">${discs.map((n) => `<b class="disc-${n}" style="--disc:${n}">${n}</b>`).join("")}</div><strong>${"ABC"[i]}</strong></div>`).join("")}</div>`;
  if (links)
    return `<div class="node-chain">${links.map((n) => `<div><small>${n.label}</small><b>${n.value}</b></div><span>→</span>`).join("")}<em>Nil</em></div>`;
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
    const { items, cursor, marked, name, columns, first = 0 } = tiles;
    if (columns && tiles.hideIndices) {
      return `<div class="chessboard">${items.map((v, i) => item(i, `<span class="sr-only">${1 + Math.floor(i / columns)},${1 + (i % columns)} · </span>${v}`, !!marked?.includes(i))).join("")}</div>`;
    }
    if (columns)
      return `<div class="bac-grid" style="--cols:${columns}">${items.map((v, i) => item(i, `<small>${Math.floor(i / columns) + first},${(i % columns) + first}</small><strong>${v}</strong>`, !!marked?.includes(i))).join("")}</div>`;
    return `<div class="tile-panel"><b>${name}</b><div class="data-tape${first && items.length > 6 ? " long-word" : ""}">${items.map((v, i) => item(i, `${tiles.hideIndices ? "" : `<small>${cursor === i ? "▼ " : ""}${i + first}</small>`}<strong>${v}</strong>`, cursor === i || !!marked?.includes(i))).join("")}</div>
  ${cursor === items.length ? `<span class="at-end">→ ${t("End of file", "Fin de fichier")}</span>` : ""}</div>`;
  }
  if (sheet)
    return `<div class="record-sheet"><b>${sheet.title}</b>${sheet.fields.map(([k, v], i) => item(i, `<span>${k}</span><strong>${v}</strong>`, sheet.active === i)).join("")}</div>`;
  return "";
}
