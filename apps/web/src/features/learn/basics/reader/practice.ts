import { type Text } from "../../course.js";
import {
  fields,
  lesson,
  section,
  same,
  type Question,
  type Concept,
  type Page,
  type Block,
} from "./model.js";

// The second pair tests transfer during placement, with its own retry.
type Practice = Concept & { placement: [Question, Question] };
export function skill(
  title: Text,
  explanation: Text,
  blocks: Block[],
  hint: Text,
  next: Text,
  make: (variant: number) => Question,
): Practice {
  return {
    ...section(title, explanation, blocks, hint, next, make(0), make(1)),
    placement: [make(2), make(3)],
  };
}
export function unit(title: Text, goal: Text, ...concepts: Practice[]) {
  return { title, goal, concepts };
}
export function assessment(
  topics: Record<string, ReturnType<typeof unit>>,
  include: (id: string, index: number) => boolean = () => true,
): Page {
  return lesson(
    ["Chapter review", "Bilan des acquis"],
    [
      "Solve ten new problems to validate the lessons in this chapter. You may take this test first. The final project is graded separately.",
      "Résous dix nouveaux problèmes pour valider les leçons de ce chapitre. Tu peux commencer par ce test. Le projet final est évalué séparément.",
    ],
    ...Object.entries(topics).flatMap(([id, page]) =>
      page.concepts
        .filter((_, index) => include(id, index))
        .map(({ placement, heading, explanation, hints }) => ({
          reviewLesson: id,
          heading,
          explanation,
          hints,
          blocks: [],
          questions: placement,
        })),
    ),
  );
}
export function predict(
  task: Text,
  sample: string,
  labels: (string | Text)[],
  answers: (number | string)[],
  why: Text,
) {
  return {
    ...fields(
      task,
      labels.map((label) => (typeof label === "string" ? same(label) : label)),
      answers.map(String),
      why,
      sample,
    ),
    numericFields: answers.map((value) => typeof value === "number"),
  };
}
export function practice(
  method: NonNullable<Question["practice"]>["method"],
  task: Text,
  frame: string,
  answer: string,
  tests: [string, string][],
  why: Text,
): Question {
  return {
    task,
    code: "practice",
    answer: [answer],
    sample: frame
      .replace(/\n(?:type|var)\n[^]*?\nDébut/g, "\nDébut")
      .replace("□", "…"),
    practice: { method, frame, tests },
    why,
  };
}
export const body = (vars: string, source: string) =>
  `Algorithme Essai\nvar\n${vars}\nDébut\n${source}\nFin`;
export const ints = (names: string, source: string) =>
  body(names + ": entier", source);
export const seq = (n: number, first = 0) =>
  Array.from({ length: n }, (_, i) => first + i);
