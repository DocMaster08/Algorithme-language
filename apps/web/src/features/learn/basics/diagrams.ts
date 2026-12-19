import type { Scene } from "./mission.js";
import { t } from "../journal.js";

export function diagram(
  { tiles, sheet, ruler }: Scene,
  interactive: boolean,
  mistake?: number,
) {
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
    const { items, cursor, marked, name } = tiles;
    return `<div class="tile-panel"><b>${name}</b><div class="data-tape">${items.map((v, i) => item(i, `${tiles.hideIndices ? "" : `<small>${cursor === i ? "▼ " : ""}${i}</small>`}<strong>${v}</strong>`, cursor === i || !!marked?.includes(i))).join("")}</div>
  ${cursor === items.length ? `<span class="at-end">→ ${t("End of file", "Fin de fichier")}</span>` : ""}</div>`;
  }
  if (sheet)
    return `<div class="record-sheet"><b>${sheet.title}</b>${sheet.fields.map(([k, v], i) => item(i, `<span>${k}</span><strong>${v}</strong>`, sheet.active === i)).join("")}</div>`;
  return "";
}
