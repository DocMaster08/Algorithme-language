import type {
  AssignableExpression,
  CallExpression,
  Expression,
  ParameterGroup,
} from "../frontend/ast.js";
import { isAssignableExpression } from "../frontend/ast.js";

import { builtin } from "../builtins.js";
import { undeclaredVariable } from "../diagnostics/guidance.js";
import { SemanticError } from "../diagnostics/semantic-error.js";

import { TypeResolver } from "./type-resolver.js";
import { SymbolTable } from "./symbols/symbol-table.js";

import {
  BOOLEAN_TYPE,
  CHARACTER_TYPE,
  INTEGER_TYPE,
  NIL_TYPE,
  REAL_TYPE,
  STRING_TYPE,
  areEqualityComparable,
  areEquivalentTypes,
  areOrderedComparable,
  isAssignable,
  typeName,
  type AlgoType,
  type PrimitiveAlgoType,
} from "./types.js";
import type { SourceSpan } from "../frontend/token.js";

export class TypeChecker {
  constructor(
    private readonly symbols: SymbolTable,
    private readonly typeResolver: TypeResolver,
    private readonly school = false,
  ) {}

  checkAssignment(
    target: AssignableExpression,
    value: Expression,
    scopeName: string,
  ): void {
    this.assertMutableTarget(target, scopeName);

    const targetType = this.inferExpression(target, scopeName);

    const valueType = this.inferExpression(value, scopeName);

    const numericConversion =
      value.kind === "CallExpression" &&
      value.callee.kind === "Identifier" &&
      value.callee.normalizedName === "valeur" &&
      !this.symbols.lookupFunction("valeur") &&
      this.isInteger(targetType);
    const characterLiteral =
      value.kind === "StringLiteral" &&
      [...value.value].length === 1 &&
      areEquivalentTypes(targetType, CHARACTER_TYPE);
    if (
      !characterLiteral &&
      !numericConversion &&
      !isAssignable(valueType, targetType)
    ) {
      throw new SemanticError(
        "Cannot assign an incompatible value to this target.",
        value.span,
        {
          en: `This assignment needs a value of type ${typeName(targetType)}. The expression produces ${typeName(valueType)}. Change the expression or the declaration.`,
          fr: `Cette affectation attend une valeur de type ${typeName(targetType)}. L’expression produit une valeur de type ${typeName(valueType)}. Modifiez l’expression ou la déclaration.`,
        },
      );
    }
  }

  inferExpression(expression: Expression, scopeName: string): AlgoType {
    switch (expression.kind) {
      case "IntegerLiteral":
        return INTEGER_TYPE;

      case "RealLiteral":
        return REAL_TYPE;

      case "StringLiteral":
        return STRING_TYPE;

      case "CharacterLiteral":
        return CHARACTER_TYPE;

      case "BooleanLiteral":
        return BOOLEAN_TYPE;

      case "NilLiteral":
        return NIL_TYPE;

      case "Identifier": {
        const symbol = this.symbols.lookup(
          scopeName,
          expression.normalizedName,
        );

        if (!symbol) {
          throw new SemanticError(
            `Variable '${expression.name}' is not declared.`,
            expression.span,
            undeclaredVariable(expression.name, this.school),
          );
        }

        return symbol.type;
      }

      case "GroupingExpression":
        return this.inferExpression(expression.expression, scopeName);

      case "UnaryExpression":
        return this.inferUnaryExpression(expression, scopeName);

      case "BinaryExpression":
        return this.inferBinaryExpression(expression, scopeName);

      case "CallExpression":
        return this.inferCallExpression(expression, scopeName);

      case "IndexExpression":
        return this.inferIndexExpression(expression, scopeName);

      case "FieldAccessExpression":
        return this.inferFieldAccessExpression(expression, scopeName);

      case "DereferenceExpression": {
        const pointer = this.inferExpression(expression.pointer, scopeName);
        if (pointer.kind !== "pointer") {
          throw new SemanticError(
            "Dereference requires a pointer.",
            expression.span,
            {
              en: `Only a pointer can be followed with ^. This expression has type ${typeName(pointer)}.`,
              fr: `Seul un pointeur peut être suivi de ^. Cette expression est de type ${typeName(pointer)}.`,
            },
          );
        }
        return pointer.target;
      }
    }
  }

  private inferBinaryExpression(
    expression: Extract<Expression, { kind: "BinaryExpression" }>,
    scopeName: string,
  ): AlgoType {
    const leftType = this.inferExpression(expression.left, scopeName);

    const rightType = this.inferExpression(expression.right, scopeName);

    switch (expression.operator) {
      case "CONCAT":
        if (this.isTextual(leftType) && this.isTextual(rightType))
          return STRING_TYPE;
        break;
      case "PLUS":
        if (this.isNumeric(leftType) && this.isNumeric(rightType)) {
          return this.numericResult(leftType, rightType);
        }

        if (this.isTextual(leftType) && this.isTextual(rightType)) {
          return STRING_TYPE;
        }

        break;

      case "MINUS":
      case "STAR":
        if (this.isNumeric(leftType) && this.isNumeric(rightType)) {
          return this.numericResult(leftType, rightType);
        }

        break;

      case "SLASH":
        if (this.isNumeric(leftType) && this.isNumeric(rightType)) {
          return REAL_TYPE;
        }

        break;

      case "DIV":
      case "MOD":
        if (this.isInteger(leftType) && this.isInteger(rightType)) {
          return INTEGER_TYPE;
        }

        break;

      case "CARET":
        if (this.isNumeric(leftType) && this.isNumeric(rightType)) {
          // Integer result only when the exponent is
          // statically known to be a nonnegative integer.
          if (
            this.isInteger(leftType) &&
            this.isInteger(rightType) &&
            this.isNonNegativeIntegerLiteral(expression.right)
          ) {
            return INTEGER_TYPE;
          }

          return REAL_TYPE;
        }

        break;

      case "ET":
      case "OU":
      case "XOR":
        if (
          leftType.kind === "primitive" &&
          leftType.name === "BOOLEEN" &&
          rightType.kind === "primitive" &&
          rightType.name === "BOOLEEN"
        ) {
          return BOOLEAN_TYPE;
        }

        break;

      case "EQUAL":
      case "NOT_EQUAL":
        if (
          areEqualityComparable(leftType, rightType) ||
          (this.isTextual(leftType) && this.isTextual(rightType))
        ) {
          return BOOLEAN_TYPE;
        }

        break;

      case "LESS":
      case "LESS_EQUAL":
      case "GREATER":
      case "GREATER_EQUAL":
        if (
          areOrderedComparable(leftType, rightType) ||
          (this.isTextual(leftType) && this.isTextual(rightType))
        ) {
          return BOOLEAN_TYPE;
        }

        break;
    }

    throw new SemanticError(
      `Operator '${expression.operator}' cannot be applied to these operand types.`,
      expression.span,
      {
        en: `The left value has type ${typeName(leftType)} and the right value has type ${typeName(rightType)}. Check the operator and the types on both sides.`,
        fr: `À gauche, la valeur est de type ${typeName(leftType)}. À droite, elle est de type ${typeName(rightType)}. Vérifiez l’opérateur et les types des deux valeurs.`,
      },
    );
  }

  private inferIndexExpression(
    expression: Extract<Expression, { kind: "IndexExpression" }>,
    scopeName: string,
  ): AlgoType {
    const targetType = this.inferExpression(expression.target, scopeName);

    if (targetType.kind === "array") {
      if (expression.indices.length !== (targetType.bounds?.length ?? 1)) {
        throw new SemanticError(
          "Incorrect number of array indices.",
          expression.span,
        );
      }

      for (const index of expression.indices) {
        const indexType = this.inferExpression(index, scopeName);

        if (!this.isInteger(indexType)) {
          throw new SemanticError(
            "Array indices must have type ENTIER.",
            index.span,
            {
              en: `Use a whole number inside the brackets. The index you supplied has type ${typeName(indexType)}.`,
              fr: `Utilisez un entier entre les crochets. L’indice fourni est de type ${typeName(indexType)}.`,
            },
          );
        }
      }

      return targetType.elementType;
    }

    // Strings use 1-based indexing and return characters.
    if (targetType.kind === "primitive" && targetType.name === "CHAINE") {
      if (expression.indices.length !== 1) {
        throw new SemanticError(
          "A string requires exactly one index.",
          expression.span,
        );
      }

      const indexType = this.inferExpression(expression.indices[0]!, scopeName);

      if (!this.isInteger(indexType)) {
        throw new SemanticError(
          "String indices must have type ENTIER.",
          expression.indices[0]!.span,
          {
            en: `Use a whole number inside the brackets. The index you supplied has type ${typeName(indexType)}.`,
            fr: `Utilisez un entier entre les crochets. L’indice fourni est de type ${typeName(indexType)}.`,
          },
        );
      }

      return CHARACTER_TYPE;
    }

    throw new SemanticError(
      "Only arrays and strings can be indexed.",
      expression.span,
    );
  }

  private inferFieldAccessExpression(
    expression: Extract<Expression, { kind: "FieldAccessExpression" }>,
    scopeName: string,
  ): AlgoType {
    const targetType = this.inferExpression(expression.target, scopeName);

    if (targetType.kind !== "record") {
      throw new SemanticError(
        "Field access requires a record.",
        expression.span,
      );
    }

    const field = targetType.fields.get(expression.normalizedFieldName);

    if (!field) {
      throw new SemanticError(
        `Record '${targetType.name}' has no field '${expression.fieldName}'.`,
        expression.span,
      );
    }

    return field.type;
  }

  private inferCallExpression(
    expression: Extract<Expression, { kind: "CallExpression" }>,
    scopeName: string,
  ): AlgoType {
    if (expression.callee.kind !== "Identifier") {
      throw new SemanticError(
        "A function call must use a function name.",
        expression.callee.span,
      );
    }

    const functionName = expression.callee.normalizedName;

    const functionSymbol = this.symbols.lookupFunction(functionName);

    if (!functionSymbol) {
      if (this.symbols.lookupProcedure(functionName)) {
        throw new SemanticError(
          `Procedure '${expression.callee.name}' cannot be used as an expression.`,
          expression.callee.span,
        );
      }

      if (builtin(functionName))
        return this.checkBuiltin(expression, scopeName, functionName, false);
      throw new SemanticError(
        `Function '${expression.callee.name}' is not declared.`,
        expression.callee.span,
      );
    }

    const declaration = functionSymbol.declaration;

    this.checkCallArguments(
      expression.arguments,
      declaration.parameters,
      declaration.name.name,
      scopeName,
      expression.span,
    );

    return this.typeResolver.resolve(declaration.returnType);
  }

  checkProcedureCall(expression: CallExpression, scopeName: string): void {
    if (expression.callee.kind !== "Identifier") {
      throw new SemanticError(
        "A procedure call must use a procedure name.",
        expression.callee.span,
      );
    }

    const name = expression.callee.normalizedName;
    const procedure = this.symbols.lookupProcedure(name);

    if (!procedure) {
      if (this.symbols.lookupFunction(name)) {
        throw new SemanticError(
          `Function '${expression.callee.name}' must be used as an expression.`,
          expression.callee.span,
        );
      }

      if (builtin(name)) {
        this.checkBuiltin(expression, scopeName, name, true);
        return;
      }
      throw new SemanticError(
        `Procedure '${expression.callee.name}' is not declared.`,
        expression.callee.span,
      );
    }

    this.checkCallArguments(
      expression.arguments,
      procedure.declaration.parameters,
      procedure.declaration.name.name,
      scopeName,
      expression.span,
    );
  }

  private checkBuiltin(
    call: CallExpression,
    scope: string,
    name: string,
    procedure: boolean,
  ): AlgoType {
    const signature = builtin(name, call.arguments.length)!;
    if ((signature.result === null) !== procedure)
      throw new SemanticError(
        procedure
          ? `Use the result of ${name} in an expression.`
          : `${name} is a procedure and returns no value.`,
        call.span,
      );
    if (call.arguments.length !== signature.args.length)
      throw new SemanticError(
        `${name} expects ${signature.args.length} argument(s), received ${call.arguments.length}.`,
        call.span,
      );
    const types = call.arguments.map((arg, i) => {
      const required = signature.args[i]!;
      const type = this.inferExpression(arg, scope);
      const writable =
        required === "string variable" ||
        required === "pointer variable" ||
        required === "file" ||
        required === "text file" ||
        required === "data file";
      if (writable) {
        if (!isAssignableExpression(arg))
          throw new SemanticError(
            `${name} needs a writable variable here.`,
            arg.span,
          );
        this.assertMutableTarget(arg, scope);
      }
      let valid: boolean;
      switch (required) {
        case "number":
          valid = this.isNumeric(type);
          break;
        case "integer":
          valid = this.isInteger(type);
          break;
        case "text":
          valid = this.isTextual(type);
          break;
        case "pointer variable":
          valid = type.kind === "pointer";
          break;
        case "string variable":
          valid = areEquivalentTypes(type, STRING_TYPE);
          break;
        case "file":
          valid = type.kind === "file";
          break;
        case "data file":
          valid = type.kind === "file" && type.elementType !== null;
          break;
        case "text file":
          valid = type.kind === "file" && type.elementType === null;
          break;
      }
      if (!valid)
        throw new SemanticError(
          `${name} argument ${i + 1} expects ${required}, received ${typeName(type)}.`,
          arg.span,
        );
      return type;
    });
    if (
      name === "majus" &&
      types[0] &&
      areEquivalentTypes(types[0], CHARACTER_TYPE)
    )
      return CHARACTER_TYPE;
    return signature.result === "same"
      ? types.reduce((a, b) =>
          this.isReal(a) || this.isReal(b) ? REAL_TYPE : INTEGER_TYPE,
        )
      : (signature.result ?? NIL_TYPE);
  }

  private checkCallArguments(
    argumentsList: readonly Expression[],
    parameterGroups: readonly ParameterGroup[],
    callableName: string,
    scopeName: string,
    callSpan: SourceSpan,
  ): void {
    const parameters = parameterGroups.flatMap((group) =>
      group.names.map((name) => ({
        name: name.name,
        type: this.typeResolver.resolve(group.type),
        byReference: group.byReference,
      })),
    );

    if (argumentsList.length !== parameters.length) {
      throw new SemanticError(
        `'${callableName}' expects ${parameters.length} arguments, but received ${argumentsList.length}.`,
        callSpan,
      );
    }

    for (let i = 0; i < parameters.length; i++) {
      const argument = argumentsList[i]!;
      const parameter = parameters[i]!;
      const argumentType = this.inferExpression(argument, scopeName);

      if (parameter.byReference) {
        if (!isAssignableExpression(argument)) {
          throw new SemanticError(
            `Argument '${parameter.name}' must be assignable.`,
            argument.span,
          );
        }

        this.assertMutableTarget(argument, scopeName);

        if (!areEquivalentTypes(argumentType, parameter.type)) {
          throw new SemanticError(
            `Argument '${parameter.name}' requires an exact type match.`,
            argument.span,
            {
              en: `Parameter “${parameter.name}” expects ${typeName(parameter.type)}. This argument has type ${typeName(argumentType)}.`,
              fr: `Le paramètre « ${parameter.name} » attend une valeur de type ${typeName(parameter.type)}. Cet argument est de type ${typeName(argumentType)}.`,
            },
          );
        }
      } else if (!isAssignable(argumentType, parameter.type)) {
        throw new SemanticError(
          `Argument '${parameter.name}' has an incompatible type.`,
          argument.span,
          {
            en: `Parameter “${parameter.name}” expects ${typeName(parameter.type)}. This argument has type ${typeName(argumentType)}.`,
            fr: `Le paramètre « ${parameter.name} » attend une valeur de type ${typeName(parameter.type)}. Cet argument est de type ${typeName(argumentType)}.`,
          },
        );
      }
    }
  }

  private isInteger(type: AlgoType): boolean {
    return type.kind === "primitive" && type.name === "ENTIER";
  }

  private isReal(type: AlgoType): boolean {
    return type.kind === "primitive" && type.name === "REEL";
  }

  private isNumeric(type: AlgoType): boolean {
    return this.isInteger(type) || this.isReal(type);
  }

  private isNonNegativeIntegerLiteral(expression: Expression): boolean {
    if (expression.kind === "IntegerLiteral") {
      return expression.value >= 0n;
    }

    if (expression.kind === "GroupingExpression") {
      return this.isNonNegativeIntegerLiteral(expression.expression);
    }

    return false;
  }

  private isTextual(type: AlgoType): boolean {
    return (
      type.kind === "primitive" &&
      (type.name === "CHAINE" || type.name === "CARACTERE")
    );
  }

  private assertMutableTarget(
    target: AssignableExpression,
    scopeName: string,
  ): void {
    if (target.kind === "Identifier") {
      const symbol = this.symbols.lookup(scopeName, target.normalizedName);

      if (!symbol) {
        throw new SemanticError(
          `Variable '${target.name}' is not declared.`,
          target.span,
          undeclaredVariable(target.name, this.school),
        );
      }

      if (!symbol.mutable) {
        throw new SemanticError(
          `Cannot modify constant '${target.name}'.`,
          target.span,
          {
            en: `“${target.name}” is a constant. Declare a variable in var if its value needs to change.`,
            fr: `« ${target.name} » est une constante. Déclarez une variable dans var si sa valeur doit changer.`,
          },
        );
      }

      return;
    }

    // The pointer slot and the allocation have separate mutability.
    if (target.kind === "DereferenceExpression") return;

    if (!isAssignableExpression(target.target)) {
      throw new SemanticError(
        "This expression is not an assignable target.",
        target.target.span,
      );
    }

    this.assertMutableTarget(target.target, scopeName);
  }

  checkMutableTarget(
    target: AssignableExpression,
    scopeName: string,
  ): AlgoType {
    this.assertMutableTarget(target, scopeName);

    return this.inferExpression(target, scopeName);
  }

  private numericResult(left: AlgoType, right: AlgoType): PrimitiveAlgoType {
    if (this.isInteger(left) && this.isInteger(right)) {
      return INTEGER_TYPE;
    }

    return REAL_TYPE;
  }

  private inferUnaryExpression(
    expression: Extract<Expression, { kind: "UnaryExpression" }>,
    scopeName: string,
  ): AlgoType {
    const operandType = this.inferExpression(expression.operand, scopeName);

    if (expression.operator === "MINUS") {
      if (!this.isNumeric(operandType)) {
        throw new SemanticError(
          "Unary '-' requires a numeric operand.",
          expression.span,
        );
      }

      return operandType;
    }

    if (operandType.kind !== "primitive" || operandType.name !== "BOOLEEN") {
      throw new SemanticError(
        "Operator 'non' requires a boolean operand.",
        expression.span,
      );
    }

    return BOOLEAN_TYPE;
  }
}
