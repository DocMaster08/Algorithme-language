import type { Files } from "./files.js";
import type { SourceSpan } from "../frontend/token.js";
import { typeName, type AlgoType } from "../semantics/types.js";
import { isComposite, type PointerValue, type Value } from "./values.js";

interface Link {
  name: string;
  to: number | null;
  released?: true;
}
export interface HeapRoot extends Link {
  frame: number;
  paths?: string[];
}
export interface HeapNode {
  id: number;
  type: string;
  data: { name: string; value: string }[];
  links: Link[];
}
interface HeapEvent {
  kind: "allocate" | "release";
  id: number;
  target: string;
}
export interface HeapSnapshot {
  roots: HeapRoot[];
  nodes: HeapNode[];
  event?: HeapEvent;
  live: number;
  partial: boolean;
  lost?: number[];
  lostCount?: number;
}

// Identities are shared with the ordinary memory inspector. Only the current
// walk holds handles. Neither old snapshots nor the registry keep cells alive.
export class HeapTrace {
  private ids = new WeakMap<PointerValue, number>();
  private serial = 0;
  private live = new Set<number>();
  private event?: HeapEvent;
  id(p: PointerValue) {
    let id = this.ids.get(p);
    if (!id) {
      id = ++this.serial;
      this.ids.set(p, id);
      if (p.location) this.live.add(id);
    }
    return id;
  }
  change(
    kind: HeapEvent["kind"],
    p: PointerValue,
    span: SourceSpan,
    source: string,
  ) {
    const id = this.id(p);
    if (kind === "release") this.live.delete(id);
    const end = Math.min(span.start.offset + 120, span.end.offset);
    this.event = {
      kind,
      id,
      target:
        source.slice(span.start.offset, end) +
        (end < span.end.offset ? "…" : ""),
    };
  }
  begin(files: Files) {
    const event = this.event;
    delete this.event;
    const snapshot: HeapSnapshot = {
      roots: [],
      nodes: [],
      live: this.live.size,
      partial: false,
      ...(event ? { event } : {}),
    };
    const pending = new Map<number, PointerValue>();
    const link = (name: string, v: Value | undefined): Link => {
      if (!v || typeof v !== "object" || v.kind !== "pointer")
        return { name, to: null };
      const to = this.id(v);
      if (!v.location) return { name, to, released: true };
      if (pending.size < 64) pending.set(to, v);
      else if (!pending.has(to)) snapshot.partial = true;
      return { name, to };
    };
    // Binary records retain pointer handles even after Fermer. Walk only
    // populated values and cap the work independently of file size.
    if (this.serial) {
      let remaining = 512;
      const saved = (name: string, v: Value, depth: number) => {
        if (--remaining < 0 || depth > 8 || name.length > 180) {
          snapshot.partial = true;
          return;
        }
        if (isComposite(v)) {
          for (const [key, child] of v.entries) {
            const field =
              v.type.kind === "record"
                ? v.type.fields.get(key)?.name
                : undefined;
            saved(
              name + (field ? "." + field : "[" + key + "]"),
              child,
              depth + 1,
            );
            if (remaining < 0) break;
          }
        } else if (v && typeof v === "object" && v.kind === "pointer") {
          if (snapshot.roots.length >= 64) snapshot.partial = true;
          else snapshot.roots.push({ ...link(name, v), frame: 0 });
        }
      };
      for (const [path, data] of files.contents()) {
        if (--remaining < 0) {
          snapshot.partial = true;
          break;
        }
        for (const [i, v] of data.records.entries()) {
          saved(JSON.stringify(path) + "[" + i + "]", v, 0);
          if (remaining < 0) break;
        }
      }
    }
    return {
      root: (
        frame: number,
        name: string,
        v: Value | undefined,
        target: AlgoType,
      ) => {
        if (snapshot.roots.length >= 64) {
          snapshot.partial = true;
          return;
        }
        const paths: string[] = [];
        if (target.kind === "record")
          for (const f of target.fields.values()) {
            if (
              f.type.kind === "pointer" &&
              f.type.target.kind === "record" &&
              f.type.target.declarationId === target.declarationId
            ) {
              if (paths.length === 8) {
                snapshot.partial = true;
                break;
              }
              if (f.name.length > 120) {
                snapshot.partial = true;
                continue;
              }
              paths.push(f.name);
            }
          }
        snapshot.roots.push({
          ...link(name, v),
          frame,
          ...(paths.length ? { paths } : {}),
        });
      },
      finish: async (
        span: SourceSpan,
        format: (value: Value | undefined) => string,
        missing: boolean,
        settled: boolean,
      ) => {
        if (!snapshot.roots.length && !snapshot.live && !event) return;
        snapshot.partial ||= missing;
        // Map iteration includes newly discovered addresses, once each. This
        // keeps cycles finite and avoids recursion along the list itself.
        let budget = 192;
        for (const [id, p] of pending) {
          const slot = p.location!;
          const value = await slot.read(span);
          const type = isComposite(value) ? value.type : slot.type;
          const node: HeapNode = {
            id,
            type: typeName(type).slice(0, 120),
            data: [],
            links: [],
          };
          snapshot.nodes.push(node);
          const visit = (
            name: string,
            t: AlgoType,
            v: Value | undefined,
            depth: number,
          ) => {
            if (--budget < 0 || depth > 8 || name.length > 180) {
              snapshot.partial = true;
              return;
            }
            if (t.kind === "pointer") node.links.push(link(name, v));
            else if (t.kind === "record") {
              for (const [key, field] of t.fields) {
                visit(
                  (name ? name + "." : "") + field.name,
                  field.type,
                  isComposite(v) ? v.entries.get(key) : undefined,
                  depth + 1,
                );
                if (budget < 0) break;
              }
            } else if (t.kind === "array" && isComposite(v)) {
              for (const [key, item] of v.entries) {
                visit(name + "[" + key + "]", t.elementType, item, depth + 1);
                if (budget < 0) break;
              }
            } else node.data.push({ name, value: format(v) });
          };
          visit("", type, value, 0);
        }
        // Only diagnose a lost address between main-program instructions.
        // Nested expressions can hold temporaries outside the visible frames.
        if (settled && !snapshot.partial) {
          const lost = [...this.live].filter((id) => !pending.has(id));
          if (lost.length) {
            snapshot.lost = lost.slice(0, 8);
            snapshot.lostCount = lost.length;
          }
        }
        snapshot.live = this.live.size;
        return snapshot;
      },
    };
  }
}
