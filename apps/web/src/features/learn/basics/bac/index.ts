import { revision, advancedFiles } from "./review.js";
import { advancedSorts } from "./sorts.js";
import { recursion } from "./recursion.js";
import { recurrences } from "./recurrences.js";
import { numberMethods } from "./arithmetic.js";
import { approximation } from "./approximation.js";
import type { Text } from "../../course.js";
import type { ProjectId } from "../projects.js";

export const units = {
  ...revision,
  ...advancedFiles,
  ...advancedSorts,
  ...recursion,
  ...recurrences,
  ...numberMethods,
  ...approximation,
};
export type BacId = keyof typeof units;
function part<P extends ProjectId>(
  title: Text,
  activities: Partial<typeof units>,
  project: P,
  icons: string[],
) {
  return { title, ids: Object.keys(activities) as BacId[], project, icons };
}
export const parts = [
  part(["Applied review", "Révision appliquée"], revision, "diagonalSums", [
    "Σ",
    "x³",
    "M",
    "[ ]",
    "mg",
  ]),
  part(
    ["Text and binary files", "Fichiers texte et binaires"],
    advancedFiles,
    "honours",
    ["txt", "dat"],
  ),
  part(
    ["Sorting algorithms", "Algorithmes de tri"],
    advancedSorts,
    "insertMark",
    ["n−i", "v", "p", "V"],
  ),
  part(["Recursion", "Récursivité"], recursion, "recursiveSum", [
    "↩",
    "Σ",
    "xⁿ",
    "F",
    "↔",
  ]),
  part(["Recurrences", "Algorithmes récurrents"], recurrences, "fiboTerm", [
    "s",
    "01",
    "△",
    "F",
    "φ",
  ]),
  part(
    ["Arithmetic algorithms", "Algorithmes arithmétiques"],
    numberMethods,
    "toBinary",
    ["−", "×", "Σ", "C", "%", "16", "2"],
  ),
  part(
    ["Approximation algorithms", "Algorithmes d’approximation"],
    approximation,
    "areaEstimate",
    ["x", "sin", "π", "eˣ", "▥", "Δ", "S"],
  ),
];
export const bacReadings = Object.fromEntries(
  Object.entries(units).map(([key, unit]) => [key, unit.reading]),
) as Record<BacId, (typeof units)[BacId]["reading"]>;
