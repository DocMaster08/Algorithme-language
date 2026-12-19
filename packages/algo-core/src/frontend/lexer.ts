import { unclosedQuote, type Guidance } from "../diagnostics/guidance.js";
import { LexicalError } from "../diagnostics/lexical-error.js";
import { normalizeIdentifier, normalizeKeyword } from "./normalization.js";
import type {
  Token,
  TokenKind,
  TokenLiteral,
  SourcePosition,
} from "./token.js";

function isDigit(char: string): boolean {
  return /^[0-9]$/.test(char);
}

function isIdentifierStart(char: string): boolean {
  return char === "_" || /^\p{ID_Start}$/u.test(char);
}

function isIdentifierContinue(char: string): boolean {
  return char === "_" || /^\p{ID_Continue}$/u.test(char);
}

const ESCAPE_SEQUENCES: Readonly<Record<string, string>> = {
  n: "\n",
  t: "\t",
  r: "\r",
  "\\": "\\",
  "'": "'",
  '"': '"',
};

const universityAliases = new Set([
  "types",
  "variables",
  "struct",
  "finstruct",
  "finstructure",
  "fintq",
  "concat",
  "xor",
]);
const COMPOUND_KEYWORDS = new Map<string, TokenKind[]>([
  ["finstruct", ["FIN", "STRUCTURE"]],
  ["finstructure", ["FIN", "STRUCTURE"]],
  ["fintq", ["FIN", "TANT", "QUE"]],
  ["finsi", ["FIN", "SI"]],
  ["sinonsi", ["SINON", "SI"]],
  ["finpour", ["FIN", "POUR"]],
  ["finselon", ["FIN", "SELON"]],
  ["tantque", ["TANT", "QUE"]],
  ["fintantque", ["FIN", "TANT", "QUE"]],
]);
const KEYWORDS = new Map<string, TokenKind>([
  // Program structure
  ["algorithme", "ALGORITHME"],
  ["debut", "DEBUT"],
  ["fin", "FIN"],

  // Declarations
  ["type", "TYPE"],
  ["const", "CONST"],
  ["var", "VAR"],

  // Types
  ["entier", "ENTIER"],
  ["reel", "REEL"],
  ["booleen", "BOOLEEN"],
  ["caractere", "CARACTERE"],
  ["chaine", "CHAINE"],
  ["tableau", "TABLEAU"],
  ["enregistrement", "ENREGISTREMENT"],
  ["struct", "STRUCTURE"],
  ["types", "TYPE"],
  ["variables", "VAR"],
  ["xor", "XOR"],
  ["concat", "CONCAT"],
  ["structure", "STRUCTURE"],

  // Functions and procedures
  ["fonction", "FONCTION"],
  ["procedure", "PROCEDURE"],
  ["retourner", "RETOURNER"],

  // Control flow
  ["si", "SI"],
  ["alors", "ALORS"],
  ["sinon", "SINON"],
  ["selon", "SELON"],
  ["faire", "FAIRE"],
  ["pour", "POUR"],
  ["de", "DE"],
  ["pas", "PAS"],
  ["tant", "TANT"],
  ["que", "QUE"],
  ["repeter", "REPETER"],
  ["jusqua", "JUSQUA"],
  ["jusqu'a", "JUSQUA"],

  // Logical and arithmetic
  ["et", "ET"],
  ["ou", "OU"],
  ["non", "NON"],
  ["div", "DIV"],
  ["mod", "MOD"],

  // Input and output
  ["ecrire", "ECRIRE"],
  ["lire", "LIRE"],
  ["allouer", "ALLOUER"],

  // Boolean literals
  ["vrai", "TRUE"],
  ["faux", "FALSE"],
  ["nil", "NIL"],
]);

export class Lexer {
  private readonly source: string;
  private readonly tokens: Token[] = [];

  // Current token boundaries
  private start = 0;
  private current = 0;

  // Current source position
  private line = 1;
  private column = 1;

  // Starting position of the current token
  private startLine = 1;
  private startColumn = 1;

  // Tracks parentheses and bracket nesting.
  private delimiterDepth = 0;

  constructor(
    source: string,
    private readonly school = false,
  ) {
    this.source = source;
  }

  scanTokens(): Token[] {
    while (!this.isAtEnd()) {
      this.start = this.current;
      this.startLine = this.line;
      this.startColumn = this.column;

      this.scanToken();
    }

    const lastToken = this.tokens.at(-1);

    if (
      this.delimiterDepth === 0 &&
      lastToken !== undefined &&
      lastToken.kind !== "NEWLINE" &&
      lastToken.kind !== "SEMICOLON"
    ) {
      const position = this.currentPosition();

      this.addTokenAt("NEWLINE", "", position, position);
    }

    const position = this.currentPosition();

    this.tokens.push({
      kind: "EOF",
      lexeme: "",
      literal: null,
      normalizedIdentifier: null,
      span: {
        start: { ...position },
        end: { ...position },
      },
    });

    return this.tokens;
  }

  private scanToken(): void {
    const char = this.advance();

    switch (char) {
      case " ":
      case "\t":
        return;

      case "\r":
        this.match("\n");
        this.addNewlineIfNeeded();
        return;

      case "\n":
        this.addNewlineIfNeeded();
        return;

      case "(":
        if (this.match("*")) return this.scanBlockComment(")");
        this.delimiterDepth++;
        this.addToken("LEFT_PAREN");
        return;

      case ")":
        if (this.delimiterDepth > 0) {
          this.delimiterDepth--;
        }
        this.addToken("RIGHT_PAREN");
        return;

      case "[":
        this.delimiterDepth++;
        this.addToken("LEFT_BRACKET");
        return;

      case "]":
        if (this.delimiterDepth > 0) {
          this.delimiterDepth--;
        }
        this.addToken("RIGHT_BRACKET");
        return;

      case ",":
        this.addToken("COMMA");
        return;

      case ":":
        this.addToken("COLON");
        return;

      case ";":
        this.addToken("SEMICOLON");
        return;

      case "+":
        this.addToken("PLUS");
        return;

      case "-":
        if (
          this.peek() === "-" &&
          /\s/.test(this.source[this.start - 1] ?? " ") &&
          /[ \t]/.test(this.peekNext())
        )
          return this.scanLineComment();
        this.addToken("MINUS");
        return;

      case "*":
        this.addToken(this.match("*") ? "CARET" : "STAR");
        return;

      case "↑":
      case "^":
        this.addToken("CARET");
        return;

      case "@":
        if (
          !isIdentifierStart(this.peek()) &&
          !/^[ \t]+[\p{ID_Start}_]/u.test(this.source.slice(this.current))
        )
          this.fail("Expected a parameter name after @.");
        this.addToken("VAR");
        return;
      case "":
      case "←":
      case "":
        this.addToken("ASSIGN");
        return;
      case "#":
      case "≠":
        this.addToken("NOT_EQUAL");
        return;
      case "≥":
        this.addToken("GREATER_EQUAL");
        return;
      case "≤":
        this.addToken("LESS_EQUAL");
        return;
      case "×":
        this.addToken("STAR");
        return;
      case "{":
        while (!this.isAtEnd() && this.peek() !== "}") {
          if (this.peek() === "\n" || this.peek() === "\r")
            this.scanCommentNewline();
          else this.advance();
        }
        if (this.isAtEnd()) this.fail("Expected } after comment.");
        this.advance();
        return;
      case "=":
        this.addToken("EQUAL");
        return;

      case "!":
        if (this.match("=")) {
          this.addToken("NOT_EQUAL");
          return;
        }
        this.fail("Expected '=' after '!'.");

      case "<":
        if (this.match("=")) {
          this.addToken("LESS_EQUAL");
          return;
        }

        if (this.match(">")) {
          this.addToken("NOT_EQUAL");
          return;
        }

        if (this.match("-")) {
          this.addToken("ASSIGN");
          return;
        }

        this.addToken("LESS");
        return;

      case ">":
        if (this.match("=")) {
          this.addToken("GREATER_EQUAL");
          return;
        }

        this.addToken("GREATER");
        return;

      case ".":
        if (this.match(".")) {
          this.addToken("RANGE");
          return;
        }

        this.addToken("DOT");
        return;

      case "'":
        this.scanCharacter();
        return;

      case '"':
        this.scanString();
        return;

      case "/":
        if (this.match("/")) {
          this.scanLineComment();
          return;
        }
        if (this.match("*")) {
          this.scanBlockComment();
          return;
        }

        this.addToken("SLASH");
        return;

      default:
        if (isDigit(char)) {
          this.scanNumber();
          return;
        }

        if (isIdentifierStart(char)) {
          this.scanIdentifier();
          return;
        }

        this.fail(`Unexpected character '${char}'`, {
          en: `Algo cannot read “${char}” here. Remove it, or put it inside quotation marks if it is text to print.`,
          fr: `Algo ne reconnaît pas « ${char} » ici. Supprimez-le ou placez-le entre guillemets pour l’afficher.`,
        });
    }
  }

  private isAtEnd(): boolean {
    return this.current >= this.source.length;
  }

  private peek(): string {
    const codePoint = this.source.codePointAt(this.current);

    if (codePoint === undefined) {
      return "";
    }

    return String.fromCodePoint(codePoint);
  }

  private peekNext(): string {
    const first = this.peek();

    if (first === "") {
      return "";
    }

    const nextOffset = this.current + first.length;
    const codePoint = this.source.codePointAt(nextOffset);

    if (codePoint === undefined) {
      return "";
    }

    return String.fromCodePoint(codePoint);
  }

  private advance(): string {
    const char = this.peek();

    if (char === "") {
      return "";
    }

    // A Unicode character may occupy one or two UTF-16 code units.
    this.current += char.length;

    if (char === "\r") {
      this.line++;
      this.column = 1;
    } else if (char === "\n") {
      // CRLF represents one newline, not two.
      const previousCodeUnit = this.source.charCodeAt(this.current - 2);

      if (previousCodeUnit !== 13) {
        this.line++;
      }

      this.column = 1;
    } else {
      this.column++;
    }

    return char;
  }

  private match(expected: string): boolean {
    if (this.peek() !== expected) {
      return false;
    }

    this.advance();
    return true;
  }

  private addNewlineIfNeeded(): void {
    if (this.delimiterDepth === 0) {
      this.addToken("NEWLINE");
    }
  }

  private currentPosition() {
    return {
      offset: this.current,
      line: this.line,
      column: this.column,
    };
  }

  private addToken(
    kind: TokenKind,
    literal: TokenLiteral | null = null,
    normalizedIdentifier: string | null = null,
  ): void {
    this.addTokenAt(
      kind,
      this.source.slice(this.start, this.current),
      {
        offset: this.start,
        line: this.startLine,
        column: this.startColumn,
      },
      this.currentPosition(),
      literal,
      normalizedIdentifier,
    );
  }

  private addTokenAt(
    kind: TokenKind,
    lexeme: string,
    start: SourcePosition,
    end: SourcePosition,
    literal: TokenLiteral | null = null,
    normalizedIdentifier: string | null = null,
  ): void {
    this.tokens.push({
      kind,
      lexeme,
      literal,
      normalizedIdentifier,
      span: {
        start,
        end,
      },
    });
  }

  private scanIdentifier(): void {
    while (isIdentifierContinue(this.peek())) {
      this.advance();
    }

    const identifier = this.source.slice(this.start, this.current);

    // Special handling for the keyword "jusqu'à".
    if (normalizeKeyword(identifier) === "jusqu") {
      const suffix = /^['’](?:a\p{M}*|à)(?!\p{ID_Continue})/iu;

      if (suffix.test(this.source.slice(this.current))) {
        this.advance(); // Apostrophe
        this.advance(); // a or à
      }
    }

    const lexeme = this.source.slice(this.start, this.current);

    const normalizedKeyword = normalizeKeyword(lexeme).replace("’", "'");
    if (this.school && universityAliases.has(normalizedKeyword)) {
      this.addToken("IDENTIFIER", null, normalizeIdentifier(lexeme));
      return;
    }
    const compound = COMPOUND_KEYWORDS.get(normalizedKeyword);
    if (compound) {
      for (const kind of compound) this.addToken(kind);
      return;
    }
    const keywordKind = KEYWORDS.get(normalizedKeyword);

    if (keywordKind === "TRUE") {
      this.addToken("TRUE", true);
      return;
    }

    if (keywordKind === "FALSE") {
      this.addToken("FALSE", false);
      return;
    }

    if (keywordKind !== undefined) {
      this.addToken(keywordKind);
      return;
    }

    this.addToken("IDENTIFIER", null, normalizeIdentifier(lexeme));
  }

  private scanNumber(): void {
    // Consume the remaining integer digits.
    while (isDigit(this.peek())) {
      this.advance();
    }

    // Check whether this is a real literal.
    // Do not consume a dot if another dot follows it.
    if (
      this.peek() === "." &&
      this.peekNext() !== "." &&
      (isDigit(this.peekNext()) || !isIdentifierStart(this.peekNext()))
    ) {
      this.advance(); // Consume the decimal point.

      while (isDigit(this.peek())) {
        this.advance();
      }

      const lexeme = this.source.slice(this.start, this.current);

      const value = Number(lexeme);

      if (!Number.isFinite(value)) {
        this.fail("Real literal is outside the supported range.");
      }

      this.addToken("REAL_LITERAL", value);
      return;
    }

    // Otherwise, this is an integer literal.
    const lexeme = this.source.slice(this.start, this.current);

    this.addToken("INTEGER_LITERAL", BigInt(lexeme));
  }

  private scanCharacter(): void {
    const value = this.scanQuotedValue("'");

    if (Array.from(value).length !== 1) {
      this.fail(
        "A character literal must contain exactly one Unicode code point.",
        {
          en: "Single quotes hold one character, such as 'a'. Use double quotes around a message.",
          fr: "Les apostrophes encadrent un seul caractère, par exemple 'a'. Utilisez des guillemets doubles pour un message.",
        },
      );
    }

    this.addToken("CHARACTER_LITERAL", value);
  }

  private scanString(): void {
    const value = this.scanQuotedValue('"');

    this.addToken("STRING_LITERAL", value);
  }

  private scanQuotedValue(quote: string): string {
    let value = "";

    while (!this.isAtEnd() && this.peek() !== quote) {
      const char = this.advance();

      if (char === "\n" || char === "\r") {
        this.fail(
          "Newlines are not allowed inside quoted literals.",
          unclosedQuote,
        );
      }

      if (char === "\\") {
        if (this.isAtEnd()) {
          this.fail("Unterminated escape sequence.");
        }

        const escaped = this.advance();
        const decoded = ESCAPE_SEQUENCES[escaped];

        if (decoded === undefined) {
          this.fail(`Unknown escape sequence '\\${escaped}'.`);
        }

        value += decoded;
        continue;
      }

      value += char;
    }

    if (this.isAtEnd()) {
      this.fail("Unterminated quoted literal.", unclosedQuote);
    }

    // Consume the closing quote.
    this.advance();

    return value;
  }

  private scanLineComment(): void {
    while (!this.isAtEnd() && this.peek() !== "\n" && this.peek() !== "\r") {
      this.advance();
    }
  }

  private scanBlockComment(end = "/"): void {
    while (!this.isAtEnd()) {
      if (this.peek() === "*" && this.peekNext() === end) {
        this.advance();
        this.advance();
        return;
      }

      if (this.peek() === "\n" || this.peek() === "\r") {
        this.scanCommentNewline();
        continue;
      }

      this.advance();
    }

    this.fail("Unterminated block comment.");
  }

  private scanCommentNewline(): void {
    const startOffset = this.current;
    const start: SourcePosition = {
      offset: this.current,
      line: this.line,
      column: this.column,
    };

    if (this.peek() === "\r") {
      this.advance();

      if (this.peek() === "\n") {
        this.advance();
      }
    } else {
      this.advance();
    }

    if (this.delimiterDepth === 0) {
      this.addTokenAt(
        "NEWLINE",
        this.source.slice(startOffset, this.current),
        start,
        this.currentPosition(),
      );
    }
  }

  private fail(message: string, guidance?: Guidance): never {
    const start: SourcePosition = {
      offset: this.start,
      line: this.startLine,
      column: this.startColumn,
    };

    throw new LexicalError(
      message,
      {
        start,
        end: this.currentPosition(),
      },
      guidance,
    );
  }
}
