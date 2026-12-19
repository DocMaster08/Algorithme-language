// All possible token categories in Algo.
export type TokenKind =
  // Identifiers and literals
  | "IDENTIFIER"
  | "INTEGER_LITERAL"
  | "REAL_LITERAL"
  | "STRING_LITERAL"
  | "CHARACTER_LITERAL"

  // Boolean literals
  | "TRUE"
  | "FALSE"
  | "NIL"

  // Program structure
  | "ALGORITHME"
  | "DEBUT"
  | "FIN"

  // Declarations
  | "TYPE"
  | "CONST"
  | "VAR"

  // Primitive and composite types
  | "ENTIER"
  | "REEL"
  | "BOOLEEN"
  | "CARACTERE"
  | "CHAINE"
  | "TABLEAU"
  | "ENREGISTREMENT"
  | "STRUCTURE"

  // Functions and procedures
  | "FONCTION"
  | "PROCEDURE"
  | "RETOURNER"

  // Control flow
  | "SI"
  | "ALORS"
  | "SINON"
  | "SELON"
  | "FAIRE"
  | "POUR"
  | "DE"
  | "PAS"
  | "TANT"
  | "QUE"
  | "REPETER"
  | "JUSQUA"

  // Logical and arithmetic word operators
  | "ET"
  | "OU"
  | "XOR"
  | "CONCAT"
  | "NON"
  | "DIV"
  | "MOD"

  // Input and output
  | "ECRIRE"
  | "LIRE"
  | "ALLOUER"

  // Arithmetic operators
  | "PLUS"
  | "MINUS"
  | "STAR"
  | "SLASH"
  | "CARET"

  // Assignment and comparison
  | "ASSIGN"
  | "EQUAL"
  | "NOT_EQUAL"
  | "LESS"
  | "LESS_EQUAL"
  | "GREATER"
  | "GREATER_EQUAL"

  // Punctuation
  | "LEFT_PAREN"
  | "RIGHT_PAREN"
  | "LEFT_BRACKET"
  | "RIGHT_BRACKET"
  | "COMMA"
  | "COLON"
  | "DOT"
  | "RANGE"
  | "SEMICOLON"

  // Special tokens
  | "NEWLINE"
  | "EOF";

// Possible values attached to literal tokens.
export type TokenLiteral = bigint | number | string | boolean;

// Position inside the original source code.
export interface SourcePosition {
  offset: number;
  line: number;
  column: number;
}

// Starting and ending positions of a token.
export interface SourceSpan {
  start: SourcePosition;
  end: SourcePosition;
}

// Representation of a single token.
export interface Token {
  readonly kind: TokenKind;
  readonly lexeme: string;
  readonly literal: TokenLiteral | null;
  readonly normalizedIdentifier: string | null;
  readonly span: SourceSpan;
}
