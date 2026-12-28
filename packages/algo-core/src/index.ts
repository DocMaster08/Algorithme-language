export type { HeapSnapshot, HeapNode, HeapRoot } from "./runtime/heap.js";
import type { Program } from "./frontend/ast.js";
import type { Guidance } from "./diagnostics/guidance.js";
import { LexicalError } from "./diagnostics/lexical-error.js";
import { ParseError } from "./diagnostics/parse-error.js";
import { RuntimeError } from "./diagnostics/runtime-error.js";
import { SemanticError } from "./diagnostics/semantic-error.js";
import { Lexer } from "./frontend/lexer.js";
import { Parser } from "./frontend/parser.js";
import type { SourceSpan, Token } from "./frontend/token.js";
import { Interpreter } from "./runtime/interpreter.js";
import type { InterpreterIO } from "./runtime/io.js";
import { SemanticAnalyzer } from "./semantics/semantic-analyzer.js";
import { formatProgramAst } from "./tooling/ast-printer.js";

export type { ExecutionObserver } from "./runtime/observer.js";
export type {
  Location as RuntimeLocation,
  Value as RuntimeValue,
} from "./runtime/values.js";
export type {
  Statement,
  SubprogramDeclaration,
  TypeReference,
  Program,
} from "./frontend/ast.js";
export { normalizeKeyword } from "./frontend/normalization.js";
export type { SourcePosition, SourceSpan } from "./frontend/token.js";
export type {
  DebugHook,
  DebugFrame,
  DebugSnapshot,
  MemoryShape,
  MemoryCell,
} from "./runtime/debug.js";
export type {
  Explanation,
  Transfer,
  Operation,
  Calculation,
} from "./runtime/visuals.js";
export type { InterpreterIO } from "./runtime/io.js";

export interface Diagnostic {
  readonly guidance?: Guidance;
  readonly phase: "lexical" | "syntax" | "semantic" | "runtime";
  readonly message: string;
  readonly span: SourceSpan;
}

export type Result<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly diagnostic: Diagnostic };

const execute = Symbol("execute Algo program");

export interface PreparedProgram {
  readonly [execute]: (io: InterpreterIO) => Promise<void>;
}

export interface Compilation {
  readonly program: PreparedProgram;
  readonly tokenCount: number;
}

export { builtinNames } from "./builtins.js";
export type Edition = "school" | "university";

// Parse linked routines separately so diagnostic positions in the editor
// stay stable. The semantic analyzer still resolves all names together.
function linkRoutines(
  program: Program,
  sources: readonly string[],
  school: boolean,
): Program {
  if (!sources.length) return program;
  const libraries = sources.map((source) =>
    new Parser(new Lexer(source, school).scanTokens(), school).parseProgram(
      true,
    ),
  );
  const units = [...libraries, program];
  // An identical shared type may appear in each standalone exercise.
  // Conflicting declarations and duplicate routine names remain errors.
  function shared<T>(select: (p: Program) => readonly T[]) {
    const seen = new Set<string>();
    return units.flatMap((unit) => {
      const declarations = select(unit).map((value) => ({
        value,
        key: JSON.stringify(value, (key, item) =>
          key === "span"
            ? undefined
            : typeof item === "bigint"
              ? item.toString()
              : item,
        ),
      }));
      const fresh = declarations.filter((d) => !seen.has(d.key));
      for (const d of fresh) seen.add(d.key);
      return fresh.map((d) => d.value);
    });
  }
  return {
    ...program,
    subprograms: units.flatMap((p) => p.subprograms),
    main: {
      ...program.main,
      types: shared((p) => p.main.types),
      constants: shared((p) => p.main.constants),
      variables: units.flatMap((p) => p.main.variables),
    },
  };
}

export function compile(
  source: string,
  edition: Edition = "university",
  libraries: readonly string[] = [],
): Result<Compilation> {
  return checked(() => {
    const tokens = new Lexer(source, edition === "school").scanTokens();
    const ast = linkRoutines(
      new Parser(tokens, edition === "school").parseProgram(),
      libraries,
      edition === "school",
    );
    const symbols = new SemanticAnalyzer().analyze(ast, edition === "school");
    return {
      program: {
        [execute]: (io) =>
          new Interpreter(symbols, io, edition === "school", source).run(ast),
      },
      tokenCount: tokens.length - 1,
    };
  });
}

export async function run(
  program: PreparedProgram,
  io: InterpreterIO,
): Promise<Result<void>> {
  try {
    await program[execute](io);
    return { ok: true, value: undefined };
  } catch (error) {
    return failure(error);
  }
}

export function inspectTokens(source: string): Result<readonly string[]> {
  return checked(() => new Lexer(source).scanTokens().map(formatToken));
}

/** Parse without semantic checks, for tools that work with declaration spans. */
export function parseSource(source: string, edition: Edition = "university") {
  return checked(() => {
    const tokens = new Lexer(source, edition === "school").scanTokens();
    return new Parser(tokens, edition === "school").parseProgram();
  });
}

export function inspectAst(
  source: string,
  edition: Edition = "university",
): Result<string> {
  return checked(() => {
    const tokens = new Lexer(source, edition === "school").scanTokens();
    return formatProgramAst(
      new Parser(tokens, edition === "school").parseProgram(),
    );
  });
}

function formatToken(token: Token): string {
  const { line, column } = token.span.start;
  const location = `${line}:${column}`;
  const literal =
    token.literal === null
      ? ""
      : typeof token.literal === "bigint"
        ? ` => ${token.literal}n`
        : ` => ${JSON.stringify(token.literal)}`;

  return (
    `${location.padEnd(8)} ${token.kind.padEnd(20)} ` +
    `${JSON.stringify(token.lexeme)}${literal}`
  );
}

function checked<T>(action: () => T): Result<T> {
  try {
    return { ok: true, value: action() };
  } catch (error) {
    return failure(error);
  }
}

function failure(error: unknown): { ok: false; diagnostic: Diagnostic } {
  if (
    error instanceof LexicalError ||
    error instanceof ParseError ||
    error instanceof SemanticError ||
    error instanceof RuntimeError
  ) {
    const phase =
      error instanceof LexicalError
        ? "lexical"
        : error instanceof ParseError
          ? "syntax"
          : error instanceof SemanticError
            ? "semantic"
            : "runtime";
    return {
      ok: false,
      diagnostic: {
        phase,
        message: error.message,
        span: error.span,
        ...(error.guidance && { guidance: error.guidance }),
      },
    };
  }

  throw error;
}
export {
  assembleDeclarations,
  splitDeclarations,
  localScopes,
  type DeclarationRow,
} from "./declarations.js";

import {
  prepareRoutines,
  type Invocation,
  type InvocationResult,
  type RoutineInfo,
  type SampleOutput,
} from "./runtime/routines.js";
export {
  MAX_SAMPLE_CELLS,
  type ArgumentSample,
  type Invocation,
  type InvocationResult,
  type ParameterInfo,
  type RoutineInfo,
  type Snapshot,
} from "./runtime/routines.js";
export interface RoutineLibrary {
  signatures: RoutineInfo[];
  sampleOutput(name: string, parameter?: string): SampleOutput;
  starter(name: string): string;
  invoke(
    request: Invocation,
    io: InterpreterIO,
  ): Promise<Result<InvocationResult>>;
}
/** Compile standalone routines and shared declarations without a main algorithm. */
export function compileRoutines(
  source: string,
  edition: Edition = "university",
  libraries: readonly string[] = [],
): Result<RoutineLibrary> {
  return checked(() => {
    const school = edition === "school";
    const own = new Parser(
      new Lexer(source, school).scanTokens(),
      school,
    ).parseProgram(true);
    const program = linkRoutines(own, libraries, school);
    const symbols = new SemanticAnalyzer().analyze(program, school);
    const library = prepareRoutines(program, symbols, school, source);
    return {
      signatures: library.signatures,
      sampleOutput: library.sampleOutput,
      starter(name: string) {
        const sub = own.subprograms.find((s) => s.name.name === name);
        if (!sub) throw Error("Unknown routine " + name);
        const prefix = source.slice(0, own.subprograms[0]!.span.start.offset);
        const header = source
          .slice(sub.span.start.offset)
          .split(/\r?\n/, 1)[0]!;
        return prefix + header + "\nDébut\n    \nFin";
      },
      async invoke(request: Invocation, io: InterpreterIO) {
        try {
          return {
            ok: true as const,
            value: await library.invoke(request, io),
          };
        } catch (error) {
          return failure(error);
        }
      },
    };
  });
}
