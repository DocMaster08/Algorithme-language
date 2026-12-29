import { criteria } from "../../../grading/rubrics.js";
import { routinePlan } from "../../../grading/routines.js";
import { bank } from "./bank.js";
import type { Paper, Question } from "./generate.js";
import { alternate } from "./variants.js";

// Keep a useful reasoning step even where the catalog checks an empty list
// or the recursion base case immediately after its example. These cases
// never become extra tests for the normal Challenge.
export const handTraces: Record<string, [string, string]> = {
  warm: ["5|39|29|35|35|37", "3"],
  median: ["5|7|3|9|3|8", "7"],
  swapmax: ["-4|3", "3"],
  hanoi: ["3", "AB|AC|BC|AB|CA|CB|AB"],
  alternating: ["2", "-2"],
  longest: ["deux,un..abc#", "4"],
  classify: ["A !7b#", "2|1|1|1"],
  ackermann: ["1|2", "4"],
  fibZero: ["4", "3"],
  recursiveCount: ["4|1|0|1|3|1", "2"],
  sumReal: ["3|-1.25|2|0.5", "125"],
  displayList: ["2|-1|0", "-1|0|FIN"],
  totalList: ["3|-2|4|-3", "-1"],
  memberList: ["2|1|2|4", "Faux"],
  lengthList: ["3|6|6|6", "3"],
  admitted: ["2|Leila|3|9|Nour|2|10", "Nour|FIN"],
  buildList: ["3|8|1|2", "8|2"],
  listUnion: ["2|1|3|1|9", "Faux|9|1|3|FIN"],
  twoOrders: ["3|7|0|-1", "0|7|3|FIN|3|7|0|FIN"],
  unlink: ["2|1|3|3", "2|1|FIN|1|FIN"],
};
export function traceCase(
  q: Pick<Question, "id" | "variant">,
  fallback: [string, string],
): [string, string] {
  const trace = !q.variant && handTraces[q.id];
  return trace
    ? [trace[0].replaceAll("|", "\n"), trace[1].replaceAll("|", "\n")]
    : fallback;
}

// Only student-facing material leaves this boundary. In particular the
// hand-trace task has no expected output, even in the print markup.
export function statement(q: Question) {
  const base = bank.find((x) => x.challenge.id === q.id)!.challenge;
  const challenge = q.variant ? alternate(base) : base;
  const plan = routinePlan(challenge);
  const methods = criteria("challenge", q.id).map((c) => c.label);
  const traceMarks = Math.max(1, Math.round(q.marks / 5));
  return {
    title: challenge.title,
    prompt: challenge.prompt,
    example: challenge.cases[0]!,
    traceInput: traceCase(q, challenge.cases[1]!)[0],
    traceMarks,
    codeMarks: q.marks - traceMarks,
    methods,
    headers: plan?.driver.contracts.map((c) => c.header),
    caller: plan?.driver.source,
  };
}
export function preview(paper: Paper) {
  return paper.questions.map(
    ({
      primary,
      also,
      needs,
      minutes,
      difficulty,
      variant,
      familiar,
      marks,
    }) => ({
      primary,
      also,
      needs,
      minutes,
      difficulty,
      variant,
      familiar,
      marks,
    }),
  );
}
