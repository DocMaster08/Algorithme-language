import { describe, expect, it } from "vitest";

import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";

import { SemanticError } from "../../src/diagnostics/semantic-error.js";
import { TypeResolver } from "../../src/semantics/type-resolver.js";

import { INTEGER_TYPE } from "../../src/semantics/types.js";

function getTypeDeclarations(source: string) {
  const tokens = new Lexer(source).scanTokens();
  const program = new Parser(tokens).parseProgram();

  return program.main.types;
}

function resolveSourceTypes(source: string) {
  const declarations = getTypeDeclarations(source);

  return new TypeResolver(declarations).resolveAll();
}

describe("TypeResolver - primitive types and aliases", () => {
  it("resolves primitive types and aliases", () => {
    const types = resolveSourceTypes(`
      Algorithme Test
      type
        Age = entier
        Nombre = Age
      debut
      fin
    `);

    expect(types.get("age")).toBe(INTEGER_TYPE);
    expect(types.get("nombre")).toBe(INTEGER_TYPE);
  });
});

describe("TypeResolver - forward references", () => {
  it("resolves a record referencing a later record", () => {
    const types = resolveSourceTypes(`
      Algorithme Test
      type
        Etudiant = enregistrement
          naissance: Date
        fin enregistrement

        Date = enregistrement
          jour: entier
          mois: entier
          annee: entier
        fin enregistrement
      debut
      fin
    `);

    const student = types.get("etudiant");

    expect(student?.kind).toBe("record");

    if (student?.kind !== "record") {
      throw new Error("Expected Etudiant to be a record.");
    }

    expect(student.fields.get("naissance")?.type).toBe(
      types.get("date"),
    );
  });
});

it("preserves record identity through aliases", () => {
  const types = resolveSourceTypes(`
    Algorithme Test
    type
      Etudiant = enregistrement
        age: entier
      fin enregistrement

      Eleve = Etudiant
    debut
    fin
  `);

  expect(types.get("eleve")).toBe(types.get("etudiant"));
});

it("resolves arrays of forward-referenced records", () => {
  const types = resolveSourceTypes(`
    Algorithme Test
    type
      Groupe = tableau [1..10] de Etudiant

      Etudiant = enregistrement
        age: entier
      fin enregistrement
    debut
    fin
  `);

  const group = types.get("groupe");

  expect(group?.kind).toBe("array");

  if (group?.kind !== "array") {
    throw new Error("Expected Groupe to be an array.");
  }

  expect(group.elementType).toBe(types.get("etudiant"));
});

describe("TypeResolver - invalid type references", () => {
  it("rejects unknown types", () => {
    expect(() =>
      resolveSourceTypes(`
        Algorithme Test
        type
          Etudiant = Personne
        debut
        fin
      `),
    ).toThrow(SemanticError);
  });

  it("rejects circular aliases", () => {
    expect(() =>
      resolveSourceTypes(`
        Algorithme Test
        type
          A = B
          B = A
        debut
        fin
      `),
    ).toThrow(SemanticError);
  });

  it("rejects recursive records", () => {
    expect(() =>
      resolveSourceTypes(`
        Algorithme Test
        type
          Noeud = enregistrement
            suivant: Noeud
          fin enregistrement
        debut
        fin
      `),
    ).toThrow(SemanticError);
  });
});

describe("TypeResolver - invalid arrays", () => {
  it("rejects arrays containing other arrays", () => {
    expect(() =>
      resolveSourceTypes(`
        Algorithme Test
        type
          Matrice = tableau [1..3] de tableau [1..3] de entier
        debut
        fin
      `),
    ).toThrow(SemanticError);
  });

  it("rejects invalid array bounds", () => {
    expect(() =>
      resolveSourceTypes(`
        Algorithme Test
        type
          Invalid = tableau [5..2] de entier
        debut
        fin
      `),
    ).toThrow(SemanticError);
  });
});

describe("TypeResolver - duplicate declarations", () => {
  it("rejects duplicate type names", () => {
    expect(() =>
      resolveSourceTypes(`
        Algorithme Test
        type
          Age = entier
          age = reel
        debut
        fin
      `),
    ).toThrow(SemanticError);
  });

  it("rejects duplicate record fields", () => {
    expect(() =>
      resolveSourceTypes(`
        Algorithme Test
        type
          Personne = enregistrement
            age: entier
            Age: reel
          fin enregistrement
        debut
        fin
      `),
    ).toThrow(SemanticError);
  });
});