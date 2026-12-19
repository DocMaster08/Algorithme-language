import { revision, advancedFiles } from "./bac/review.js";
import { advancedSorts } from "./bac/sorts.js";
import { recursion } from "./bac/recursion.js";
import { recurrences } from "./bac/recurrences.js";
import { numberMethods } from "./bac/arithmetic.js";
import { approximation } from "./bac/approximation.js";
import type { Text } from "../course.js";
import type { ProjectId } from "./projects.js";

import { foundations, modules } from "./fac/foundations.js";
import { strings, records } from "./fac/data.js";
import { calls } from "./fac/recursion.js";
import { lists, buffers } from "./fac/links.js";

export const units = {
  ...foundations,
  ...modules,
  ...strings,
  ...records,
  ...calls,
  ...lists,
  ...buffers,
  ...revision,
  ...advancedFiles,
  ...advancedSorts,
  ...recursion,
  ...recurrences,
  ...numberMethods,
  ...approximation,
};
export type UnitId = keyof typeof units;
function part<P extends ProjectId>(
  title: Text,
  activities: Partial<typeof units>,
  project: P,
  icons: string[],
) {
  return { title, ids: Object.keys(activities) as UnitId[], project, icons };
}
const bac = [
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
const fac = [
  part(
    ["From declarations to matrices", "Des déclarations aux matrices"],
    foundations,
    "facMarks",
    ["V2", "÷", "Si", "↻", "−", "[i]", "D", "▦", "♝"],
  ),
  part(
    ["Procedures and functions", "Procédures et fonctions"],
    modules,
    "facPpcm",
    ["ƒ", "Var", "⇄", "Σ", "%"],
  ),
  part(
    ["Characters and strings", "Caractères et chaînes"],
    strings,
    "facMirror",
    ["A", "Y", "[1]", "+"],
  ),
  part(["Structured data", "Les structures"], records, "facPay", [
    "·",
    "i²",
    "[ ]",
  ]),
  part(["Recursive algorithms", "Les algorithmes récursifs"], calls, "facFib", [
    "n!",
    "F",
    "↔",
    "△",
  ]),
  part(
    ["Pointers and linked lists", "Pointeurs et listes chaînées"],
    lists,
    "facLength",
    ["^", "→", "+", "?", "−"],
  ),
  part(["Stacks and queues", "Piles et files"], buffers, "facPrint", [
    "↑",
    "⇥",
    "[i]",
  ]),
];
export const parts = [
  ...bac.map((p, i) => ({ ...p, track: "bac" as const, part: i + 1 })),
  ...fac.map((p, i) => ({ ...p, track: "fac" as const, part: i + 1 })),
];
export const unitReadings = Object.fromEntries(
  Object.entries(units).map(([key, unit]) => [key, unit.reading]),
) as Record<UnitId, (typeof units)[UnitId]["reading"]>;
