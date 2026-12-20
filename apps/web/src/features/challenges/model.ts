import type { PreparedChallenge } from "@algo/challenge-engine";
import type { Text } from "../learn/course.js";
import type { Track } from "../learn/basics/course.js";
export type Difficulty = 1 | 2 | 3;
export interface Challenge {
  id: string;
  track: Track;
  part: number;
  difficulty: Difficulty;
  origin: string;
  title: Text;
  prompt: Text;
  explanation: Text;
  cases: [string, string][];
  solution: string;
  url?: string;
  localExercise?: PreparedChallenge;
}
export function bank(track: Track) {
  return (
    id: string,
    part: number,
    difficulty: Difficulty,
    origin: string,
    title: Text,
    prompt: Text,
    explanation: Text,
    tests: [string, string][],
    solution: string,
    url?: string,
  ): Challenge => ({
    id,
    part,
    difficulty,
    track,
    origin,
    title,
    prompt,
    explanation,
    solution,
    ...(url ? { url } : {}),
    // Write short multi-line fixtures with one vertical bar per line break.
    cases: tests.map(([input, output]) => [
      input.replaceAll("|", "\n"),
      output.replaceAll("|", "\n"),
    ]),
  });
}
export const fac = bank("fac");
export function program(name: string, declarations: string, body: string) {
  return [
    "Algorithme " + name,
    declarations,
    "Début",
    body
      .split("\n")
      .map((line) => "  " + line)
      .join("\n"),
    "Fin",
  ]
    .filter(Boolean)
    .join("\n");
}
