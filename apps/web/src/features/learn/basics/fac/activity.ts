import type { Text } from "../../course.js";
import type { Move, Scene } from "../mission.js";
import { unit } from "../bac/activities.js";
export { choose, enter } from "../bac/activities.js";

export function lesson(
  topic: Text,
  question: Text,
  explanation: Text,
  example: Text,
  title: Text,
  prompt: Text,
  moves: Move[],
  result: Scene,
  hint: Text,
  success: Text,
) {
  return unit(topic, question, explanation, example, {
    title,
    prompt,
    moves,
    result,
    hint,
    success,
  });
}
export function cells(
  name: string,
  values: (string | number)[],
  marked: number[] = [],
  columns?: number,
): Scene {
  return {
    tiles: {
      name,
      items: values.map(String),
      marked,
      first: 1,
      ...(columns ? { columns } : {}),
    },
  };
}
export function pick(
  scene: Scene,
  question: Text,
  answer: number,
  miss: Text,
): Move {
  return { ...scene, question, answer, miss };
}
