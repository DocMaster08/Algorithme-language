import type { DebugFrame, MemoryCell, MemoryShape } from "@algo/core";

export interface Structure {
  root: MemoryCell;
  shape: MemoryShape;
  entries: Map<string, MemoryCell>;
  previous?: Structure;
}

function collect(frame: DebugFrame) {
  const items = new Map<number, Structure>();
  frame.cells.forEach((cell, i) => {
    if (cell.shape)
      items.set(i, { root: cell, shape: cell.shape, entries: new Map() });
    if (cell.parent !== undefined && cell.member !== undefined)
      items.get(cell.parent)?.entries.set(cell.member, cell);
  });
  return [...items.values()];
}

export function structures(frame: DebugFrame, before?: DebugFrame) {
  const items = collect(frame);
  if (before && frame.id === before.id) {
    const old = new Map(collect(before).map((s) => [s.root.name, s]));
    for (const s of items) {
      const previous = old.get(s.root.name);
      if (previous) s.previous = previous;
    }
  }
  return items;
}

// A missing key in a partial snapshot is unknown, never proof of an empty slot.
function valueAt(s: Structure, key: string) {
  const cell = s.entries.get(key);
  if (cell) return cell.value;
  return s.shape.size > s.entries.size ? "?" : "—";
}

export function slot(s: Structure, key: string) {
  const cell = s.entries.get(key);
  const value = valueAt(s, key);
  const old = s.previous ? valueAt(s.previous, key) : undefined;
  const changed =
    old !== undefined && old !== value && value !== "?" && old !== "?";
  return { key, cell, value, old, changed, access: cell?.access };
}

export function focusKey(s: Structure) {
  let read: string | undefined, changed: string | undefined;
  for (const [key, cell] of s.entries) {
    if (cell.access === "write" || cell.access === "both") return key;
    if (cell.access === "read") read ??= key;
    if (slot(s, key).changed) changed ??= key;
  }
  return read ?? changed;
}

export function follow(items: Structure[], pin?: string) {
  const pinned = items.find((s) => s.root.name === pin);
  if (pinned) return pinned;
  // Prefer destinations over sources in a copy or swap.
  const inner = items.slice().reverse();
  return (
    inner.find((s) => s.root.access === "write" || s.root.access === "both") ??
    inner.find((s) => s.root.access === "read") ??
    items[0]
  );
}

// Work only on the visible window. Even very large sparse declarations
// use at most one page of cells. Indices stay exact beyond safe integers.
export function axis(
  bounds: readonly [string, string],
  limit: number,
  focus?: string,
  page?: bigint,
) {
  const low = BigInt(bounds[0]),
    high = BigInt(bounds[1]);
  const width = BigInt(limit);
  const count = high - low + 1n;
  const pages = count <= 0n ? 0n : (count + width - 1n) / width;
  const at = page ?? (focus === undefined ? 0n : (BigInt(focus) - low) / width);
  const current = at < 0n || at >= pages ? 0n : at;
  const values: string[] = [];
  for (let i = low + current * width; i <= high && values.length < limit; i++)
    values.push(i.toString());
  return { values, current, pages };
}

export function vector(s: Structure, page?: bigint) {
  if (s.shape.kind !== "array" || s.shape.bounds.length !== 1) return;
  const indices = axis(s.shape.bounds[0]!, 12, focusKey(s), page);
  return { indices, cells: indices.values.map((key) => slot(s, key)) };
}

export function matrix(s: Structure, rowPage?: bigint, columnPage?: bigint) {
  if (s.shape.kind !== "array" || s.shape.bounds.length !== 2) return;
  const [ri, ci] = focusKey(s)?.split(",") ?? [];
  const rows = axis(s.shape.bounds[0]!, 6, ri, rowPage);
  const columns = axis(s.shape.bounds[1]!, 8, ci, columnPage);
  return {
    rows,
    columns,
    cells: rows.values.map((row) =>
      columns.values.map((col) => slot(s, row + "," + col)),
    ),
  };
}

export function fields(s: Structure) {
  if (s.shape.kind !== "record") return [];
  return s.shape.fields.map((f) => ({ ...f, item: slot(s, f.key) }));
}
