import type { SourceSpan, TokenKind } from "./token.js";

// Every AST node has a source location.
export interface AstNode {
  readonly span: SourceSpan;
}

// Integer literal: 42
export interface IntegerLiteralExpression extends AstNode {
  readonly kind: "IntegerLiteral";
  readonly value: bigint;
}

// Real literal: 3.14
export interface RealLiteralExpression extends AstNode {
  readonly kind: "RealLiteral";
  readonly value: number;
}

// String literal: "Bonjour"
export interface StringLiteralExpression extends AstNode {
  readonly kind: "StringLiteral";
  readonly value: string;
}

// Character literal: 'A'
export interface CharacterLiteralExpression extends AstNode {
  readonly kind: "CharacterLiteral";
  readonly value: string;
}

// Boolean literal: Vrai / Faux
export interface BooleanLiteralExpression extends AstNode {
  readonly kind: "BooleanLiteral";
  readonly value: boolean;
}

// Variable reference: age
export interface IdentifierExpression extends AstNode {
  readonly kind: "Identifier";
  readonly name: string;
  readonly normalizedName: string;
}

// Parenthesized expression: (10 + 5)
export interface GroupingExpression extends AstNode {
  readonly kind: "GroupingExpression";
  readonly expression: Expression;
}

// Unary expression: -age / non condition
export interface UnaryExpression extends AstNode {
  readonly kind: "UnaryExpression";
  readonly operator: "MINUS" | "NON";
  readonly operand: Expression;
}

// Binary expression: a + b
export interface BinaryExpression extends AstNode {
  readonly kind: "BinaryExpression";
  readonly operator: TokenKind;
  readonly left: Expression;
  readonly right: Expression;
}

export interface CallExpression extends AstNode {
  readonly kind: "CallExpression";
  readonly callee: Expression;
  readonly arguments: readonly Expression[];
}

export interface IndexExpression extends AstNode {
  readonly kind: "IndexExpression";
  readonly target: Expression;
  readonly indices: readonly Expression[];
}

export interface FieldAccessExpression extends AstNode {
  readonly kind: "FieldAccessExpression";
  readonly target: Expression;
  readonly fieldName: string;
  readonly normalizedFieldName: string;
}

// All supported expression node types.
export type Expression =
  | IntegerLiteralExpression
  | RealLiteralExpression
  | StringLiteralExpression
  | CharacterLiteralExpression
  | BooleanLiteralExpression
  | IdentifierExpression
  | GroupingExpression
  | UnaryExpression
  | BinaryExpression
  | CallExpression
  | IndexExpression
  | FieldAccessExpression;
