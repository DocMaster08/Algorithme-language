import type {
  Program,
  DeclaredName,
  VariableDeclaration,
  ConstantDeclaration,
  ParameterGroup,
  FunctionDeclaration,
  ProcedureDeclaration,
} from "../frontend/ast.js";

import { SemanticError } from "../diagnostics/semantic-error.js";

import { TypeResolver } from "./type-resolver.js";
import { isAssignable, type AlgoType } from "./types.js";

import { SymbolTable } from "./symbols/symbol-table.js";

import type {
  ValueSymbol,
  FunctionSymbol,
  ProcedureSymbol,
} from "./symbols/symbol.js";
import { TypeChecker } from "./type-checker.js";
import { StatementChecker } from "./statement-checker.js";

export class SemanticAnalyzer {
  analyze(program: Program, school = false): SymbolTable {
    const symbols = new SymbolTable(!school);

    const typeResolver = new TypeResolver(program.main.types);
    const resolvedTypes = typeResolver.resolveAll();

    // Register global types.
    for (const declaration of program.main.types) {
      const type = resolvedTypes.get(declaration.name.normalizedName);

      if (!type) {
        throw new Error(
          `Internal error: type '${declaration.name.name}' was not resolved.`,
        );
      }

      const registered = symbols.declareType({
        name: declaration.name.name,
        normalizedName: declaration.name.normalizedName,
        type,
        declaration,
      });

      if (!registered) {
        throw new SemanticError(
          `Type '${declaration.name.name}' is already declared.`,
          declaration.name.span,
        );
      }
    }

    // Register all subprogram names before processing their scopes.
    for (const subprogram of program.subprograms) {
      if (subprogram.kind === "FunctionDeclaration") {
        const symbol: FunctionSymbol = {
          name: subprogram.name.name,
          normalizedName: subprogram.name.normalizedName,
          declaration: subprogram,
        };

        if (!symbols.declareFunction(symbol)) {
          throw new SemanticError(
            `Subprogram '${subprogram.name.name}' is already declared.`,
            subprogram.name.span,
          );
        }
      } else {
        const symbol: ProcedureSymbol = {
          name: subprogram.name.name,
          normalizedName: subprogram.name.normalizedName,
          declaration: subprogram,
        };

        if (!symbols.declareProcedure(symbol)) {
          throw new SemanticError(
            `Subprogram '${subprogram.name.name}' is already declared.`,
            subprogram.name.span,
          );
        }
      }
    }

    // Register subprogram scopes.
    for (const subprogram of program.subprograms) {
      this.registerSubprogramScope(subprogram, typeResolver, symbols);
    }

    // Register the main algorithm's scope.
    symbols.createScope("main");

    this.registerConstants(
      "main",
      program.main.constants,
      typeResolver,
      symbols,
    );

    this.registerVariables(
      "main",
      program.main.variables,
      typeResolver,
      symbols,
    );

    const typeChecker = new TypeChecker(symbols, typeResolver, school);

    for (const subprogram of program.subprograms) {
      const scopeName = `${subprogram.kind === "FunctionDeclaration" ? "function" : "procedure"}:${subprogram.name.normalizedName}`;

      this.checkConstantInitializers(
        subprogram.constants,
        scopeName,
        typeResolver,
        typeChecker,
      );
    }

    this.checkConstantInitializers(
      program.main.constants,
      "main",
      typeResolver,
      typeChecker,
    );

    const statementChecker = new StatementChecker(symbols, typeChecker);

    for (const subprogram of program.subprograms) {
      const isFunction = subprogram.kind === "FunctionDeclaration";

      const scopeName = `${isFunction ? "function" : "procedure"}:${subprogram.name.normalizedName}`;

      if (isFunction) {
        const returnType = typeResolver.resolve(subprogram.returnType);

        const alwaysReturns = statementChecker.checkStatements(
          subprogram.body,
          scopeName,
          {
            kind: "function",
            returnType,
            functionName: subprogram.name.normalizedName,
          },
        );

        if (!alwaysReturns) {
          throw new SemanticError(
            `Function '${subprogram.name.name}' does not return a value on every execution path.`,
            subprogram.span,
          );
        }
      } else {
        statementChecker.checkStatements(subprogram.body, scopeName, {
          kind: "procedure",
        });
      }
    }

    statementChecker.checkStatements(program.main.body, "main", {
      kind: "main",
    });

    return symbols;
  }

  private checkConstantInitializers(
    declarations: readonly ConstantDeclaration[],
    scopeName: string,
    typeResolver: TypeResolver,
    typeChecker: TypeChecker,
  ): void {
    for (const declaration of declarations) {
      const expectedType = typeResolver.resolve(declaration.type);

      const actualType = typeChecker.inferExpression(
        declaration.initializer,
        scopeName,
      );

      if (!isAssignable(actualType, expectedType)) {
        throw new SemanticError(
          `Constant '${declaration.name.name}' has an incompatible initial value.`,
          declaration.initializer.span,
        );
      }
    }
  }

  private registerSubprogramScope(
    declaration: FunctionDeclaration | ProcedureDeclaration,
    typeResolver: TypeResolver,
    symbols: SymbolTable,
  ): void {
    const isFunction = declaration.kind === "FunctionDeclaration";

    const scopeName = `${isFunction ? "function" : "procedure"}:${declaration.name.normalizedName}`;

    symbols.createScope(scopeName);

    // Validate a function's return type.
    if (declaration.kind === "FunctionDeclaration") {
      const returnType = typeResolver.resolve(declaration.returnType);

      this.declareValue(
        scopeName,
        declaration.name,
        returnType,
        "variable",
        true,
        symbols,
      );
    }

    this.registerParameters(
      scopeName,
      declaration.parameters,
      typeResolver,
      symbols,
    );

    this.registerConstants(
      scopeName,
      declaration.constants,
      typeResolver,
      symbols,
    );

    this.registerVariables(
      scopeName,
      declaration.variables,
      typeResolver,
      symbols,
    );
  }

  private declareValue(
    scopeName: string,
    name: DeclaredName,
    type: AlgoType,
    kind: ValueSymbol["kind"],
    mutable: boolean,
    symbols: SymbolTable,
    byReference?: boolean,
  ): void {
    const symbol: ValueSymbol = {
      kind,
      name: name.name,
      normalizedName: name.normalizedName,
      type,
      mutable,
      declarationSpan: name.span,
      ...(byReference === undefined ? {} : { byReference }),
    };

    if (!symbols.declare(scopeName, symbol)) {
      throw new SemanticError(
        `'${name.name}' is already declared in this scope.`,
        name.span,
      );
    }
  }

  private registerVariables(
    scopeName: string,
    declarations: readonly VariableDeclaration[],
    typeResolver: TypeResolver,
    symbols: SymbolTable,
  ): void {
    for (const declaration of declarations) {
      const type = typeResolver.resolve(declaration.type);

      for (const name of declaration.names) {
        this.declareValue(scopeName, name, type, "variable", true, symbols);
      }
    }
  }

  private registerConstants(
    scopeName: string,
    declarations: readonly ConstantDeclaration[],
    typeResolver: TypeResolver,
    symbols: SymbolTable,
  ): void {
    for (const declaration of declarations) {
      const type = typeResolver.resolve(declaration.type);

      this.declareValue(
        scopeName,
        declaration.name,
        type,
        "constant",
        false,
        symbols,
      );
    }
  }

  private registerParameters(
    scopeName: string,
    groups: readonly ParameterGroup[],
    typeResolver: TypeResolver,
    symbols: SymbolTable,
  ): void {
    for (const group of groups) {
      const type = typeResolver.resolve(group.type);

      for (const name of group.names) {
        this.declareValue(
          scopeName,
          name,
          type,
          "parameter",
          true,
          symbols,
          group.byReference,
        );
      }
    }
  }
}
