import { describe, expect, it } from "vitest";
import { Lexer } from "../../src/frontend/lexer.js";
import { LexicalError } from "../../src/diagnostics/lexical-error.js";

describe("Lexer - basic scanning", () => {
  it("recognizes basic punctuation", () => {
    const tokens = new Lexer("(),;:[]").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "LEFT_PAREN",
      "RIGHT_PAREN",
      "COMMA",
      "SEMICOLON",
      "COLON",
      "LEFT_BRACKET",
      "RIGHT_BRACKET",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("recognizes newlines outside delimiters", () => {
    const tokens = new Lexer(";\r\n:").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "SEMICOLON",
      "NEWLINE",
      "COLON",
      "NEWLINE",
      "EOF",
    ]);

    expect(tokens[1]?.lexeme).toBe("\r\n");
  });

  it("ignores newlines inside parentheses and brackets", () => {
    const tokens = new Lexer("(\n[\r\n]\n)").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "LEFT_PAREN",
      "LEFT_BRACKET",
      "RIGHT_BRACKET",
      "RIGHT_PAREN",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("tracks source positions correctly", () => {
    const tokens = new Lexer(";\r\n:").scanTokens();

    expect(tokens[2]?.span.start).toEqual({
      offset: 3,
      line: 2,
      column: 1,
    });

    expect(tokens[2]?.span.end).toEqual({
      offset: 4,
      line: 2,
      column: 2,
    });
  });
});

describe("Lexer - identifiers and keywords", () => {
  it("recognizes keywords regardless of capitalization", () => {
    const tokens = new Lexer("ALGORITHME Debut FIN ECRIRE").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "ALGORITHME",
      "DEBUT",
      "FIN",
      "ECRIRE",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("recognizes accented keywords", () => {
    const tokens = new Lexer("début ÉCRIRE écrire VRAI FAUX").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "DEBUT",
      "ECRIRE",
      "ECRIRE",
      "TRUE",
      "FALSE",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("recognizes jusqu'à in all supported forms", () => {
    const tokens = new Lexer("jusqua jusqu'a jusqu'à JUSQU'À").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "JUSQUA",
      "JUSQUA",
      "JUSQUA",
      "JUSQUA",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("recognizes Unicode identifiers", () => {
    const tokens = new Lexer(
      "age élève année nombreÉlèves _variable",
    ).scanTokens();

    expect(tokens.slice(0, 5).map((token) => token.kind)).toEqual([
      "IDENTIFIER",
      "IDENTIFIER",
      "IDENTIFIER",
      "IDENTIFIER",
      "IDENTIFIER",
    ]);
  });

  it("treats identifiers as case-insensitive", () => {
    const tokens = new Lexer("Age AGE age").scanTokens();

    const identifiers = tokens.slice(0, 3);

    expect(identifiers.map((token) => token.normalizedIdentifier)).toEqual([
      "age",
      "age",
      "age",
    ]);
  });

  it("keeps identifier accents significant", () => {
    const tokens = new Lexer("eleve élève").scanTokens();

    expect(tokens[0]?.normalizedIdentifier).toBe("eleve");
    expect(tokens[1]?.normalizedIdentifier).toBe("élève");
  });

  it("normalizes equivalent Unicode representations", () => {
    const composed = "élève";
    const decomposed = "e\u0301le\u0300ve";

    const tokens = new Lexer(`${composed} ${decomposed}`).scanTokens();

    expect(tokens[0]?.normalizedIdentifier).toBe(
      tokens[1]?.normalizedIdentifier,
    );
  });

  it("stores boolean literal values", () => {
    const tokens = new Lexer("Vrai Faux").scanTokens();

    expect(tokens[0]?.literal).toBe(true);
    expect(tokens[1]?.literal).toBe(false);
  });
});

describe("Lexer - numeric literals", () => {
  it("recognizes integer literals", () => {
    const tokens = new Lexer("0 42 00123").scanTokens();

    expect(tokens.slice(0, 3).map((token) => token.kind)).toEqual([
      "INTEGER_LITERAL",
      "INTEGER_LITERAL",
      "INTEGER_LITERAL",
    ]);

    expect(tokens[1]?.literal).toBe(42n);
    expect(tokens[2]?.literal).toBe(123n);
  });

  it("recognizes real literals", () => {
    const tokens = new Lexer("3.14 0.5 10.0").scanTokens();

    expect(tokens.slice(0, 3).map((token) => token.kind)).toEqual([
      "REAL_LITERAL",
      "REAL_LITERAL",
      "REAL_LITERAL",
    ]);

    expect(tokens[0]?.literal).toBe(3.14);
  });

  it("distinguishes ranges from real literals", () => {
    const tokens = new Lexer("1..10 1.5").scanTokens();

    expect(tokens.slice(0, 5).map((token) => token.kind)).toEqual([
      "INTEGER_LITERAL",
      "RANGE",
      "INTEGER_LITERAL",
      "REAL_LITERAL",
      "NEWLINE",
    ]);
  });

  it("preserves arbitrary-precision integers", () => {
    const tokens = new Lexer("999999999999999999999999999999").scanTokens();

    expect(tokens[0]?.literal).toBe(999999999999999999999999999999n);
  });

  it("rejects real literals outside the finite number range", () => {
    expect(() => new Lexer(`${"9".repeat(309)}.0`).scanTokens()).toThrow(
      /outside the supported range/,
    );
  });
});

describe("Lexer - operators", () => {
  it("recognizes all multi-character operators", () => {
    const tokens = new Lexer("<- <= <> != >= ..").scanTokens();

    expect(tokens.slice(0, 6).map((token) => token.kind)).toEqual([
      "ASSIGN",
      "LESS_EQUAL",
      "NOT_EQUAL",
      "NOT_EQUAL",
      "GREATER_EQUAL",
      "RANGE",
    ]);
  });

  it("recognizes single-character operators", () => {
    const tokens = new Lexer("+ - * / ^ = < > .").scanTokens();

    expect(tokens.slice(0, 9).map((token) => token.kind)).toEqual([
      "PLUS",
      "MINUS",
      "STAR",
      "SLASH",
      "CARET",
      "EQUAL",
      "LESS",
      "GREATER",
      "DOT",
    ]);
  });

  it("rejects a standalone exclamation mark", () => {
    expect(() => new Lexer("!").scanTokens()).toThrow(/Expected/);
  });
});

describe("Lexer - strings and characters", () => {
  it("recognizes strings", () => {
    const tokens = new Lexer('"Bonjour" ""').scanTokens();

    expect(tokens[0]?.kind).toBe("STRING_LITERAL");
    expect(tokens[0]?.literal).toBe("Bonjour");
    expect(tokens[1]?.literal).toBe("");
  });

  it("decodes escape sequences", () => {
    const tokens = new Lexer('"A\\nB\\tC"').scanTokens();

    expect(tokens[0]?.literal).toBe("A\nB\tC");
  });

  it("recognizes characters", () => {
    const tokens = new Lexer("'a' 'é' '😀'").scanTokens();

    expect(tokens.slice(0, 3).map((token) => token.kind)).toEqual([
      "CHARACTER_LITERAL",
      "CHARACTER_LITERAL",
      "CHARACTER_LITERAL",
    ]);

    expect(tokens[2]?.literal).toBe("😀");
  });

  it("rejects characters containing multiple code points", () => {
    expect(() => new Lexer("'ab'").scanTokens()).toThrow(
      /exactly one Unicode code point/,
    );
  });

  it("rejects empty character literals", () => {
    expect(() => new Lexer("''").scanTokens()).toThrow(
      /exactly one Unicode code point/,
    );
  });

  it("rejects unknown escape sequences", () => {
    expect(() => new Lexer('"hello\\q"').scanTokens()).toThrow(
      /Unknown escape sequence/,
    );
  });

  it("rejects unterminated strings", () => {
    expect(() => new Lexer('"hello').scanTokens()).toThrow(
      /Unterminated quoted literal/,
    );
  });
});

describe("Lexer - comments", () => {
  it("ignores single-line comments", () => {
    const tokens = new Lexer("x // ignored comment\ny").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "IDENTIFIER",
      "NEWLINE",
      "IDENTIFIER",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("ignores multiline comments", () => {
    const tokens = new Lexer("x /* ignored comment */ y").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "IDENTIFIER",
      "IDENTIFIER",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("preserves newlines inside multiline comments", () => {
    const tokens = new Lexer("x /* comment\ncontinued */ y").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "IDENTIFIER",
      "NEWLINE",
      "IDENTIFIER",
      "NEWLINE",
      "EOF",
    ]);

    expect(tokens[1]?.span.start.line).toBe(1);
    expect(tokens[1]?.span.end.line).toBe(2);
  });

  it("rejects unterminated multiline comments", () => {
    expect(() => new Lexer("/* unfinished").scanTokens()).toThrow(
      /Unterminated block comment/,
    );
  });
});

describe("Lexer - final behavior", () => {
  it("adds an implicit newline at EOF", () => {
    const tokens = new Lexer("Algorithme Test\ndebut\nfin").scanTokens();

    expect(tokens.slice(-2).map((token) => token.kind)).toEqual([
      "NEWLINE",
      "EOF",
    ]);
  });

  it("does not add an extra newline after a physical newline", () => {
    const tokens = new Lexer("x\n").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "IDENTIFIER",
      "NEWLINE",
      "EOF",
    ]);
  });

  it("does not add an implicit newline after a semicolon", () => {
    const tokens = new Lexer("x;").scanTokens();

    expect(tokens.map((token) => token.kind)).toEqual([
      "IDENTIFIER",
      "SEMICOLON",
      "EOF",
    ]);
  });

  it("preserves the EOF token", () => {
    const tokens = new Lexer("x").scanTokens();

    expect(tokens.at(-1)?.kind).toBe("EOF");
  });

  it("throws a structured lexical error", () => {
    try {
      new Lexer("@").scanTokens();

      throw new Error("Expected a lexical error");
    } catch (error) {
      expect(error).toBeInstanceOf(LexicalError);

      if (error instanceof LexicalError) {
        expect(error.span.start.line).toBe(1);
        expect(error.span.start.column).toBe(1);
      }
    }
  });
});

it("recognizes a as an identifier", () => {
  const tokens = new Lexer("a A").scanTokens();

  expect(tokens[0]?.kind).toBe("IDENTIFIER");
  expect(tokens[1]?.kind).toBe("IDENTIFIER");

  expect(tokens[0]?.normalizedIdentifier).toBe("a");
  expect(tokens[1]?.normalizedIdentifier).toBe("a");
});

it("preserves accent sensitivity for a identifiers", () => {
  const tokens = new Lexer("a à").scanTokens();

  expect(tokens[0]?.normalizedIdentifier).toBe("a");
  expect(tokens[1]?.normalizedIdentifier).toBe("à");
});

it("still recognizes the actual keyword vocabulary", () => {
  const tokens = new Lexer("debut fin pour de").scanTokens();

  expect(tokens.slice(0, 4).map((token) => token.kind)).toEqual([
    "DEBUT",
    "FIN",
    "POUR",
    "DE",
  ]);
});
