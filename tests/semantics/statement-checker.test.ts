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

it("accepts valid assignments, conditions, and loops", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        age: entier
        fini: booleen
        moyenne: reel
      debut
        moyenne <- age + 2.5

        si age > 18 et non fini alors
          age <- age + 1
        sinon
          age <- 0
        fin si

        tant que age < 20 faire
          age <- age + 1
        fin tant que

        repeter
          age <- age - 1
        jusqu'a age = 18
      fin
    `),
  ).not.toThrow();
});

it("rejects incompatible assignments", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        age: entier
      debut
        age <- "vingt"
      fin
    `),
  ).toThrow(SemanticError);
});

it("requires boolean conditions", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        age: entier
      debut
        si age alors
          ecrire(age)
        fin si
      fin
    `),
  ).toThrow(SemanticError);
});

it("requires matching mutable targets in lire", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        age: entier
        nom: chaine
      debut
        lire(age, nom)
      fin
    `),
  ).toThrow(SemanticError);
});

it("rejects incompatible function return values", () => {
  expect(() =>
    analyzeSource(`
      fonction calculer(): entier
      debut
        retourner "hello"
      fin

      Algorithme Test
      debut
      fin
    `),
  ).toThrow(SemanticError);
});

it("accepts assignment to a function's own name", () => {
  expect(() =>
    analyzeSource(`
      fonction doubler(x: entier): entier
      debut
        doubler <- x * 2
      fin

      Algorithme Test
      debut
      fin
    `),
  ).not.toThrow();
});

it("rejects incompatible procedure arguments", () => {
  expect(() =>
    analyzeSource(`
      procedure afficher(age: entier)
      debut
        ecrire(age)
      fin

      Algorithme Test
      debut
        afficher("hello")
      fin
    `),
  ).toThrow(SemanticError);
});

it("rejects non-integer loop variables", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        i: reel
      debut
        pour i de 1 a 10 faire
          ecrire(i)
        fin pour
      fin
    `),
  ).toThrow(SemanticError);
});

it("rejects incompatible selection labels", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      var
        age: entier
      debut
        selon age faire
          "jeune":
            ecrire(age)
        fin selon
      fin
    `),
  ).toThrow(SemanticError);
});

it("rejects incompatible constant initializers", () => {
  expect(() =>
    analyzeSource(`
      Algorithme Test
      const
        AGE: entier = "vingt"
      debut
      fin
    `),
  ).toThrow(SemanticError);
});