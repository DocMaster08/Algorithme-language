import type {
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
  readonly id: number;
  readonly name: string;
  readonly cells: readonly MemoryCell[];
}
export interface DebugSnapshot {
  readonly explanation?: Explanation;
  readonly phase: "before" | "return" | "complete";
  readonly span: SourceSpan;
  /** Populated once, for setting breakpoints even in paths not visited yet. */
  readonly stops?: readonly SourceSpan[];
  readonly frames: readonly DebugFrame[];
  readonly depth: number;
  readonly result?: string;
  readonly truncated: boolean;
}
export type DebugHook = (snapshot: DebugSnapshot) => Promise<void>;

interface Scope {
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
function stopPoints(program: Program) {
  const points: SourceSpan[] = [];
  function visit(body: readonly Statement[]) {
    for (const s of body) {
      points.push(copySpan(s.span));
      switch (s.kind) {
        case "IfStatement":
          s.branches.forEach((branch, i) => {
            if (i) points.push(copySpan(branch.condition.span));
            visit(branch.body);
          });
          visit(s.elseBranch ?? []);
          break;
        case "SelonStatement":
          for (const branch of s.cases) visit(branch.body);
          visit(s.elseBranch ?? []);
          break;
        case "RepeatStatement":
          points.push(copySpan(s.condition.span));
          visit(s.body);
          break;
        case "WhileStatement":
        case "ForStatement":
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
  private readonly addresses = new WeakMap<PointerValue, number>();
  private address = 0;
  private sequence = 0;
  private stops: SourceSpan[] | undefined;
  constructor(
    private readonly symbols: SymbolTable,
    private readonly hook: DebugHook,
    private readonly source: string,
  ) {}
  start(program: Program) {
    this.stops = stopPoints(program);
  }
  push(
    scope: { scopeName: string; locals: ReadonlyMap<string, Location> },
    declaration: MainAlgorithm | SubprogramDeclaration,
  ) {
    this.stack.push({
      ...scope,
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
    if (!this.addresses.has(v)) this.addresses.set(v, ++this.address);
    return "@" + this.addresses.get(v);
  }
  async capture(
    span: SourceSpan,
    phase: DebugSnapshot["phase"] = "before",
    returned?: Value,
  ) {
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
      frames.push({ id: frame.id, name: short(frame.name), cells });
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
          truncated = true;
          return;
        }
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
          truncated = true;
          break;
        }
        reserved--;
        later -= demand(slot);
        const symbol = this.symbols.lookup(frame.scopeName, key);
        const name = symbol?.name ?? key;
        let value: Value | undefined;
        try {
          value = await slot.read(span);
        } catch {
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
        reserved -= extra;
      }
    }
    const result = returned === undefined ? undefined : repr(returned);
    const explanation = this.visual?.checkpoint(span);
    await this.hook({
      ...(explanation ? { explanation } : {}),
      phase,
      span: copySpan(span),
      frames,
      depth: this.stack.length,
      truncated,
      ...(this.stops ? { stops: this.stops } : {}),
      ...(result === undefined ? {} : { result }),
    });
    this.stops = undefined;
  }
}
