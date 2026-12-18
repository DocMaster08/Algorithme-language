import { expect, it } from "vitest";
import { compile, run } from "../../../packages/algo-core/src/index.js";
import {
  initialLine,
  isUpdate,
  readTrace,
  searchProgram,
  type SecondValue,
} from "../src/features/learn/search.js";

async function replay(line: string, second: SecondValue) {
  const result = compile(searchProgram(line, second, true));
  if (!result.ok) throw Error(result.diagnostic.message);
  const output: string[] = [];
  const done = await run(result.value.program, {
    readLine: async () => undefined,
    writeLine: (text) => output.push(text),
  });
  if (!done.ok) throw Error(done.diagnostic.message);
  return readTrace(output.join("\n"));
}
it("observes the same comparison twice before stopping the original loop", async () => {
  const trace = await replay(initialLine, 9);
  expect(trace.outcome).toBe("repeat");
  expect(trace.rows).toEqual(Array(2).fill({ lo: 1, hi: 2, mid: 1, value: 4 }));
});
it.each([
  [9, "found"],
  [12, "absent"],
] as const)(
  "checks the final candidate for [4, %i]",
  async (second, outcome) => {
    expect(await replay("lo <- 1 + milieu", second)).toMatchObject({
      lo: "2",
      outcome,
    });
  },
);
it.each(["lo <- milieu - 1", "lo <- hi + 1"])(
  "reports an out-of-range update before indexing: %s",
  async (line) => {
    expect((await replay(line, 9)).outcome).toBe("outside");
  },
);
it("keeps the edit to one lower-bound assignment", () => {
  expect(isUpdate("lo <- milieu + 1")).toBe(true);
  expect(isUpdate("lo <- 1; hi <- 1")).toBe(false);
  expect(isUpdate("lo <- 2\necrire(2)")).toBe(false);
});
