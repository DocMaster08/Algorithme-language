import { describe, expect, it } from "vitest";

import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";

import { SemanticError } from "../../src/diagnostics/semantic-error.js";
import { SemanticAnalyzer } from "../../src/semantics/semantic-analyzer.js";

function analyzeSource(source: string) {
  const tokens = new Lexer(source).scanTokens();
  const program = new Parser(tokens).parseProgram();

  return new SemanticAnalyzer().analyze(program);
}

it("registers global types and main variables", () => {
  const symbols = analyzeSource(`
    Algorithme Test
    type
      Age = entier
    var
      ageEtudiant: Age
    debut
    fin
  `);

  expect(symbols.lookupType("age")).toBeDefined();

  const variable = symbols.lookup("main", "ageetudiant");

  expect(variable?.kind).toBe("variable");
  expect(variable?.type).toEqual(symbols.lookupType("age")?.type);
});

it("creates independent scopes for subprograms", () => {
  const symbols = analyzeSource(`
    fonction calculer(a: entier): reel
    var
      resultat: reel
    debut
      retourner resultat
    fin

    procedure afficher(var valeur: entier)
    debut
      ecrire(valeur)
    fin

    Algorithme Test
    var
      resultat: entier
    debut
    fin
  `);

  expect(symbols.getScope("function:calculer")).toBeDefined();
  expect(symbols.getScope("procedure:afficher")).toBeDefined();

  expect(symbols.lookup("function:calculer", "a")?.kind).toBe("parameter");

  expect(symbols.lookup("procedure:afficher", "valeur")?.byReference).toBe(
    true,
  );

  expect(symbols.lookup("main", "resultat")?.type.kind).toBe("primitive");

  expect(symbols.lookup("function:calculer", "resultat")).toBeDefined();
});

it("rejects duplicate variables in the same scope", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        age: entier
        Age: reel
      debut
      fin
    `),
  ).toThrow(SemanticError);
});

it("rejects duplicate function and procedure names", () => {
  expect(() =>
    analyzeSource(`
      fonction calculer(): entier
      debut
        retourner 1
      fin

      procedure calculer()
      debut
      fin

      Algorithme Test
      debut
      fin
    `),
  ).toThrow(SemanticError);
});

it("rejects unknown types in declarations", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        valeur: TypeInconnu
      debut
      fin
    `),
  ).toThrow(SemanticError);

  expect(() =>
    analyzeSource(`
      procedure afficher(valeur: TypeInconnu)
      debut
      fin

      Algorithme Test
      debut
      fin
    `),
  ).toThrow(SemanticError);
});
