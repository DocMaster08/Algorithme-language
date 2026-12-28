import { RuntimeError } from "../diagnostics/runtime-error.js";
import type {
  CallExpression,
  ConstantDeclaration,
  DeclaredName,
  Expression,
  Program,
  Statement,
  VariableDeclaration,
} from "../frontend/ast.js";
import type { SourceSpan } from "../frontend/token.js";
import type { SymbolTable } from "../semantics/symbols/symbol-table.js";
import {
  CHARACTER_TYPE,
  STRING_TYPE,
  type ArrayDimension,
  type AlgoType,
} from "../semantics/types.js";
import { formatOutput, readInput, type InterpreterIO } from "./io.js";
import {
  applyBinary,
  compareOrdered,
  negate,
  valuesEqual,
} from "./operators.js";
import {
  checkLimit,
  finiteReal,
  initialValue,
  isComposite,
  storeValue,
  type Location,
  type Value,
} from "./values.js";

import { normalizeKeyword } from "../frontend/normalization.js";
import { calculate } from "./functions.js";
import { DebugRecorder } from "./debug.js";
import { Files, type FileHandle } from "./files.js";
interface Frame {
  readonly scopeName: string;
  readonly locals: Map<string, Location>;
  readonly functionName?: string;
}

interface Return {
  readonly value: Value | undefined;
}

export function local(
  type: AlgoType,
  value: Value | undefined = initialValue(type),
): Location {
  return {
    type,
    read: async () => value,
    write: async (next, span) => {
      checkLimit(next, type, span);
      value = next;
    },
  };
}

async function readValue(location: Location, span: SourceSpan): Promise<Value> {
  const value = await location.read(span);
  if (value === undefined) {
    if (location.type.kind === "pointer") return null;
    throw new RuntimeError("Cannot read an uninitialized value.", span, {
      en: "This variable has no value yet. Give it a value with <- or read one with lire before using it.",
      fr: "Cette variable est encore vide. Donnez-lui une valeur avec <- ou avec lire avant de l’utiliser.",
    });
  }
  return value;
}

function checkArrayIndex(
  index: bigint,
  bounds: ArrayDimension,
  span: SourceSpan,
): void {
  if (index < bounds.lower || index > bounds.upper) {
    throw new RuntimeError(
      `Array index ${index} is out of bounds (${bounds.lower}..${bounds.upper}).`,
      span,
      {
        en: `Index ${index} is outside this array. Use a position from ${bounds.lower} to ${bounds.upper}, including both ends.`,
        fr: `L’indice ${index} dépasse les limites du tableau. Utilisez une position comprise entre ${bounds.lower} et ${bounds.upper} inclus.`,
      },
    );
  }
}

function stringCharacters(
  value: Value,
  base: bigint,
  index: bigint,
  span: SourceSpan,
): string[] {
  if (typeof value !== "string") {
    throw new RuntimeError("Expected a string.", span);
  }
  const characters = [...value];
  if (index < base || index - base >= BigInt(characters.length)) {
    throw new RuntimeError(`String index ${index} is out of bounds.`, span);
  }
  return characters;
}

export class Interpreter {
  private readonly debug: DebugRecorder | undefined;
  private globals = new Map<string, Location>();
  constructor(
    private readonly symbols: SymbolTable,
    private readonly io: InterpreterIO,
    private readonly school: boolean,
    source: string,
    private readonly files = new Files(),
  ) {
    if (io.debug)
      this.debug = new DebugRecorder(symbols, io.debug, source, school, files);
  }
  private get stringBase() {
    return this.school ? 0n : 1n;
  }

  /** Execute a program with the symbol table returned by its semantic analysis. */
  async run(program: Program, library = false): Promise<void> {
    this.debug?.start(program);
    const frame: Frame = { scopeName: "main", locals: new Map() };
    if (!this.school) this.globals = frame.locals;
    await this.initialize(
      frame,
      program.main.variables,
      program.main.constants,
    );
    if (!library) this.debug?.push(frame, program.main);
    await this.executeBlock(program.main.body, frame);
    if (this.debug && !library)
      await this.debug.leave({
        start: program.main.span.end,
        end: program.main.span.end,
      });
  }

  private declaredType(frame: Frame, name: DeclaredName): AlgoType {
    // All declarations have been checked before execution.
    return this.symbols.lookup(frame.scopeName, name.normalizedName)!.type;
  }

  private async initialize(
    frame: Frame,
    variables: readonly VariableDeclaration[],
    constants: readonly ConstantDeclaration[],
  ): Promise<void> {
    for (const declaration of variables) {
      for (const name of declaration.names) {
        frame.locals.set(
          name.normalizedName,
          local(this.declaredType(frame, name)),
        );
      }
    }

    for (const { name, initializer } of constants) {
      const type = this.declaredType(frame, name);
      let value: Value | undefined;
      let initializing = false;
      frame.locals.set(name.normalizedName, {
        type,
        read: async (span) => {
          if (initializing) {
            throw new RuntimeError(
              `Circular initializer for constant '${name.name}'.`,
              span,
            );
          }
          if (value === undefined) {
            initializing = true;
            value = storeValue(
              await this.evaluate(initializer, frame),
              type,
              initializer.span,
            );
            initializing = false;
          }
          return value;
        },
        write: async (_, span) => {
          throw new RuntimeError(
            `Cannot modify constant '${name.name}'.`,
            span,
          );
        },
      });
    }

    for (const { name } of constants) {
      await frame.locals.get(name.normalizedName)!.read(name.span);
    }
  }

  private async executeBlock(
    statements: readonly Statement[],
    frame: Frame,
  ): Promise<Return | undefined> {
    for (const statement of statements) {
      if (this.debug) await this.debug.capture(statement.span);
      this.io.observer?.begin(statement);
      const result = await this.execute(statement, frame);
      this.io.observer?.end(result !== undefined);
      if (result !== undefined) return result;
    }
  }

  private async execute(
    statement: Statement,
    frame: Frame,
  ): Promise<Return | undefined> {
    switch (statement.kind) {
      case "AssignmentStatement": {
        const { target } = statement;
        if (
          target.kind === "Identifier" &&
          this.school &&
          target.normalizedName === frame.functionName
        ) {
          const value = await this.evaluate(statement.value, frame);
          this.debug?.visual?.returned(value);
          return { value };
        }
        const location = await this.locate(target, frame);
        const value = storeValue(
          await this.evaluate(statement.value, frame),
          location.type,
          statement.value.span,
        );
        const old = this.debug?.visual
          ? await this.debug.visual.previous(location, target.span)
          : "—";
        await location.write(value, target.span);
        this.debug?.visual?.assign(target, statement.value, old, value);
        this.debug?.accessed(location, "write");
        this.io.observer?.write(location, value, "assignment");
        return;
      }
      case "WriteStatement": {
        const parts: string[] = [];
        for (const argument of statement.arguments) {
          const value = await this.evaluate(argument, frame);
          if (
            !parts.length &&
            value &&
            typeof value === "object" &&
            value.kind === "file"
          ) {
            this.files.write(
              value,
              await this.evaluate(statement.arguments[1]!, frame),
              false,
              statement.span,
            );
            this.io.observer?.file("write", value);
            return;
          }
          parts.push(formatOutput(value, argument.span));
        }
        const line = parts.join(" ");
        this.io.writeLine(line);
        this.debug?.visual?.output(parts, line);
        this.io.observer?.output();
        return;
      }
      case "ReadStatement":
        for (const target of statement.targets) {
          const location = await this.locate(target, frame);
          if (location.type.kind === "file") {
            const file = (await readValue(location, target.span)) as FileHandle;
            const dest = await this.locate(statement.targets[1]!, frame);
            const item = this.files.read(file, false, statement.span);
            await dest.write(item, statement.span);
            this.io.observer?.file("read", file);
            this.debug?.accessed(dest, "write");
            this.io.observer?.write(dest, item, "builtin");
            return;
          }
          const item = await readInput(this.io, location.type, target.span);
          const old = this.debug?.visual
            ? await this.debug.visual.previous(location, target.span)
            : "—";
          await location.write(item, target.span);
          this.debug?.visual?.input(target, old, item);
          this.debug?.accessed(location, "write");
          this.io.observer?.write(location, item, "input");
        }
        return;
      case "AllocationStatement": {
        const location = await this.locate(statement.target, frame);
        const pointerType = location.type;
        if (pointerType.kind !== "pointer") {
          throw new RuntimeError(
            "allouer requires a pointer.",
            statement.target.span,
          );
        }

        const target = pointerType.target;
        let value = initialValue(target);
        if (
          target.kind === "array" &&
          target.bounds === null &&
          statement.length !== null
        ) {
          const length = (await this.evaluate(
            statement.length,
            frame,
          )) as bigint;
          if (length < 0n) {
            throw new RuntimeError(
              "Array length cannot be negative.",
              statement.length.span,
            );
          }
          value = initialValue({
            ...target,
            bounds: [{ lower: 1n, upper: length }],
          });
        }

        const pointer = {
          kind: "pointer" as const,
          location: local(target, value),
        };
        await location.write(pointer, statement.target.span);
        this.debug?.accessed(location, "write");
        this.debug?.memory("allocate", pointer, statement.target.span);
        this.io.observer?.write(location, pointer, "allocation");
        return;
      }
      case "CallStatement":
        await this.call(statement.call, frame);
        return;
      case "ReturnStatement": {
        const value =
          statement.value === null
            ? undefined
            : await this.evaluate(statement.value, frame);
        if (value !== undefined) this.debug?.visual?.returned(value);
        return { value };
      }
      case "IfStatement":
        for (const branch of statement.branches) {
          if (this.debug && branch !== statement.branches[0])
            await this.debug.capture(branch.condition.span);
          const answer = (await this.evaluate(
            branch.condition,
            frame,
          )) as boolean;
          this.debug?.visual?.branch(
            branch.condition,
            answer,
            branch !== statement.branches.at(-1)
              ? "elseif"
              : statement.elseBranch
                ? "else"
                : "end",
          );
          if (answer) {
            return this.executeBlock(branch.body, frame);
          }
        }
        return this.executeBlock(statement.elseBranch ?? [], frame);
      case "WhileStatement": {
        const visual = this.debug?.visual;
        let completed = 0;
        while (true) {
          const answer = (await this.evaluate(
            statement.condition,
            frame,
          )) as boolean;
          visual?.testLoop(statement.condition, answer, completed, "while");
          if (!answer) return;
          this.io.observer?.iteration();
          const result = await this.executeBlock(statement.body, frame);
          if (result !== undefined) return result;
          completed++;
          visual?.popLoop();
          if (this.debug) await this.debug.capture(statement.span);
        }
      }
      case "RepeatStatement": {
        const visual = this.debug?.visual;
        let completed = 0;
        visual?.beginRepeat();
        while (true) {
          this.io.observer?.iteration();
          const result = await this.executeBlock(statement.body, frame);
          if (result !== undefined) return result;
          completed++;
          visual?.popLoop();
          if (this.debug) await this.debug.capture(statement.condition.span);
          const answer = (await this.evaluate(
            statement.condition,
            frame,
          )) as boolean;
          visual?.testLoop(statement.condition, answer, completed, "until");
          if (answer) return;
        }
      }
      case "ForStatement": {
        const ordinal = (value: Value) =>
          typeof value === "string"
            ? BigInt(value.codePointAt(0)!)
            : (value as bigint);
        const first = await this.evaluate(statement.start, frame);
        const start = ordinal(first);
        const last = await this.evaluate(statement.end, frame);
        const end = ordinal(last);
        const step =
          statement.step === null
            ? 1n
            : ((await this.evaluate(statement.step, frame)) as bigint);
        if (step === 0n) {
          throw new RuntimeError(
            "A counted-loop step cannot be zero.",
            statement.step!.span,
          );
        }
        const key = statement.normalizedVariableName;
        const variable = frame.locals.get(key) ?? this.globals.get(key)!;
        let index = start,
          iteration = 0;
        const visual = this.debug?.visual;
        for (; step > 0n ? index <= end : index >= end; index += step) {
          if (typeof first === "string" && index >= 0xd800n && index <= 0xdfffn)
            continue;
          await variable.write(
            typeof first === "string"
              ? String.fromCodePoint(Number(index))
              : index,
            statement.span,
          );
          this.io.observer?.iteration();
          this.debug?.accessed(variable, "write");
          this.io.observer?.write(variable, index, "counter");
          visual?.counted(
            statement.variableName,
            first,
            last,
            step,
            index,
            ++iteration,
            true,
          );
          const result = await this.executeBlock(statement.body, frame);
          if (result !== undefined) return result;
          visual?.popLoop();
          if (this.debug) await this.debug.capture(statement.span);
        }
        visual?.counted(
          statement.variableName,
          first,
          last,
          step,
          index,
          iteration,
          false,
        );
        return;
      }
      case "SelonStatement": {
        const selector = await this.evaluate(statement.expression, frame);
        let checks = 0;
        for (const branch of statement.cases) {
          for (const label of branch.labels) {
            const start = await this.evaluate(label.start, frame);
            const matches =
              label.end === null
                ? valuesEqual(selector, start)
                : compareOrdered(selector, start, label.span) >= 0 &&
                  compareOrdered(
                    selector,
                    await this.evaluate(label.end, frame),
                    label.span,
                  ) <= 0;
            checks++;
            if (matches) {
              this.debug?.visual?.select(
                statement.expression,
                selector,
                label,
                checks,
                !!statement.elseBranch,
              );
              return this.executeBlock(branch.body, frame);
            }
          }
        }
        this.debug?.visual?.select(
          statement.expression,
          selector,
          undefined,
          checks,
          !!statement.elseBranch,
        );
        return this.executeBlock(statement.elseBranch ?? [], frame);
      }
    }
  }

  private async evaluate(expression: Expression, frame: Frame): Promise<Value> {
    switch (expression.kind) {
      case "RealLiteral":
        return finiteReal(expression.value, expression.span);
      case "IntegerLiteral":
      case "StringLiteral":
      case "CharacterLiteral":
      case "BooleanLiteral":
        return expression.value;
      case "NilLiteral":
        return null;
      case "GroupingExpression":
        return this.evaluate(expression.expression, frame);
      case "Identifier":
      case "IndexExpression":
      case "FieldAccessExpression":
      case "DereferenceExpression": {
        const location = await this.locate(expression, frame);
        this.debug?.accessed(location, "read");
        this.io.observer?.read(location);
        return readValue(location, expression.span);
      }
      case "CallExpression": {
        const value = (await this.call(expression, frame))!;
        this.debug?.visual?.call(expression, value);
        return value;
      }
      case "UnaryExpression": {
        const operand = await this.evaluate(expression.operand, frame);
        const value =
          expression.operator === "NON"
            ? !operand
            : negate(operand, expression.span);
        this.debug?.visual?.unary(expression, operand, value);
        return value;
      }
      case "BinaryExpression": {
        const left = await this.evaluate(expression.left, frame);
        if (
          (expression.operator === "ET" && left === false) ||
          (expression.operator === "OU" && left === true)
        ) {
          this.debug?.visual?.binary(expression, left, undefined, left);
          return left;
        }
        const right = await this.evaluate(expression.right, frame);
        this.io.observer?.binary(expression.operator, left, right);
        const value =
          expression.operator === "XOR"
            ? left !== right
            : expression.operator === "ET" || expression.operator === "OU"
              ? right
              : applyBinary(expression.operator, left, right, expression.span);
        this.debug?.visual?.binary(expression, left, right, value);
        return value;
      }
    }
  }

  private async locate(
    expression: Expression,
    frame: Frame,
  ): Promise<Location> {
    if (expression.kind === "Identifier") {
      return (
        frame.locals.get(expression.normalizedName) ??
        this.globals.get(expression.normalizedName)!
      );
    }
    if (expression.kind === "DereferenceExpression") {
      const pointer = await this.evaluate(expression.pointer, frame);
      if (pointer === null) {
        throw new RuntimeError("Cannot dereference nil.", expression.span, {
          en: "This pointer is nil. Use allouer on the pointer or assign it an existing address before using ^.",
          fr: "Ce pointeur vaut nil. Utilisez allouer ou affectez-lui une adresse existante avant d’utiliser ^.",
        });
      }
      if (typeof pointer === "object" && pointer.kind === "pointer") {
        if (!pointer.location)
          throw new RuntimeError(
            "Cannot dereference a released pointer.",
            expression.span,
            {
              en: "This cell was released with Libérer. Check for other pointers to the same cell.",
              fr: "Cette cellule a été libérée. Vérifiez les pointeurs qui partagent cette adresse.",
            },
          );
        return pointer.location;
      }
      throw new RuntimeError(
        "Dereference requires a pointer.",
        expression.span,
      );
    }
    if (
      expression.kind !== "FieldAccessExpression" &&
      expression.kind !== "IndexExpression"
    ) {
      // A computed array, record or string can be read through a temporary.
      const value = await this.evaluate(expression, frame);
      if (isComposite(value)) return local(value.type, value);
      if (typeof value === "string") return local(STRING_TYPE, value);
      throw new RuntimeError(
        "Expected an indexable value or record.",
        expression.span,
      );
    }

    const parent = await this.locate(expression.target, frame);
    const type = parent.type;
    if (expression.kind === "FieldAccessExpression" && type.kind === "record") {
      const key = expression.normalizedFieldName;
      return this.entry(parent, key, type.fields.get(key)!.type);
    }

    if (expression.kind === "IndexExpression") {
      const indices: bigint[] = [];
      for (const index of expression.indices) {
        indices.push((await this.evaluate(index, frame)) as bigint);
      }

      if (type.kind === "array") {
        if (type.bounds === null) {
          const index = indices[0]!;
          const span = expression.indices[0]!.span;
          const checkBounds = (value: Value | undefined) => {
            const bounds =
              isComposite(value) && value.type.kind === "array"
                ? value.type.bounds?.[0]
                : undefined;
            if (bounds === undefined) {
              throw new RuntimeError(
                "Cannot index an unallocated array.",
                span,
              );
            }
            checkArrayIndex(index, bounds, span);
          };
          checkBounds(await parent.read(span));
          return this.entry(
            parent,
            String(index),
            type.elementType,
            checkBounds,
          );
        }

        for (const [dimension, bounds] of type.bounds.entries()) {
          checkArrayIndex(
            indices[dimension]!,
            bounds,
            expression.indices[dimension]!.span,
          );
        }
        return this.entry(parent, indices.join(","), type.elementType);
      }

      if (type.kind === "primitive" && type.name === "CHAINE") {
        const index = indices[0]!;
        await this.readCharacters(parent, index, expression.span);
        const character: Location = {
          type: CHARACTER_TYPE,
          read: async (span) =>
            (await this.readCharacters(parent, index, span))[
              Number(index - this.stringBase)
            ],
          write: async (value, span) => {
            const characters = await this.readCharacters(parent, index, span);
            characters[Number(index - this.stringBase)] = value as string;
            await parent.write(characters.join(""), span);
          },
        };
        this.io.observer?.member(character, parent, String(index));
        return character;
      }
    }
    throw new RuntimeError("Invalid field or index access.", expression.span);
  }

  private async readCharacters(
    parent: Location,
    index: bigint,
    span: SourceSpan,
  ): Promise<string[]> {
    return stringCharacters(
      await readValue(parent, span),
      this.stringBase,
      index,
      span,
    );
  }

  private entry(
    parent: Location,
    key: string,
    type: AlgoType,
    checkContainer?: (value: Value | undefined) => void,
  ): Location {
    // Resolve through the parent slot so a var parameter still points into
    // the same variable after another parameter assigns the whole composite.
    const child: Location = {
      type,
      read: async (span) => {
        const value = await parent.read(span);
        checkContainer?.(value);
        return isComposite(value) ? value.entries.get(key) : undefined;
      },
      write: async (value, span) => {
        const container =
          (await parent.read(span)) ?? initialValue(parent.type);
        checkContainer?.(container);
        if (!isComposite(container)) {
          throw new RuntimeError("Expected an array or record.", span);
        }
        checkLimit(value, type, span);
        container.entries.set(key, value);
        await parent.write(container, span);
      },
    };
    this.debug?.member(child, parent, key);
    this.io.observer?.member(child, parent, key);
    return child;
  }

  private async callBuiltin(
    name: string,
    call: CallExpression,
    frame: Frame,
  ): Promise<Value | undefined> {
    const { span } = call;
    const args: Value[] = [];
    let destination: Location | undefined;
    for (const [i, arg] of call.arguments.entries()) {
      if (
        (["lire_ligne", "insert", "convch"].includes(name) && i === 1) ||
        (["effacer", "efface", "liberer"].includes(name) && i === 0)
      ) {
        destination = await this.locate(arg, frame);
        if (name !== "lire_ligne" && name !== "convch") {
          // Insert and Efface read the old string before writing the new one.
          this.debug?.accessed(destination, "read");
          this.io.observer?.read(destination);
          args.push(await readValue(destination, arg.span));
        }
      } else args.push(await this.evaluate(arg, frame));
    }
    const file = args[0] as FileHandle;
    this.io.observer?.builtin(name, args);
    switch (name) {
      case "ouvrir":
        this.files.open(
          String(args[0]),
          args[1] as FileHandle,
          String(args[2]),
          span,
        );
        return;
      case "fermer":
        this.files.close(file, span);
        return;
      case "pointer":
        this.files.seek(file, args[1] as bigint, span);
        return;
      case "taille_fichier":
        return this.files.size(file, span);
      case "fin_fichier":
        return this.files.end(file, span);
      case "lire_ligne": {
        const item = this.files.read(file, true, span);
        await destination!.write(item, span);
        this.io.observer?.file("read", file);
        this.debug?.accessed(destination!, "write");
        this.io.observer?.write(destination!, item, "builtin");
        return;
      }
      case "ecrire_nl":
        this.files.write(file, args[1]!, true, span);
        this.io.observer?.file("write", file);
        return;
      case "liberer": {
        const p = args[0];
        if (!p || typeof p !== "object" || p.kind !== "pointer" || !p.location)
          throw new RuntimeError("Libérer needs a live pointer.", span, {
            en: "Only release an allocated cell once.",
            fr: "Ne libérez une cellule allouée qu’une fois.",
          });
        this.debug?.memory("release", p, call.arguments[0]!.span);
        p.location = null;
        await destination!.write(null, span);
        this.debug?.accessed(destination!, "write");
        return;
      }
      case "convch":
      case "insert":
      case "efface":
      case "effacer":
        if (!destination) return calculate(name, args, span);
        const value = calculate(name, args, span);
        await destination.write(value, span);
        this.debug?.accessed(destination, "write");
        this.io.observer?.write(destination, value, "builtin");
        return;
      default:
        return calculate(name, args, span, this.io.random);
    }
  }

  /** Use ordinary call semantics, including value copies and Var aliases.
   * Arguments are typed values, never interpolated into program text. */
  async invoke(
    name: DeclaredName,
    args: readonly { type: AlgoType; value: Value }[],
  ) {
    const caller: Frame = { scopeName: "main", locals: new Map() };
    const identifiers = args.map((arg, index) => {
      const key = String(index);
      caller.locals.set(key, local(arg.type, arg.value));
      return {
        kind: "Identifier" as const,
        name: key,
        normalizedName: key,
        span: name.span,
      };
    });
    const result = await this.call(
      {
        kind: "CallExpression",
        callee: { kind: "Identifier", ...name },
        arguments: identifiers,
        span: name.span,
      },
      caller,
    );
    const after = await Promise.all(
      identifiers.map((id) =>
        readValue(caller.locals.get(id.name)!, name.span),
      ),
    );
    if (result !== undefined) this.io.observer?.output();
    for (const slot of caller.locals.values())
      this.io.observer?.resultSlot?.(slot);
    return { result, after };
  }

  private async call(
    expression: CallExpression,
    caller: Frame,
  ): Promise<Value | undefined> {
    if (expression.callee.kind !== "Identifier") {
      throw new RuntimeError(
        "Expected a subprogram name.",
        expression.callee.span,
      );
    }
    const name = expression.callee.normalizedName;
    const fn = this.symbols.lookupFunction(name);
    const declaration =
      fn?.declaration ?? this.symbols.lookupProcedure(name)?.declaration;
    if (!declaration)
      return this.callBuiltin(normalizeKeyword(name), expression, caller);
    const frame: Frame = fn
      ? { scopeName: `function:${name}`, functionName: name, locals: new Map() }
      : { scopeName: `procedure:${name}`, locals: new Map() };

    let index = 0;
    for (const group of declaration.parameters) {
      for (const parameter of group.names) {
        const argument = expression.arguments[index++]!;
        const type = this.declaredType(frame, parameter);
        const location = group.byReference
          ? await this.locate(argument, caller)
          : local(
              type,
              storeValue(
                await this.evaluate(argument, caller),
                type,
                argument.span,
              ),
            );
        frame.locals.set(parameter.normalizedName, location);
      }
    }

    this.io.observer?.enter(declaration, frame.locals);
    if (fn)
      frame.locals.set(name, local(this.declaredType(frame, declaration.name)));
    await this.initialize(frame, declaration.variables, declaration.constants);
    this.debug?.push(frame, declaration, expression);
    const result = await this.executeBlock(declaration.body, frame);
    this.io.observer?.exit(
      fn && !result ? frame.locals.get(name) : undefined,
      result?.value,
    );
    const end = declaration.span.end;
    if (!fn) {
      if (this.debug) await this.debug.leave({ start: end, end });
      return;
    }

    // In Faculté a function name is a result slot, local to this call.
    const value = result
      ? result.value
      : await frame.locals.get(name)!.read(expression.span);
    if (value === undefined) {
      throw new RuntimeError(
        `Function '${declaration.name.name}' ended without a value.`,
        declaration.span,
      );
    }
    const stored = storeValue(
      value,
      this.declaredType(frame, declaration.name),
      expression.span,
    );
    if (this.debug) await this.debug.leave({ start: end, end }, stored);
    return stored;
  }
}
