import {
  section,
  fields,
  type Page,
  type Block,
  type Question,
} from "../../model.js";
import { task, type Tests } from "../../application-kit.js";
import type { Text } from "../../../../course.js";
import type { FacId } from "../index.js";
import type { Criterion } from "@algo/grading";
export { code, table, same, note, flow, choose } from "../../model.js";
export { program, lines } from "../../application-kit.js";
export {
  loop,
  input,
  record,
  array,
  matrix,
  procedure,
  routine,
  recurse,
  recursiveProc,
  feature,
  branch,
  multiplication,
  byReference,
  some,
  linked,
  double,
  stack,
  iterative,
} from "@algo/grading";
export type { Text, Tests };
export const walk = (
  caption: Text,
  labels: Text[],
  ...steps: import("../../model.js").Walk["steps"]
): Block => ({ kind: "walk", caption, labels, steps });
export type Course = Record<FacId, Page>;
export const series = (n: number, start = 1) =>
  Array.from({ length: n }, (_, i) => i + start);
export const grade = (
  en: string,
  fr: string,
  pass: Criterion["pass"],
): Criterion => ({ label: [en, fr], pass });
export function more(p: Course, id: FacId, ...blocks: Block[]) {
  p[id].concepts[0]!.blocks.push(...blocks);
}
// Append only. Positions already stored for an earlier task remain valid.
export function add(
  p: Course,
  id: FacId,
  title: Text,
  intro: Text,
  blocks: Block[],
  first: Text,
  second: Text,
  make: (retry: boolean) => Question,
) {
  const c = section(
    title,
    intro,
    blocks,
    first,
    second,
    make(false),
    make(true),
  );
  p[id].concepts.push(c);
}
export function run(
  prompt: Text,
  frame: string,
  answer: string,
  tests: Tests,
  criteria: Criterion[],
  why: Text,
  method: "implementation" | "nested" | "routine" = "implementation",
  start?: string,
) {
  const rows = answer.split("\n");
  return task(
    prompt,
    frame,
    answer,
    tests,
    criteria,
    start ??
      rows.slice(0, Math.max(1, Math.floor(rows.length / 3))).join("\n") +
        "\n…",
    why,
    method,
    true,
  );
}
export function trace(
  prompt: Text,
  sample: string,
  rows: [Text | string, string | number, Text][],
  why: Text,
): Question {
  return {
    ...fields(
      prompt,
      rows.map(([s]) => (typeof s === "string" ? [s, s] : s)),
      rows.map(([, a]) => String(a)),
      why,
      sample,
    ),
    numericFields: rows.map(([, a]) => typeof a === "number"),
    fieldFeedback: rows.map(([, , why]) => why),
  };
}
