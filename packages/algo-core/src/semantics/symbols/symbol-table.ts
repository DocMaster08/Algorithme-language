import { Scope } from "./scope.js";
import type {
  FunctionSymbol,
  ProcedureSymbol,
  TypeSymbol,
  ValueSymbol,
} from "./symbol.js";

export class SymbolTable {
  constructor(private readonly globalScope = false) {}
  private readonly scopes = new Map<string, Scope>();

  private readonly types = new Map<string, TypeSymbol>();

  private readonly functions = new Map<string, FunctionSymbol>();

  private readonly procedures = new Map<string, ProcedureSymbol>();

  createScope(name: string): Scope {
    if (this.scopes.has(name)) {
      throw new Error(`Scope '${name}' already exists.`);
    }

    const scope = new Scope(name);

    this.scopes.set(name, scope);

    return scope;
  }

  getScope(name: string): Scope | undefined {
    return this.scopes.get(name);
  }

  declare(scopeName: string, symbol: ValueSymbol): boolean {
    const scope = this.scopes.get(scopeName);

    if (!scope) {
      throw new Error(`Unknown scope '${scopeName}'.`);
    }

    return scope.declare(symbol);
  }

  lookup(scopeName: string, normalizedName: string): ValueSymbol | undefined {
    return (
      this.scopes.get(scopeName)?.lookup(normalizedName) ??
      (this.globalScope
        ? this.scopes.get("main")?.lookup(normalizedName)
        : undefined)
    );
  }

  declareType(symbol: TypeSymbol): boolean {
    if (this.types.has(symbol.normalizedName)) {
      return false;
    }

    this.types.set(symbol.normalizedName, symbol);
    return true;
  }

  lookupType(name: string): TypeSymbol | undefined {
    return this.types.get(name);
  }

  declareFunction(symbol: FunctionSymbol): boolean {
    if (this.functions.has(symbol.normalizedName)) {
      return false;
    }

    if (this.procedures.has(symbol.normalizedName)) {
      return false;
    }

    this.functions.set(symbol.normalizedName, symbol);
    return true;
  }

  lookupFunction(name: string): FunctionSymbol | undefined {
    return this.functions.get(name);
  }

  declareProcedure(symbol: ProcedureSymbol): boolean {
    if (this.procedures.has(symbol.normalizedName)) {
      return false;
    }

    if (this.functions.has(symbol.normalizedName)) {
      return false;
    }

    this.procedures.set(symbol.normalizedName, symbol);
    return true;
  }

  lookupProcedure(name: string): ProcedureSymbol | undefined {
    return this.procedures.get(name);
  }
}
