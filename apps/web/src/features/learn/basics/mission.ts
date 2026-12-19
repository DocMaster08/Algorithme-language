import type { Text } from "../course.js";
import type { Frame } from "./traces.js";
import { step } from "./step.js";

export type Label = string | Text;
export interface Scene {
  chart?: import("./bac/numerics.js").Chart;
  stack?: string[];
  pegs?: number[][];
  links?: { value: number; label: string }[];
  triangle?: { row: (string | number)[]; active: number };
  ruler?: readonly [number, number, number?];
  tiles?: {
    name: string;
    items: string[];
    columns?: number;
    first?: number;
    hideIndices?: boolean;
    cursor?: number;
    marked?: number[];
  };
  sheet?: { title: string; fields: string[][]; active?: number };
  code?: string;
  slots?: [string, Label][];
  row?: Frame;
  target?: number;
  // Hide values that haven't been inspected in a sequential search.
  coveredFrom?: number;
  trail?: number[];
}
export interface Move extends Scene {
  expected?: string;
  question: Text;
  choices?: Label[]; // Without choices the learner selects a cell in the row.
  answer: number;
  miss?: Text;
}
export interface Mission {
  title: Text;
  prompt: Text;
  moves: Move[];
  result: Scene;
  hint: Text;
  success: Text;
}
export function mission(
  title: Text,
  prompt: Text,
  moves: Move[],
  result: Scene,
  hint: Text,
  success: Text,
): Mission {
  return { title, prompt, moves, result, hint, success };
}
export function missionSteps<T extends Record<string, Mission>>(missions: T) {
  return Object.fromEntries(
    Object.entries(missions).map(([id, m]) => [
      id,
      step(
        m.title,
        m.prompt,
        m.moves.map((m) => m.answer),
        m.moves[0]!.question,
        m.hint,
        m.hint,
        m.success,
      ),
    ]),
  ) as Record<keyof T, ReturnType<typeof step>>;
}
export function sequence(
  lines: string[],
  order: number[],
  questions: Text[],
): Move[] {
  if (questions.length !== order.length)
    throw new Error("Each line needs a guiding question");
  return order.map((answer, i) => ({
    code: order
      .slice(0, i)
      .map((k) => lines[k])
      .concat("…")
      .join("\n"),
    question: questions[i]!,
    choices: lines,
    answer,
  }));
}
