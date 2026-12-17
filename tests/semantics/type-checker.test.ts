import { describe, expect, it } from "vitest";

import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";

import { SemanticError } from "../../src/diagnostics/semantic-error.js";
import { SemanticAnalyzer } from "../../src/semantics/semantic-analyzer.js";
import { TypeChecker } from "../../src/semantics/type-checker.js";
import { TypeResolver } from "../../src/semantics/type-resolver.js";

import {
  BOOLEAN_TYPE,
  INTEGER_TYPE,
  REAL_TYPE,
  STRING_TYPE,
} from "../../src/semantics/types.js";

function parseExpression(source: string) {
  const tokens = new Lexer(source).scanTokens();
  return new Parser(tokens).parseExpression();
}

function prepare(source: string) {
  const tokens = new Lexer(source).scanTokens();
  const program = new Parser(tokens).parseProgram();

  const symbols = new SemanticAnalyzer().analyze(program);

  const typeResolver = new TypeResolver(program.main.types);
  typeResolver.resolveAll();

  const checker = new TypeChecker(symbols, typeResolver);

  return { program, checker };
}

it("infers numeric expression types", () => {
  const { program, checker } = prepare(`
    Algorithme Test
    var
      age: entier
      moyenne: reel
    debut
      moyenne <- age + 2.5
    fin
  `);

  const statement = program.main.body[0];

  if (statement?.kind !== "AssignmentStatement") {
    throw new Error("Expected an assignment.");
  }

  expect(checker.inferExpression(statement.value, "main")).toBe(REAL_TYPE);
});

it("infers string concatenation as CHAINE", () => {
  const { program, checker } = prepare(`
    Algorithme Test
    var
      nom: chaine
    debut
      nom <- "Jean" + " Dupont"
    fin
  `);

  const statement = program.main.body[0];

  if (statement?.kind !== "AssignmentStatement") {
    throw new Error("Expected an assignment.");
  }

  expect(checker.inferExpression(statement.value, "main")).toBe(STRING_TYPE);
});

it("rejects incompatible binary operands", () => {
  const { checker } = prepare(`
    Algorithme Test
    var
      age: entier
    debut
    fin
  `);

  const expression = parseExpression('age + "hello"');

  expect(() => checker.inferExpression(expression, "main")).toThrow(
    SemanticError,
  );
});

it("infers array element and record field types", () => {
  const { program, checker } = prepare(`
    Algorithme Test
    type
      Date = enregistrement
        annee: entier
      fin enregistrement

      Etudiant = enregistrement
        naissance: Date
      fin enregistrement

      Notes = tableau [1..5] de reel
    var
      etudiant: Etudiant
      notes: Notes
      resultat: entier
      moyenne: reel
    debut
      resultat <- etudiant.naissance.annee
      moyenne <- notes[1]
    fin
  `);

  const fieldAssignment = program.main.body[0];
  const indexAssignment = program.main.body[1];

  if (
    fieldAssignment?.kind !== "AssignmentStatement" ||
    indexAssignment?.kind !== "AssignmentStatement"
  ) {
    throw new Error("Expected assignments.");
  }

  expect(checker.inferExpression(fieldAssignment.value, "main")).toBe(
    INTEGER_TYPE,
  );

  expect(checker.inferExpression(indexAssignment.value, "main")).toBe(
    REAL_TYPE,
  );
});

it("infers function return types and validates arguments", () => {
  const { program, checker } = prepare(`
    fonction doubler(x: reel): reel
    debut
      retourner x * 2
    fin

    Algorithme Test
    var
      resultat: reel
    debut
      resultat <- doubler(10)
    fin
  `);

  const statement = program.main.body[0];

  if (statement?.kind !== "AssignmentStatement") {
    throw new Error("Expected an assignment.");
  }

  expect(checker.inferExpression(statement.value, "main")).toBe(REAL_TYPE);
});

describe("TypeChecker - assignments", () => {
  it("allows integer-to-real assignment", () => {
    const { program, checker } = prepare(`
      Algorithme Test
      var
        moyenne: reel
      debut
        moyenne <- 20
      fin
    `);

    const statement = program.main.body[0];

    if (statement?.kind !== "AssignmentStatement") {
      throw new Error("Expected an assignment.");
    }

    expect(() =>
      checker.checkAssignment(statement.target, statement.value, "main"),
    ).not.toThrow();
  });

  it("rejects real-to-integer assignment", () => {
    const { program, checker } = prepare(`
    Algorithme Test
    var
      age: entier
    debut
      age <- 20
    fin
  `);

    const statement = program.main.body[0];

    if (statement?.kind !== "AssignmentStatement") {
      throw new Error("Expected an assignment.");
    }

    const realValue = parseExpression("20.5");

    expect(() =>
      checker.checkAssignment(statement.target, realValue, "main"),
    ).toThrow(SemanticError);
  });
});

it("accepts ordered comparisons between characters", () => {
  const { checker } = prepare(`
    Algorithme Test
    debut
    fin
  `);

  const expression = parseExpression("'a' < 'z'");

  expect(checker.inferExpression(expression, "main")).toBe(BOOLEAN_TYPE);
});

it("rejects ordered comparisons between strings", () => {
  const { checker } = prepare(`
    Algorithme Test
    debut
    fin
  `);

  const expression = parseExpression('"abc" < "xyz"');

  expect(() => checker.inferExpression(expression, "main")).toThrow(
    SemanticError,
  );
});

it("accepts equality comparisons between strings", () => {
  const { checker } = prepare(`
    Algorithme Test
    debut
    fin
  `);

  const expression = parseExpression('"abc" = "xyz"');

  expect(checker.inferExpression(expression, "main")).toBe(BOOLEAN_TYPE);
});

