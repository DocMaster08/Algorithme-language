import type { DebugPoint } from "../../execution/protocol.js";

export function instructionLine(point: DebugPoint) {
  return (
    point.explainedLine ??
    point.executedLine ??
    point.frames[0]?.site?.start.line
  );
}

export type Moment = DebugPoint & { outputEnd: number };
export const MAX_POINTS = 2500;
const MAX_SIZE = 8_000_000;

/** The live worker is always at the newest point. Moving through the recorded
 * prefix only moves a cursor, including after completion or a runtime error. */
export class Timeline {
  readonly moments: Moment[] = [];
  readonly breakpoints = new Set<number>();
  readonly executable = new Set<number>();
  index = -1;
  private size = 0;
  get current() {
    return this.moments[this.index];
  }
  // The interpreter suspends before the next statement. Display the one
  // responsible for the visible state, keeping the stop line for breakpoints.
  get displayLine() {
    const p = this.current;
    return p ? (instructionLine(p) ?? p.line) : undefined;
  }
  get latest() {
    return this.index === this.moments.length - 1;
  }
  get atBreakpoint() {
    const m = this.current;
    return m?.phase === "before" && this.breakpoints.has(m.line);
  }
  add(point: DebugPoint, outputEnd: number) {
    if (this.index < 0)
      for (const line of point.lines ?? []) this.executable.add(line);
    const cost = JSON.stringify(point).length;
    if (this.moments.length >= MAX_POINTS || this.size + cost > MAX_SIZE)
      return false;
    this.size += cost;
    this.moments.push({ ...point, outputEnd });
    this.index = this.moments.length - 1;
    return true;
  }
  seek(index: number) {
    if (Number.isInteger(index) && index >= 0 && index < this.moments.length)
      this.index = index;
  }
  toggle(line: number) {
    if (!this.executable.has(line)) return;
    if (this.breakpoints.has(line)) this.breakpoints.delete(line);
    else this.breakpoints.add(line);
  }
  previousFrame(id: number) {
    return this.moments[this.index - 1]?.frames.find((f) => f.id === id);
  }
}
