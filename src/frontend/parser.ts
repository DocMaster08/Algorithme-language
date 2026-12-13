
import type { Token, TokenKind } from "./token.js";
import type { Expression } from "./ast.js";

import { ParseError } from "../diagnostics/parse-error.js";

// Precedence of our binary operators.
const BINARY_PRECEDENCE: Partial<Record<TokenKind, number>> = {
  PLUS: 4,
  MINUS: 4,

  STAR: 5,
  SLASH: 5,
  DIV: 5,
  MOD: 5,

  CARET: 7,
};

export class Parser {
  private current = 0;

  constructor(private readonly tokens: readonly Token[]) {
    // The lexer must always provide an EOF token.
    if (tokens.at(-1)?.kind !== "EOF") {
      throw new Error("Parser requires an EOF token.");
    }
  }

  // Public entry point for expression parsing.
  parseExpression(): Expression {
    return this.parsePrecedence(1);
  }

  // Parses an expression according to minimum precedence.
  private parsePrecedence(minPrecedence: number): Expression {
    let left = this.parsePrefix();

    while (true) {
      const operator = this.peek();
      const precedence = BINARY_PRECEDENCE[operator.kind];

      // Stop when the next token isn't an operator
      // or its precedence is too low.
      if (
        precedence === undefined ||
        precedence < minPrecedence
      ) {
        break;
      }

      this.advance();

      // Exponentiation is right-associative.
      // Other operators are left-associative.
      const nextMinPrecedence =
        operator.kind === "CARET"
          ? precedence
          : precedence + 1;

      const right = this.parsePrecedence(nextMinPrecedence);

      left = {
        kind: "BinaryExpression",
        operator: operator.kind,
        left,
        right,
        span: {
          start: left.span.start,
          end: right.span.end,
        },
      };
    }

    return left;
  }

  // Parses literals, identifiers, grouping and unary expressions.
  private parsePrefix(): Expression {
    const token = this.advance();

    switch (token.kind) {
      case "INTEGER_LITERAL":
        if (typeof token.literal !== "bigint") {
          throw new ParseError(
            "Invalid integer literal.",
            token.span,
          );
        }

        return {
          kind: "IntegerLiteral",
          value: token.literal,
          span: token.span,
        };

      case "REAL_LITERAL":
        if (typeof token.literal !== "number") {
          throw new ParseError(
            "Invalid real literal.",
            token.span,
          );
        }

        return {
          kind: "RealLiteral",
          value: token.literal,
          span: token.span,
        };

      case "STRING_LITERAL":
        if (typeof token.literal !== "string") {
          throw new ParseError(
            "Invalid string literal.",
            token.span,
          );
        }

        return {
          kind: "StringLiteral",
          value: token.literal,
          span: token.span,
        };

      case "CHARACTER_LITERAL":
        if (typeof token.literal !== "string") {
          throw new ParseError(
            "Invalid character literal.",
            token.span,
          );
        }

        return {
          kind: "CharacterLiteral",
          value: token.literal,
          span: token.span,
        };

      case "TRUE":
      case "FALSE":
        if (typeof token.literal !== "boolean") {
          throw new ParseError(
            "Invalid boolean literal.",
            token.span,
          );
        }

        return {
          kind: "BooleanLiteral",
          value: token.literal,
          span: token.span,
        };

      case "IDENTIFIER":
        if (token.normalizedIdentifier === null) {
          throw new ParseError(
            "Invalid identifier.",
            token.span,
          );
        }

        return {
          kind: "Identifier",
          name: token.lexeme,
          normalizedName: token.normalizedIdentifier,
          span: token.span,
        };

      case "LEFT_PAREN": {
        const expression = this.parsePrecedence(1);
        const closing = this.consume(
          "RIGHT_PAREN",
          "Expected ')' after expression.",
        );

        return {
          kind: "GroupingExpression",
          expression,
          span: {
            start: token.span.start,
            end: closing.span.end,
          },
        };
      }

      case "MINUS":
      case "NON": {
        const operand = this.parsePrecedence(6);

        return {
          kind: "UnaryExpression",
          operator: token.kind,
          operand,
          span: {
            start: token.span.start,
            end: operand.span.end,
          },
        };
      }

      default:
        throw new ParseError(
          `Expected an expression, found '${token.lexeme || token.kind}'.`,
          token.span,
        );
    }
  }

  private peek(): Token {
    const token = this.tokens[this.current];

    if (token === undefined) {
      throw new Error("Unexpected end of token stream.");
    }

    return token;
  }

  private advance(): Token {
    const token = this.peek();

    if (token.kind !== "EOF") {
      this.current++;
    }

    return token;
  }

  private check(kind: TokenKind): boolean {
    return this.peek().kind === kind;
  }

  private consume(
    kind: TokenKind,
    message: string,
  ): Token {
    if (this.check(kind)) {
      return this.advance();
    }

    throw new ParseError(message, this.peek().span);
  }
}
