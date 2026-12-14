
import { describe, expect, it } from "vitest";

import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";

function parse(source: string) {
  const tokens = new Lexer(source).scanTokens();
  const parser = new Parser(tokens);

  return parser.parseExpression();
}

describe("Parser - expressions", () => {
  it("parses integer literals", () => {
    const expression = parse("42");

    expect(expression).toMatchObject({
      kind: "IntegerLiteral",
      value: 42n,
    });
  });

  it("parses real literals", () => {
    const expression = parse("3.14");

    expect(expression).toMatchObject({
      kind: "RealLiteral",
      value: 3.14,
    });
  });

  it("parses boolean literals", () => {
    expect(parse("Vrai")).toMatchObject({
      kind: "BooleanLiteral",
      value: true,
    });
  });

  it("parses identifiers", () => {
    expect(parse("élève")).toMatchObject({
      kind: "Identifier",
      name: "élève",
      normalizedName: "élève",
    });
  });

  it("respects multiplication precedence", () => {
    expect(parse("10 + 5 * 2")).toMatchObject({
      kind: "BinaryExpression",
      operator: "PLUS",
      right: {
        kind: "BinaryExpression",
        operator: "STAR",
      },
    });
  });

  it("uses left associativity for subtraction", () => {
    expect(parse("10 - 5 - 2")).toMatchObject({
      kind: "BinaryExpression",
      operator: "MINUS",
      left: {
        kind: "BinaryExpression",
        operator: "MINUS",
      },
    });
  });

  it("uses right associativity for exponentiation", () => {
    expect(parse("2 ^ 3 ^ 2")).toMatchObject({
      kind: "BinaryExpression",
      operator: "CARET",
      right: {
        kind: "BinaryExpression",
        operator: "CARET",
      },
    });
  });

  it("respects unary minus precedence", () => {
    expect(parse("-2 ^ 2")).toMatchObject({
      kind: "UnaryExpression",
      operator: "MINUS",
      operand: {
        kind: "BinaryExpression",
        operator: "CARET",
      },
    });
  });

  it("supports explicit grouping", () => {
    expect(parse("(2 + 3) * 4")).toMatchObject({
      kind: "BinaryExpression",
      operator: "STAR",
      left: {
        kind: "GroupingExpression",
      },
    });
  });

  it("supports nested expressions", () => {
    expect(parse("((10 + 5) * 2) / 3")).toMatchObject({
      kind: "BinaryExpression",
      operator: "SLASH",
    });
  });
});

describe("Parser - comparisons and logical operators", () => {
  it("parses comparison operators", () => {
    const operators = [
      "=", "<>", "!=", "<", "<=", ">", ">=",
    ];

    for (const operator of operators) {
      expect(() => parse(`a ${operator} b`)).not.toThrow();
    }
  });

  it("parses logical AND", () => {
    expect(parse("a et b")).toMatchObject({
      kind: "BinaryExpression",
      operator: "ET",
    });
  });

  it("parses logical OR", () => {
    expect(parse("a ou b")).toMatchObject({
      kind: "BinaryExpression",
      operator: "OU",
    });
  });

  it("respects comparison and logical precedence", () => {
    expect(parse("a < b et c ou d")).toMatchObject({
      kind: "BinaryExpression",
      operator: "OU",
      left: {
        kind: "BinaryExpression",
        operator: "ET",
        left: {
          kind: "BinaryExpression",
          operator: "LESS",
        },
      },
    });
  });

  it("rejects chained comparisons", () => {
    expect(() => parse("a < b < c")).toThrow(
      /Comparison operators cannot be chained/,
    );
  });

  it("supports logical negation", () => {
    expect(parse("non Vrai")).toMatchObject({
      kind: "UnaryExpression",
      operator: "NON",
    });
  });
});

describe("Parser - function calls", () => {
  it("parses a function call", () => {
    expect(parse("calculer(10, 20)")).toMatchObject({
      kind: "CallExpression",
      arguments: [
        { kind: "IntegerLiteral", value: 10n },
        { kind: "IntegerLiteral", value: 20n },
      ],
    });
  });

  it("supports empty argument lists", () => {
    expect(parse("calculer()")).toMatchObject({
      kind: "CallExpression",
      arguments: [],
    });
  });

  it("supports expressions as arguments", () => {
    expect(parse("calculer(a + 2, b * 3)")).toMatchObject({
      kind: "CallExpression",
      arguments: [
        { kind: "BinaryExpression", operator: "PLUS" },
        { kind: "BinaryExpression", operator: "STAR" },
      ],
    });
  });

  it("supports nested function calls", () => {
    expect(parse("calculer(max(a, b), c)")).toMatchObject({
      kind: "CallExpression",
      arguments: [
        { kind: "CallExpression" },
        { kind: "Identifier", name: "c" },
      ],
    });
  });
});

describe("Parser - indexing and field access", () => {
  it("parses one-dimensional indexing", () => {
    expect(parse("notes[i]")).toMatchObject({
      kind: "IndexExpression",
      target: {
        kind: "Identifier",
        name: "notes",
      },
      indices: [
        { kind: "Identifier", name: "i" },
      ],
    });
  });

  it("parses two-dimensional indexing", () => {
    expect(parse("M[i, j]")).toMatchObject({
      kind: "IndexExpression",
      indices: [
        { kind: "Identifier", name: "i" },
        { kind: "Identifier", name: "j" },
      ],
    });
  });

  it("parses record field access", () => {
    expect(parse("etudiant.nom")).toMatchObject({
      kind: "FieldAccessExpression",
      fieldName: "nom",
      target: { kind: "Identifier" },
    });
  });

  it("parses chained postfix expressions", () => {
    expect(
      parse("etudiants[i].notes[j]"),
    ).toMatchObject({
      kind: "IndexExpression",
      target: {
        kind: "FieldAccessExpression",
        target: {
          kind: "IndexExpression",
        },
      },
    });
  });

  it("parses string indexing", () => {
    expect(parse('nom[1]')).toMatchObject({
      kind: "IndexExpression",
    });
  });

  it("rejects empty indexing", () => {
    expect(() => parse("notes[]")).toThrow();
  });
});