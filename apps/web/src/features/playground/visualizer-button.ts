import { t } from "../learn/journal.js";
export const icon = (path: string) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
export const logo = icon(
  "M8 3H4v4M16 3h4v4M4 17v4h4M20 17v4h-4M2 12h6l2-4 4 8 2-4h6",
);
export function labelVisualizer(button: HTMLButtonElement) {
  button.innerHTML = logo + "<span>" + t("Visualize", "Visualiser") + "</span>";
  button.title = t("Open Algo X-Ray", "Ouvrir Algo X-Ray");
}
