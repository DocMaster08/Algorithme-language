import type { DebugFrame } from "@algo/core";
import type { DebugPoint } from "../../execution/protocol.js";

export function routine(frame: DebugFrame) {
  return frame.kind === "function" || frame.kind === "procedure";
}
export function scopeOf(frame: DebugFrame) {
  const parameters = frame.cells.filter((c) => c.binding);
  const result = frame.cells.find((c) => c.resultSlot);
  const locals = frame.cells.filter(
    (c) =>
      !c.binding &&
      !c.resultSlot &&
      c.parent === undefined &&
      !c.name.startsWith("@"),
  );
  return { parameters, locals, result };
}
export function signature(frame: DebugFrame) {
  if (!routine(frame)) return frame.name;
  return (
    frame.name +
    "(" +
    scopeOf(frame)
      .parameters.map((c) => c.binding!.initial)
      .join(", ") +
    ")"
  );
}

// Frames are ordered from the active routine out to its callers. In an
// expression like F(G(x)), G can leave and F enter at the very same depth.
export function callStep(point: DebugPoint, previous?: DebugPoint) {
  const top = point.frames[0];
  const leaving = previous?.phase === "return" ? previous.frames[0] : undefined;
  const receiver = leaving ? previous?.frames[1] : undefined;
  const entering =
    top && routine(top) && !point.explanation && !point.executedLine
      ? top
      : undefined;
  const returning =
    top && routine(top) && point.phase !== "before" ? top : undefined;
  return {
    entering,
    returning,
    leaving,
    receiver,
    returned: leaving ? previous?.result : undefined,
  };
}
