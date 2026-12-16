import type { TypeDeclaration } from "../frontend/ast.js";
import { SemanticError } from "../diagnostics/semantic-error.js";
import type {
  RecordTypeDefinition,
  TypeDefinition,
  TypeReference,
} from "../frontend/ast.js";

import {
  BOOLEAN_TYPE,
  CHARACTER_TYPE,
  INTEGER_TYPE,
  REAL_TYPE,
  STRING_TYPE,
  type ArrayAlgoType,
  type AlgoType,
  type RecordAlgoType,
  type RecordField,
} from "./types.js";

export class TypeResolver {
  private readonly declarations = new Map<string, TypeDeclaration>();

  private readonly resolved = new Map<string, AlgoType>();

  private readonly resolving = new Set<string>();

  constructor(declarations: readonly TypeDeclaration[]) {
    for (const declaration of declarations) {
      const name = declaration.name.normalizedName;

      if (this.declarations.has(name)) {
        throw new SemanticError(
          `Type '${declaration.name.name}' is already declared.`,
          declaration.name.span,
        );
      }

      this.declarations.set(name, declaration);
    }
  }

  resolveAll(): ReadonlyMap<string, AlgoType> {
    for (const [name, declaration] of this.declarations) {
      this.resolveNamedType(name, declaration.name.span, declaration.name.name);
    }

    return this.resolved;
  }

  resolve(reference: TypeReference): AlgoType {
    return this.resolveTypeReference(reference);
  }

  private resolveNamedType(
    normalizedName: string,
    useSpan: TypeDeclaration["span"],
    displayName: string,
  ): AlgoType {
    // 1. Return the cached type if already resolved.
    const cached = this.resolved.get(normalizedName);

    if (cached) {
      return cached;
    }

    // 2. Detect circular definitions.
    if (this.resolving.has(normalizedName)) {
      throw new SemanticError(
        `Circular type definition involving '${displayName}'.`,
        useSpan,
      );
    }

    // 3. Find the AST declaration.
    const declaration = this.declarations.get(normalizedName);

    if (!declaration) {
      throw new SemanticError(`Unknown type '${displayName}'.`, useSpan);
    }

    // 4. Mark this type as currently being resolved.
    this.resolving.add(normalizedName);

    try {
      const resolvedType = this.resolveTypeDefinition(declaration);

      this.resolved.set(normalizedName, resolvedType);

      return resolvedType;
    } finally {
      this.resolving.delete(normalizedName);
    }
  }

  private resolveTypeDefinition(declaration: TypeDeclaration): AlgoType {
    const definition: TypeDefinition = declaration.definition;

    if (definition.kind === "RecordTypeDefinition") {
      return this.resolveRecordType(declaration, definition);
    }

    return this.resolveTypeReference(definition);
  }

  private resolveTypeReference(reference: TypeReference): AlgoType {
    switch (reference.kind) {
      case "PrimitiveType":
        switch (reference.name) {
          case "ENTIER":
            return INTEGER_TYPE;
          case "REEL":
            return REAL_TYPE;
          case "BOOLEEN":
            return BOOLEAN_TYPE;
          case "CARACTERE":
            return CHARACTER_TYPE;
          case "CHAINE":
            return STRING_TYPE;
        }

      case "NamedType":
        return this.resolveNamedType(
          reference.normalizedName,
          reference.span,
          reference.name,
        );

      case "ArrayType":
        return this.resolveArrayType(reference);
    }
  }

  private resolveRecordType(
    declaration: TypeDeclaration,
    definition: RecordTypeDefinition,
  ): RecordAlgoType {
    const fields = new Map<string, RecordField>();

    for (const fieldDeclaration of definition.fields) {
      // Resolve the field's declared type once.
      const fieldType = this.resolveTypeReference(fieldDeclaration.type);

      for (const fieldName of fieldDeclaration.names) {
        const name = fieldName.normalizedName;

        if (fields.has(name)) {
          throw new SemanticError(
            `Duplicate field '${fieldName.name}' in record '${declaration.name.name}'.`,
            fieldName.span,
          );
        }

        fields.set(name, {
          name: fieldName.name,
          normalizedName: name,
          type: fieldType,
        });
      }
    }

    return {
      kind: "record",
      declarationId: declaration.name.normalizedName,
      name: declaration.name.name,
      fields,
    };
  }

  private resolveArrayType(
    reference: import("../frontend/ast.js").ArrayTypeReference,
  ): ArrayAlgoType {
    if (reference.bounds.length < 1 || reference.bounds.length > 2) {
      throw new SemanticError(
        "Arrays must have one or two dimensions.",
        reference.span,
      );
    }

    for (const bound of reference.bounds) {
      if (bound.upper < bound.lower) {
        throw new SemanticError(
          "An array's upper bound must be greater than or equal to its lower bound.",
          bound.span,
        );
      }
    }

    const elementType = this.resolveTypeReference(reference.elementType);

    if (elementType.kind === "array") {
      throw new SemanticError(
        "Arrays cannot contain other arrays as elements.",
        reference.elementType.span,
      );
    }

    return {
      kind: "array",
      bounds: reference.bounds.map(({ lower, upper }) => ({
        lower,
        upper,
      })),
      elementType,
    };
  }
}
