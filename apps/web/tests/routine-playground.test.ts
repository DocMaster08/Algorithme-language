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
  argument,
  generateSample,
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
it("discovers allocated pointer inputs alongside other routines", () => {
  const lib = ok(
    compileRoutines(
      "Procédure Observe(p: ^Entier)\nDébut\n Écrire(1)\nFin\nFonction Test(): Entier\nDébut\n Retourner 2\nFin",
    ),
  );
  expect(lib.signatures[0]?.parameters[0]).toMatchObject({
    pointer: true,
    primitive: "ENTIER",
  });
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

describe.each(["school", "university"] as const)(
  "structured routines · %s",
  (edition) => {
    const named = (title: string) =>
      example(
        edition,
        routineExamples(edition === "school").findIndex(
          (e) => e.title === title,
        ),
      );
    it("generates and runs every structured example", async () => {
      for (const ex of routineExamples(edition === "school").slice(4, -1)) {
        const library = named(ex.title);
        for (const sig of library.signatures) {
          const args = createFields(structuredClone(sig)).map(argument);
          ok(await library.invoke({ name: sig.name, args }, io));
        }
      }
    });
    it("preserves named record fields, quoting, and copy semantics", async () => {
      const lib = named("Student record");
      const { changes } = await call(lib, 'Bonus({note:12.5, nom:"A, B"})');
      expect(changes[0]!.before.entries).toEqual([
        { index: ".nom", value: "A, B" },
        { index: ".note", value: "12.5" },
      ]);
      expect(changes[0]!.after.entries[1]!.value).toBe("13.5");
      expect(() => parseCall(lib.signatures, "Bonus({note:2})")).toThrow(/nom/);
      expect(() =>
        parseCall(lib.signatures, 'Bonus({note:2,nom:"A",note:1})'),
      ).toThrow(/Duplicate/);
    });
    it("runs Allouer for nil and mutates allocated cells", async () => {
      const lib = named("Allocate a pointer");
      for (const [value, expected] of [
        ["nil", "1"],
        ["14", "15"],
      ]) {
        const ref = (await call(lib, "Incrementer(" + value + ")")).changes[0]!;
        expect(ref.before.entries[0]!.value).toBe(value);
        expect(ref.after.entries[0]!.value).toBe(expected);
      }
    });
    it("reports mutation through a pointer passed by value and release through an alias", async () => {
      const lib = ok(
        compileRoutines(
          `Procédure Maj(p: ^Entier)
Début
 p^ ← 7
Fin
Procédure Retirer(p: ^Entier)
Début
 Libérer(p)
Fin`,
          edition,
        ),
      );
      expect(
        (await call(lib, "Maj(2)")).changes[0]?.after.entries[0]?.value,
      ).toBe("7");
      expect(
        (await call(lib, "Retirer(2)")).changes[0]?.after.entries[0]?.value,
      ).toBe("released");
    });
    it("creates a linked list from a vector, including nil", async () => {
      const lib = named("Linked list");
      for (const empty of ["nil", "[]"])
        expect(
          (await call(lib, "Compter(" + empty + ")")).returned!.entries[0]
            ?.value,
        ).toBe("0");
      const ref = (await call(lib, "Ajouter([3,5], 1)")).changes[0]!;
      expect(ref.before.entries.map((e) => e.value)).toEqual(["3", "5", "nil"]);
      expect(ref.after.entries.map((e) => e.value)).toEqual([
        "1",
        "3",
        "5",
        "nil",
      ]);
      expect(ref.after.chain?.slice(1)).toEqual(ref.before.chain);
      const text = Array.from({ length: 1000 }, (_, i) => i).join(",");
      expect(
        (await call(lib, "Compter([" + text + "])")).returned!.entries[0]
          ?.value,
      ).toBe("1000");
    });
    it("follows declared names in multi-field lists and terminates snapshots on cycles", async () => {
      const lib = ok(
        compileRoutines(
          `Type
 Cellule = Enregistrement
    nom: Chaîne
    prix: Entier
    lien: ^Cellule
 Fin Enregistrement
Procédure Boucle(Var p: ^Cellule)
Début
 p^.lien ← p
Fin`,
          edition,
        ),
      );
      const ref = (
        await call(lib, 'Boucle([{nom:"A",prix:3},{nom:"B",prix:6}])')
      ).changes[0]!;
      expect(ref.before.entries).toContainEqual({
        index: "#2.nom",
        value: "B",
      });
      expect(ref.after.entries.at(-1)?.value).toBe("↩ #1");
    });
    it("links N to the allocation length and checks actual dynamic bounds", async () => {
      const lib = named("Dynamic array");
      const fields = createFields(lib.signatures[0]!);
      fields[0]!.nil = true;
      syncLinks(fields);
      expect(fields[1]!.cells).toEqual(["0"]);
      const ref = (await call(lib, "Doubler([5,6],2)")).changes[0]!;
      expect(ref.after.entries).toContainEqual({ index: "^[2]", value: "12" });
      await expect(call(lib, "Doubler([5],2)")).rejects.toThrow(
        /out of bounds/,
      );
      await expect(call(lib, "Doubler(nil,1)")).rejects.toThrow(/nil/);
    });
    it("reads multiline text with a fresh file cursor on each invocation", async () => {
      const lib = named("Read a text file");
      const fields = createFields(lib.signatures[0]!);
      fields[0]!.cells = ["a\r\nb\n"];
      for (let i = 0; i < 2; i++) {
        const output: string[] = [];
        const result = ok(
          await lib.invoke(
            { name: "Lignes", args: fields.map(argument) },
            { ...io, writeLine: (line) => output.push(line) },
          ),
        );
        expect(result.returned!.entries[0]!.value).toBe("2");
        expect(output).toEqual(["a", "b"]);
      }
    });
    it("supports reading records and writing typed values", async () => {
      const lib = named("File of records");
      const result = await call(
        lib,
        'TotalPrix([{nom: "X", prix: 10},{nom:"Y",prix:4}])',
      );
      expect(result.returned!.entries[0]?.value).toBe("14");
      const write = ok(
        compileRoutines(
          `Procédure Ajout(Var f:Fichier de Entier)
Début
 Écrire(f,42)
 Fermer(f)
Fin`,
          edition,
        ),
      );
      const { fields } = parseCall(write.signatures, "Ajout([1,2])");
      for (const mode of ["append", "write"] as const) {
        fields[0]!.file = { path: "notes.dat", mode };
        const result = ok(
          await write.invoke({ name: "Ajout", args: fields.map(argument) }, io),
        );
        expect(
          result.changes.at(-1)!.after.entries.map((e) => e.value),
        ).toEqual(mode === "append" ? ["1", "2", "42"] : ["42"]);
      }
    });
    it("exposes seeded closed files to Ouvrir and keeps outputs after Fermer", async () => {
      const lib = ok(
        compileRoutines(
          `Procédure Copie(Var f:Fichier Texte)
Var
 g: Fichier Texte
 s: Chaîne
Début
 Ouvrir("in.txt",f,"r")
 Lire_ligne(f,s)
 Fermer(f)
 Ouvrir("out.txt",g,"w")
 Écrire_nl(g,s)
 Fermer(g)
Fin`,
          edition,
        ),
      );
      const { fields } = parseCall(lib.signatures, 'Copie("Bonjour")');
      fields[0]!.file = { path: "in.txt", mode: "closed" };
      const result = ok(
        await lib.invoke({ name: "Copie", args: fields.map(argument) }, io),
      );
      expect(
        result.changes.find((c) => c.file && c.name === "out.txt")!.after
          .entries[0]?.value,
      ).toBe("Bonjour\n");
    });
  },
);
it("passes arrays of records and returns nested records with pointer fields", async () => {
  const lib = ok(
    compileRoutines(`Type
 Point = Enregistrement
  x: Entier
  y: ^Entier
 Fin Enregistrement
 Bloc = Enregistrement
  origine: Point
 Fin Enregistrement
 Tab = Tableau [2..3] de Bloc
Fonction Premier(T:Tab): Bloc
Début
 Retourner T[2]
Fin`),
  );
  const result = await call(
    lib,
    "Premier([{origine:{x:9007199254740995,y:4}}])",
  );
  expect(result.returned!.entries).toEqual([
    { index: ".origine.x", value: "9007199254740995" },
    { index: ".origine.y^", value: "4" },
  ]);
  expect(() =>
    generateSample(lib.signatures[0]!.parameters[0]!, [3]),
  ).toThrow();
});

it("can seed text by name without passing a file handle", async () => {
  const lib = ok(
    compileRoutines(`Fonction Premier(nom: Chaîne): Chaîne
Var
 f: Fichier Texte
 ch: Chaîne
Début
 Ouvrir(nom,f,"r")
 Lire_ligne(f,ch)
 Fermer(f)
 Retourner ch
Fin`),
  );
  const req = { name: "Premier", args: [{ shape: [], cells: ["in.txt"] }] };
  const fixture = { path: "in.txt", text: "hello\nthere" };
  const result = ok(await lib.invoke({ ...req, textFiles: [fixture] }, io));
  expect(result.returned!.entries[0]?.value).toBe("hello");
  expect(
    (await lib.invoke({ ...req, textFiles: [fixture, fixture] }, io)).ok,
  ).toBe(false);
  expect((await lib.invoke(req, io)).ok).toBe(false);
});
