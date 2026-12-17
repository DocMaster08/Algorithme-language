import { describe, expect, it } from "vitest";

import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";

function parseStatement(source: string) {
  const tokens = new Lexer(source).scanTokens();
  const parser = new Parser(tokens);

  return parser.parseStatement();
}

describe("Parser - if statements", () => {
  it("parses a simple if", () => {
    expect(
      parseStatement('si x > 10 alors\n ecrire("Big")\nfin si'),
    ).toMatchObject({
      kind: "IfStatement",
      branches: [
        {
          condition: { kind: "BinaryExpression" },
          body: [{ kind: "WriteStatement" }],
        },
      ],
      elseBranch: null,
    });
  });

  it("parses if-else", () => {
    expect(
      parseStatement(
        'si x > 10 alors\n ecrire("Big")\nsinon\n ecrire("Small")\nfin si',
      ),
    ).toMatchObject({
      kind: "IfStatement",
      branches: [{ body: [{ kind: "WriteStatement" }] }],
      elseBranch: [{ kind: "WriteStatement" }],
    });
  });

  it("parses multiple sinon si branches", () => {
    const source = `
      si x > 10 alors
        ecrire(1)
      sinon si x > 5 alors
        ecrire(2)
      sinon si x > 0 alors
        ecrire(3)
      sinon
        ecrire(4)
      fin si
    `;

    expect(parseStatement(source)).toMatchObject({
      kind: "IfStatement",
      branches: [
        { body: [{ kind: "WriteStatement" }] },
        { body: [{ kind: "WriteStatement" }] },
        { body: [{ kind: "WriteStatement" }] },
      ],
      elseBranch: [{ kind: "WriteStatement" }],
    });
  });

  it("supports nested if statements", () => {
    const source = `
      si x > 0 alors
        si x < 10 alors
          ecrire(x)
        fin si
      fin si
    `;

    expect(parseStatement(source)).toMatchObject({
      kind: "IfStatement",
      branches: [
        {
          body: [
            {
              kind: "IfStatement",
            },
          ],
        },
      ],
    });
  });
});

describe("Parser - while statements", () => {
  it("parses a while loop", () => {
    expect(
      parseStatement("tant que i < 10 faire\n i <- i + 1\nfin tant que"),
    ).toMatchObject({
      kind: "WhileStatement",
      condition: { kind: "BinaryExpression" },
      body: [{ kind: "AssignmentStatement" }],
    });
  });

  it("supports nested loops", () => {
    const source = `
      tant que i < 10 faire
        tant que j < 5 faire
          j <- j + 1
        fin tant que
        i <- i + 1
      fin tant que
    `;

    expect(parseStatement(source)).toMatchObject({
      kind: "WhileStatement",
      body: [{ kind: "WhileStatement" }, { kind: "AssignmentStatement" }],
    });
  });
});

describe("Parser - repeat statements", () => {
  it("parses repeat-until", () => {
    expect(
      parseStatement("repeter\n x <- x + 1\njusqu'a x >= 10"),
    ).toMatchObject({
      kind: "RepeatStatement",
      body: [{ kind: "AssignmentStatement" }],
      condition: { kind: "BinaryExpression" },
    });
  });
});

describe("Parser - for statements", () => {
  it("parses a normal for loop", () => {
    expect(
      parseStatement("pour i de 1 a 10 faire\n ecrire(i)\nfin pour"),
    ).toMatchObject({
      kind: "ForStatement",
      variableName: "i",
      normalizedVariableName: "i",
      start: { kind: "IntegerLiteral", value: 1n },
      end: { kind: "IntegerLiteral", value: 10n },
      step: null,
      body: [{ kind: "WriteStatement" }],
    });
  });

  it("parses a descending loop", () => {
    expect(
      parseStatement("pour i de 10 a 1 pas -1 faire\n ecrire(i)\nfin pour"),
    ).toMatchObject({
      kind: "ForStatement",
      step: {
        kind: "UnaryExpression",
        operator: "MINUS",
      },
    });
  });

  it("allows a as an ordinary loop variable elsewhere", () => {
    const source = `
      pour a de 1 a n faire
        ecrire(a)
      fin pour
    `;

    expect(parseStatement(source)).toMatchObject({
      kind: "ForStatement",
      variableName: "a",
      body: [{ kind: "WriteStatement" }],
    });
  });

  it("allows à as the contextual loop separator", () => {
    expect(
      parseStatement("pour i de 1 à 10 faire\n ecrire(i)\nfin pour"),
    ).toMatchObject({
      kind: "ForStatement",
      variableName: "i",
    });
  });
});

describe("Parser - selon statements", () => {
  it("parses a selection with simple labels", () => {
    const source = `
      selon note faire
        1:
          ecrire("One")
        2:
          ecrire("Two")
      fin selon
    `;

    expect(parseStatement(source)).toMatchObject({
      kind: "SelonStatement",
      cases: [
        { labels: [{ start: { kind: "IntegerLiteral" }, end: null }] },
        { labels: [{ start: { kind: "IntegerLiteral" }, end: null }] },
      ],
    });
  });

  it("parses multiple labels and ranges", () => {
    const source = `
      selon note faire
        1, 2:
          ecrire("Low")
        3..5:
          ecrire("Medium")
      fin selon
    `;

    expect(parseStatement(source)).toMatchObject({
      kind: "SelonStatement",
      cases: [
        { labels: [{ end: null }, { end: null }] },
        { labels: [{ end: { kind: "IntegerLiteral" } }] },
      ],
    });
  });

  it("parses the sinon branch", () => {
    const source = `
      selon note faire
        1:
          ecrire("One")
        sinon:
          ecrire("Other")
      fin selon
    `;

    expect(parseStatement(source)).toMatchObject({
      kind: "SelonStatement",
      elseBranch: [{ kind: "WriteStatement" }],
    });
  });
});
