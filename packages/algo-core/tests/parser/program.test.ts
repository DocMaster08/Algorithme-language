import { describe, expect, it } from "vitest";

import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";

function parseProgram(source: string) {
  const tokens = new Lexer(source).scanTokens();
  return new Parser(tokens).parseProgram();
}

describe("Parser - complete programs", () => {
  it("parses an empty algorithm", () => {
    const program = parseProgram(`
      Algorithme Vide
      debut
      fin
    `);

    expect(program).toMatchObject({
      kind: "Program",
      subprograms: [],
      main: {
        kind: "MainAlgorithm",
        name: { name: "Vide" },
        body: [],
      },
    });
  });

  it("parses variable declarations and statements", () => {
    const program = parseProgram(`
      Algorithme Somme
      var
        a, b, resultat: entier
      debut
        lire(a, b)
        resultat <- a + b
        ecrire(resultat)
      fin
    `);

    expect(program.main.variables).toHaveLength(1);

    expect(program.main.variables[0]?.names).toHaveLength(3);

    expect(program.main.body.map((stmt) => stmt.kind)).toEqual([
      "ReadStatement",
      "AssignmentStatement",
      "WriteStatement",
    ]);
  });

  it("parses constants", () => {
    const program = parseProgram(`
      Algorithme Test
      const
        N: entier = 10
        PI: reel = 3.14
      debut
      fin
    `);

    expect(program.main.constants).toHaveLength(2);

    expect(program.main.constants[0]?.name.name).toBe("N");
  });

  it("parses record type declarations", () => {
    const program = parseProgram(`
      Algorithme Test
      type
        Etudiant: enregistrement
          nom: chaine
          age: entier
        fin enregistrement
      debut
      fin
    `);

    const declaration = program.main.types[0];

    expect(declaration?.name.name).toBe("Etudiant");

    expect(declaration?.definition).toMatchObject({
      kind: "RecordTypeDefinition",
    });

    if (declaration?.definition.kind === "RecordTypeDefinition") {
      expect(declaration.definition.fields).toHaveLength(2);
    }
  });

  it("parses array type declarations", () => {
    const program = parseProgram(`
      Algorithme Test
      type
        Notes: tableau [1..10] de reel
        Matrice: tableau [0..9, 0..9] de entier
      debut
      fin
    `);

    expect(program.main.types[0]?.definition).toMatchObject({
      kind: "ArrayType",
      bounds: [{ lower: 1n, upper: 10n }],
    });

    expect(program.main.types[1]?.definition).toMatchObject({
      kind: "ArrayType",
      bounds: [
        { lower: 0n, upper: 9n },
        { lower: 0n, upper: 9n },
      ],
    });
  });

  it("parses negative array bounds", () => {
    const program = parseProgram(`
      Algorithme Test
      var
        T: tableau [-5..5] de entier
      debut
      fin
    `);

    const type = program.main.variables[0]?.type;

    expect(type).toMatchObject({
      kind: "ArrayType",
      bounds: [{ lower: -5n, upper: 5n }],
    });
  });

  it("parses type aliases", () => {
    const program = parseProgram(`
      Algorithme Test
      type
        Age = entier
        Nombre = Age
      debut
      fin
    `);

    expect(program.main.types).toHaveLength(2);

    expect(program.main.types[0]?.definition).toMatchObject({
      kind: "PrimitiveType",
      name: "ENTIER",
    });

    expect(program.main.types[1]?.definition).toMatchObject({
      kind: "NamedType",
      normalizedName: "age",
    });
  });

  it("parses functions", () => {
    const program = parseProgram(`
      fonction doubler(x: entier): entier
      debut
        retourner x * 2
      fin

      Algorithme Test
      var
        resultat: entier
      debut
        resultat <- doubler(10)
      fin
    `);

    expect(program.subprograms).toHaveLength(1);

    expect(program.subprograms[0]).toMatchObject({
      kind: "FunctionDeclaration",
      name: { name: "doubler" },
      parameters: [
        {
          names: [{ name: "x" }],
          byReference: false,
        },
      ],
      returnType: {
        kind: "PrimitiveType",
        name: "ENTIER",
      },
    });
  });

  it("parses procedures and reference parameters", () => {
    const program = parseProgram(`
      procedure echanger(var a, b: entier)
      var
        temp: entier
      debut
        temp <- a
        a <- b
        b <- temp
      fin

      Algorithme Test
      debut
        echanger(x, y)
      fin
    `);

    expect(program.subprograms[0]).toMatchObject({
      kind: "ProcedureDeclaration",
      parameters: [
        {
          names: [{ name: "a" }, { name: "b" }],
          byReference: true,
        },
      ],
      variables: [{ names: [{ name: "temp" }] }],
    });
  });

  it("parses multiple subprograms", () => {
    const program = parseProgram(`
      procedure afficher()
      debut
        ecrire("Hello")
      fin

      fonction calculer(): entier
      debut
        retourner 10
      fin

      Algorithme Test
      debut
        afficher()
        ecrire(calculer())
      fin
    `);

    expect(program.subprograms).toHaveLength(2);
    expect(program.subprograms[0]?.kind).toBe("ProcedureDeclaration");
    expect(program.subprograms[1]?.kind).toBe("FunctionDeclaration");
  });

  it("accepts a final line without a physical newline", () => {
    const program = parseProgram("Algorithme Test\ndebut\nfin");

    expect(program.main.name.name).toBe("Test");
  });

  it("rejects a program without a main algorithm", () => {
    expect(() => parseProgram("ecrire(10)")).toThrow();
  });

  it("rejects unexpected content after the main algorithm", () => {
    expect(() =>
      parseProgram(`
        Algorithme Test
        debut
        fin

        Algorithme Autre
        debut
        fin
      `),
    ).toThrow();
  });
});
