import { readFileSync } from "node:fs";
import { describe, it, expect, vi } from "vitest";
import { grade, prepareChallenge, matches } from "@algo/challenge-engine";
import { catalog } from "../src/features/challenges/catalog.js";
import { entry, save, localId } from "../src/features/challenges/progress.js";

function example(id: string) {
  return JSON.parse(
    readFileSync(
      new URL("../../../examples/challenges/" + id + ".json", import.meta.url),
      "utf8",
    ),
  );
}
describe("Version 1 challenges", () => {
  it.each(["larger", "triangular", "raise-values"])(
    "validates and grades %s without a catalog rubric",
    async (id) => {
      const raw = example(id);
      const ch = await prepareChallenge({ ...raw, id: "unlisted" });
      expect(ch.tests).toHaveLength(7);
      expect((await grade(ch, raw.solution)).passed).toBe(true);
      expect(ch.starter).not.toContain("Retourner");
      expect(ch.starter).not.toContain("Pour ");
    },
  );
  it("replays a seed and respects size links", async () => {
    const raw = example("raise-values");
    const ch = await prepareChallenge(raw);
    expect((await prepareChallenge(ch.definition)).tests).toEqual(ch.tests);
    for (const test of ch.tests.slice(2)) {
      const args = test.invocation!.args;
      expect(args[1]!.cells[0]).toBe(String(args[0]!.cells.length));
    }
    raw.generation.seed++;
    expect((await prepareChallenge(raw)).tests).not.toEqual(ch.tests);
  });
  it("accepts renamed parameters, checks Var and compares the entire post-call array", async () => {
    const raw = example("raise-values");
    const ch = await prepareChallenge(raw);
    expect(
      (await grade(ch, raw.solution.replace(/\bT\b/g, "table"))).passed,
    ).toBe(true);
    await expect(grade(ch, raw.solution.replace("Var T", "T"))).rejects.toThrow(
      /signature/,
    );
    expect((await grade(ch, raw.solution.replace("+ x", "- x"))).cases[0]).toBe(
      false,
    );
    expect(matches({ returns: "0" }, { output: "0" })).toBe(false);
    expect(
      matches({ changes: { x: "3" } }, { changes: { x: "3", y: "1" } }),
    ).toBe(false);
  });
  it("rejects the closed form when recursion is required, even with an unused recursive function", async () => {
    const raw = example("triangular");
    const ch = await prepareChallenge(raw);
    const source =
      raw.solution.replaceAll("Somme", "Inutile") +
      "\nFonction Somme(n: Entier): Entier\nDébut\n Retourner n*(n+1) Div 2\nFin";
    const result = await grade(ch, source);
    expect(result.cases.every(Boolean)).toBe(true);
    expect(result.methods).toEqual([false]);
    expect(result.passed).toBe(false);
    await expect(
      prepareChallenge({ ...raw, solution: source }),
    ).rejects.toThrow(/recursiveFunction/);
  });
  it("counts distinct calls independently of their formatting", async () => {
    const raw = example("triangular");
    delete raw.generation;
    raw.cases.push({ ...raw.cases[0], input: "Somme( 4 )" });
    await expect(prepareChallenge(raw)).rejects.toThrow(/three distinct/);
  });
  it("allows individual cases with empty output", async () => {
    const raw = example("larger");
    delete raw.generation;
    raw.solution = raw.solution.replace("Sinon\n        Écrire(b)", "");
    raw.cases[1].expect.output = raw.cases[2].expect.output = "";
    const ch = await prepareChallenge(raw);
    expect((await grade(ch, raw.solution)).passed).toBe(true);
  });
  it.each([
    { schemaVersion: 2 },
    { part: 8 },
    { mode: "program" },
    { methods: ["constructor"] },
    { methods: ["recursiveFunction", "recursiveFunction"] },
    { script: "run()" },
    { routine: "Missing" },
    { solution: "Invalid source" },
    { cases: [{ input: "Somme(0)", expect: { returns: "42" } }] },
    {
      generation: {
        version: 1,
        seed: 0,
        count: 3,
        fields: [{ min: 9, max: 1 }],
      },
    },
    {
      generation: { version: 1, seed: 0, count: 3, fields: [{ lengthOf: 2 }] },
    },
  ])("rejects invalid definitions %j", async (patch) => {
    await expect(
      prepareChallenge({ ...example("triangular"), ...patch }),
    ).rejects.toThrow();
  });
  it("isolates local revisions from saved routine and full program progress", async () => {
    const old = catalog.find((c) => c.id === "positions")!;
    const stored = JSON.stringify({
      completed: true,
      revealed: true,
      mode: "routine",
      draft: { source: "program" },
      routine: { draft: { source: "routine" } },
    });
    const key = "algo.challenges.v1.positions";
    const data = new Map([[key, stored]]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => data.get(k),
      setItem: (k: string, v: string) => data.set(k, v),
    });
    try {
      const ch = await prepareChallenge({
        ...example("raise-values"),
        id: old.id,
      });
      const exercise = {
        ...old,
        localExercise: ch,
        id: localId(ch.definition),
      };
      const work = entry(exercise);
      expect(work.draft.source).toBe(ch.starter);
      expect(work.completed).toBe(false);
      work.draft.source = "private";
      save(exercise);
      expect(
        entry({ ...exercise, id: localId({ ...ch.definition, revision: 2 }) })
          .draft.source,
      ).toBe(ch.starter);
      expect(entry(old)).toMatchObject(JSON.parse(stored));
      expect(data.get(key)).toBe(stored);
      expect(catalog.some((c) => c.id.startsWith("local."))).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("Structured routine grading", () => {
  const base = { ...example("raise-values"), generation: undefined };
  it("follows list links, including calls on the empty list", async () => {
    const ch = await prepareChallenge({
      ...base,
      methods: ["linkedTraversal", "iterative"],
      routine: "Compter",
      solution: `Type
 Liste = ^Noeud
 Noeud = Enregistrement
   x: Entier
   suivant: Liste
 Fin Enregistrement
Fonction Compter(p: Liste): Entier
Var n: Entier
Début
 n ← 0
 TantQue p <> nil Faire
   n ← n + 1
   p ← p^.suivant
 Fin TantQue
 Retourner n
Fin`,
      cases: ["nil", "[2]", "[2, 7]"].map((s, i) => ({
        input: "Compter(" + s + ")",
        expect: { returns: String(i) },
      })),
    });
    expect((await grade(ch, ch.definition.solution)).passed).toBe(true);
  });
  it("checks a record mutation", async () => {
    const ch = await prepareChallenge({
      ...base,
      methods: ["record", "byReference"],
      routine: "Doubler",
      solution:
        "Type\n Note = Enregistrement\n x: Entier\n Fin Enregistrement\nProcédure Doubler(Var t:Note)\nDébut\n t.x ← t.x * 2\nFin",
      cases: [0, -1, 9].map((x) => ({
        input: "Doubler({x:" + x + "})",
        expect: { changes: { t: { ".x": String(2 * x) } } },
      })),
    });
    expect(
      (await grade(ch, ch.definition.solution.replace("* 2", "* 3"))).cases,
    ).toEqual([true, false, false]);
  });
  it("checks final file contents in a fresh filesystem for each call", async () => {
    const ch = await prepareChallenge({
      ...base,
      methods: ["writeFile"],
      routine: "Ajouter",
      solution:
        'Procédure Ajouter(f:Fichier Texte)\nDébut\n Écrire_nl(f,"hi")\nFin',
      cases: ["abc", "a", ""].map((s) => ({
        input: 'Ajouter("' + s + '")',
        handles: { f: { path: "test.txt", mode: "append" } },
        expect: { files: { "test.txt": s + "hi\n" } },
      })),
    });
    expect((await grade(ch, ch.definition.solution)).passed).toBe(true);
    expect(
      (await grade(ch, ch.definition.solution.replace('"hi"', '"bye"'))).passed,
    ).toBe(false);
  });
});
