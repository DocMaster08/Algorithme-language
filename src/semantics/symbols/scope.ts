import type { ValueSymbol } from "./symbol.js";

export class Scope {
  private readonly symbols = new Map<string, ValueSymbol>();

  constructor(
    public readonly name: string,
  ) {}

  declare(symbol: ValueSymbol): boolean {
    if (this.symbols.has(symbol.normalizedName)) {
      return false;
    }

    this.symbols.set(
      symbol.normalizedName,
      symbol,
    );

    return true;
  }

  lookup(name: string): ValueSymbol | undefined {
    return this.symbols.get(name);
  }

  has(name: string): boolean {
    return this.symbols.has(name);
  }

  getAll(): readonly ValueSymbol[] {
    return [...this.symbols.values()];
  }
}