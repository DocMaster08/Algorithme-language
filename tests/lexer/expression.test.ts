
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
