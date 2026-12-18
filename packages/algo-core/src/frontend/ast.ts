import type { SourceSpan, TokenKind } from "./token.js";

// Every AST node has a source location.
export interface AstNode {
  readonly span: SourceSpan;
}

// Integer literal: 42
export interface IntegerLiteralExpression extends AstNode {
  readonly kind: "IntegerLiteral";
  readonly value: bigint;
}

// Real literal: 3.14
export interface RealLiteralExpression extends AstNode {
  readonly kind: "RealLiteral";
  readonly value: number;
}

// String literal: "Bonjour"
export interface StringLiteralExpression extends AstNode {
  readonly kind: "StringLiteral";
  readonly value: string;
}

// Character literal: 'A'
export interface CharacterLiteralExpression extends AstNode {
  readonly kind: "CharacterLiteral";
  readonly value: string;
}

// Boolean literal: Vrai / Faux
export interface BooleanLiteralExpression extends AstNode {
  readonly kind: "BooleanLiteral";
  readonly value: boolean;
}

export interface NilLiteralExpression extends AstNode {
  readonly kind: "NilLiteral";
}

// Variable reference: age
export interface IdentifierExpression extends AstNode {
  readonly kind: "Identifier";
  readonly name: string;
  readonly normalizedName: string;
}

// Parenthesized expression: (10 + 5)
export interface GroupingExpression extends AstNode {
  readonly kind: "GroupingExpression";
  readonly expression: Expression;
}

// Unary expression: -age / non condition
export interface UnaryExpression extends AstNode {
  readonly kind: "UnaryExpression";
  readonly operator: "MINUS" | "NON";
  readonly operand: Expression;
}

// Binary expression: a + b
export interface BinaryExpression extends AstNode {
  readonly kind: "BinaryExpression";
  readonly operator: TokenKind;
  readonly left: Expression;
  readonly right: Expression;
}

export interface CallExpression extends AstNode {
  readonly kind: "CallExpression";
  readonly callee: Expression;
  readonly arguments: readonly Expression[];
}

export interface IndexExpression extends AstNode {
  readonly kind: "IndexExpression";
  readonly target: Expression;
  readonly indices: readonly Expression[];
}

export interface FieldAccessExpression extends AstNode {
  readonly kind: "FieldAccessExpression";
  readonly target: Expression;
  readonly fieldName: string;
  readonly normalizedFieldName: string;
}

export interface DereferenceExpression extends AstNode {
  readonly kind: "DereferenceExpression";
  readonly pointer: Expression;
}

// All supported expression node types.
export type Expression =
  | IntegerLiteralExpression
  | RealLiteralExpression
  | StringLiteralExpression
  | CharacterLiteralExpression
  | BooleanLiteralExpression
  | NilLiteralExpression
  | IdentifierExpression
  | GroupingExpression
  | UnaryExpression
  | BinaryExpression
  | CallExpression
  | IndexExpression
  | FieldAccessExpression
  | DereferenceExpression;

// Expressions that can represent assignable locations.
export type AssignableExpression =
  | IdentifierExpression
  | IndexExpression
  | FieldAccessExpression
  | DereferenceExpression;

export function isAssignableExpression(
  expression: Expression,
): expression is AssignableExpression {
  return (
    expression.kind === "Identifier" ||
    expression.kind === "IndexExpression" ||
    expression.kind === "FieldAccessExpression" ||
    expression.kind === "DereferenceExpression"
  );
}

// Variable or element assignment.
export interface AssignmentStatement extends AstNode {
  readonly kind: "AssignmentStatement";
  readonly target: AssignableExpression;
  readonly value: Expression;
}

// Procedure invocation as a statement.
export interface CallStatement extends AstNode {
  readonly kind: "CallStatement";
  readonly call: CallExpression;
}

// ecrire(...)
export interface WriteStatement extends AstNode {
  readonly kind: "WriteStatement";
  readonly arguments: readonly Expression[];
}

// lire(...)
export interface ReadStatement extends AstNode {
  readonly kind: "ReadStatement";
  readonly targets: readonly AssignableExpression[];
}

export interface AllocationStatement extends AstNode {
  readonly kind: "AllocationStatement";
  readonly target: AssignableExpression;
  readonly length: Expression | null;
}

// retourner [expression]
export interface ReturnStatement extends AstNode {
  readonly kind: "ReturnStatement";
  readonly value: Expression | null;
}

export interface IfBranch {
  readonly condition: Expression;
  readonly body: readonly Statement[];
}

export interface IfStatement extends AstNode {
  readonly kind: "IfStatement";
  readonly branches: readonly IfBranch[];
  readonly elseBranch: readonly Statement[] | null;
}

export interface WhileStatement extends AstNode {
  readonly kind: "WhileStatement";
  readonly condition: Expression;
  readonly body: readonly Statement[];
}

export interface RepeatStatement extends AstNode {
  readonly kind: "RepeatStatement";
  readonly body: readonly Statement[];
  readonly condition: Expression;
}

export interface ForStatement extends AstNode {
  readonly kind: "ForStatement";
  readonly variableName: string;
  readonly normalizedVariableName: string;
  readonly start: Expression;
  readonly end: Expression;
  readonly step: Expression | null;
  readonly body: readonly Statement[];
}

// A selection label can be a single value or an inclusive range.
export interface SelectionLabel extends AstNode {
  readonly start: Expression;
  readonly end: Expression | null;
}

export interface SelectionCase {
  readonly labels: readonly SelectionLabel[];
  readonly body: readonly Statement[];
}

export interface SelonStatement extends AstNode {
  readonly kind: "SelonStatement";
  readonly expression: Expression;
  readonly cases: readonly SelectionCase[];
  readonly elseBranch: readonly Statement[] | null;
}

export type Statement =
  | AssignmentStatement
  | CallStatement
  | WriteStatement
  | ReadStatement
  | AllocationStatement
  | ReturnStatement
  | IfStatement
  | WhileStatement
  | RepeatStatement
  | ForStatement
  | SelonStatement;

export interface DeclaredName extends AstNode {
  readonly name: string;
  readonly normalizedName: string;
}

export type PrimitiveTypeName =
  "ENTIER" | "REEL" | "BOOLEEN" | "CARACTERE" | "CHAINE";

export interface PrimitiveTypeReference extends AstNode {
  readonly kind: "PrimitiveType";
  readonly name: PrimitiveTypeName;
  readonly maxLength?: bigint;
  readonly unsigned?: boolean;
}

export interface NamedTypeReference extends AstNode {
  readonly kind: "NamedType";
  readonly name: string;
  readonly normalizedName: string;
}

export interface ArrayBound extends AstNode {
  readonly lower: bigint;
  readonly upper: bigint;
}

export interface ArrayTypeReference extends AstNode {
  readonly kind: "ArrayType";
  readonly bounds: readonly ArrayBound[] | null;
  readonly elementType: TypeReference;
}

export interface PointerTypeReference extends AstNode {
  readonly kind: "PointerType";
  readonly target: TypeReference;
}

export interface FileTypeReference extends AstNode {
  readonly kind: "FileType";
  readonly elementType: TypeReference | null;
}
export type TypeReference =
  | FileTypeReference
  | PrimitiveTypeReference
  | NamedTypeReference
  | ArrayTypeReference
  | PointerTypeReference;

export interface RecordTypeDefinition extends AstNode {
  readonly kind: "RecordTypeDefinition";
  readonly fields: readonly VariableDeclaration[];
}

export type TypeDefinition = TypeReference | RecordTypeDefinition;

export interface TypeDeclaration extends AstNode {
  readonly name: DeclaredName;
  readonly definition: TypeDefinition;
}

export interface VariableDeclaration extends AstNode {
  readonly names: readonly DeclaredName[];
  readonly type: TypeReference;
}

export interface ConstantDeclaration extends AstNode {
  readonly name: DeclaredName;
  readonly type: TypeReference;
  readonly initializer: Expression;
}

export interface ParameterGroup extends AstNode {
  readonly names: readonly DeclaredName[];
  readonly type: TypeReference;
  readonly byReference: boolean;
}

export interface FunctionDeclaration extends AstNode {
  readonly kind: "FunctionDeclaration";
  readonly name: DeclaredName;
  readonly parameters: readonly ParameterGroup[];
  readonly returnType: TypeReference;
  readonly constants: readonly ConstantDeclaration[];
  readonly variables: readonly VariableDeclaration[];
  readonly body: readonly Statement[];
}

export interface ProcedureDeclaration extends AstNode {
  readonly kind: "ProcedureDeclaration";
  readonly name: DeclaredName;
  readonly parameters: readonly ParameterGroup[];
  readonly constants: readonly ConstantDeclaration[];
  readonly variables: readonly VariableDeclaration[];
  readonly body: readonly Statement[];
}

export type SubprogramDeclaration = FunctionDeclaration | ProcedureDeclaration;

export interface MainAlgorithm extends AstNode {
  readonly kind: "MainAlgorithm";
  readonly name: DeclaredName;
  readonly types: readonly TypeDeclaration[];
  readonly constants: readonly ConstantDeclaration[];
  readonly variables: readonly VariableDeclaration[];
  readonly body: readonly Statement[];
}

export interface Program extends AstNode {
  readonly kind: "Program";
  readonly subprograms: readonly SubprogramDeclaration[];
  readonly main: MainAlgorithm;
}
