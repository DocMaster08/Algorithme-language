import type { Text } from "../../course.js";
import type { Label, Mission, Move, Scene } from "../mission.js";

export function unit(
  topic: Text,
  question: Text,
  explanation: Text,
  example: Text,
  activity: Mission,
) {
  return { topic, reading: { question, explanation, example }, ...activity };
}

export function choose(
  scene: Scene,
  question: Text,
  choices: Label[],
  answer: number,
  miss?: Text,
): Move {
  return { ...scene, question, choices, answer, ...(miss ? { miss } : {}) };
}

// Typed answers are checked before the normal progress update. Keep leading zeros in base conversions.
export function enter(
  scene: Scene,
  question: Text,
  expected: string | number,
  miss: Text,
): Move {
  return { ...scene, question, expected: String(expected), answer: 0, miss };
}

export function tape(
  name: string,
  values: (string | number)[],
  marked: number[] = [],
): Scene {
  return { tiles: { name, items: values.map(String), marked } };
}
