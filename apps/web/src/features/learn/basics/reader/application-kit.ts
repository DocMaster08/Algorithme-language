import type { Text } from "../../course.js";
import {
  section,
  same,
  flow,
  type Question,
  type Concept,
  type Block,
} from "./model.js";
import type { Criterion } from "@algo/grading";
export type Tests = [string, string][];
export const sample = (...s: string[]) => flow(...s.map(same));
export function program(vars: string, body: string) {
  return `Algorithme Essai
Var
${vars}
Début
${body}
Fin`;
}
export function task(
  task: Text,
  frame: string,
  answer: string,
  tests: Tests,
  criteria: Criterion[],
  scaffold: string,
  why: Text,
  method: "implementation" | "nested" | "routine" = "implementation",
  university = false,
): Question {
  return {
    task,
    sample: frame,
    answer: [answer],
    code: "practice",
    practice: {
      frame,
      method,
      tests,
      criteria,
      ...(university ? { edition: "university" as const } : {}),
    },
    scaffold,
    why,
  };
}
export function pair(
  title: Text,
  explanation: Text,
  worked: Block,
  first: Text,
  second: Text,
  make: (retry: boolean) => Question,
): Concept {
  return section(
    title,
    explanation,
    [worked],
    first,
    second,
    make(false),
    make(true),
  );
}
export const lines = (a: (number | string)[]) => a.join("\n");
