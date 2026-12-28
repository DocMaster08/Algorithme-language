import { programRequest } from "../../../trace-example.js";
import { snippet } from "../../reader/check.js";
import type { Question, Replay } from "../../reader/model.js";

// Use the existing scalar player on short authored examples only. A full
// Euler trace, large files and arrays don't fit its scalar snapshots.
const small = new Set([
  1, 3, 21, 22, 23, 25, 26, 27, 29, 31, 32, 33, 34, 35, 36, 37, 39, 41, 43, 44,
  45, 46, 47, 48, 49, 51, 52, 53, 54, 55, 56, 57, 58, 60, 62, 63, 64, 65,
]);
export function correction(no: number, q: Question): Replay | undefined {
  if (!q.practice || !small.has(no)) return;
  const input = q.practice.tests[0]![0].split("\n");
  return {
    kind: "replay",
    edition: "school",
    input,
    source: snippet(q, q.answer[0]!).source,
    caption: [
      "Follow the correction with input " + input.join(" · "),
      "Suivre la correction pour l’entrée " + input.join(" · "),
    ],
  };
}

export function correctionRequest(q: Question) {
  if (!q.practice) return;
  return programRequest(
    snippet(q, q.answer[0]!).source,
    q.practice.tests[0]![0],
    true,
  );
}

// Exercise 61's fixed thresholds require thousands of iterations even for n=2.
// Keep the original available separately. Never use this illustration in grading.
export function shortEuler(q: Question) {
  const full = correctionRequest(q)!;
  return {
    ...full,
    input: "2",
    source: full.source.replace(
      /Abs\(v-p\)<=0\.00000(?:01|10)/,
      "Abs(v-p)<=0.01",
    ),
  };
}
