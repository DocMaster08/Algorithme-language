import { describe, expect, it } from "vitest";

import { Scope } from "../../src/semantics/symbols/scope.js";
import { SymbolTable } from "../../src/semantics/symbols/symbol-table.js";

import { INTEGER_TYPE } from "../../src/semantics/types.js";

import type { ValueSymbol } from "../../src/semantics/symbols/symbol.js";

function createVariable(
  name: string,
  normalizedName: string,
): ValueSymbol {
  return {
    kind: "variable",
    name,
    normalizedName,
    type: INTEGER_TYPE,
    mutable: true,
    declarationSpan: {
      start: { line: 1, column: 1, offset: 0 },
      end: { line: 1, column: 5, offset: 4 },
    },
  };
}

describe("Scope", () => {
  it("declares and retrieves symbols", () => {
    const scope = new Scope("main");

    const symbol = createVariable("age", "age");

    expect(scope.declare(symbol)).toBe(true);
    expect(scope.lookup("age")).toBe(symbol);
  });

  it("rejects duplicate declarations", () => {
    const scope = new Scope("main");

    expect(
      scope.declare(createVariable("age", "age")),
    ).toBe(true);

    expect(
      scope.declare(createVariable("AGE", "age")),
    ).toBe(false);
  });

  it("distinguishes accented identifiers", () => {
    const scope = new Scope("main");

    expect(
      scope.declare(createVariable("eleve", "eleve")),
    ).toBe(true);

    expect(
      scope.declare(createVariable("élève", "élève")),
    ).toBe(true);
  });
});

describe("SymbolTable", () => {
  it("manages independent scopes", () => {
    const table = new SymbolTable();

    table.createScope("main");
    table.createScope("function:calculer");

    const symbol = createVariable("x", "x");

    table.declare("main", symbol);

    expect(table.lookup("main", "x")).toBe(symbol);

    expect(
      table.lookup("function:calculer", "x"),
    ).toBeUndefined();
  });

  it("rejects duplicate scope names", () => {
    const table = new SymbolTable();

    table.createScope("main");

    expect(() => table.createScope("main"))
      .toThrow();
  });
});