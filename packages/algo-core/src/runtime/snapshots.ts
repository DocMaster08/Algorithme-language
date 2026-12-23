import type { ExecutionObserver } from "./observer.js";
import type { SourceSpan } from "../frontend/token.js";
import { RuntimeError } from "../diagnostics/runtime-error.js";
import type { AlgoType } from "../semantics/types.js";
import type { Files } from "./files.js";
import type { Snapshot } from "./routines.js";
import { listLayout, MAX_SAMPLE_CELLS } from "./sample-types.js";
import { formatOutput } from "./io.js";
import { isComposite, type Value, type PointerValue } from "./values.js";

// Freeze values before invoking the routine. Aliases, including cycles made by
// the learner, are shown as references instead of recursively expanding forever.
export function snapshotter(span: SourceSpan) {
  let observer: ExecutionObserver | undefined;
  let remaining = 100000;
  const ids = new Map<PointerValue, number>();
  const tooLarge = () => {
    throw new RuntimeError("Routine results exceed the display limit.", span);
  };
  // A search function can return a cursor inside an argument. Remember
  // verified links so this does not relax the nil check on Var heads.
  const predecessors = new Map<PointerValue, PointerValue>();
  function start(returned = false) {
    const chain: number[] = [];
    const entries: Snapshot["entries"] = [];
    const visited = new Map<PointerValue, string>();
    function add(index: string, value: string) {
      remaining -= index.length + value.length;
      if (remaining < 0 || entries.length >= MAX_SAMPLE_CELLS + 2) tooLarge();
      entries.push({ index, value });
    }
    async function visit(
      v: Value | undefined,
      t: AlgoType,
      key = "",
      depth = 0,
    ): Promise<void> {
      if (depth > 64) tooLarge();
      if (v === undefined) {
        add(key, t.kind === "pointer" ? "nil" : "uninitialized");
        return;
      }
      if (v === null) {
        add(key, "nil");
        return;
      }
      if (typeof v !== "object") {
        add(key, formatOutput(v, span));
        return;
      }
      if (v.kind === "file") {
        const stream = v.stream;
        add(
          key,
          stream
            ? stream.mode +
                (stream.mode.startsWith("r")
                  ? " · position " + stream.cursor
                  : "")
            : "closed",
        );
        return;
      }
      if (v.kind === "pointer" && t.kind === "pointer") {
        const list = listLayout(t);
        let current: Value | undefined = v;
        let predecessor: PointerValue | null = null;
        let i = 0;
        while (
          current &&
          typeof current === "object" &&
          current.kind === "pointer"
        ) {
          const path = list ? key + "#" + ++i : key;
          const previous = visited.get(current);
          if (previous !== undefined) {
            add(path, "↩ " + (previous || "root"));
            return;
          }
          visited.set(current, path);
          if (!current.location) {
            add(path, "released");
            return;
          }
          observer?.resultSlot?.(current.location);
          const item = await current.location.read(span);
          if (!list || !isComposite(item)) {
            await visit(item, t.target, path + "^", depth + 1);
            return;
          }
          // The forward values alone cannot distinguish a valid deletion
          // from a dangling back link, especially with repeated payloads.
          if (list.previous) {
            const back = item.entries.get(list.previous.normalizedName) ?? null;
            const cursor =
              returned && i === 1 && predecessors.get(current) === back;
            if (!cursor && back !== predecessor) {
              const field = path + "." + list.previous.name;
              const expected = predecessor ? key + "#" + (i - 1) : "nil";
              const message =
                "Broken previous link at " +
                field +
                ". Expected " +
                expected +
                ".";
              throw new RuntimeError(message, span, {
                en: message,
                fr:
                  "Lien précédent incorrect en " +
                  field +
                  ". Valeur attendue : " +
                  expected +
                  ".",
              });
            }
            if (predecessor) predecessors.set(current, predecessor);
          }
          predecessor = current;
          if (depth === 0 && list.single?.type.kind === "primitive") {
            if (!ids.has(current)) ids.set(current, ids.size + 1);
            chain.push(ids.get(current)!);
          }
          if (list.single)
            await visit(
              item.entries.get(list.single.normalizedName),
              list.single.type,
              path,
              depth + 1,
            );
          else await visit(item, list.record, path, depth + 1);
          current = item.entries.get(list.link.normalizedName);
        }
        add(key + "end", "nil");
        return;
      }
      if (isComposite(v) && t.kind === "record") {
        for (const f of t.fields.values())
          await visit(
            v.entries.get(f.normalizedName),
            f.type,
            key + "." + f.name,
            depth + 1,
          );
      } else if (isComposite(v) && t.kind === "array") {
        if (!t.bounds && v.type.kind === "array")
          add(key + ".length", String(v.type.bounds?.[0]?.upper ?? 0));
        for (const [index, item] of v.entries)
          await visit(
            item,
            t.elementType,
            key ? key + "[" + index + "]" : index,
            depth + 1,
          );
      }
    }
    return { entries, add, visit, chain };
  }
  async function value(
    v: Value,
    t: AlgoType,
    returned = false,
  ): Promise<Snapshot> {
    const view = start(returned);
    await view.visit(v, t);
    const list = t.kind === "pointer" && listLayout(t);
    if (list && list.single?.type.kind === "primitive")
      return {
        entries: view.entries,
        chain: view.chain,
        ...(list.previous ? { doublyLinked: true as const } : {}),
      };
    return { entries: view.entries };
  }
  async function files(fs: Files) {
    const result = new Map<string, Snapshot>();
    for (const [name, data] of fs.contents()) {
      const view = start();
      if (data.type.elementType) {
        for (const [index, record] of data.records.entries())
          await view.visit(record, data.type.elementType, String(index));
      } else view.add("", data.text);
      result.set(name, { entries: view.entries });
    }
    return result;
  }
  return {
    value,
    files,
    observe(next: ExecutionObserver) {
      observer = next;
    },
  };
}
