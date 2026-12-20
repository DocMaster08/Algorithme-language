import { missingToken } from "../diagnostics/guidance.js";
import type { SourceSpan, Token, TokenKind } from "./token.js";
import { isAssignableExpression } from "./ast.js";
import type {
  ArrayBound,
  ArrayTypeReference,
  AssignableExpression,
  ConstantDeclaration,
  DeclaredName,
  Expression,
  FunctionDeclaration,
  IfBranch,
  MainAlgorithm,
  ParameterGroup,
  PrimitiveTypeName,
  ProcedureDeclaration,
  Program,
  RecordTypeDefinition,
  SelectionCase,
  SelectionLabel,
  Statement,
  SubprogramDeclaration,
  TypeDeclaration,
  TypeDefinition,
  TypeReference,
  VariableDeclaration,
} from "./ast.js";

import { ParseError } from "../diagnostics/parse-error.js";
import { normalizeIdentifier, normalizeKeyword } from "./normalization.js";

const PREFIX_TOKENS = new Set<TokenKind>([
  "INTEGER_LITERAL",
  "REAL_LITERAL",
  "STRING_LITERAL",
  "CHARACTER_LITERAL",
  "TRUE",
  "FALSE",
  "NIL",
  "IDENTIFIER",
  "LEFT_PAREN",
  "MINUS",
  "NON",
]);

// Precedence of our binary operators.
const BINARY_PRECEDENCE: Partial<Record<TokenKind, number>> = {
  // Logical OR
  OU: 1,
  XOR: 1,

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
  CONCAT: 4,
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
  private readonly bounds = new Map<string, bigint>();

  constructor(
    private readonly tokens: readonly Token[],
    private readonly school = false,
  ) {
    // The lexer must always provide an EOF token.
    if (tokens.at(-1)?.kind !== "EOF") {
      throw new Error("Parser requires an EOF token.");
    }
  }

  parseProgram(routinesOnly = false): Program {
    this.skipSeparators();

    const subprograms: SubprogramDeclaration[] = [];

    const start = this.peek().span.start;
    const modules = () => {
      while (this.check("FONCTION") || this.check("PROCEDURE")) {
        subprograms.push(
          this.check("FONCTION")
            ? this.parseFunctionDeclaration()
            : this.parseProcedureDeclaration(),
        );
        this.skipSeparators();
      }
    };
    if (!routinesOnly) modules();
    const main = routinesOnly
      ? this.parseRoutineGlobals()
      : this.parseMainAlgorithm(modules);
    this.skipSeparators();
    modules();
    if (routinesOnly && (!subprograms.length || this.peek().kind !== "EOF")) {
      throw new ParseError(
        "Write functions or procedures here. Place shared types first and omit the main Algorithme.",
        this.peek().span,
      );
    }
    this.consume("EOF", "Unexpected content after the main algorithm.");
    const last = subprograms.at(-1);
    const end =
      last && last.span.end.offset > main.span.end.offset
        ? last.span.end
        : main.span.end;
    return { kind: "Program", subprograms, main, span: { start, end } };
  }

  private parseFunctionDeclaration(): FunctionDeclaration {
    const start = this.consume("FONCTION", "Expected 'fonction'.");

    const name = this.parseDeclaredName();

    this.consume("LEFT_PAREN", "Expected '(' after function name.");

    const parameters = this.parseParameterGroups();

    this.consume("RIGHT_PAREN", "Expected ')' after parameters.");

    this.consume("COLON", "Expected ':' before the function return type.");

    const returnType = this.parseTypeReference();

    this.consumeHeaderNewline();

    const { constants, variables } = this.parseLocalDeclarations();

    const block = this.parseBlock();

    return {
      kind: "FunctionDeclaration",
      name,
      parameters,
      returnType,
      constants,
      variables,
      body: block.body,
      span: {
        start: start.span.start,
        end: block.span.end,
      },
    };
  }

  private parseProcedureDeclaration(): ProcedureDeclaration {
    const start = this.consume("PROCEDURE", "Expected 'procedure'.");

    const name = this.parseDeclaredName();

    this.consume("LEFT_PAREN", "Expected '(' after procedure name.");

    const parameters = this.parseParameterGroups();

    this.consume("RIGHT_PAREN", "Expected ')' after parameters.");

    this.consumeHeaderNewline();

    const { constants, variables } = this.parseLocalDeclarations();

    const block = this.parseBlock();

    return {
      kind: "ProcedureDeclaration",
      name,
      parameters,
      constants,
      variables,
      body: block.body,
      span: {
        start: start.span.start,
        end: block.span.end,
      },
    };
  }

  // The playground supplies the caller. Parse declarations in place so
  // source spans still point into the learner's original text.
  private parseRoutineGlobals(): MainAlgorithm {
    const span = this.peek().span;
    return {
      kind: "MainAlgorithm",
      name: { name: "", normalizedName: "", span },
      span,
      ...this.parseGlobalDeclarations(),
      body: [],
    };
  }

  private parseGlobalDeclarations() {
    const constants = this.parseConstantSection(true);
    const types = this.parseTypeSection();
    constants.push(...this.parseConstantSection(true));
    const variables = this.parseVariableSection();
    return { constants, types, variables };
  }

  private parseMainAlgorithm(modules: () => void): MainAlgorithm {
    const start = this.consume("ALGORITHME", "Expected 'Algorithme'.");

    const name = this.parseDeclaredName();

    this.consumeHeaderNewline();

    const { constants, types, variables } = this.parseGlobalDeclarations();
    if (!this.school) modules();

    const block = this.parseBlock();

    return {
      kind: "MainAlgorithm",
      name,
      types,
      constants,
      variables,
      body: block.body,
      span: {
        start: start.span.start,
        end: block.span.end,
      },
    };
  }

  private atBody() {
    return (
      this.check("DEBUT") ||
      this.check("EOF") ||
      this.check("FONCTION") ||
      this.check("PROCEDURE")
    );
  }

  private parseTypeSection(): TypeDeclaration[] {
    if (!this.match("TYPE")) {
      return [];
    }

    this.skipSeparators();

    const declarations: TypeDeclaration[] = [];

    while (!this.check("CONST") && !this.check("VAR") && !this.atBody()) {
      declarations.push(this.parseTypeDeclaration());
    }

    return declarations;
  }

  private parseConstantSection(global = false): ConstantDeclaration[] {
    if (!this.match("CONST")) {
      return [];
    }

    this.skipSeparators();

    const declarations: ConstantDeclaration[] = [];

    while (!this.check("VAR") && !this.check("TYPE") && !this.atBody()) {
      const declaration = this.parseConstantDeclaration();
      declarations.push(declaration);
      if (
        global &&
        declaration.initializer.kind === "IntegerLiteral" &&
        declaration.type.kind === "PrimitiveType" &&
        declaration.type.name === "ENTIER"
      )
        this.bounds.set(
          declaration.name.normalizedName,
          declaration.initializer.value,
        );
    }

    return declarations;
  }

  private parseVariableSection(): VariableDeclaration[] {
    if (!this.match("VAR")) {
      return [];
    }

    this.skipSeparators();

    const declarations: VariableDeclaration[] = [];

    while (!this.atBody()) {
      declarations.push(this.parseVariableDeclaration());
    }

    return declarations;
  }

  private parseBlock(): {
    body: Statement[];
    span: SourceSpan;
  } {
    const start = this.consume("DEBUT", "Expected 'debut' to begin a block.");

    this.consumeHeaderNewline();

    const body = this.parseStatementsUntil(["FIN"]);

    const end = this.consume("FIN", "Expected 'fin' to close the block.");
    if (!this.school) this.match("DOT");

    this.consumeStatementEnd();

    return {
      body,
      span: {
        start: start.span.start,
        end: end.span.end,
      },
    };
  }

  // Public entry point for expression parsing.
  parseExpression(): Expression {
    return this.parsePrecedence(1);
  }

  parseStatement(): Statement {
    this.skipSeparators();

    switch (this.peek().kind) {
      case "ECRIRE":
        return this.parseWriteStatement();

      case "LIRE":
        return this.parseReadStatement();

      case "ALLOUER":
        return this.parseAllocationStatement();

      case "RETOURNER":
        return this.parseReturnStatement();

      case "IDENTIFIER":
        return this.parseIdentifierLedStatement();

      case "SI":
        return this.parseIfStatement();

      case "SELON":
        return this.parseSelonStatement();

      case "TANT":
        return this.parseWhileStatement();

      case "REPETER":
        return this.parseRepeatStatement();

      case "POUR":
        return this.parseForStatement();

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
        // A variable between the bounds is safe to read twice.
        if (this.school && right.kind === "Identifier") {
          const next = this.advance();
          const upper = this.parsePrecedence(precedence + 1);
          const comparison: Expression = {
            kind: "BinaryExpression",
            operator: next.kind,
            left: right,
            right: upper,
            span: { start: right.span.start, end: upper.span.end },
          };
          left = {
            kind: "BinaryExpression",
            operator: "ET",
            left,
            right: comparison,
            span: { start: left.span.start, end: upper.span.end },
          };
          continue;
        }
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

      case "NIL":
        return { kind: "NilLiteral", span: token.span };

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
          {
            en: "Supply a value here, such as a number, a quoted message, or a variable name.",
            fr: "Saisissez une valeur ici, par exemple un nombre, un texte entre guillemets ou un nom de variable.",
          },
        );
    }
  }

  private parsePostfix(expression: Expression): Expression {
    while (true) {
      // A caret followed by an expression operand belongs to exponentiation.
      if (
        this.check("CARET") &&
        !PREFIX_TOKENS.has(this.tokens[this.current + 1]!.kind)
      ) {
        const caret = this.advance();
        expression = {
          kind: "DereferenceExpression",
          pointer: expression,
          span: { start: expression.span.start, end: caret.span.end },
        };
        continue;
      }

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
        const field = this.parseFieldName();

        expression = {
          kind: "FieldAccessExpression",
          target: expression,
          fieldName: field.name,
          normalizedFieldName: field.normalizedName,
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
    if (!this.check(closingKind)) {
      const symbol = closingKind === "RIGHT_PAREN" ? ")" : "]";
      const end = expressions[expressions.length - 1]!.span.end;
      throw new ParseError(
        `Missing “${symbol}” after the last value.`,
        { start: end, end },
        {
          en: `Add “${symbol}” here to close the list, or a comma to supply another value.`,
          fr: `Ajoutez « ${symbol} » ici pour fermer la liste, ou une virgule pour ajouter une valeur.`,
        },
      );
    }
    const closing = this.advance();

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
      if (!isAssignableExpression(expression)) {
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

    if (this.check("EQUAL")) {
      throw new ParseError("Use <- to assign a value.", this.peek().span, {
        en: "Use the assignment arrow <- here. For example, total <- 3 stores 3 in total.",
        fr: "Utilisez la flèche <- ici. Par exemple, total <- 3 stocke 3 dans total.",
      });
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
      if (!isAssignableExpression(expression)) {
        throw new ParseError(
          "Expected an assignable target in 'lire'.",
          expression.span,
          {
            en: `Give lire a place to store the value, for example lire(prix) with prix declared in var.`,
            fr: `Donnez à lire un emplacement où stocker la valeur, par exemple lire(prix) avec prix déclaré dans var.`,
          },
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

  private parseAllocationStatement(): Statement {
    const keyword = this.advance();
    this.consume("LEFT_PAREN", "Expected '(' after 'allouer'.");

    const target = this.parsePrecedence(1);
    if (!isAssignableExpression(target)) {
      throw new ParseError(
        "Expected an assignable target in 'allouer'.",
        target.span,
      );
    }

    const length = this.match("COMMA") ? this.parsePrecedence(1) : null;
    const closing = this.consume(
      "RIGHT_PAREN",
      "Expected ')' after 'allouer' arguments.",
    );
    this.consumeStatementEnd();

    return {
      kind: "AllocationStatement",
      target,
      length,
      span: { start: keyword.span.start, end: closing.span.end },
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

  private parseIfStatement(): Statement {
    const start = this.consume("SI", "Expected 'si'.");

    const branches: IfBranch[] = [];

    // Parse the initial condition.
    let condition = this.parsePrecedence(1);

    this.consume("ALORS", "Expected 'alors' after the condition.");

    this.consumeHeaderNewline();

    let body = this.parseStatementsUntil(["SINON", "FIN"]);

    branches.push({ condition, body });

    // Parse any "sinon si" branches.
    while (
      this.check("SINON") &&
      this.tokens[this.current + 1]?.kind === "SI"
    ) {
      this.advance(); // Consume SINON.
      this.advance(); // Consume SI.

      condition = this.parsePrecedence(1);

      this.consume("ALORS", "Expected 'alors' after the condition.");

      this.consumeHeaderNewline();

      body = this.parseStatementsUntil(["SINON", "FIN"]);

      branches.push({ condition, body });
    }

    // Optional final "sinon".
    let elseBranch: readonly Statement[] | null = null;

    if (this.match("SINON")) {
      this.consumeHeaderNewline();

      elseBranch = this.parseStatementsUntil(["FIN"]);
    }

    this.consume("FIN", "Expected 'fin' to close the conditional.");

    const closing = this.consume("SI", "Expected 'si' after 'fin'.");

    this.consumeStatementEnd();

    return {
      kind: "IfStatement",
      branches,
      elseBranch,
      span: {
        start: start.span.start,
        end: closing.span.end,
      },
    };
  }

  private parseWhileStatement(): Statement {
    const start = this.consume("TANT", "Expected 'tant'.");

    this.consume("QUE", "Expected 'que' after 'tant'.");

    const condition = this.parsePrecedence(1);

    this.consume("FAIRE", "Expected 'faire' after the condition.");

    this.consumeHeaderNewline();

    const body = this.parseStatementsUntil(["FIN"]);

    this.consume("FIN", "Expected 'fin' to close the loop.");

    this.consume("TANT", "Expected 'tant' after 'fin'.");

    const closing = this.consume("QUE", "Expected 'que' after 'fin tant'.");

    this.consumeStatementEnd();

    return {
      kind: "WhileStatement",
      condition,
      body,
      span: {
        start: start.span.start,
        end: closing.span.end,
      },
    };
  }

  private parseStatementsUntil(stopKinds: readonly TokenKind[]): Statement[] {
    const statements: Statement[] = [];

    const shouldStop = () => stopKinds.includes(this.peek().kind);

    this.skipSeparators();

    while (!shouldStop() && !this.check("EOF")) {
      statements.push(this.parseStatement());
      this.skipSeparators();
    }

    return statements;
  }

  private parseRepeatStatement(): Statement {
    const start = this.consume("REPETER", "Expected 'repeter'.");

    this.consumeHeaderNewline();

    const body = this.parseStatementsUntil(["JUSQUA"]);

    this.consume("JUSQUA", "Expected 'jusqu\\'a' after the loop body.");

    const condition = this.parsePrecedence(1);

    this.consumeStatementEnd();

    const lastStatement = body.at(-1);

    return {
      kind: "RepeatStatement",
      body,
      condition,
      span: {
        start: start.span.start,
        end: lastStatement ? lastStatement.span.end : condition.span.end,
      },
    };
  }

  private parseForStatement(): Statement {
    const start = this.consume("POUR", "Expected 'pour'.");

    const variable = this.consume(
      "IDENTIFIER",
      "Expected a loop variable after 'pour'.",
    );

    if (variable.normalizedIdentifier === null) {
      throw new ParseError("Invalid loop variable.", variable.span);
    }

    this.consume("DE", "Expected 'de' after the loop variable.");

    const startExpression = this.parsePrecedence(1);

    this.consumeContextualKeyword("a", "Expected 'a' between the loop bounds.");

    const endExpression = this.parsePrecedence(1);

    let step: Expression | null = null;

    if (this.peek().normalizedIdentifier === "par") {
      this.advance();
      this.consume("PAS", "Expected pas after par.");
      this.consume("DE", "Expected de after par pas.");
      step = this.parsePrecedence(1);
    } else if (this.match("PAS")) {
      step = this.parsePrecedence(1);
    }

    this.consume("FAIRE", "Expected 'faire' after the loop header.");

    this.consumeHeaderNewline();

    const body = this.parseStatementsUntil(["FIN"]);

    this.consume("FIN", "Expected 'fin' to close the loop.");

    const closing = this.consume("POUR", "Expected 'pour' after 'fin'.");
    if (this.match("LEFT_PAREN")) {
      this.consumeContextualKeyword(
        normalizeKeyword(variable.lexeme),
        "Expected the same loop variable.",
      );
      this.consume("RIGHT_PAREN", "Expected ')' after loop variable.");
    }

    this.consumeStatementEnd();

    return {
      kind: "ForStatement",
      variableName: variable.lexeme,
      normalizedVariableName: variable.normalizedIdentifier,
      start: startExpression,
      end: endExpression,
      step,
      body,
      span: {
        start: start.span.start,
        end: closing.span.end,
      },
    };
  }

  private parseSelonStatement(): Statement {
    const start = this.consume("SELON", "Expected 'selon'.");

    const expression = this.parsePrecedence(1);

    this.consume("FAIRE", "Expected 'faire' after the selection expression.");

    this.consumeHeaderNewline();

    const cases: SelectionCase[] = [];

    let elseBranch: readonly Statement[] | null = null;

    while (!this.check("FIN") && !this.check("EOF")) {
      // Parse the optional default branch.
      if (this.match("SINON")) {
        this.consume("COLON", "Expected ':' after 'sinon'.");

        this.skipSeparators();

        elseBranch = this.parseStatementsUntil(["FIN"]);

        break;
      }

      // Parse a normal case.
      const labels = this.parseSelectionLabels();

      const body = this.parseSelectionBody();

      cases.push({
        labels,
        body,
      });

      this.skipSeparators();
    }

    this.consume("FIN", "Expected 'fin' to close 'selon'.");

    const closing = this.consume("SELON", "Expected 'selon' after 'fin'.");

    this.consumeStatementEnd();

    return {
      kind: "SelonStatement",
      expression,
      cases,
      elseBranch,
      span: {
        start: start.span.start,
        end: closing.span.end,
      },
    };
  }

  private parseSelectionLabels(): SelectionLabel[] {
    const labels: SelectionLabel[] = [];

    while (true) {
      const start = this.parsePrecedence(1);

      let end: Expression | null = null;

      if (this.match("RANGE")) {
        end = this.parsePrecedence(1);
      }

      labels.push({
        start,
        end,
        span: {
          start: start.span.start,
          end: end?.span.end ?? start.span.end,
        },
      });

      if (!this.match("COMMA")) {
        break;
      }
    }

    this.consume("COLON", "Expected ':' after selection labels.");

    return labels;
  }

  private parseSelectionBody(): Statement[] {
    const body: Statement[] = [];

    this.skipSeparators();

    while (
      !this.check("FIN") &&
      !this.check("SINON") &&
      !this.check("EOF") &&
      !this.isSelectionLabelAhead()
    ) {
      body.push(this.parseStatement());
      this.skipSeparators();
    }

    return body;
  }

  private isSelectionLabelAhead(): boolean {
    const savedPosition = this.current;

    try {
      this.parseSelectionLabels();
      return true;
    } catch (error) {
      if (error instanceof ParseError) {
        return false;
      }

      throw error;
    } finally {
      // Always restore the original position.
      this.current = savedPosition;
    }
  }

  private parseLocalDeclarations(): {
    constants: ConstantDeclaration[];
    variables: VariableDeclaration[];
  } {
    const constants = this.parseConstantSection();
    const variables = this.parseVariableSection();

    return {
      constants,
      variables,
    };
  }

  private parseParameterGroups(): ParameterGroup[] {
    const groups: ParameterGroup[] = [];

    if (this.check("RIGHT_PAREN")) {
      return groups;
    }

    while (true) {
      const start = this.peek();
      const byReference = this.match("VAR");

      const names: DeclaredName[] = [this.parseDeclaredName()];

      // Multiple names may share the same type.
      while (this.match("COMMA")) {
        names.push(this.parseDeclaredName());
      }

      this.consume("COLON", "Expected ':' after parameter names.");

      const type = this.parseTypeReference();

      groups.push({
        names,
        type,
        byReference,
        span: {
          start: start.span.start,
          end: type.span.end,
        },
      });

      // Another comma starts another parameter group.
      if (!this.match("COMMA") && !this.match("SEMICOLON")) {
        break;
      }

      if (this.check("RIGHT_PAREN")) {
        throw new ParseError(
          "Expected a parameter after ','.",
          this.peek().span,
        );
      }
    }

    return groups;
  }

  // A member such as z.Reel is unambiguous even though Réel is also a type.
  private parseFieldName(): DeclaredName {
    if (!this.school && this.check("REEL")) {
      const token = this.advance();
      return {
        name: token.lexeme,
        normalizedName: normalizeIdentifier(token.lexeme),
        span: token.span,
      };
    }
    return this.parseDeclaredName();
  }
  private parseVariableDeclaration(field = false): VariableDeclaration {
    const start = this.peek();

    const nextName = () =>
      field ? this.parseFieldName() : this.parseDeclaredName();
    const names: DeclaredName[] = [nextName()];

    while (this.match("COMMA")) {
      names.push(nextName());
    }

    this.consume("COLON", "Expected ':' after variable names.");

    const type = this.parseTypeReference();

    this.consumeDeclarationEnd();

    return {
      names,
      type,
      span: {
        start: start.span.start,
        end: type.span.end,
      },
    };
  }

  private parseConstantDeclaration(): ConstantDeclaration {
    const name = this.parseDeclaredName();

    let type = this.match("COLON") ? this.parseTypeReference() : undefined;

    this.consume("EQUAL", "Expected '=' before constant initializer.");

    const initializer = this.parsePrecedence(1);
    if (!type) {
      const literalTypes: Partial<
        Record<Expression["kind"], PrimitiveTypeName>
      > = {
        IntegerLiteral: "ENTIER",
        RealLiteral: "REEL",
        StringLiteral: "CHAINE",
        CharacterLiteral: "CARACTERE",
        BooleanLiteral: "BOOLEEN",
      };
      const primitive = literalTypes[initializer.kind];
      if (!primitive)
        throw new ParseError(
          "Declare the constant's type before = for a non-literal value.",
          name.span,
        );
      type = { kind: "PrimitiveType", name: primitive, span: name.span };
    }

    this.consumeDeclarationEnd();

    return {
      name,
      type,
      initializer,
      span: {
        start: name.span.start,
        end: initializer.span.end,
      },
    };
  }

  private parseRecordTypeDefinition(recordName: string): RecordTypeDefinition {
    const start = this.advance(); // ENREGISTREMENT or STRUCTURE

    this.consumeHeaderNewline();

    const fields: VariableDeclaration[] = [];

    while (!this.check("FIN") && !this.check("EOF")) {
      fields.push(this.parseVariableDeclaration(true));
    }

    this.consume("FIN", "Expected 'fin' to close the record declaration.");

    let end: Token = this.tokens[this.current - 1]!;

    if (this.peek().normalizedIdentifier === recordName) {
      end = this.advance();
    } else if (this.match("ENREGISTREMENT") || this.match("STRUCTURE")) {
      end = this.tokens[this.current - 1]!;
    }

    if (!this.school) this.match("DOT");
    this.consumeDeclarationEnd();

    return {
      kind: "RecordTypeDefinition",
      fields,
      span: {
        start: start.span.start,
        end: end.span.end,
      },
    };
  }

  private parseTypeDefinition(name: string): TypeDefinition {
    if (this.check("ENREGISTREMENT") || this.check("STRUCTURE")) {
      return this.parseRecordTypeDefinition(name);
    }

    const type = this.parseTypeReference();

    this.consumeDeclarationEnd();

    return type;
  }

  private parseTypeDeclaration(): TypeDeclaration {
    const name = this.parseDeclaredName();

    if (!this.match("COLON") && !this.match("EQUAL")) {
      throw new ParseError(
        "Expected ':' or '=' after type name.",
        this.peek().span,
      );
    }

    const definition = this.parseTypeDefinition(name.normalizedName);

    return {
      name,
      definition,
      span: {
        start: name.span.start,
        end: definition.span.end,
      },
    };
  }

  private parseDeclaredName(): DeclaredName {
    const token = this.consume("IDENTIFIER", "Expected an identifier.");

    if (token.normalizedIdentifier === null) {
      throw new ParseError("Invalid identifier.", token.span);
    }

    return {
      name: token.lexeme,
      normalizedName: token.normalizedIdentifier,
      span: token.span,
    };
  }

  private parseArrayTypeReference(
    start: Token,
    allowOpenArray: boolean,
  ): ArrayTypeReference {
    const bounds =
      allowOpenArray && this.check("DE") ? null : this.parseArrayBounds();
    this.consume("DE", "Expected 'de' after array bounds.");

    const elementType = this.parseTypeReference();

    return {
      kind: "ArrayType",
      bounds,
      elementType,
      span: { start: start.span.start, end: elementType.span.end },
    };
  }

  private parseArrayBounds(): ArrayBound[] {
    this.consume("LEFT_BRACKET", "Expected '[' after 'tableau'.");

    const bounds: ArrayBound[] = [];

    while (true) {
      const lower = this.parseSignedInteger();

      this.consume("RANGE", "Expected '..' between array bounds.");

      const upper = this.parseSignedInteger();

      bounds.push({
        lower: lower.value,
        upper: upper.value,
        span: {
          start: lower.span.start,
          end: upper.span.end,
        },
      });

      if (!this.match("COMMA")) {
        break;
      }

      if (bounds.length >= 2) {
        throw new ParseError(
          "Algo v0.1 supports at most two array dimensions.",
          this.peek().span,
        );
      }
    }

    this.consume("RIGHT_BRACKET", "Expected ']' after array bounds.");
    return bounds;
  }

  private parseTypeReference(allowOpenArray = false): TypeReference {
    const token = this.advance();

    switch (token.kind) {
      case "ENTIER":
      case "REEL":
      case "BOOLEEN":
      case "CARACTERE":
      case "CHAINE":
        if (token.kind === "CHAINE" && this.match("LEFT_BRACKET")) {
          const maxLength = this.parseSignedInteger().value;
          const end = this.consume(
            "RIGHT_BRACKET",
            "Expected ] after the string capacity.",
          );
          return {
            kind: "PrimitiveType",
            name: "CHAINE",
            maxLength,
            span: { start: token.span.start, end: end.span.end },
          };
        }
        if (token.kind === "CHAINE" && this.match("DE")) {
          const length = this.check("INTEGER_LITERAL")
            ? this.parseSignedInteger().value
            : undefined;
          if (!/^caracteres?$/.test(normalizeKeyword(this.peek().lexeme)))
            throw new ParseError(
              "Expected caractères after chaîne de.",
              this.peek().span,
            );
          const end = this.advance().span.end;
          return {
            kind: "PrimitiveType",
            name: token.kind,
            ...(length !== undefined ? { maxLength: length } : {}),
            span: { start: token.span.start, end },
          };
        }
        if (token.kind === "ENTIER" && this.match("NON")) {
          const end = this.consumeContextualKeyword(
            "signe",
            "Expected signé after entier non.",
          );
          return {
            kind: "PrimitiveType",
            name: token.kind,
            unsigned: true,
            span: { start: token.span.start, end: end.span.end },
          };
        }
        return {
          kind: "PrimitiveType",
          name: token.kind,
          span: token.span,
        };

      case "IDENTIFIER":
        if (normalizeKeyword(token.lexeme) === "caracteres")
          return { kind: "PrimitiveType", name: "CARACTERE", span: token.span };
        if (
          token.normalizedIdentifier === "fichier" &&
          (this.check("DE") || this.peek().normalizedIdentifier === "texte")
        ) {
          const elementType = this.match("DE")
            ? this.parseTypeReference()
            : null;
          const end = elementType?.span.end ?? this.advance().span.end;
          return {
            kind: "FileType",
            elementType,
            span: { start: token.span.start, end },
          };
        }
        if (token.normalizedIdentifier === null) {
          throw new ParseError("Invalid type identifier.", token.span);
        }

        return {
          kind: "NamedType",
          name: token.lexeme,
          normalizedName: token.normalizedIdentifier,
          span: token.span,
        };

      case "TABLEAU":
        return this.parseArrayTypeReference(token, allowOpenArray);

      case "CARET": {
        const target = this.parseTypeReference(true);
        return {
          kind: "PointerType",
          target,
          span: { start: token.span.start, end: target.span.end },
        };
      }

      default:
        throw new ParseError(
          `Expected a type, found '${token.lexeme}'.`,
          token.span,
          {
            en: `Give the declaration a type, such as entier for whole numbers or chaine for text.`,
            fr: `Donnez un type à la déclaration, par exemple entier pour un nombre entier ou chaine pour du texte.`,
          },
        );
    }
  }

  private parseSignedInteger(): {
    value: bigint;
    span: SourceSpan;
  } {
    const sign = this.match("MINUS")
      ? this.tokens[this.current - 1]
      : undefined;

    const bound = this.bounds.get(this.peek().normalizedIdentifier ?? "");
    if (bound !== undefined) {
      const token = this.advance();
      return {
        value: sign ? -bound : bound,
        span: {
          start: sign?.span.start ?? token.span.start,
          end: token.span.end,
        },
      };
    }
    const token = this.consume(
      "INTEGER_LITERAL",
      "Expected an integer literal.",
    );

    if (typeof token.literal !== "bigint") {
      throw new ParseError("Expected an integer literal.", token.span);
    }

    return {
      value: sign ? -token.literal : token.literal,
      span: {
        start: sign?.span.start ?? token.span.start,
        end: token.span.end,
      },
    };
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

    throw new ParseError(
      message,
      this.peek().span,
      missingToken(kind, this.peek()),
    );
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

  private consumeDeclarationEnd(): void {
    this.consume("NEWLINE", "Expected a newline after declaration.");

    this.skipSeparators();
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
      {
        en: `Start the next instruction on its own line, or separate the two instructions with a semicolon.`,
        fr: `Écrivez l’instruction suivante sur une nouvelle ligne ou séparez les deux instructions par un point-virgule.`,
      },
    );
  }

  private skipSeparators(): void {
    while (this.check("NEWLINE") || this.check("SEMICOLON")) {
      this.advance();
    }
  }

  private consumeHeaderNewline(): void {
    this.consume(
      "NEWLINE",
      "Expected a newline after the control-flow header.",
    );

    this.skipSeparators();
  }
}
