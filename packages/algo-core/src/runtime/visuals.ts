import type { Expression } from "../frontend/ast.js";
import type { SourceSpan } from "../frontend/token.js";
import type { Location, Value } from "./values.js";

export interface Transfer {
  target: string;
  before: string;
  after: string;
}
interface LoopContext {
  name: string;
  iteration: number;
}
export type Operation =
  | { kind: "repeat" }
  | {
      kind: "while" | "until";
      condition: string;
      answer: boolean;
      iteration: number;
      enter: boolean;
    }
  | {
      kind: "for";
      variable: string;
      first: string;
      last: string;
      step: string;
      descending: boolean;
      value: string | null;
      iteration: number;
      enter: boolean;
    }
  | { kind: "assign"; expression: string; change: Transfer }
  | { kind: "read"; changes: Transfer[] }
  | { kind: "write"; values: string[]; output: string }
  | {
      kind: "if";
      condition: string;
      answer: boolean;
      otherwise: "elseif" | "else" | "end";
    }
  | {
      kind: "select";
      expression: string;
      value: string;
      checks: number;
      match: string | null;
      hasElse: boolean;
    }
  | { kind: "return"; value: string };

export interface Calculation {
  expression: string;
  substitution?: string;
  result: string;
  skipped?: string;
}
export interface Explanation {
  parents: LoopContext[];
  steps: Calculation[];
  span: SourceSpan;
  action: Operation;
  abbreviated: boolean;
}

// One recorder per call. A callee can pause many times while its caller
// is still evaluating the right side of an assignment.
export class VisualTrace {
  private active: LoopContext[] = [];
  private parents: LoopContext[] = [];
  popLoop() {
    this.active.pop();
  }

  beginRepeat() {
    this.action = { kind: "repeat" };
    this.active.push({ name: "Répéter", iteration: 1 });
  }
  testLoop(
    condition: Expression,
    answer: boolean,
    completed: number,
    kind: "while" | "until",
  ) {
    const enter = kind === "while" ? answer : !answer;
    const iteration = enter ? completed + 1 : completed;
    this.action = {
      kind,
      condition: this.text(condition),
      answer,
      enter,
      iteration,
    };
    if (enter)
      this.active.push({
        name: kind === "while" ? "TantQue" : "Répéter",
        iteration,
      });
  }
  counted(
    name: string,
    first: Value,
    last: Value,
    step: bigint,
    candidate: bigint,
    iteration: number,
    enter: boolean,
  ) {
    const value =
      typeof first === "string"
        ? candidate < 0n ||
          candidate > 0x10ffffn ||
          (candidate >= 0xd800n && candidate <= 0xdfffn)
          ? null
          : this.show(String.fromCodePoint(Number(candidate)))
        : this.show(candidate);
    const variable = this.short(name);
    this.action = {
      kind: "for",
      variable,
      first: this.show(first),
      last: this.show(last),
      step: this.show(step),
      descending: step < 0n,
      value,
      iteration,
      enter,
    };
    if (enter) this.active.push({ name: variable + " = " + value, iteration });
  }
  private steps: Calculation[] = [];
  private add(step: Calculation) {
    if (this.steps.length === 12) {
      this.abbreviated = true;
      this.steps.pop();
    }
    this.steps.push(step);
  }
  private operand(value: Value) {
    const shown = this.show(value);
    return (typeof value === "bigint" || typeof value === "number") && value < 0
      ? "(" + shown + ")"
      : shown;
  }
  binary(
    expr: Extract<Expression, { kind: "BinaryExpression" }>,
    left: Value,
    right: Value | undefined,
    result: Value,
  ) {
    const op = this.short(
      this.source
        .slice(expr.left.span.end.offset, expr.right.span.start.offset)
        .trim(),
    );
    this.add({
      expression: this.text(expr),
      substitution:
        this.operand(left) +
        " " +
        op +
        " " +
        (right === undefined ? "…" : this.operand(right)),
      result: this.show(result),
      ...(right === undefined ? { skipped: this.text(expr.right) } : {}),
    });
  }
  unary(
    expr: Extract<Expression, { kind: "UnaryExpression" }>,
    operand: Value,
    result: Value,
  ) {
    this.add({
      expression: this.text(expr),
      substitution:
        (expr.operator === "NON" ? "Non " : "−") + this.operand(operand),
      result: this.show(result),
    });
  }
  call(expr: Expression, value: Value) {
    this.add({ expression: this.text(expr), result: this.show(value) });
  }
  private origin: SourceSpan | undefined;
  private action: Operation | undefined;
  private abbreviated = false;
  constructor(
    private readonly source: string,
    private readonly format: (v: Value | undefined) => string,
  ) {}
  private short(s: string) {
    if (s.length <= 120) return s;
    this.abbreviated = true;
    return s.slice(0, 119) + "…";
  }
  text(e: { span: SourceSpan }) {
    return this.short(
      this.source.slice(e.span.start.offset, e.span.end.offset),
    );
  }
  show(value: Value | undefined) {
    if (typeof value === "string" && value.length > 120)
      return this.short(JSON.stringify(value.slice(0, 120)));
    return this.short(this.format(value));
  }
  async previous(location: Location, span: SourceSpan) {
    // A write can be legal even when the old value is unreadable.
    try {
      return this.show(await location.read(span));
    } catch {
      return "—";
    }
  }
  assign(target: Expression, expr: Expression, before: string, value: Value) {
    this.action = {
      kind: "assign",
      expression: this.text(expr),
      change: { target: this.text(target), before, after: this.show(value) },
    };
  }
  input(target: Expression, before: string, item: Value) {
    if (this.action?.kind !== "read")
      this.action = { kind: "read", changes: [] };
    if (this.action.changes.length < 12)
      this.action.changes.push({
        target: this.text(target),
        before,
        after: this.show(item),
      });
    else this.abbreviated = true;
  }
  output(parts: string[], line: string) {
    if (parts.length > 12) this.abbreviated = true;
    this.action = {
      kind: "write",
      values: parts.slice(0, 12).map((p) => this.short(p)),
      output: this.short(line),
    };
  }

  branch(
    expr: Expression,
    answer: boolean,
    otherwise: "elseif" | "else" | "end",
  ) {
    this.action = { kind: "if", condition: this.text(expr), answer, otherwise };
  }
  select(
    expr: Expression,
    value: Value,
    matched: { span: SourceSpan } | undefined,
    checks: number,
    hasElse: boolean,
  ) {
    this.action = {
      kind: "select",
      expression: this.text(expr),
      value: this.show(value),
      checks,
      match: matched ? this.text(matched) : null,
      hasElse,
    };
  }
  returned(value: Value) {
    this.action = { kind: "return", value: this.show(value) };
  }
  get instruction() {
    return this.origin;
  }
  checkpoint(next: SourceSpan): Explanation | undefined {
    const previous =
      this.origin && this.action
        ? {
            span: this.origin,
            parents: this.parents,
            steps: this.steps,
            action: this.action,
            abbreviated: this.abbreviated,
          }
        : undefined;
    this.origin = { start: { ...next.start }, end: { ...next.end } };
    this.parents = this.active.slice(-5).map((l) => ({ ...l }));
    this.abbreviated = this.active.length > 5;
    this.steps = [];
    this.action = undefined;
    return previous;
  }
}
