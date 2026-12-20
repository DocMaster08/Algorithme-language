import { routinePlan, wrapRoutines } from "../src/grading/routines.js";
import { assess } from "./grade-support.js";
import { restore, state } from "../src/features/challenges/progress.js";
import { it, expect } from "vitest";
import {
  compile,
  run,
  splitDeclarations,
  assembleDeclarations,
} from "../../../packages/algo-core/src/index.js";
import { catalog } from "../src/features/challenges/catalog.js";
import { normalizeOutput } from "../src/features/learn/basics/projects.js";
import { chapters } from "../src/features/learn/basics/course.js";

it("uses unique bookmarks and real chapter prerequisites", () => {
  expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
  for (const p of catalog) {
    expect(chapters.some((c) => c.track === p.track && c.part === p.part)).toBe(
      true,
    );
    expect(p.cases.length).toBeGreaterThanOrEqual(3);
    for (const pair of [p.title, p.prompt, p.explanation])
      expect(pair[0]).not.toBe(pair[1]);
  }
});
it.each(catalog)("executes $id in the learner's edition", async (p) => {
  let source = p.solution;
  const school = p.track !== "fac";
  if (school) {
    const split = splitDeclarations(source);
    const compiled = assembleDeclarations(split.source, split.rows);
    expect(compiled.issue).toBeUndefined();
    source = compiled.source;
  }
  expect(
    await assess(
      "challenge",
      p.id,
      source,
      p.cases,
      school ? "school" : "university",
    ),
  ).toEqual([]);
  const result = compile(source, school ? "school" : "university");
  if (!result.ok)
    throw Error(
      result.diagnostic.message + " @ " + result.diagnostic.span.start.line,
    );
  for (const [input, expected] of p.cases) {
    const lines = input.split("\n"),
      out: string[] = [];
    const executed = await run(result.value.program, {
      readLine: async () => lines.shift(),
      writeLine: (x) => out.push(x),
    });
    if (!executed.ok)
      throw Error(
        executed.diagnostic.message +
          " @ " +
          executed.diagnostic.span.start.line,
      );
    expect(normalizeOutput(out.join("\n")), input).toBe(expected);
  }
});

it("has challenges in every chapter and traceable Bac sources", () => {
  for (const c of chapters)
    expect(
      catalog.some((p) => p.track === c.track && p.part === c.part),
      c.title[0],
    ).toBe(true);
  for (const p of catalog.filter((p) => p.track === "bac" && p.origin)) {
    expect(p.origin).toMatch(/^\d{4} [CP] · \d/);
    expect(p.url).toMatch(/^https:\/\/app\.box\.com\/s\/\w+\/file\/\d+$/);
  }
});

it("keeps reveals, current checks, previous solves and drafts distinct", () => {
  const draft = restore(null, "123");
  expect(draft.draft.input).toBe("123");
  expect(state(draft)).toBe("new");
  draft.draft.source = "Algorithme Test";
  draft.draft.input = "";
  draft.draft.declarations.push({
    name: "n",
    definition: "Entier",
    scope: "",
    table: "TDO",
  });
  expect(state(draft)).toBe("started");
  draft.revealed = true;
  const saved = restore(JSON.parse(JSON.stringify(draft)), "123");
  expect(state(saved)).toBe("viewed");
  expect(saved.completed).toBe(false);
  expect(saved.draft).toEqual(draft.draft);
  const passed = restore({ ...saved, completed: true, position: 1 }, "123");
  expect(passed.position).toBe(1);
  const edited = restore({ ...passed, position: 0 }, "123");
  expect(state(edited)).toBe("solved");
  expect(edited.position).toBe(0);
  expect(
    state(
      restore(
        {
          revealed: "no",
          completed: "no",
          position: 1,
          draft: { source: [], declarations: [{}] },
        },
        "123",
      ),
    ),
  ).toBe("new");
});

it.each(catalog.filter((p) => routinePlan(p)))(
  "grades the standalone routines for $id",
  async (p) => {
    const { driver, solution, starter } = routinePlan(p)!;
    const edition = p.track === "fac" ? "university" : "school";
    let source = solution;
    if (edition === "school") {
      const split = splitDeclarations(source);
      const assembled = assembleDeclarations(split.source, split.rows);
      expect(assembled.issue).toBeUndefined();
      source = assembled.source;
    }
    const wrapped = wrapRoutines(source, driver, edition);
    if ("diagnostic" in wrapped) throw Error(wrapped.diagnostic.message);
    expect(starter).not.toContain("Algorithme ");
    expect(driver.source).not.toContain(driver.contracts[0]!.header);
    expect(
      await assess("challenge", p.id, wrapped.source, p.cases, edition),
    ).toEqual([]);
  },
);
