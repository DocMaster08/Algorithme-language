import { describe, expect, it } from "vitest";

import {
  INTEGER_TYPE,
  REAL_TYPE,
  BOOLEAN_TYPE,
  STRING_TYPE,
  areEquivalentTypes,
  isAssignable,
} from "../../src/semantics/types.js";

describe("Semantic types - primitive types", () => {
  it("recognizes equivalent primitive types", () => {
    expect(areEquivalentTypes(INTEGER_TYPE, INTEGER_TYPE)).toBe(true);

    expect(areEquivalentTypes(REAL_TYPE, REAL_TYPE)).toBe(true);
  });

  it("distinguishes different primitive types", () => {
    expect(areEquivalentTypes(INTEGER_TYPE, REAL_TYPE)).toBe(false);
  });
});

describe("Semantic types - assignment compatibility", () => {
  it("allows assigning an integer to a real", () => {
    expect(isAssignable(INTEGER_TYPE, REAL_TYPE)).toBe(true);
  });

  it("rejects assigning a real to an integer", () => {
    expect(isAssignable(REAL_TYPE, INTEGER_TYPE)).toBe(false);
  });

  it("rejects unrelated types", () => {
    expect(isAssignable(BOOLEAN_TYPE, INTEGER_TYPE)).toBe(false);

    expect(isAssignable(STRING_TYPE, REAL_TYPE)).toBe(false);
  });
});

describe("Semantic types - arrays", () => {
  const integerArray = {
    kind: "array",
    bounds: [{ lower: 1n, upper: 10n }],
    elementType: INTEGER_TYPE,
  } as const;

  const sameIntegerArray = {
    kind: "array",
    bounds: [{ lower: 1n, upper: 10n }],
    elementType: INTEGER_TYPE,
  } as const;

  const differentBoundsArray = {
    kind: "array",
    bounds: [{ lower: 0n, upper: 9n }],
    elementType: INTEGER_TYPE,
  } as const;

  it("recognizes structurally equivalent arrays", () => {
    expect(areEquivalentTypes(integerArray, sameIntegerArray)).toBe(true);
  });

  it("rejects arrays with different bounds", () => {
    expect(areEquivalentTypes(integerArray, differentBoundsArray)).toBe(false);
  });
});

describe("Semantic types - records", () => {
  const student = {
    kind: "record",
    declarationId: "student",
    name: "Etudiant",
    fields: new Map(),
  } as const;

  const studentAlias = {
    kind: "record",
    declarationId: "student",
    name: "Eleve",
    fields: new Map(),
  } as const;

  const professor = {
    kind: "record",
    declarationId: "professor",
    name: "Professeur",
    fields: new Map(),
  } as const;

  it("recognizes aliases by declaration identity", () => {
    expect(areEquivalentTypes(student, studentAlias)).toBe(true);
  });

  it("distinguishes separate record declarations", () => {
    expect(areEquivalentTypes(student, professor)).toBe(false);
  });
});
