import { splitDeclarations } from "@algo/core";
import { routinePlan } from "../../../grading/routines.js";
import { bank } from "./bank.js";
import { alternate } from "./variants.js";
import type { Question } from "./generate.js";
import { statement, traceCase } from "./paper.js";

export type Behavior = "ordinary" | "edges" | "first";
export type Group = Behavior | "method" | "trace";
// Zero-based case positions. In the other tasks only the opening example is
// an ordinary case. The remaining cases test empty, minimum, duplicate,
// absent, invalid or boundary data. Freeze the assignment with the paper.
const ordinary: Record<string, number[]> = {
  rotate: [0, 2],
  rental: [0, 1],
  longest: [0, 2],
  hilbert: [0, 2],
  subsequence: [0, 1],
  consecutive: [0, 1],
  mergeRuns: [0, 3],
  survey: [0, 2],
  classify: [0, 2],
  halves: [0, 4, 5],
  joinArrays: [0, 2],
  anagram: [0, 1],
  ackermann: [0, 3],
  powerPair: [0, 1],
  fibZero: [0, 3],
  mirrors: [1, 2],
  reverse: [0, 1, 3],
  sequences: [0, 2],
  displayList: [0, 2],
  memberList: [0, 2],
  listUnion: [0, 2],
  inventory: [0, 2],
  promotion: [0, 2],
  star: [0, 1],
  stackWord: [0, 1, 2],
  cursor: [0, 1],
  eraseKeys: [0, 2],
  postfix: [0, 2],
  evalPost: [0, 1],
  evalPre: [0, 1],
  warm: [0, 2],
  bells: [0, 2],
  transpose: [0, 2],
  product: [0, 1],
  swapmax: [0, 1],
  hanoi: [0, 2],
  alternating: [0, 2, 3],
  octal: [0, 3],
  squares: [0, 2],
  surface: [0, 2, 3],
  fractions: [0, 2],
  halve: [0, 1, 4, 5],
  thue: [0, 1],
  triangle: [0, 3],
};
const alternateOrdinary: Record<string, number[]> = {
  rotate: [0, 1],
  peaks: [0, 1],
  warm: [0, 1],
  transpose: [0, 1],
  occur: [0, 1],
};
export function categories(q: Question, length: number): Behavior[] {
  if (q.id === "threshold") {
    // Phase 2 alternate papers have five cases. Keep their tests intact.
    if (q.variant)
      return (
        [
          "first",
          "edges",
          "edges",
          "ordinary",
          "ordinary",
          "first",
        ] as Behavior[]
      ).slice(0, length);
    return ["first", "first", "edges", "edges", "ordinary", "ordinary"];
  }
  const regular = (q.variant && alternateOrdinary[q.id]) ||
    ordinary[q.id] || [0];
  return Array.from({ length }, (_, i) =>
    regular.includes(i) ? "ordinary" : "edges",
  );
}
export function allocation(q: Question) {
  const trace = Math.max(1, Math.round(q.marks / 5));
  const code = q.marks - trace;
  const groups =
    q.id === "threshold"
      ? (["ordinary", "first", "edges", "method"] as const)
      : (["ordinary", "edges", "method"] as const);
  return { trace, code, groups, perGroup: code / groups.length };
}
export function reference(q: Question) {
  const base = bank.find((row) => row.challenge.id === q.id)!.challenge;
  const challenge = q.variant ? alternate(base) : base;
  const routine = routinePlan(challenge);
  const source = routine?.solution ?? challenge.solution;
  const school = challenge.track !== "fac";
  const split = school ? splitDeclarations(source) : undefined;
  return {
    challenge,
    routine,
    guide: {
      source: split?.source ?? source,
      declarations: split?.rows ?? [],
      explanation: challenge.explanation,
    },
  };
}
export function freezeQuestion(q: Question) {
  const { challenge, routine, guide } = reference(q);
  return {
    task: statement(q),
    starter: routine?.starter ?? "",
    driver: routine?.driver,
    tests: challenge.cases,
    trace: traceCase(q, challenge.cases[1]!)[1],
    rubric: allocation(q),
    categories: categories(q, challenge.cases.length),
    guide,
    methodVersion: 1 as const,
  };
}
