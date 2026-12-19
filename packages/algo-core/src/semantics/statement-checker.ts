import { isAssignableExpression } from "../frontend/ast.js";
import { STRING_TYPE, typeName } from "./types.js";
import type { Expression, Statement } from "../frontend/ast.js";

import { SemanticError } from "../diagnostics/semantic-error.js";

import type { SymbolTable } from "./symbols/symbol-table.js";
import { TypeChecker } from "./type-checker.js";

import {
  areEqualityComparable,
  areEquivalentTypes,
  areOrderedComparable,
  isAssignable,
  type AlgoType,
} from "./types.js";

type ReturnContext =
  | { kind: "main" }
  | { kind: "procedure" }
  | {
      kind: "function";
      returnType: AlgoType;
      functionName: string;
    };

export class StatementChecker {
  constructor(
    private readonly symbols: SymbolTable,
    private readonly typeChecker: TypeChecker,
  ) {}

  checkStatements(
    statements: readonly Statement[],
    scopeName: string,
    context: ReturnContext,
  ): boolean {
    let alwaysReturns = false;

    for (const statement of statements) {
      const statementAlwaysReturns = this.checkStatement(
        statement,
        scopeName,
        context,
      );

      alwaysReturns ||= statementAlwaysReturns;
    }

    return alwaysReturns;
  }

  private checkFileIO(
    args: readonly Expression[],
    scope: string,
    read: boolean,
  ) {
    const first = args[0];
    if (!first) return false;
    const file = this.typeChecker.inferExpression(first, scope);
    if (file.kind !== "file") return false;
    const value = args[1];
    if (args.length !== 2 || !value)
      throw new SemanticError(
        "File I/O needs a file and one value.",
        first.span,
      );
    if (read && isAssignableExpression(value))
      this.typeChecker.checkMutableTarget(value, scope);
    const type = this.typeChecker.inferExpression(value, scope);
    const expected = file.elementType ?? STRING_TYPE;
    if (
      !(read
        ? areEquivalentTypes(type, expected)
        : isAssignable(type, expected))
    )
      throw new SemanticError(
        `Expected ${typeName(expected)} for this file.`,
        value.span,
      );
    return true;
  }

  private checkStatement(
    statement: Statement,
    scopeName: string,
    context: ReturnContext,
  ): boolean {
    switch (statement.kind) {
      case "AssignmentStatement":
        this.typeChecker.checkAssignment(
          statement.target,
          statement.value,
          scopeName,
        );

        return (
          context.kind === "function" &&
          statement.target.kind === "Identifier" &&
          statement.target.normalizedName === context.functionName
        );

      case "WriteStatement":
        if (this.checkFileIO(statement.arguments, scopeName, false))
          return false;
        for (const argument of statement.arguments) {
          const type = this.typeChecker.inferExpression(argument, scopeName);
          if (type.kind === "pointer" || type.kind === "nil") {
            throw new SemanticError(
              "ecrire requires a value, not a pointer.",
              argument.span,
            );
          }
        }
        return false;

      case "AllocationStatement": {
        const type = this.typeChecker.checkMutableTarget(
          statement.target,
          scopeName,
        );
        if (type.kind !== "pointer") {
          throw new SemanticError(
            "allouer requires a writable pointer.",
            statement.target.span,
          );
        }

        const needsLength =
          type.target.kind === "array" && type.target.bounds === null;
        if (needsLength && statement.length === null) {
          throw new SemanticError(
            "allouer requires a length for an open array.",
            statement.span,
            {
              en: `Supply the number of elements as the second argument, for example allouer(p, 10).`,
              fr: `Indiquez le nombre d’éléments en deuxième argument, par exemple allouer(p, 10).`,
            },
          );
        }
        if (statement.length !== null) {
          if (!needsLength) {
            throw new SemanticError(
              "Only open arrays take a length in allouer.",
              statement.length.span,
            );
          }
          const lengthType = this.typeChecker.inferExpression(
            statement.length,
            scopeName,
          );
          if (lengthType.kind !== "primitive" || lengthType.name !== "ENTIER") {
            throw new SemanticError(
              "Array length must have type ENTIER.",
              statement.length.span,
            );
          }
        }
        return false;
      }

      case "ReadStatement": {
        if (this.checkFileIO(statement.targets, scopeName, true)) return false;
        let expectedType: AlgoType | undefined;

        for (const target of statement.targets) {
          const targetType = this.typeChecker.checkMutableTarget(
            target,
            scopeName,
          );
          if (targetType.kind === "pointer") {
            throw new SemanticError(
              "lire requires a value target, not a pointer.",
              target.span,
            );
          }

          if (
            expectedType !== undefined &&
            !areEquivalentTypes(expectedType, targetType)
          ) {
            throw new SemanticError(
              "All targets in a 'lire' call must have the same type.",
              target.span,
            );
          }

          expectedType ??= targetType;
        }

        return false;
      }

      case "ReturnStatement": {
        if (context.kind === "main") {
          throw new SemanticError(
            "'retourner' cannot be used in the main algorithm.",
            statement.span,
          );
        }

        if (context.kind === "procedure") {
          if (statement.value !== null) {
            throw new SemanticError(
              "A procedure cannot return a value.",
              statement.span,
            );
          }

          return true;
        }

        if (statement.value === null) {
          throw new SemanticError(
            "A function must return a value.",
            statement.span,
          );
        }

        const valueType = this.typeChecker.inferExpression(
          statement.value,
          scopeName,
        );

        if (!isAssignable(valueType, context.returnType)) {
          throw new SemanticError(
            "The returned value has an incompatible type.",
            statement.value.span,
          );
        }

        return true;
      }

      case "CallStatement":
        this.typeChecker.checkProcedureCall(statement.call, scopeName);
        return false;

      case "IfStatement": {
        let allBranchesReturn = true;

        for (const branch of statement.branches) {
          this.checkCondition(branch.condition, scopeName);

          const branchReturns = this.checkStatements(
            branch.body,
            scopeName,
            context,
          );

          allBranchesReturn = allBranchesReturn && branchReturns;
        }

        const elseReturns =
          statement.elseBranch !== null &&
          this.checkStatements(statement.elseBranch, scopeName, context);

        return allBranchesReturn && elseReturns;
      }

      case "ForStatement": {
        const loopVariable = this.symbols.lookup(
          scopeName,
          statement.normalizedVariableName,
        );

        if (!loopVariable) {
          throw new SemanticError(
            `Loop variable '${statement.variableName}' is not declared.`,
            statement.span,
          );
        }

        if (!loopVariable.mutable) {
          throw new SemanticError(
            `Loop variable '${statement.variableName}' must be mutable.`,
            statement.span,
          );
        }

        if (
          loopVariable.type.kind !== "primitive" ||
          (loopVariable.type.name !== "ENTIER" &&
            loopVariable.type.name !== "CARACTERE")
        ) {
          throw new SemanticError(
            "A counted loop variable must have type ENTIER or CARACTERE.",
            statement.span,
          );
        }

        const expressions = [
          statement.start,
          statement.end,
          ...(statement.step === null ? [] : [statement.step]),
        ];

        for (const expression of expressions) {
          const type = this.typeChecker.inferExpression(expression, scopeName);

          const expected =
            expression === statement.step ? "ENTIER" : loopVariable.type.name;
          if (
            expected === "CARACTERE" &&
            expression.kind === "StringLiteral" &&
            [...expression.value].length === 1
          )
            continue;
          if (type.kind !== "primitive" || type.name !== expected) {
            throw new SemanticError(
              expected === "ENTIER"
                ? "Loop bounds and step must have type ENTIER."
                : "Use a single character for each loop bound.",
              expression.span,
            );
          }
        }

        this.checkStatements(statement.body, scopeName, context);

        return false;
      }

      case "SelonStatement":
        return this.checkSelonStatement(statement, scopeName, context);

      case "WhileStatement":
        this.checkCondition(statement.condition, scopeName);

        this.checkStatements(statement.body, scopeName, context);

        return false;

      case "RepeatStatement": {
        const bodyAlwaysReturns = this.checkStatements(
          statement.body,
          scopeName,
          context,
        );

        this.checkCondition(statement.condition, scopeName);

        return bodyAlwaysReturns;
      }
    }
  }

  private checkCondition(expression: Expression, scopeName: string): void {
    const type = this.typeChecker.inferExpression(expression, scopeName);

    if (type.kind !== "primitive" || type.name !== "BOOLEEN") {
      throw new SemanticError(
        "A condition must have type BOOLEEN.",
        expression.span,
        {
          en: `A condition must evaluate to vrai or faux. Try a comparison such as quantite > 0.`,
          fr: `La condition doit donner vrai ou faux. Essayez une comparaison comme quantite > 0.`,
        },
      );
    }
  }

  private checkSelonStatement(
    statement: Extract<Statement, { kind: "SelonStatement" }>,
    scopeName: string,
    context: ReturnContext,
  ): boolean {
    const selectorType = this.typeChecker.inferExpression(
      statement.expression,
      scopeName,
    );

    let allCasesReturn = statement.cases.length > 0;

    for (const selectionCase of statement.cases) {
      for (const label of selectionCase.labels) {
        const startType = this.typeChecker.inferExpression(
          label.start,
          scopeName,
        );

        if (!areEqualityComparable(selectorType, startType)) {
          throw new SemanticError(
            "Selection label has an incompatible type.",
            label.start.span,
          );
        }

        if (label.end !== null) {
          const endType = this.typeChecker.inferExpression(
            label.end,
            scopeName,
          );

          if (
            !areEqualityComparable(selectorType, endType) ||
            !areOrderedComparable(startType, endType)
          ) {
            throw new SemanticError("Invalid selection range.", label.span);
          }
        }
      }

      const caseReturns = this.checkStatements(
        selectionCase.body,
        scopeName,
        context,
      );

      allCasesReturn = allCasesReturn && caseReturns;
    }

    const elseReturns =
      statement.elseBranch !== null &&
      this.checkStatements(statement.elseBranch, scopeName, context);

    return allCasesReturn && elseReturns;
  }
}
