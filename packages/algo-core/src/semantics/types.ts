export type PrimitiveTypeName =
  "ENTIER" | "REEL" | "BOOLEEN" | "CARACTERE" | "CHAINE";

export interface PrimitiveAlgoType {
  readonly kind: "primitive";
  readonly name: PrimitiveTypeName;
  readonly maxLength?: bigint;
  readonly unsigned?: boolean;
}

export const INTEGER_TYPE: PrimitiveAlgoType = {
  kind: "primitive",
  name: "ENTIER",
};

export const REAL_TYPE: PrimitiveAlgoType = {
  kind: "primitive",
  name: "REEL",
};

export const BOOLEAN_TYPE: PrimitiveAlgoType = {
  kind: "primitive",
  name: "BOOLEEN",
};

export const CHARACTER_TYPE: PrimitiveAlgoType = {
  kind: "primitive",
  name: "CARACTERE",
};

export const STRING_TYPE: PrimitiveAlgoType = {
  kind: "primitive",
  name: "CHAINE",
};

export interface ArrayDimension {
  readonly lower: bigint;
  readonly upper: bigint;
}

export interface PointerAlgoType {
  readonly kind: "pointer";
  readonly target: DeclaredAlgoType;
}

interface NilAlgoType {
  readonly kind: "nil";
}

export const NIL_TYPE: NilAlgoType = { kind: "nil" };

export type ArrayElementType =
  PrimitiveAlgoType | RecordAlgoType | PointerAlgoType;

export interface ArrayAlgoType {
  readonly kind: "array";
  // Open arrays carry their bounds in the allocated value.
  readonly bounds: readonly ArrayDimension[] | null;
  readonly elementType: ArrayElementType;
}

export interface RecordField {
  readonly name: string;
  readonly normalizedName: string;
  readonly type: AlgoType;
}

export interface RecordAlgoType {
  readonly kind: "record";

  // Identifies the original record declaration.
  readonly declarationId: string;

  readonly name: string;

  readonly fields: ReadonlyMap<string, RecordField>;
}

export interface FileAlgoType {
  readonly kind: "file";
  readonly elementType: DeclaredAlgoType | null;
}
export type DeclaredAlgoType =
  | FileAlgoType
  | PrimitiveAlgoType
  | ArrayAlgoType
  | RecordAlgoType
  | PointerAlgoType;

export type AlgoType = DeclaredAlgoType | NilAlgoType;

export function typeName(type: AlgoType): string {
  switch (type.kind) {
    case "file":
      return type.elementType
        ? "fichier de " + typeName(type.elementType)
        : "fichier texte";
    case "primitive":
      if (type.unsigned) return "entier non signé";
      if (type.maxLength !== undefined)
        return "chaîne de " + type.maxLength + " caractères";
      return type.name.toLowerCase();
    case "record":
      return type.name;
    case "nil":
      return "nil";
    case "pointer":
      return "^" + typeName(type.target);
    case "array":
      return (
        "tableau" +
        (type.bounds
          ? "[" +
            type.bounds.map((b) => b.lower + ".." + b.upper).join(", ") +
            "]"
          : "") +
        " de " +
        typeName(type.elementType)
      );
  }
}

export function areEquivalentTypes(left: AlgoType, right: AlgoType): boolean {
  if (left.kind !== right.kind) {
    return false;
  }

  switch (left.kind) {
    case "file":
      return (
        right.kind === "file" &&
        (left.elementType && right.elementType
          ? areEquivalentTypes(left.elementType, right.elementType)
          : left.elementType === right.elementType)
      );
    case "nil":
      return true;

    case "pointer":
      return (
        right.kind === "pointer" &&
        areEquivalentTypes(left.target, right.target)
      );

    case "primitive":
      return right.kind === "primitive" && left.name === right.name;

    case "record":
      return (
        right.kind === "record" && left.declarationId === right.declarationId
      );

    case "array":
      if (right.kind !== "array") {
        return false;
      }

      const { bounds: leftBounds } = left;
      const { bounds: rightBounds } = right;
      if (leftBounds === null || rightBounds === null) {
        return (
          leftBounds === rightBounds &&
          areEquivalentTypes(left.elementType, right.elementType)
        );
      }

      if (leftBounds.length !== rightBounds.length) {
        return false;
      }

      const sameBounds = leftBounds.every((dimension, index) => {
        const other = rightBounds[index];

        return (
          other !== undefined &&
          dimension.lower === other.lower &&
          dimension.upper === other.upper
        );
      });

      return (
        sameBounds && areEquivalentTypes(left.elementType, right.elementType)
      );
  }
}

export function isAssignable(source: AlgoType, target: AlgoType): boolean {
  if (source.kind === "nil" && target.kind === "pointer") {
    return true;
  }

  if (areEquivalentTypes(source, target)) {
    return true;
  }

  // The only implicit conversion in Algo v0.1:
  // entier -> reel.
  return (
    source.kind === "primitive" &&
    source.name === "ENTIER" &&
    target.kind === "primitive" &&
    target.name === "REEL"
  );
}
function isNumericPrimitive(type: AlgoType): boolean {
  return (
    type.kind === "primitive" &&
    (type.name === "ENTIER" || type.name === "REEL")
  );
}

export function areEqualityComparable(
  left: AlgoType,
  right: AlgoType,
): boolean {
  if (left.kind === "record" && right.kind === "record")
    return areEquivalentTypes(left, right);
  if (left.kind === "nil")
    return right.kind === "pointer" || right.kind === "nil";
  if (right.kind === "nil") return left.kind === "pointer";
  if (left.kind === "pointer" || right.kind === "pointer") {
    return areEquivalentTypes(left, right);
  }

  if (left.kind !== "primitive" || right.kind !== "primitive") {
    return false;
  }

  if (isNumericPrimitive(left) && isNumericPrimitive(right)) {
    return true;
  }

  return left.name === right.name;
}

export function areOrderedComparable(left: AlgoType, right: AlgoType): boolean {
  if (isNumericPrimitive(left) && isNumericPrimitive(right)) {
    return true;
  }

  return (
    left.kind === "primitive" &&
    right.kind === "primitive" &&
    left.name === "CARACTERE" &&
    right.name === "CARACTERE"
  );
}
