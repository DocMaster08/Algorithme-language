import type { Text } from "../../../course.js";
import { unit, skill, predict } from "../practice.js";
import { note, type Question, type Block } from "../model.js";
import type { unit as activity } from "../../bac/activities.js";

// Use the original introduction and example as the first worked explanation.
export function topic(
  base: ReturnType<typeof activity>,
  blocks: Block[],
  first: Text,
  second: Text,
  ask: (variant: number) => Question,
  apply: ReturnType<typeof skill>,
) {
  const { topic, reading, title } = base;
  return unit(
    topic,
    reading.question,
    skill(
      title[0] === title[1] ? reading.question : title,
      reading.explanation,
      [note(...reading.example), ...blocks],
      first,
      second,
      ask,
    ),
    apply,
  );
}
export const bool = (ok: boolean) => (ok ? "Vrai" : "Faux");
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

type Case = [string, ...(number | string)[]];
export function trace(
  task: Text,
  labels: (Text | string)[],
  cases: [Case, Case, Case, Case],
  why: Text,
) {
  return (variant: number) => {
    const [sample, ...answers] = cases[variant]!;
    return predict(task, sample, labels, answers, why);
  };
}
