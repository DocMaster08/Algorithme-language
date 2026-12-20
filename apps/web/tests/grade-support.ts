import {
  compile,
  run,
  type Edition,
} from "../../../packages/algo-core/src/index.js";
import { expect } from "vitest";
import { criteria } from "../src/grading/rubrics.js";
import { Evidence } from "../src/grading/trace.js";
import { normalizeOutput } from "../src/features/learn/basics/projects.js";

export async function assess(
  kind: "project" | "challenge",
  id: string,
  source: string,
  tests: [string, string][],
  edition: Edition,
) {
  const result = compile(source, edition);
  if (!result.ok)
    throw Error(
      id +
        " " +
        result.diagnostic.message +
        " @ " +
        result.diagnostic.span.start.line,
    );
  const summaries = [];
  for (const [input, expected] of tests) {
    const values = input.split("\n"),
      out: string[] = [];
    const observer = new Evidence();
    const trial = await run(result.value.program, {
      observer,
      readLine: async () => values.shift(),
      writeLine: (v) => out.push(v),
    });
    if (!trial.ok)
      throw Error(
        id +
          " " +
          trial.diagnostic.message +
          " @ " +
          trial.diagnostic.span.start.line,
      );
    expect(normalizeOutput(out.join("\n")), id + " " + input).toBe(expected);
    summaries.push(observer.summary());
  }
  return criteria(kind, id)
    .filter((c) => !c.pass(summaries))
    .map((c) => c.label[0]);
}
