import type {
  ConstantDeclaration,
  Expression,
  FunctionDeclaration,
  MainAlgorithm,
  ParameterGroup,
  ProcedureDeclaration,
  Program,
  SelectionLabel,
  Statement,
  SubprogramDeclaration,
  TypeDeclaration,
  TypeReference,
  VariableDeclaration,
} from "../frontend/ast.js";
import type { TokenKind } from "../frontend/token.js";

interface TreeNode {
  readonly label: string;
  readonly children: readonly TreeNode[];
}

function node(label: string, children: readonly TreeNode[] = []): TreeNode {
  return { label, children };
}

function assertNever(value: never): never {
  throw new Error(`Unhandled AST node: ${JSON.stringify(value)}`);
}

const BINARY_OPERATOR_LABELS: Partial<Record<TokenKind, string>> = {
  PLUS: "+",
  MINUS: "-",
  STAR: "*",
  SLASH: "/",
  CARET: "^",
  DIV: "div",
  MOD: "mod",
  EQUAL: "=",
  NOT_EQUAL: "<>",
  LESS: "<",
  LESS_EQUAL: "<=",
  GREATER: ">",
  GREATER_EQUAL: ">=",
  ET: "et",
  OU: "ou",
  XOR: "xor",
  CONCAT: "concat",
};

function formatBinaryOperator(operator: TokenKind): string {
  return BINARY_OPERATOR_LABELS[operator] ?? operator;
}

function formatCharacterLiteral(value: string): string {
  const escaped = JSON.stringify(value).slice(1, -1).replace(/'/g, "\\'");
  return `'${escaped}'`;
}

function formatTypeReference(type: TypeReference): string {
  switch (type.kind) {
    case "PrimitiveType":
      return (
        type.name +
        (type.unsigned
          ? " non signé"
          : type.maxLength !== undefined
            ? " de " + type.maxLength + " caractères"
            : "")
      );
    case "NamedType":
      return type.name;
    case "FileType":
      return type.elementType
        ? "fichier de " + formatTypeReference(type.elementType)
        : "fichier texte";
    case "PointerType":
      return `^${formatTypeReference(type.target)}`;
    case "ArrayType": {
      if (type.bounds === null) {
        return `tableau de ${formatTypeReference(type.elementType)}`;
      }
      const bounds = type.bounds
        .map((bound) => `${bound.lower}..${bound.upper}`)
        .join(", ");
      return `tableau [${bounds}] de ${formatTypeReference(type.elementType)}`;
    }
    default:
      return assertNever(type);
  }
}

function parameterGroupToTree(group: ParameterGroup): TreeNode {
  const prefix = group.byReference ? "var " : "";
  const names = group.names.map((name) => name.name).join(", ");
  return node(`${prefix}${names}: ${formatTypeReference(group.type)}`);
}

function variableToTree(declaration: VariableDeclaration): TreeNode {
  const names = declaration.names.map((name) => name.name).join(", ");
  return node(`${names}: ${formatTypeReference(declaration.type)}`);
}

function constantToTree(declaration: ConstantDeclaration): TreeNode {
  return node(
    `Constant ${declaration.name.name}: ${formatTypeReference(declaration.type)}`,
    [expressionToTree(declaration.initializer)],
  );
}

function typeDeclarationToTree(declaration: TypeDeclaration): TreeNode {
  if (declaration.definition.kind === "RecordTypeDefinition") {
    return node(
      `Type ${declaration.name.name}: RecordType`,
      declaration.definition.fields.map(variableToTree),
    );
  }

  return node(
    `Type ${declaration.name.name} = ${formatTypeReference(declaration.definition)}`,
  );
}

function bodyToTree(statements: readonly Statement[]): TreeNode {
  if (statements.length === 0) {
    return node("Body (empty)");
  }

  return node("Body", statements.map(statementToTree));
}

function selectionLabelToTree(label: SelectionLabel): TreeNode {
  if (label.end === null) {
    return node("Label", [expressionToTree(label.start)]);
  }

  return node("RangeLabel", [
    node("Start", [expressionToTree(label.start)]),
    node("End", [expressionToTree(label.end)]),
  ]);
}

function expressionToTree(expression: Expression): TreeNode {
  switch (expression.kind) {
    case "IntegerLiteral":
      return node(`IntegerLiteral ${expression.value}`);
    case "RealLiteral":
      return node(`RealLiteral ${expression.value}`);
    case "StringLiteral":
      return node(`StringLiteral ${JSON.stringify(expression.value)}`);
    case "CharacterLiteral":
      return node(
        `CharacterLiteral ${formatCharacterLiteral(expression.value)}`,
      );
    case "BooleanLiteral":
      return node(`BooleanLiteral ${expression.value ? "Vrai" : "Faux"}`);
    case "NilLiteral":
      return node("NilLiteral");
    case "Identifier":
      return node(`Identifier ${expression.name}`);
    case "GroupingExpression":
      return node("GroupingExpression", [
        expressionToTree(expression.expression),
      ]);
    case "UnaryExpression":
      return node(
        `UnaryExpression (${expression.operator === "MINUS" ? "-" : "non"})`,
        [expressionToTree(expression.operand)],
      );
    case "BinaryExpression":
      return node(
        `BinaryExpression (${formatBinaryOperator(expression.operator)})`,
        [expressionToTree(expression.left), expressionToTree(expression.right)],
      );
    case "CallExpression": {
      const children: TreeNode[] = [
        node("Callee", [expressionToTree(expression.callee)]),
      ];

      if (expression.arguments.length > 0) {
        children.push(
          node("Arguments", expression.arguments.map(expressionToTree)),
        );
      }

      return node("CallExpression", children);
    }
    case "IndexExpression":
      return node("IndexExpression", [
        node("Target", [expressionToTree(expression.target)]),
        node("Indices", expression.indices.map(expressionToTree)),
      ]);
    case "FieldAccessExpression":
      return node(`FieldAccessExpression .${expression.fieldName}`, [
        expressionToTree(expression.target),
      ]);
    case "DereferenceExpression":
      return node("DereferenceExpression (^)", [
        expressionToTree(expression.pointer),
      ]);
    default:
      return assertNever(expression);
  }
}

function statementToTree(statement: Statement): TreeNode {
  switch (statement.kind) {
    case "AssignmentStatement":
      return node("AssignmentStatement", [
        node("Target", [expressionToTree(statement.target)]),
        node("Value", [expressionToTree(statement.value)]),
      ]);
    case "CallStatement":
      return node("CallStatement", [expressionToTree(statement.call)]);
    case "WriteStatement":
      return statement.arguments.length === 0
        ? node("WriteStatement (empty)")
        : node("WriteStatement", statement.arguments.map(expressionToTree));
    case "ReadStatement":
      return node("ReadStatement", statement.targets.map(expressionToTree));
    case "AllocationStatement": {
      const children = [node("Target", [expressionToTree(statement.target)])];
      if (statement.length !== null) {
        children.push(node("Length", [expressionToTree(statement.length)]));
      }
      return node("AllocationStatement", children);
    }
    case "ReturnStatement":
      return statement.value === null
        ? node("ReturnStatement (void)")
        : node("ReturnStatement", [expressionToTree(statement.value)]);
    case "IfStatement": {
      const children: TreeNode[] = statement.branches.map((branch, index) =>
        node(index === 0 ? "If" : "ElseIf", [
          node("Condition", [expressionToTree(branch.condition)]),
          bodyToTree(branch.body),
        ]),
      );

      if (statement.elseBranch !== null) {
        children.push(
          statement.elseBranch.length === 0
            ? node("Else (empty)")
            : node("Else", statement.elseBranch.map(statementToTree)),
        );
      }

      return node("IfStatement", children);
    }
    case "WhileStatement":
      return node("WhileStatement", [
        node("Condition", [expressionToTree(statement.condition)]),
        bodyToTree(statement.body),
      ]);
    case "RepeatStatement":
      return node("RepeatStatement", [
        bodyToTree(statement.body),
        node("Until", [expressionToTree(statement.condition)]),
      ]);
    case "ForStatement": {
      const children: TreeNode[] = [
        node("Start", [expressionToTree(statement.start)]),
        node("End", [expressionToTree(statement.end)]),
      ];

      if (statement.step !== null) {
        children.push(node("Step", [expressionToTree(statement.step)]));
      }

      children.push(bodyToTree(statement.body));

      return node(`ForStatement (${statement.variableName})`, children);
    }
    case "SelonStatement": {
      const children: TreeNode[] = [
        node("Expression", [expressionToTree(statement.expression)]),
        ...statement.cases.map((selectionCase) =>
          node("Case", [
            node("Labels", selectionCase.labels.map(selectionLabelToTree)),
            bodyToTree(selectionCase.body),
          ]),
        ),
      ];

      if (statement.elseBranch !== null) {
        children.push(
          statement.elseBranch.length === 0
            ? node("Else (empty)")
            : node("Else", statement.elseBranch.map(statementToTree)),
        );
      }

      return node("SelonStatement", children);
    }
    default:
      return assertNever(statement);
  }
}

function subprogramChildrenToTree(
  subprogram: FunctionDeclaration | ProcedureDeclaration,
): TreeNode[] {
  const children: TreeNode[] = [];

  if (subprogram.parameters.length > 0) {
    children.push(
      node("Parameters", subprogram.parameters.map(parameterGroupToTree)),
    );
  }

  if (subprogram.constants.length > 0) {
    children.push(node("Constants", subprogram.constants.map(constantToTree)));
  }

  if (subprogram.variables.length > 0) {
    children.push(node("Variables", subprogram.variables.map(variableToTree)));
  }

  children.push(bodyToTree(subprogram.body));
  return children;
}

function subprogramToTree(subprogram: SubprogramDeclaration): TreeNode {
  switch (subprogram.kind) {
    case "FunctionDeclaration":
      return node(
        `FunctionDeclaration ${subprogram.name.name}: ${formatTypeReference(subprogram.returnType)}`,
        subprogramChildrenToTree(subprogram),
      );
    case "ProcedureDeclaration":
      return node(
        `ProcedureDeclaration ${subprogram.name.name}`,
        subprogramChildrenToTree(subprogram),
      );
    default:
      return assertNever(subprogram);
  }
}

function mainAlgorithmToTree(main: MainAlgorithm): TreeNode {
  const children: TreeNode[] = [];

  if (main.types.length > 0) {
    children.push(node("Types", main.types.map(typeDeclarationToTree)));
  }

  if (main.constants.length > 0) {
    children.push(node("Constants", main.constants.map(constantToTree)));
  }

  if (main.variables.length > 0) {
    children.push(node("Variables", main.variables.map(variableToTree)));
  }

  children.push(bodyToTree(main.body));

  return node(`MainAlgorithm ${main.name.name}`, children);
}

function renderTree(root: TreeNode): string {
  const lines: string[] = [root.label];

  function visitChildren(children: readonly TreeNode[], prefix: string): void {
    children.forEach((child, index) => {
      const isLast = index === children.length - 1;
      const connector = isLast ? "└── " : "├── ";
      lines.push(`${prefix}${connector}${child.label}`);

      if (child.children.length > 0) {
        const nextPrefix = prefix + (isLast ? "    " : "│   ");
        visitChildren(child.children, nextPrefix);
      }
    });
  }

  visitChildren(root.children, "");
  return lines.join("\n");
}

export function formatProgramAst(program: Program): string {
  const children: TreeNode[] = [];

  if (program.subprograms.length > 0) {
    children.push(
      node(
        `Subprograms (${program.subprograms.length})`,
        program.subprograms.map(subprogramToTree),
      ),
    );
  }

  children.push(mainAlgorithmToTree(program.main));

  return renderTree(node("Program", children));
}
