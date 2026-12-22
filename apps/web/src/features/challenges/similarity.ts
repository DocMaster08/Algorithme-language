import type { Definition } from "@algo/challenge-engine";
import type { Challenge } from "./model.js";
import { searchable } from "./library.js";
export type Candidate = Pick<Challenge, "id" | "track" | "prompt" | "title"> & {
  solution?: string;
};

function words(text: string) {
  return new Set(searchable(text).match(/[\p{L}\d]+|[<>=+*/%-]/gu) ?? []);
}
// Sørensen–Dice overlap, separately for each language. Changing a bound
// or operator can give a different exercise, so near matches stay advisory.
function score(a: Set<string>, b: Set<string>) {
  if (Math.min(a.size, b.size) < 4) return 0;
  let common = 0;
  for (const word of a) if (b.has(word)) common++;
  return (2 * common) / (a.size + b.size);
}
const code = (s: string) => s.replace(/\r\n?/g, "\n").trim();
export function similarities(d: Definition, pool: Candidate[]) {
  const prompts = d.prompt.map(searchable);
  const tokens = prompts.map(words);
  return pool
    .flatMap((item) => {
      if (item.track !== d.track) return [];
      const sameAnswer =
        !!item.solution && code(item.solution) === code(d.solution);
      const exact =
        sameAnswer ||
        item.prompt.some((text, i) => searchable(text) === prompts[i]);
      const overlap = exact
        ? 1
        : Math.max(...item.prompt.map((s, i) => score(tokens[i]!, words(s))));
      if (overlap < 0.65) return [];
      return [{ item, exact, sameAnswer, overlap }];
    })
    .sort((a, b) => Number(b.exact) - Number(a.exact) || b.overlap - a.overlap)
    .slice(0, 4);
}
export function meetsQuality(d: Definition, inputs: string[]) {
  const length = (s: string) => Array.from(s.trim()).length;
  return (
    d.title.every((s) => length(s) >= 3 && length(s) <= 120) &&
    [...d.prompt, ...d.explanation].every((s) => length(s) >= 12) &&
    new Set(d.cases.map((c) => c.input)).size >= 2 &&
    new Set(inputs).size >= 3
  );
}
