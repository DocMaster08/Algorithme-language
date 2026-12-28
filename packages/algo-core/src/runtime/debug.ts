import type { Files } from "./files.js";
import { HeapTrace, type HeapSnapshot } from "./heap.js";
import type {
  CallExpression,
  Program,
  Statement,
  SubprogramDeclaration,
  MainAlgorithm,
} from "../frontend/ast.js";
import type { SourceSpan } from "../frontend/token.js";
import type { SymbolTable } from "../semantics/symbols/symbol-table.js";
import { typeName, type AlgoType } from "../semantics/types.js";
import { VisualTrace, type Explanation } from "./visuals.js";
import type { Location, Value, PointerValue } from "./values.js";

import { AccessLog, members, type Access, type Activity } from "./access.js";
interface FieldInfo {
  key: string;
  name: string;
  type: string;
}
export type MemoryShape =
  | {
      kind: "record";
      fields: readonly FieldInfo[];
      size: number;
      fieldCount: number;
    }
  | {
      kind: "array";
      bounds: readonly (readonly [string, string])[];
      element: string;
      size: number;
    };
export interface MemoryCell {
  readonly binding?: { readonly argument?: string; readonly initial: string };
  readonly resultSlot?: true;
  readonly shadowsGlobal?: true;
  readonly shape?: MemoryShape;
  readonly access?: Access;
  readonly parent?: number;
  readonly member?: string;
  readonly name: string;
  readonly type: string;
  readonly value: string;
  readonly state: "value" | "unset" | "released" | "unavailable";
  readonly byReference: boolean;
}
export interface DebugFrame {
  readonly kind: "function" | "procedure" | "main" | "global";
  readonly site?: SourceSpan;
  /** Number of earlier, still active calls to this same routine. */
  readonly recursion?: number;
  readonly id: number;
  readonly name: string;
  readonly cells: readonly MemoryCell[];
}
export interface DebugSnapshot {
  readonly prompt?:
    | { kind: "assign"; target: string }
    | { kind: "if" | "loop" | "write" | "return" };
  readonly heap?: HeapSnapshot;
  readonly executed?: SourceSpan;
  readonly explanation?: Explanation;
  readonly phase: "before" | "return" | "complete";
  readonly span: SourceSpan;
  /** Populated once, for setting breakpoints even in paths not visited yet. */
  readonly hasRoutines?: true;
  readonly stops?: readonly SourceSpan[];
  readonly frames: readonly DebugFrame[];
  readonly depth: number;
  readonly result?: string;
  readonly truncated: boolean;
}
export type DebugHook = (snapshot: DebugSnapshot) => Promise<void>;

interface Scope {
  parameters: Map<string, { span?: SourceSpan; initial?: string }>;
  resultKey?: string;
  kind: DebugFrame["kind"];
  site?: SourceSpan;
  recursion: number;
  visual: VisualTrace;
  access: AccessLog;
  id: number;
  name: string;
  scopeName: string;
  locals: ReadonlyMap<string, Location>;
}
function copySpan({ start, end }: SourceSpan): SourceSpan {
  return { start: { ...start }, end: { ...end } };
}
type Prompts = WeakMap<SourceSpan, NonNullable<DebugSnapshot["prompt"]>>;
function stopPoints(
  program: Program,
  prompts: Prompts,
  source: string,
  writeTargets: WeakMap<SourceSpan, string>,
) {
  const points: SourceSpan[] = [];
  function visit(body: readonly Statement[]) {
    for (const s of body) {
      points.push(copySpan(s.span));
      switch (s.kind) {
        case "AssignmentStatement": {
          const { start, end } = s.target.span;
          if (end.offset - start.offset <= 100)
            prompts.set(s.span, {
              kind: "assign",
              target: source.slice(start.offset, end.offset),
            });
          break;
        }
        case "ReturnStatement":
          if (s.value) prompts.set(s.span, { kind: "return" });
          break;
        case "WriteStatement":
          prompts.set(s.span, { kind: "write" });
          if (s.arguments[0]?.kind === "Identifier")
            writeTargets.set(s.span, s.arguments[0].normalizedName);
          break;
        case "IfStatement":
          prompts.set(s.span, { kind: "if" });
          s.branches.forEach((branch, i) => {
            if (i) {
              points.push(copySpan(branch.condition.span));
              prompts.set(branch.condition.span, { kind: "if" });
            }
            visit(branch.body);
          });
          visit(s.elseBranch ?? []);
          break;
        case "SelonStatement":
          for (const branch of s.cases) visit(branch.body);
          visit(s.elseBranch ?? []);
          break;
        case "RepeatStatement":
          prompts.set(s.condition.span, { kind: "loop" });
          points.push(copySpan(s.condition.span));
          visit(s.body);
          break;
        case "WhileStatement":
        case "ForStatement":
          prompts.set(s.span, { kind: "loop" });
          visit(s.body);
          break;
      }
    }
  }
  visit(program.main.body);
  for (const sub of program.subprograms) visit(sub.body);
  return points;
}

/** Only attached to an explicitly debugged interpreter. A suspended call owns
 * the live slots. The hook receives detached data, never a writable location. */
export class DebugRecorder {
  private readonly relations = new WeakMap<
    Location,
    { parent: Location; key: string }
  >();
  member(child: Location, parent: Location, key: string) {
    this.relations.set(child, { parent, key });
  }
  accessed(location: Location, mode: "read" | "write") {
    this.stack.at(-1)?.access.record(location, mode, this.relations);
  }
  private readonly stack: Scope[] = [];
  private readonly heap = new HeapTrace();
  memory(kind: "allocate" | "release", p: PointerValue, span: SourceSpan) {
    this.heap.change(kind, p, span, this.source);
  }
  private sequence = 0;
  private readonly writeTargets = new WeakMap<SourceSpan, string>();
  private readonly prompts: Prompts = new WeakMap();
  private hasRoutines = false;
  private stops: SourceSpan[] | undefined;
  constructor(
    private readonly symbols: SymbolTable,
    private readonly hook: DebugHook,
    private readonly source: string,
    private readonly school: boolean,
    private readonly files: Files,
  ) {}
  start(program: Program) {
    this.hasRoutines = program.subprograms.length > 0;
    this.stops = stopPoints(
      program,
      this.prompts,
      this.source,
      this.writeTargets,
    );
  }
  push(
    scope: { scopeName: string; locals: ReadonlyMap<string, Location> },
    declaration: MainAlgorithm | SubprogramDeclaration,
    expression?: CallExpression,
  ) {
    const parameters: Scope["parameters"] = new Map();
    if (declaration.kind !== "MainAlgorithm") {
      for (const group of declaration.parameters)
        for (const param of group.names) {
          const arg = this.stack.length
            ? expression?.arguments[parameters.size]
            : undefined;
          parameters.set(param.normalizedName, arg ? { span: arg.span } : {});
        }
    }
    this.stack.push({
      parameters,
      ...(declaration.kind === "FunctionDeclaration"
        ? { resultKey: declaration.name.normalizedName }
        : {}),
      ...scope,
      kind:
        declaration.kind === "MainAlgorithm"
          ? this.school
            ? "main"
            : "global"
          : declaration.kind === "FunctionDeclaration"
            ? "function"
            : "procedure",
      ...(expression && this.stack.length ? { site: expression.span } : {}),
      recursion: this.stack.filter((f) => f.scopeName === scope.scopeName)
        .length,
      access: new AccessLog(),
      visual: new VisualTrace(this.source, (v) => this.format(v)),
      name: declaration.name.name,
      id: ++this.sequence,
    });
  }
  async leave(span: SourceSpan, value?: Value) {
    await this.capture(
      span,
      this.stack.length === 1 ? "complete" : "return",
      value,
    );
    this.stack.pop();
  }
  get visual() {
    return this.stack.at(-1)?.visual;
  }
  private format(
    v: Value | undefined,
    short: (s: string) => string = (s) => s,
  ): string {
    if (v === undefined) return "—";
    if (v === null) return "Nil";
    if (typeof v === "string") return JSON.stringify(short(v));
    if (typeof v === "boolean") return v ? "Vrai" : "Faux";
    if (typeof v !== "object") return short(String(v));
    if (v.kind === "file")
      return v.stream ? v.stream.mode + " · " + v.stream.cursor : "—";
    if (v.kind === "composite") return "{" + v.entries.size + "}";
    return "@" + this.heap.id(v);
  }
  async capture(
    span: SourceSpan,
    phase: DebugSnapshot["phase"] = "before",
    returned?: Value,
  ) {
    const walk = this.heap.begin(this.files);
    let missing = this.stack.length > 16;
    let remaining = 128;
    let remainingFields = 256;
    const scope = this.stack.at(-1);
    const accesses = scope?.access;
    if (scope) scope.access = new AccessLog();
    let truncated = this.stack.length > 16 || !!accesses?.truncated;
    const frames: DebugFrame[] = [];

    const short = (s: string, limit = 180) => {
      if (s.length <= limit) return s;
      truncated = true;
      return s.slice(0, limit) + "…";
    };
    const repr = (v: Value | undefined) => this.format(v, short);
    // Keep the active frame first. Expand only populated members and visit each
    // heap address once per frame, including when aliases form a cycle.
    for (const frame of this.stack.slice(-16).reverse()) {
      const visited = new Set<PointerValue>();
      const cells: MemoryCell[] = [];
      frames.push({
        id: frame.id,
        name: short(frame.name),
        kind: frame.kind,
        ...(frame.site ? { site: copySpan(frame.site) } : {}),
        ...(frame.recursion ? { recursion: frame.recursion } : {}),
        cells,
      });
      // Reserve room for later variables, even after a large array.
      let reserved = Math.min(remaining, frame.locals.size);
      const visit = async (
        name: string,
        type: AlgoType,
        v: Value | undefined,
        byReference = false,
        depth = 0,
        activity?: Activity,
        parent?: number,
        member?: string,
      ): Promise<void> => {
        if (remaining <= reserved || depth > 8) {
          if (!name.startsWith("@")) missing = true;
          truncated = true;
          return;
        }
        if (type.kind === "pointer" && !name.startsWith("@"))
          walk.root(frame.id, short(name), v, type.target);
        remaining--;
        const obj = v && typeof v === "object" ? v : undefined;
        const state =
          v === undefined
            ? "unset"
            : obj?.kind === "pointer" && !obj.location
              ? "released"
              : "value";
        const index = cells.length;
        let shape: MemoryShape | undefined;
        if (obj?.kind === "composite") {
          const size = obj.entries.size;
          if (obj.type.kind === "array" && obj.type.bounds) {
            shape = {
              kind: "array",
              bounds: obj.type.bounds.map(
                (d) => [String(d.lower), String(d.upper)] as const,
              ),
              element: short(typeName(obj.type.elementType)),
              size,
            };
          } else if (obj.type.kind === "record") {
            // Do not materialize unset fields in the interpreter just to display them.
            const fields: FieldInfo[] = [];
            for (const field of obj.type.fields.values()) {
              if (!remainingFields || fields.length === 64) {
                truncated = true;
                break;
              }
              remainingFields--;
              fields.push({
                key: short(field.normalizedName),
                name: short(field.name),
                type: short(typeName(field.type)),
              });
            }
            shape = {
              kind: "record",
              fields,
              fieldCount: obj.type.fields.size,
              size,
            };
          }
        }
        cells.push({
          ...(shape ? { shape } : {}),
          ...(activity ? { access: activity.access } : {}),
          ...(parent !== undefined && member !== undefined
            ? { parent, member }
            : {}),
          name: short(name),
          type: short(typeName(obj?.kind === "composite" ? obj.type : type)),
          value: repr(v),
          byReference,
          state,
        });
        if (obj?.kind === "pointer" && obj.location && !visited.has(obj)) {
          visited.add(obj);
          await visit(
            repr(obj) + "^",
            obj.location.type,
            await obj.location.read(span),
            false,
            depth + 1,
            accesses?.get(obj.location),
          );
        }
        if (obj?.kind === "composite") {
          for (const [key, entry] of members(
            obj.entries,
            obj.entries.size > remaining - reserved ||
              obj.type.kind === "record" ||
              obj.type.elementType.kind === "record"
              ? activity
              : undefined,
          )) {
            if (remaining <= reserved) {
              if (!name.startsWith("@")) missing = true;
              truncated = true;
              break;
            }
            if (obj.type.kind === "array") {
              await visit(
                name + "[" + key + "]",
                obj.type.elementType,
                entry,
                false,
                depth + 1,
                activity?.children.get(key),
                index,
                key.length <= 180 ? key : undefined,
              );
            } else {
              const field = obj.type.fields.get(key)!;
              await visit(
                name + "." + field.name,
                field.type,
                entry,
                false,
                depth + 1,
                activity?.children.get(key),
                index,
                short(key),
              );
            }
          }
        }
      };
      // Keep space for later operands, e.g. B[j] ← A[i] with a large A.
      const demand = (slot: Location) =>
        Math.min(8, (accesses?.get(slot)?.children.size ?? 0) * 2);
      let later = 0;
      if (accesses)
        for (const slot of frame.locals.values()) later += demand(slot);
      for (const [key, slot] of frame.locals) {
        if (!remaining) {
          missing = true;
          truncated = true;
          break;
        }
        reserved--;
        later -= demand(slot);
        const symbol = this.symbols.lookup(frame.scopeName, key);
        const name = symbol?.name ?? key;
        const root = cells.length;
        const annotate = () => {
          const cell = cells[root];
          if (!cell) return;
          const p = frame.parameters.get(key);
          if (p) p.initial ??= cell.value;
          const argument = p?.span
            ? short(
                this.source.slice(p.span.start.offset, p.span.end.offset),
                120,
              )
            : undefined;
          const global = this.stack[0];
          const shadows =
            global?.kind === "global" &&
            frame !== global &&
            global.locals.has(key);
          if (p || shadows || frame.resultKey === key)
            cells[root] = {
              ...cell,
              ...(p
                ? {
                    binding: {
                      initial: p.initial!,
                      ...(argument ? { argument } : {}),
                    },
                  }
                : {}),
              ...(shadows ? { shadowsGlobal: true } : {}),
              ...(frame.resultKey === key ? { resultSlot: true } : {}),
            };
        };
        let value: Value | undefined;
        try {
          value = await slot.read(span);
        } catch {
          missing = true;
          // A Var alias can temporarily refer to an index outside a resized value.
          // Looking at the frame must not turn that into a program error.
          remaining--;
          cells.push({
            name: short(name),
            type: short(typeName(slot.type)),
            value: "—",
            byReference: !!symbol?.byReference,
            state: "unavailable",
          });
          annotate();
          continue;
        }
        const extra = Math.min(
          later,
          Math.floor((remaining - reserved - 1) / 2),
        );
        reserved += extra;
        await visit(
          name,
          slot.type,
          value,
          !!symbol?.byReference,
          0,
          accesses?.get(slot),
        );
        annotate();
        reserved -= extra;
      }
    }
    const result = returned === undefined ? undefined : repr(returned);
    const heap = await walk.finish(
      span,
      repr,
      missing,
      scope?.kind === "main" || scope?.kind === "global",
    );
    const executed = this.visual?.instruction;
    const explanation = this.visual?.checkpoint(span);
    let prompt = phase === "before" ? this.prompts.get(span) : undefined;
    if (prompt?.kind === "write" && scope) {
      const name = this.writeTargets.get(span);
      if (
        name &&
        this.symbols.lookup(scope.scopeName, name)?.type.kind === "file"
      )
        prompt = undefined;
    }
    await this.hook({
      ...(prompt ? { prompt: { ...prompt } } : {}),
      ...(heap ? { heap } : {}),
      ...(explanation ? { explanation } : executed ? { executed } : {}),
      phase,
      span: copySpan(span),
      frames,
      depth: this.stack.length,
      truncated,
      ...(this.stops && this.hasRoutines ? { hasRoutines: true } : {}),
      ...(this.stops ? { stops: this.stops } : {}),
      ...(result === undefined ? {} : { result }),
    });
    this.stops = undefined;
  }
}
