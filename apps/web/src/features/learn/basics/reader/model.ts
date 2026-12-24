import type { Text } from "../../course.js";

// All learner-facing prose is bilingual. Code and data stay in Algorithme.
export type Block =
  | { kind: "code"; source: string }
  | { kind: "table"; headers: Text[]; rows: Text[][] }
  | { kind: "flow"; cells: Text[] }
  | { kind: "strip"; word: string; start: number; end: number }
  | { kind: "note"; text: Text };
export interface Question {
  task: Text;
  answer: string[];
  numericFields?: boolean[];
  why: Text;
  sample?: string;
  labels?: Text[];
  choices?: { text: Text; feedback: Text }[];
  code?:
    | "skeleton"
    | "read"
    | "set"
    | "updates"
    | "write"
    | "body"
    | "split"
    | "decision"
    | "practice";
  practice?: {
    edition?: "university";
    method:
      | "Pour"
      | "Répéter"
      | "Tant que"
      | "Partager"
      | "Retourner"
      | "Fact"
      | "recursiveSum"
      | "writeThroughQ"
      | "Si"
      | "Écrire"
      | "←";
    frame: string;
    tests: [string, string][];
  };
  variable?: string;
  tdo?: boolean;
  caseSensitive?: boolean;
  trace?: boolean;
}
export interface Concept {
  reviewLesson?: string;
  alsoReviews?: string[];
  heading: Text;
  explanation: Text;
  blocks: Block[];
  hints: [Text, Text];
  questions: [Question, Question];
}
export interface Page {
  title: Text;
  goal: Text;
  concepts: Concept[];
}
export const same = (s: string): Text => [s, s];
export const code = (source: string): Block => ({ kind: "code", source });
export const note = (en: string, fr: string): Block => ({
  kind: "note",
  text: [en, fr],
});
export const flow = (...cells: Text[]): Block => ({ kind: "flow", cells });
export const table = (
  headers: Text[],
  ...rows: (Text | string)[][]
): Block => ({
  kind: "table",
  headers,
  rows: rows.map((row) =>
    row.map((cell) => (typeof cell === "string" ? same(cell) : cell)),
  ),
});
export const tdo = (...rows: [string, string][]) =>
  table([same("Objet"), same("Type / Nature")], ...rows);

export function lesson(title: Text, goal: Text, ...concepts: Concept[]): Page {
  return { title, goal, concepts };
}
export function section(
  heading: Text,
  explanation: Text,
  blocks: Block[],
  hint: Text,
  scaffold: Text,
  first: Question,
  retry: Question,
): Concept {
  return {
    heading,
    explanation,
    blocks,
    hints: [hint, scaffold],
    questions: [first, retry],
  };
}
export function fields(
  task: Text,
  labels: Text[],
  answer: string[],
  why: Text,
  sample?: string,
): Question {
  return { task, labels, answer, why, ...(sample ? { sample } : {}) };
}
export function choose(
  task: Text,
  correct: number,
  ...options: [Text, Text][]
): Question {
  return {
    task,
    answer: [String(correct)],
    choices: options.map(([text, feedback]) => ({ text, feedback })),
    why: options[correct]![1],
  };
}
export function write(
  code: NonNullable<Question["code"]>,
  task: Text,
  answer: string,
  why: Text,
  variable = "",
): Question {
  return { code, task, answer: [answer], why, variable };
}
