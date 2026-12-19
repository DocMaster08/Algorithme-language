import { t } from "../../journal.js";
import { functions, integrate, type Chart } from "./numerics.js";

const captions = {
  quadratic: "y = x² − 3x + 4",
  cosine: "y = cos(x)",
  sine: "y = 1 − sin(x)",
  metal: "S(x) = x + (√3 − 4)x²/2",
  area: "y = 1/(1+x²)",
};
export function plot({ curve, x, strips, trapezoids }: Chart) {
  const f = functions[curve];
  const min = curve === "quadratic" ? 1 : 0;
  const max =
    curve === "quadratic"
      ? 2.5
      : curve === "metal"
        ? 0.5
        : curve === "area"
          ? 2
          : 1;
  const top = curve === "metal" ? 0.24 : curve === "quadratic" ? 3 : 1.1;
  const X = (v: number) => 42 + (350 * (v - min)) / (max - min);
  const Y = (v: number) => 180 - (158 * (v - min)) / (top - min);
  const point = (u: number, v: number) =>
    X(u).toFixed(2) + "," + Y(v).toFixed(2);
  const line = Array.from({ length: 101 }, (_, i) => {
    const u = min + ((max - min) * i) / 100;
    return point(u, f(u));
  }).join(" ");
  const fixed = curve !== "metal" && curve !== "area";
  const fill = strips
    ? Array.from({ length: strips }, (_, i) => {
        const a = (2 * i) / strips,
          b = (2 * (i + 1)) / strips;
        return `<polygon points="${point(a, 0)} ${point(a, f(a))} ${point(b, trapezoids ? f(b) : f(a))} ${point(b, 0)}" fill="#eeb745" fill-opacity=".36" stroke="#a76909"/>`;
      }).join("")
    : "";
  const alt =
    captions[curve] +
    (fixed
      ? t(" and the dashed line y = x", " et la droite en pointillés y = x")
      : "");
  return `<figure class="bac-plot"><figcaption>${alt}</figcaption>
 <svg viewBox="0 0 422 213" role="img" aria-label="${alt}">
 ${Array.from({ length: 6 }, (_, i) => {
   const u = min + (i * (max - min)) / 5,
     v = min + (i * (top - min)) / 5;
   return `<path d="M${X(u)} 22 V180 M42 ${Y(v)} H392" stroke="#d9e3dd"/><text x="${X(u)}" y="201" text-anchor="middle">${+u.toFixed(2)}</text><text x="36" y="${Y(v) + 5}" text-anchor="end">${+v.toFixed(2)}</text>`;
 }).join("")}
 ${fill}
 ${fixed ? `<polyline points="${point(min, min)} ${point(max, max)}" stroke="#997437" stroke-dasharray="6 4" stroke-width="2"/>` : ""}
 <polyline points="${line}" fill="none" stroke="#00665e" stroke-width="3" stroke-linejoin="round"/>
 ${x === undefined ? "" : `<circle cx="${X(x)}" cy="${Y(f(x))}" r="6" fill="#c25b17"/>`}
 </svg></figure>`;
}

export function mountStrips(root: HTMLElement) {
  const input = root.querySelector<HTMLInputElement>("#strips");
  if (!input) return;
  const render = () => {
    const n = input.valueAsNumber;
    root.querySelector("output.strip-count")!.textContent = String(n);
    root.querySelector(".strip-plots")!.innerHTML = [false, true]
      .map(
        (trapezoids) =>
          `<div><strong>${trapezoids ? t("Trapezoids", "Trapèzes") : t("Left rectangles", "Rectangles à gauche")} · ${integrate(n, trapezoids).toFixed(5)}</strong>${plot({ curve: "area", strips: n, trapezoids })}</div>`,
      )
      .join("");
  };
  input.oninput = render;
  render();
}
