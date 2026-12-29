import {
  FunctionDeclaration,
  ProcedureDeclaration,
  TypeDeclaration,
} from "../../frontend/ast.js";
import type { SourceSpan } from "../../frontend/token.js";
import type { AlgoType } from "../types.js";

export type ValueSymbolKind = "variable" | "constant" | "parameter";

export interface ValueSymbol {
  readonly kind: ValueSymbolKind;

  readonly name: string;
  readonly normalizedName: string;

  readonly type: AlgoType;

  readonly mutable: boolean;

  readonly declarationSpan: SourceSpan;

  readonly byReference?: boolean;
}

export interface TypeSymbol {
  readonly name: string;
  readonly normalizedName: string;
  readonly type: AlgoType;
  readonly declaration: TypeDeclaration;
}

export interface FunctionSymbol {
  readonly name: string;
  readonly normalizedName: string;
  readonly declaration: FunctionDeclaration;
}

export interface ProcedureSymbol {
  readonly name: string;
  readonly normalizedName: string;
  readonly declaration: ProcedureDeclaration;
}
