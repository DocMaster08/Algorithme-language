import type { Location, Value } from "./values.js";

export type Access = "read" | "write" | "both";
export interface Activity {
  access: Access;
  children: Map<string, Activity>;
}
type Relation = { parent: Location; key: string };
// Entries can have a new Location on every evaluation. Follow actual Var
// aliases back to their owners and merge accesses by resolved index or field.
export class AccessLog {
  private readonly entries = new Map<Location, Activity>();
  private count = 0;
  truncated = false;
  record(
    location: Location,
    mode: "read" | "write",
    relations: WeakMap<Location, Relation>,
  ) {
    if (
      !relations.has(location) &&
      location.type.kind !== "array" &&
      location.type.kind !== "record"
    )
      return;
    if (this.count++ >= 128) {
      this.truncated = true;
      return;
    }
    const keys: string[] = [];
    let slot = location;
    while (true) {
      let node = this.mark(this.entries, slot, mode);
      for (let i = keys.length - 1; i >= 0; i--)
        node = this.mark(node.children, keys[i]!, mode);
      const link = relations.get(slot);
      if (!link) return;
      if (keys.length >= 8) {
        this.truncated = true;
        return;
      }
      keys.push(link.key);
      slot = link.parent;
    }
  }
  private mark<K>(items: Map<K, Activity>, key: K, mode: Access): Activity {
    const existing = items.get(key);
    if (existing) {
      if (existing.access !== mode) existing.access = "both";
      return existing;
    }
    const next = { access: mode, children: new Map<string, Activity>() };
    items.set(key, next);
    return next;
  }
  get(slot: Location) {
    return this.entries.get(slot);
  }
}
// An access at the end of a large, sparse array must still be visible
// when the recorder has room for only the first few populated elements.
export function* members(entries: Map<string, Value>, activity?: Activity) {
  if (!activity?.children.size) {
    yield* entries;
    return;
  }
  for (const key of activity.children.keys()) {
    const item = entries.get(key);
    if (item !== undefined) yield [key, item] as const;
  }
  for (const pair of entries) if (!activity.children.has(pair[0])) yield pair;
}
