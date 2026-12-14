import type { Token, TokenKind } from "./token.js";
import type { AssignableExpression, Expression, Statement } from "./ast.js";

import { ParseError } from "../diagnostics/parse-error.js";
import { normalizeKeyword } from "./normalization.js";

function isAssignable(
  expression: Expression,
): expression is AssignableExpression {
  return (
    expression.kind === "Identifier" ||
    expression.kind === "IndexExpression" ||
    expression.kind === "FieldAccessExpression"
  );
}

// Precedence of our binary operators.
const BINARY_PRECEDENCE: Partial<Record<TokenKind, number>> = {
  // Logical OR
  OU: 1,

  // Logical AND
  ET: 2,

  // Comparisons
  EQUAL: 3,
  NOT_EQUAL: 3,
  LESS: 3,
  LESS_EQUAL: 3,
  GREATER: 3,
  GREATER_EQUAL: 3,

  // Addition and subtraction
  PLUS: 4,
  MINUS: 4,

  // Multiplication and division
  STAR: 5,
  SLASH: 5,
  DIV: 5,
  MOD: 5,

  // Exponentiation
  CARET: 7,
};

const COMPARISON_OPERATORS = new Set<TokenKind>([
  "EQUAL",
  "NOT_EQUAL",
  "LESS",
  "LESS_EQUAL",
  "GREATER",
  "GREATER_EQUAL",
]);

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

  parseStatement(): Statement {
    switch (this.peek().kind) {
      case "ECRIRE":
        return this.parseWriteStatement();

      case "LIRE":
        return this.parseReadStatement();

      case "RETOURNER":
        return this.parseReturnStatement();

      case "IDENTIFIER":
        return this.parseIdentifierLedStatement();

      default:
        throw new ParseError(
          `Expected a statement, found '${this.peek().lexeme}'.`,
          this.peek().span,
        );
    }
  }

  // Parses an expression according to minimum precedence.
  private parsePrecedence(minPrecedence: number): Expression {
    let left = this.parsePostfix(this.parsePrefix());

    while (true) {
      const operator = this.peek();
      const precedence = BINARY_PRECEDENCE[operator.kind];

      // Stop when the next token isn't an operator
      // or its precedence is too low.
      if (precedence === undefined || precedence < minPrecedence) {
        break;
      }

      this.advance();

      // Exponentiation is right-associative.
      // Other operators are left-associative.
      const nextMinPrecedence =
        operator.kind === "CARET" ? precedence : precedence + 1;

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

      if (
        COMPARISON_OPERATORS.has(operator.kind) &&
        COMPARISON_OPERATORS.has(this.peek().kind)
      ) {
        throw new ParseError(
          "Comparison operators cannot be chained.",
          this.peek().span,
        );
      }
    }

    return left;
  }

  // Parses literals, identifiers, grouping and unary expressions.
  private parsePrefix(): Expression {
    const token = this.advance();

    switch (token.kind) {
      case "INTEGER_LITERAL":
        if (typeof token.literal !== "bigint") {
          throw new ParseError("Invalid integer literal.", token.span);
        }

        return {
          kind: "IntegerLiteral",
          value: token.literal,
          span: token.span,
        };

      case "REAL_LITERAL":
        if (typeof token.literal !== "number") {
          throw new ParseError("Invalid real literal.", token.span);
        }

        return {
          kind: "RealLiteral",
          value: token.literal,
          span: token.span,
        };

      case "STRING_LITERAL":
        if (typeof token.literal !== "string") {
          throw new ParseError("Invalid string literal.", token.span);
        }

        return {
          kind: "StringLiteral",
          value: token.literal,
          span: token.span,
        };

      case "CHARACTER_LITERAL":
        if (typeof token.literal !== "string") {
          throw new ParseError("Invalid character literal.", token.span);
        }

        return {
          kind: "CharacterLiteral",
          value: token.literal,
          span: token.span,
        };

      case "TRUE":
      case "FALSE":
        if (typeof token.literal !== "boolean") {
          throw new ParseError("Invalid boolean literal.", token.span);
        }

        return {
          kind: "BooleanLiteral",
          value: token.literal,
          span: token.span,
        };

      case "IDENTIFIER":
        if (token.normalizedIdentifier === null) {
          throw new ParseError("Invalid identifier.", token.span);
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

  private parsePostfix(expression: Expression): Expression {
    while (true) {
      // Function call: expression(...)
      if (this.match("LEFT_PAREN")) {
        const { expressions, closing } = this.parseDelimitedExpressions(
          "RIGHT_PAREN",
          true,
        );

        expression = {
          kind: "CallExpression",
          callee: expression,
          arguments: expressions,
          span: {
            start: expression.span.start,
            end: closing.span.end,
          },
        };

        continue;
      }

      // Array or string indexing: expression[...]
      if (this.match("LEFT_BRACKET")) {
        const { expressions, closing } = this.parseDelimitedExpressions(
          "RIGHT_BRACKET",
          false,
        );

        expression = {
          kind: "IndexExpression",
          target: expression,
          indices: expressions,
          span: {
            start: expression.span.start,
            end: closing.span.end,
          },
        };

        continue;
      }

      // Record field access: expression.field
      if (this.match("DOT")) {
        const field = this.consume(
          "IDENTIFIER",
          "Expected a field name after '.'.",
        );

        if (field.normalizedIdentifier === null) {
          throw new ParseError("Invalid field identifier.", field.span);
        }

        expression = {
          kind: "FieldAccessExpression",
          target: expression,
          fieldName: field.lexeme,
          normalizedFieldName: field.normalizedIdentifier,
          span: {
            start: expression.span.start,
            end: field.span.end,
          },
        };

        continue;
      }

      break;
    }

    return expression;
  }

  private parseDelimitedExpressions(
    closingKind: "RIGHT_PAREN" | "RIGHT_BRACKET",
    allowEmpty: boolean,
  ): { expressions: Expression[]; closing: Token } {
    const expressions: Expression[] = [];

    // Check whether the list is empty.
    if (this.check(closingKind)) {
      if (!allowEmpty) {
        throw new ParseError(
          "Expected at least one expression.",
          this.peek().span,
        );
      }

      return {
        expressions,
        closing: this.advance(),
      };
    }

    // Parse the first expression.
    expressions.push(this.parsePrecedence(1));

    // Parse additional comma-separated expressions.
    while (this.check("COMMA")) {
      this.advance();

      expressions.push(this.parsePrecedence(1));
    }

    // Require the closing delimiter.
    const closing = this.consume(
      closingKind,
      `Expected closing delimiter '${closingKind}'.`,
    );

    return {
      expressions,
      closing,
    };
  }

  private parseIdentifierLedStatement(): Statement {
    // Parse an identifier and any postfix operations.
    const expression = this.parsePostfix(this.parsePrefix());

    // Case 1: Assignment.
    if (this.match("ASSIGN")) {
      if (!isAssignable(expression)) {
        throw new ParseError("Invalid assignment target.", expression.span);
      }

      const value = this.parsePrecedence(1);

      this.consumeStatementEnd();

      return {
        kind: "AssignmentStatement",
        target: expression,
        value,
        span: {
          start: expression.span.start,
          end: value.span.end,
        },
      };
    }

    // Case 2: Procedure call.
    if (
      expression.kind === "CallExpression" &&
      expression.callee.kind === "Identifier"
    ) {
      this.consumeStatementEnd();

      return {
        kind: "CallStatement",
        call: expression,
        span: expression.span,
      };
    }

    throw new ParseError(
      "Expected an assignment or procedure call.",
      expression.span,
    );
  }

  private parseWriteStatement(): Statement {
    const keyword = this.advance();

    this.consume("LEFT_PAREN", "Expected '(' after 'ecrire'.");

    const { expressions, closing } = this.parseDelimitedExpressions(
      "RIGHT_PAREN",
      true,
    );

    this.consumeStatementEnd();

    return {
      kind: "WriteStatement",
      arguments: expressions,
      span: {
        start: keyword.span.start,
        end: closing.span.end,
      },
    };
  }

  private parseReadStatement(): Statement {
    const keyword = this.advance();

    this.consume("LEFT_PAREN", "Expected '(' after 'lire'.");

    const { expressions, closing } = this.parseDelimitedExpressions(
      "RIGHT_PAREN",
      false,
    );

    const targets: AssignableExpression[] = [];

    for (const expression of expressions) {
      if (!isAssignable(expression)) {
        throw new ParseError(
          "Expected an assignable target in 'lire'.",
          expression.span,
        );
      }

      targets.push(expression);
    }

    this.consumeStatementEnd();

    return {
      kind: "ReadStatement",
      targets,
      span: {
        start: keyword.span.start,
        end: closing.span.end,
      },
    };
  }

  private parseReturnStatement(): Statement {
    const keyword = this.advance();

    let value: Expression | null = null;

    if (
      !this.check("NEWLINE") &&
      !this.check("SEMICOLON") &&
      !this.check("EOF")
    ) {
      value = this.parsePrecedence(1);
    }

    this.consumeStatementEnd();

    return {
      kind: "ReturnStatement",
      value,
      span: {
        start: keyword.span.start,
        end: value?.span.end ?? keyword.span.end,
      },
    };
  }

  private consumeStatementEnd(): void {
    if (this.match("SEMICOLON")) {
      this.match("NEWLINE");
      return;
    }

    if (this.match("NEWLINE")) {
      return;
    }

    throw new ParseError(
      "Expected a newline or semicolon after statement.",
      this.peek().span,
    );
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

  private match(kind: TokenKind): boolean {
    if (!this.check(kind)) {
      return false;
    }

    this.advance();
    return true;
  }

  private consume(kind: TokenKind, message: string): Token {
    if (this.check(kind)) {
      return this.advance();
    }

    throw new ParseError(message, this.peek().span);
  }

  private consumeContextualKeyword(keyword: string, message: string): Token {
    const token = this.peek();

    if (
      token.kind === "IDENTIFIER" &&
      normalizeKeyword(token.lexeme) === keyword
    ) {
      return this.advance();
    }

    throw new ParseError(message, token.span);
  }
}
