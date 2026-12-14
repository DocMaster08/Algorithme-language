
import { describe, expect, it } from "vitest";

import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";
import { ParseError } from "../../src/diagnostics/parse-error.js";

function parseStatement(source: string) {
  const tokens = new Lexer(source).scanTokens();
  const parser = new Parser(tokens);

  return parser.parseStatement();
}

describe("Parser - assignments", () => {
  it("parses variable assignment", () => {
    expect(parseStatement("x <- 10")).toMatchObject({
      kind: "AssignmentStatement",
      target: {
        kind: "Identifier",
        name: "x",
      },
      value: {
        kind: "IntegerLiteral",
        value: 10n,
      },
    });
  });

  it("parses arithmetic assignments", () => {
    expect(parseStatement("x <- a + b * 2")).toMatchObject({
      kind: "AssignmentStatement",
      value: {
        kind: "BinaryExpression",
        operator: "PLUS",
      },
    });
  });

  it("parses array element assignment", () => {
    expect(parseStatement("T[i] <- 10")).toMatchObject({
      kind: "AssignmentStatement",
      target: {
        kind: "IndexExpression",
      },
    });
  });

  it("parses matrix element assignment", () => {
    expect(parseStatement("M[i, j] <- 10")).toMatchObject({
      kind: "AssignmentStatement",
      target: {
        kind: "IndexExpression",
        indices: [
          { kind: "Identifier" },
          { kind: "Identifier" },
        ],
      },
    });
  });

  it("parses record field assignment", () => {
    expect(parseStatement("etudiant.nom <- 'A'")).toMatchObject({
      kind: "AssignmentStatement",
      target: {
        kind: "FieldAccessExpression",
        fieldName: "nom",
      },
    });
  });

  it("rejects invalid assignment targets", () => {
    expect(() => parseStatement("10 + 5 <- 20")).toThrow(ParseError);
  });
});

describe("Parser - procedure calls", () => {
  it("parses calls with arguments", () => {
    expect(parseStatement("echanger(a, b)")).toMatchObject({
      kind: "CallStatement",
      call: {
        kind: "CallExpression",
        arguments: [
          { kind: "Identifier", name: "a" },
          { kind: "Identifier", name: "b" },
        ],
      },
    });
  });

  it("parses calls without arguments", () => {
    expect(parseStatement("afficher()")).toMatchObject({
      kind: "CallStatement",
      call: {
        kind: "CallExpression",
        arguments: [],
      },
    });
  });
});

describe("Parser - input and output", () => {
  it("parses ecrire", () => {
    expect(parseStatement('ecrire("Bonjour", x)')).toMatchObject({
      kind: "WriteStatement",
      arguments: [
        { kind: "StringLiteral" },
        { kind: "Identifier" },
      ],
    });
  });

  it("allows empty ecrire", () => {
    expect(parseStatement("ecrire()")).toMatchObject({
      kind: "WriteStatement",
      arguments: [],
    });
  });

  it("parses lire", () => {
    expect(parseStatement("lire(a, b)")).toMatchObject({
      kind: "ReadStatement",
      targets: [
        { kind: "Identifier" },
        { kind: "Identifier" },
      ],
    });
  });

  it("supports indexed and field input targets", () => {
    expect(
      parseStatement("lire(T[i], etudiant.age)"),
    ).toMatchObject({
      kind: "ReadStatement",
      targets: [
        { kind: "IndexExpression" },
        { kind: "FieldAccessExpression" },
      ],
    });
  });

  it("rejects non-assignable lire arguments", () => {
    expect(() => parseStatement("lire(a + 5)"))
      .toThrow(ParseError);
  });

  it("rejects empty lire", () => {
    expect(() => parseStatement("lire()"))
      .toThrow(ParseError);
  });
});

describe("Parser - return statements", () => {
  it("parses return with a value", () => {
    expect(parseStatement("retourner a + b")).toMatchObject({
      kind: "ReturnStatement",
      value: {
        kind: "BinaryExpression",
        operator: "PLUS",
      },
    });
  });

  it("parses return without a value", () => {
    expect(parseStatement("retourner")).toMatchObject({
      kind: "ReturnStatement",
      value: null,
    });
  });
});
