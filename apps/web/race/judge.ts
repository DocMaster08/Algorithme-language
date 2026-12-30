import { assembleDeclarations, compile, run } from "@algo/core";
import { normalizeOutput, Evidence, branch, loop, array } from "@algo/grading";
import type { Draft, Pair, Topic, Verdict } from "./contract.js";
export type Job = {
  school: boolean;
  draft: Draft;
  tests: Pair[];
  topic: Topic;
};
export type Result = {
  verdict: Verdict;
  example?: number;
  divergence?: number;
};
export async function judge({
  school,
  draft,
  tests,
  topic,
}: Job): Promise<Result> {
  const prep = school
    ? assembleDeclarations(draft.source, draft.declarations)
    : undefined;
  if (prep?.issue) return { verdict: "syntax" };
  const compiled = compile(
    prep?.source ?? draft.source,
    school ? "school" : "university",
  );
  if (!compiled.ok) return { verdict: "syntax" };
  const summaries = [];
  for (const [example, [input, expected]] of tests.entries()) {
    const lines = input.split("\n"),
      observer = new Evidence();
    let output = "",
      limit = false;
    const result = await run(compiled.value.program, {
      observer,
      readLine: async () => lines.shift(),
      writeLine(line) {
        if (output.length + line.length > 4096) {
          limit = true;
          throw Error("limit");
        }
        output += line + "\n";
      },
    }).catch((e) => {
      if (!limit) throw e;
    });
    if (limit) return { verdict: "limit", example };
    if (!result?.ok) return { verdict: "runtime", example };
    const actual = normalizeOutput(output);
    if (actual !== expected) {
      const lines = expected.split("\n");
      const divergence = actual
        .split("\n")
        .findIndex((line, i) => line !== lines[i]);
      return {
        verdict: "wrong",
        example,
        ...(divergence >= 0 ? { divergence } : {}),
      };
    }
    summaries.push(observer.summary());
  }
  const rule = { conditions: branch, loops: loop, arrays: array }[topic];
  return { verdict: rule.pass(summaries) ? "ok" : "method" };
}
