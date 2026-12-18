import { SemanticError } from "../diagnostics/semantic-error.js";
import type {
  ArrayTypeReference,
  PointerTypeReference,
  RecordTypeDefinition,
  TypeDeclaration,
  TypeDefinition,
  TypeReference,
} from "../frontend/ast.js";
import type { SourceSpan } from "../frontend/token.js";

import {
  BOOLEAN_TYPE,
  CHARACTER_TYPE,
  INTEGER_TYPE,
  REAL_TYPE,
  STRING_TYPE,
  type ArrayAlgoType,
  type DeclaredAlgoType,
  type PointerAlgoType,
  type RecordAlgoType,
  type RecordField,
} from "./types.js";

export class TypeResolver {
  private readonly declarations = new Map<string, TypeDeclaration>();

  private readonly resolved = new Map<string, DeclaredAlgoType>();

  private readonly resolving = new Set<string>();

  private readonly pointers = new WeakMap<
    PointerTypeReference,
    PointerAlgoType
  >();
  private readonly pendingPointers = new Map<PointerAlgoType, SourceSpan>();
  private readonly checkedPointers = new WeakSet<PointerAlgoType>();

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

  resolveAll(): ReadonlyMap<string, DeclaredAlgoType> {
    for (const [name, declaration] of this.declarations) {
      this.resolveNamedType(name, declaration.name.span, declaration.name.name);
    }

    this.validatePointerTargets();
    return this.resolved;
  }

  resolve(reference: TypeReference): DeclaredAlgoType {
    const type = this.resolveTypeReference(reference);
    this.validatePointerTargets();
    return type;
  }

  private resolveNamedType(
    normalizedName: string,
    useSpan: TypeDeclaration["span"],
    displayName: string,
  ): DeclaredAlgoType {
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

  private resolveTypeDefinition(
    declaration: TypeDeclaration,
  ): DeclaredAlgoType {
    const definition: TypeDefinition = declaration.definition;

    if (definition.kind === "RecordTypeDefinition") {
      return this.resolveRecordType(declaration, definition);
    }

    return this.resolveTypeReference(definition);
  }

  private resolveTypeReference(reference: TypeReference): DeclaredAlgoType {
    switch (reference.kind) {
      case "PrimitiveType":
        switch (reference.name) {
          case "ENTIER":
            return reference.unsigned
              ? { ...INTEGER_TYPE, unsigned: true }
              : INTEGER_TYPE;
          case "REEL":
            return REAL_TYPE;
          case "BOOLEEN":
            return BOOLEAN_TYPE;
          case "CARACTERE":
            return CHARACTER_TYPE;
          case "CHAINE":
            return reference.maxLength !== undefined
              ? { ...STRING_TYPE, maxLength: reference.maxLength }
              : STRING_TYPE;
        }

      case "FileType": {
        const elementType = reference.elementType
          ? this.resolveTypeReference(reference.elementType)
          : null;
        if (elementType?.kind === "file" || elementType?.kind === "pointer")
          throw new SemanticError("Invalid file element type.", reference.span);
        return { kind: "file", elementType };
      }
      case "NamedType":
        return this.resolveNamedType(
          reference.normalizedName,
          reference.span,
          reference.name,
        );

      case "ArrayType":
        return this.resolveArrayType(reference);

      case "PointerType":
        return this.resolvePointerType(reference);
    }
  }

  private resolvePointerType(reference: PointerTypeReference): PointerAlgoType {
    const existing = this.pointers.get(reference);
    if (existing !== undefined) return existing;

    // Defer this edge until the surrounding by-value layout is resolved.
    let target: DeclaredAlgoType | undefined;
    const resolveTarget = () => this.resolveTypeReference(reference.target);
    const type: PointerAlgoType = {
      kind: "pointer",
      get target() {
        return (target ??= resolveTarget());
      },
    };
    this.pointers.set(reference, type);
    this.pendingPointers.set(type, reference.span);
    return type;
  }

  private validatePointerTargets(): void {
    for (const [pointer, span] of this.pendingPointers) {
      this.checkPointerTarget(pointer, span, new Set());
      this.pendingPointers.delete(pointer);
    }
  }

  private checkPointerTarget(
    pointer: PointerAlgoType,
    span: SourceSpan,
    path: Set<PointerAlgoType>,
  ): void {
    if (this.checkedPointers.has(pointer)) return;
    if (path.has(pointer)) {
      throw new SemanticError(
        "Recursive pointer types must pass through a named record.",
        span,
      );
    }
    path.add(pointer);
    const target = pointer.target;
    const next = target.kind === "array" ? target.elementType : target;
    // A named record ends structural comparison at its declaration identity.
    // Its fields have their own layout and pointer checks.
    if (next.kind === "pointer") {
      this.checkPointerTarget(next, span, path);
    }
    this.checkedPointers.add(pointer);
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

  private resolveArrayType(reference: ArrayTypeReference): ArrayAlgoType {
    const { bounds } = reference;
    if (bounds !== null && (bounds.length < 1 || bounds.length > 2)) {
      throw new SemanticError(
        "Arrays must have one or two dimensions.",
        reference.span,
      );
    }

    for (const bound of bounds ?? []) {
      if (bound.upper < bound.lower) {
        throw new SemanticError(
          "An array's upper bound must be greater than or equal to its lower bound.",
          bound.span,
        );
      }
    }

    const elementType = this.resolveTypeReference(reference.elementType);

    if (elementType.kind === "file" || elementType.kind === "array") {
      throw new SemanticError(
        "Arrays cannot contain other arrays as elements.",
        reference.elementType.span,
      );
    }

    return {
      kind: "array",
      bounds:
        bounds?.map(({ lower, upper }) => ({
          lower,
          upper,
        })) ?? null,
      elementType,
    };
  }
}
