import { describe, it, expect } from "vitest";
import {
  assembleDeclarations,
  compile,
  compileRoutines,
  splitDeclarations,
  type Result,
  type RoutineLibrary,
  type Edition,
  type ParameterInfo,
} from "@algo/core";
import {
  createFields,
  generate,
  parseCall,
  paste,
  syncLinks,
  type Settings,
} from "@algo/testing";
import { routineExamples } from "../src/features/playground/examples.js";

function ok<T>(result: Result<T>): T {
  if (!result.ok) throw Error(result.diagnostic.message);
  return result.value;
}
const io = { readLine: async () => undefined, writeLine() {} };
function example(edition: Edition, index: number) {
  const school = edition === "school";
  const { source } = routineExamples(school)[index]!;
  if (!school) return ok(compileRoutines(source, edition));
  const split = splitDeclarations(source, true);
  const built = assembleDeclarations(split.source, split.rows, true);
  expect(built.issue).toBeUndefined();
  return ok(compileRoutines(built.source, edition));
}
async function call(library: RoutineLibrary, text: string) {
  const { routine, fields } = parseCall(library.signatures, text);
  return ok(await library.invoke({ name: routine.name, args: fields }, io));
}
describe.each(["school", "university"] as const)(
  "standalone routines · %s",
  (edition) => {
    it("runs two signatures, with full precision and independent inputs", async () => {
      const lib = example(edition, 0);
      expect(lib.signatures.map((s) => s.name)).toEqual(["Somme", "Permuter"]);
      expect(
        (await call(lib, "somme([9007199254740993, -5, 7], 3)")).returned
          ?.entries[0]?.value,
      ).toBe("9007199254740995");
      const swap = await call(lib, "Permuter(10,20)");
      expect(
        swap.changes.map((c) => [
          c.name,
          c.before.entries[0]?.value,
          c.after.entries[0]?.value,
        ]),
      ).toEqual([
        ["a", "10", "20"],
        ["b", "20", "10"],
      ]);
    });
    it("calls helpers and snapshots reference cells at actual bounds", async () => {
      const { changes } = await call(
        example(edition, 1),
        "Inverser([3,4,9],3)",
      );
      const c = changes[0]!;
      expect(c.before.entries.map((e) => e.value)).toEqual(["3", "4", "9"]);
      expect(c.after.entries.map((e) => e.value)).toEqual(["9", "4", "3"]);
      expect(c.after.entries[0]?.index).toBe(edition === "school" ? "0" : "1");
    });
    it("handles non-square matrices and linked dimensions", async () => {
      const lib = example(edition, 2);
      const fields = createFields(lib.signatures[0]!);
      Object.assign(fields[0]!, paste(fields[0]!.parameter, "1 2 3\n4 5 6"));
      syncLinks(fields);
      expect(fields.slice(1).map((f) => f.cells)).toEqual([["2"], ["3"]]);
      expect(
        ok(await lib.invoke({ name: "Total", args: fields }, io)).returned
          ?.entries[0]?.value,
      ).toBe("21");
      expect(
        (await call(lib, "Total([[1,2],[3,4]],2,2)")).returned?.entries[0]
          ?.value,
      ).toBe("10");
    });
    it("runs recursion without a main algorithm", async () => {
      const lib = example(edition, 3);
      expect(
        (await call(lib, "Factorielle(5)")).returned?.entries[0]?.value,
      ).toBe("120");
    });
    it("preserves Lire and Écrire alongside typed arguments", async () => {
      const lib = ok(
        compileRoutines(
          `Procédure Essai(Var n: Entier, r: Réel, b: Booléen, ch: Chaîne, lettre: Caractère)
Début
 Lire(n)
 Écrire(r)
 Écrire(b)
 Écrire(ch)
 Écrire(lettre)
Fin`,
          edition,
        ),
      );
      const { fields } = parseCall(
        lib.signatures,
        'Essai(2, 1.25, vrai, "a, b", "é")',
      );
      const output: string[] = [];
      const result = ok(
        await lib.invoke(
          { name: "Essai", args: fields },
          { readLine: async () => "88", writeLine: (s) => output.push(s) },
        ),
      );
      expect(output).toEqual(["1.25", "Vrai", "a, b", "é"]);
      expect(result.changes[0]?.after.entries[0]?.value).toBe("88");
    });
    it("rejects malformed dimensions, invalid values and stale calls", async () => {
      const lib = example(edition, 0);
      for (const sample of [
        { shape: [21], cells: Array(21).fill("1") },
        { shape: [1], cells: [] },
        { shape: [1], cells: ["hello"] },
        { shape: [1, 1], cells: ["1"] },
      ]) {
        const result = await lib.invoke(
          { name: "Somme", args: [sample, { shape: [], cells: ["1"] }] },
          io,
        );
        expect(result.ok).toBe(false);
      }
      expect((await lib.invoke({ name: "Gone", args: [] }, io)).ok).toBe(false);
      expect((await lib.invoke({ name: "Somme", args: [] }, io)).ok).toBe(
        false,
      );
    });
  },
);
it("keeps full-program validation separate and handles a zero-argument function", async () => {
  const code = "Fonction ValeurFixe(): Entier\nDébut\n ValeurFixe ← 42\nFin";
  expect(compile(code).ok).toBe(false);
  expect(compileRoutines("Algorithme Test\nDébut\nFin").ok).toBe(false);
  expect(
    (await call(ok(compileRoutines(code)), "ValeurFixe()")).returned?.entries[0]
      ?.value,
  ).toBe("42");
});
it("maps diagnostics back to a school table and to the original body", () => {
  const split = splitDeclarations(routineExamples(true)[0]!.source, true);
  expect(split.rows.map((r) => r.scope)).toEqual(["", "Somme", "Permuter"]);
  const broken = split.source.replace("s + T", "oubli + T");
  const built = assembleDeclarations(broken, split.rows, true);
  const result = compileRoutines(built.source, "school");
  expect(result.ok).toBe(false);
  if (!result.ok)
    expect(built.mapSpan(result.diagnostic.span).span.start.offset).toBe(
      broken.indexOf("oubli"),
    );
  split.rows[1]!.definition = "TypeInconnu";
  const bad = assembleDeclarations(split.source, split.rows, true);
  const error = compileRoutines(bad.source, "school");
  expect(error.ok).toBe(false);
  if (!error.ok) expect(bad.mapSpan(error.diagnostic.span).row).toBe(1);
});
it("reports unsupported pointer parameters without hiding useful routines", () => {
  const lib = ok(
    compileRoutines(
      "Procédure Observe(p: ^Entier)\nDébut\n Écrire(1)\nFin\nFonction Test(): Entier\nDébut\n Retourner 2\nFin",
    ),
  );
  expect(lib.signatures[0]?.unsupported).toBeTruthy();
  expect(lib.signatures[1]?.unsupported).toBeUndefined();
});
const vector: ParameterInfo = {
  name: "T",
  type: "Tab",
  primitive: "ENTIER",
  bounds: [{ lower: "-2", upper: "7" }],
  byReference: false,
};
const matrix = { ...vector, bounds: [...vector.bounds, ...vector.bounds] };
const settings: Settings = {
  min: -2,
  max: 7,
  unique: true,
  pattern: "ascending",
};
it("generates a full distinct range, descending, repeated and nearly sorted", () => {
  const sorted = generate(vector, [10], settings);
  expect(sorted).toEqual(Array.from({ length: 10 }, (_, i) => String(i - 2)));
  expect(
    generate(vector, [10], { ...settings, pattern: "descending" }),
  ).toEqual([...sorted].reverse());
  expect(
    generate(vector, [10], { ...settings, pattern: "almost" }),
  ).not.toEqual(sorted);
  expect(
    new Set(
      generate(vector, [4], { ...settings, unique: false, pattern: "same" }),
    ).size,
  ).toBe(1);
  expect(() => generate(vector, [5], { ...settings, max: 0 })).toThrow(
    /duplicates/,
  );
});
it("generates structured matrices and validates shape constraints", () => {
  const sample = (pattern: Settings["pattern"]) =>
    generate(matrix, [2, 2], {
      ...settings,
      min: 3,
      max: 3,
      unique: false,
      pattern,
    });
  expect(sample("identity")).toEqual(["1", "0", "0", "1"]);
  expect(sample("upper")).toEqual(["3", "3", "0", "3"]);
  expect(sample("lower")).toEqual(["3", "0", "3", "3"]);
  expect(sample("diagonal")).toEqual(["3", "0", "0", "3"]);
  const sym = generate(matrix, [3, 3], { ...settings, pattern: "symmetric" });
  expect(sym[1]).toBe(sym[3]);
  expect(sym[2]).toBe(sym[6]);
  expect(() =>
    generate(matrix, [2, 3], { ...settings, pattern: "identity" }),
  ).toThrow();
  expect(() => generate(vector, [11], settings)).toThrow();
});
it("accepts pasted spreadsheets, quoted values and empty samples", () => {
  expect(paste(vector, "1,2\n3,4").cells).toEqual(["1", "2", "3", "4"]);
  expect(paste(matrix, "1\t2\r\n3\t4")).toEqual({
    shape: [2, 2],
    cells: ["1", "2", "3", "4"],
  });
  expect(paste(vector, '["a, b","c d"]')).toEqual({
    shape: [2],
    cells: ["a, b", "c d"],
  });
  expect(paste(vector, "[]")).toEqual({ shape: [0], cells: [] });
  expect(() => paste(matrix, "1 2\n3")).toThrow(/same number/);
  expect(() => paste(vector, "1,,3")).toThrow();
});
it("uses size links even when the size comes first and respects manual overrides", () => {
  const sig = example("school", 0).signatures[0]!;
  sig.parameters.reverse();
  const { fields } = parseCall([sig], "Somme(2,[5,8])");
  expect(fields[0]?.link?.kind).toBe("length");
  fields[0]!.link = { source: 1, kind: "item" };
  syncLinks(fields);
  expect(["5", "8"]).toContain(fields[0]!.cells[0]);
  expect(parseCall([sig], "Somme(1,[5,8])").fields[0]?.link).toBeUndefined();
});

it("keeps small arrays full for an unrelated search target and enforces the cell cap", () => {
  const target: ParameterInfo = { ...vector, name: "x", bounds: [] };
  const [sample] = createFields({
    name: "Chercher",
    parameters: [vector, target],
  });
  expect(sample?.shape).toEqual([10]);
  const large = { lower: "1", upper: "100" };
  expect(() =>
    generate({ ...matrix, bounds: [large, large] }, [100, 100], settings),
  ).toThrow(/4096/);
  const repeated = generate(vector, [10], {
    ...settings,
    unique: false,
    pattern: "duplicates",
  });
  expect(new Set(repeated).size).toBeLessThan(repeated.length);
});
it("preserves custom bounds in matrix mutations and starts fresh on every call", async () => {
  const lib = ok(
    compileRoutines(`Type
  Mat = Tableau [2..3, 5..6] de Entier
Procédure Augmenter(Var M:Mat)
Début
  M[3,5] ← M[3,5] + 1
Fin`),
  );
  const { fields } = parseCall(lib.signatures, "Augmenter([[1,2],[3,4]])");
  for (let i = 0; i < 2; i++) {
    const change = ok(await lib.invoke({ name: "Augmenter", args: fields }, io))
      .changes[0]!;
    expect(change.before.entries[2]).toEqual({ index: "3,5", value: "3" });
    expect(change.after.entries[2]).toEqual({ index: "3,5", value: "4" });
  }
});
