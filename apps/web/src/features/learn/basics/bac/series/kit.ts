import { foundations } from "./related.js";
import { reminders } from "./hints.js";
import type { Text } from "../../../course.js";
import {
  code,
  section,
  same,
  type Question,
  type Concept,
  type Block,
} from "../../reader/model.js";
import type { Criterion } from "@algo/grading";
import { inventory } from "./inventory.js";
export {
  loop,
  feature,
  record,
  array,
  matrix,
  digits,
  routine,
  procedure,
  recursiveProc,
  recurse,
  multiplication,
  branch,
  binaryFile,
  textFile,
  sort,
  some,
  input,
} from "@algo/grading";
export { code, same, table } from "../../reader/model.js";
export type { Text, Criterion };
export type Tests = [string, string][];
type Spec = Omit<Question, "why">;
export type Entry = (typeof inventory)[number] & { concept: Concept };
export function ex(
  no: number,
  heading: Text,
  explanation: Text,
  example: string | Block,
  tip: Text,
  make: (retry: boolean) => Spec,
): Entry {
  const hint = reminders[no]!;
  const ask = (retry: boolean): Question => {
    const spec = make(retry);
    return {
      ...spec,
      why: tip,
      ...(spec.labels
        ? {
            fieldFeedback: spec.labels.map(
              (l) => [l[0] + " · " + hint[0], l[1] + " · " + hint[1]] as Text,
            ),
          }
        : {}),
    };
  };
  const c = section(
    heading,
    explanation,
    [typeof example === "string" ? code(example) : example],
    hint,
    tip,
    ask(false),
    ask(true),
  );
  c.reviewLesson = inventory[no - 1]!.lesson;
  const revisit = foundations[no];
  if (revisit) c.alsoReviews = [revisit];
  return { ...inventory[no - 1]!, concept: c };
}
export const lines = (a: (string | number)[]) => a.join("\n");
export const seq = (n: number, start = 0) =>
  Array.from({ length: n }, (_, i) => i + start);
export function main(vars: string, body = "□", types = "") {
  return `Algorithme Bac\n${types ? "Type\n" + types + "\n" : ""}Var\n${vars}\nDébut\n${body}\nFin`;
}
export function moduleFrame(vars: string, body: string, types = "") {
  return "□\n" + main(vars, body, types);
}
export function solve(
  task: Text,
  frame: string,
  answer: string,
  tests: Tests,
  criteria: Criterion[],
  scaffold?: string,
): Spec {
  const method = frame.startsWith("□")
    ? "routine"
    : /^Algorithme [^\n]+\n□/.test(frame)
      ? "declarations"
      : "implementation";
  return {
    task,
    sample: frame,
    code: "practice",
    answer: [answer],
    practice: { method, frame, tests, criteria },
    ...(scaffold ? { scaffold } : {}),
  };
}
export function fill(
  task: Text,
  sample: string,
  rows: [string | Text, string | number][],
  scaffold?: string,
): Spec {
  return {
    task,
    sample,
    labels: rows.map(([l]) => (typeof l === "string" ? same(l) : l)),
    answer: rows.map(([, a]) => String(a)),
    numericFields: rows.map(([, a]) => typeof a === "number"),
    ...(scaffold ? { scaffold } : {}),
  };
}
export const cases = (
  values: number[],
  compute: (n: number) => number | string,
): Tests => values.map((n) => [String(n), String(compute(n))]);
export const rounded = (v: number) => Math.round(v * 100000);
export const grade = (
  en: string,
  fr: string,
  pass: Criterion["pass"],
): Criterion => ({ label: [en, fr], pass });
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const fact = (n: number): number => (n > 1 ? n * fact(n - 1) : 1);
export const prime = (n: number) =>
  n >= 2 && seq(Math.floor(Math.sqrt(n)) - 1, 2).every((i) => n % i !== 0);
