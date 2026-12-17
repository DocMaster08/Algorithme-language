import { describe, expect, it } from "vitest";

import { formatProgramAst } from "../../src/tooling/ast-printer.js";
import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";

function parseAstOutput(source: string): string {
  const tokens = new Lexer(source).scanTokens();
  const program = new Parser(tokens).parseProgram();
  return formatProgramAst(program);
}

describe("AST printer", () => {
  it("formats an empty algorithm cleanly", () => {
    const output = parseAstOutput(`
      Algorithme Vide
      debut
      fin
    `);

    expect(output).toBe(
      ["Program", "└── MainAlgorithm Vide", "    └── Body (empty)"].join("\n"),
    );
  });

  it("formats declarations, subprograms, control flow, and expressions", () => {
    const output = parseAstOutput(`
      fonction doubler(var x: entier): entier
      debut
        retourner x * 2
      fin

      Algorithme Demo
      type
        Notes: tableau [1..5] de reel
        Etudiant: enregistrement
          nom: chaine
        fin enregistrement
      const
        N: entier = 3
      var
        i: entier
      debut
        pour i de 1 a N pas 1 faire
          si i > 1 alors
            ecrire(doubler(i))
          sinon
            lire(i)
          fin si
        fin pour
      fin
    `);

    expect(output).toContain("├── Subprograms (1)");
    expect(output).toContain("│   └── FunctionDeclaration doubler: ENTIER");
    expect(output).toContain("│       │   └── var x: ENTIER");
    expect(output).toContain("├── Type Notes = tableau [1..5] de REEL");
    expect(output).toContain("└── Type Etudiant: RecordType");
    expect(output).toContain("└── ForStatement (i)");
    expect(output).toContain("├── Step");
    expect(output).toContain("└── CallExpression");
  });

  it("formats selon, tant que, repeter, unary, indexing, and field access", () => {
    const output = parseAstOutput(`
      Algorithme Controle
      var
        x: entier
        ok: booleen
      debut
        ok <- non Faux
        x <- tab[0].val
        tant que x > 0 faire
          repeter
            x <- x - 1
          jusqua x = 0
        fin tant que
        selon x faire
          1..3, 5:
            ecrire('A', 3.5)
          sinon:
            ecrire((1 + 2))
        fin selon
      fin
    `);

    expect(output).toContain("UnaryExpression (non)");
    expect(output).toContain("BooleanLiteral Faux");
    expect(output).toContain("FieldAccessExpression .val");
    expect(output).toContain("IndexExpression");
    expect(output).toContain("WhileStatement");
    expect(output).toContain("RepeatStatement");
    expect(output).toContain("SelonStatement");
    expect(output).toContain("RangeLabel");
    expect(output).toContain("CharacterLiteral 'A'");
    expect(output).toContain("RealLiteral 3.5");
    expect(output).toContain("GroupingExpression");
  });
});
