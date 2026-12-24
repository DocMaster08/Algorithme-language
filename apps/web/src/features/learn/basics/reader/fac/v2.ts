import type { Question } from "../model.js";
import type { Text } from "../../../course.js";
export function frame(declarations: string, body: string) {
  return `Algorithme Essai\n${declarations}\nDébut\n${body}\nFin`;
}
export function v2(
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
    sample: frame.replace("□", "…"),
    answer: [answer],
    practice: { edition: "university", method, frame, tests },
    why,
  };
}
