import { expect, it } from "vitest";
import { puzzle } from "../race/problems.js";
import { judge } from "../race/judge.js";
for (const track of ["course", "bac", "fac"] as const)
  for (const topic of ["conditions", "loops", "arrays"] as const)
    for (const difficulty of [1, 2] as const)
      for (const seed of [4, 11]) {
        it(
          track + " " + topic + " " + difficulty + " seed " + seed,
          async () => {
            const settings = {
              track,
              topics: [topic],
              difficulty,
              minutes: 10,
            };
            const { problem, tests, solution } = puzzle(settings, seed, 1);
            expect(problem.prompt[0]).not.toEqual(
              puzzle(settings, seed, 2).problem.prompt[0],
            );
            expect(problem.prompt[1]).not.toEqual(problem.prompt[0]);
            expect(
              await judge({
                draft: solution,
                school: track !== "fac",
                tests,
                topic,
              }),
            ).toEqual({ verdict: "ok" });
          },
        );
      }
it("requires a method that ran and checks hidden cases", async () => {
  const job = {
    draft: { source: "Algorithme X\nDébut\n Écrire(2)\nFin", declarations: [] },
    school: false,
    topic: "loops" as const,
    tests: [["4", "2"] as const],
  };
  expect((await judge(job)).verdict).toBe("method");
  expect(
    (await judge({ ...job, tests: [...job.tests, ["1", "0"]] })).verdict,
  ).toBe("wrong");
  expect(
    (await judge({ ...job, draft: { ...job.draft, source: "oops" } })).verdict,
  ).toBe("syntax");
});
it("targets the first mismatching output, limits printing and distinguishes runtime errors", async () => {
  const run = (body: string) =>
    judge({
      draft: {
        source: "Algorithme Test\nDébut\n" + body + "\nFin",
        declarations: [],
      },
      school: false,
      topic: "conditions",
      tests: [["", "2\n7"]],
    });
  expect(await run("Écrire(2)\nÉcrire(9)")).toEqual({
    verdict: "wrong",
    example: 0,
    divergence: 1,
  });
  expect((await run("Écrire(5 DIV 0)")).verdict).toBe("runtime");
  expect((await run('Écrire("' + "x".repeat(4200) + '")')).verdict).toBe(
    "limit",
  );
});
