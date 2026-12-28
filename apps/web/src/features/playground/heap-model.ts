import type { HeapNode, HeapRoot, HeapSnapshot } from "@algo/core";
import { t } from "../learn/journal.js";

export type ChainView = {
  key: string;
  label: string;
  kind: "list" | "stack" | "queue";
  root: HeapRoot;
  field: string;
};
export type View = { key: string; label: string; kind: "memory" } | ChainView;
export function views(heap: HeapSnapshot): View[] {
  const memory: View = {
    kind: "memory",
    key: "@memory",
    label: t("Pointers", "Pointeurs"),
  };
  const chains: ChainView[] = [];
  // Prefer the outer program's head while a helper allocates a temporary.
  const roots = [...heap.roots].sort((a, b) => a.frame - b.frame);
  for (const root of roots) {
    for (const field of root.paths ?? []) {
      const label =
        root.name +
        (roots.some((r) => r !== root && r.name === root.name)
          ? " #" + root.frame
          : "") +
        (root.paths!.length > 1 ? "." + field : "");
      chains.push({
        key: JSON.stringify([root.frame, root.name, field]),
        label: t("List", "Liste") + " · " + label,
        kind: "list",
        root,
        field,
      });
    }
  }
  const stacks = chains.map((c): ChainView => ({
    ...c,
    kind: "stack",
    key: "stack" + c.key,
    label: t("Stack", "Pile") + c.label.slice(c.label.indexOf(" · ")),
  }));
  const queues = chains.map((c): ChainView => ({
    ...c,
    kind: "queue",
    key: "queue" + c.key,
    label: t("Queue", "File") + c.label.slice(c.label.indexOf(" · ")),
  }));
  const front = queues.find((c) => {
    const parts = c.root.name.split(".");
    const name = parts.pop()!;
    return (
      /^(t[eê]te|front|head|premier)$/i.test(name) &&
      roots.some(
        (r) =>
          r.frame === c.root.frame &&
          r.name.split(".").slice(0, -1).join(".") === parts.join(".") &&
          /^(queue|rear|tail|dernier)$/i.test(r.name.split(".").at(-1)!),
      )
    );
  });
  const preferred =
    front ??
    stacks.find((c) =>
      /^(sommet|pile|top|stack)$/i.test(c.root.name.split(".").at(-1)!),
    );
  const all = [...chains, ...stacks, ...queues, memory];
  return preferred ? [preferred, ...all.filter((v) => v !== preferred)] : all;
}

export interface Chain {
  nodes: HeapNode[];
  end: "nil" | "cycle" | "released" | "partial";
  target: number | null;
}
export function followChain(
  heap: HeapSnapshot,
  root: HeapRoot,
  field: string,
): Chain {
  const byId = new Map(heap.nodes.map((n) => [n.id, n]));
  const nodes: HeapNode[] = [];
  const seen = new Set<number>();
  let edge: HeapNode["links"][number] = root;
  while (edge.to !== null) {
    const target = edge.to;
    if (edge.released) return { nodes, end: "released", target };
    if (seen.has(target)) return { nodes, end: "cycle", target };
    const node = byId.get(target);
    if (!node) return { nodes, end: "partial", target };
    seen.add(target);
    nodes.push(node);
    const next = node.links.find((l) => l.name === field);
    if (!next) return { nodes, end: "partial", target: null };
    edge = next;
  }
  return { nodes, end: "nil", target: null };
}
export function address(id: number | null) {
  return id === null ? "Nil" : "@" + id;
}

export function aliases(heap: HeapSnapshot, id: number | null) {
  return heap.roots.filter((r) => r.to === id);
}
export function changed(node: HeapNode, before?: HeapSnapshot) {
  const old = before?.nodes.find((n) => n.id === node.id);
  return !old || JSON.stringify(old) !== JSON.stringify(node);
}
export function moved(r: HeapRoot, before?: HeapSnapshot) {
  const old = before?.roots.find(
    (v) => v.name === r.name && v.frame === r.frame,
  );
  return old !== undefined && (old.to !== r.to || old.released !== r.released);
}

// A new address alone does not imply a push. Compare entire chains by
// identity, so equal payloads, aliases, or writes inside a node are harmless.
export function operation(
  view: ChainView,
  chain: Chain,
  before?: HeapSnapshot,
) {
  if (view.kind === "list" || !before || chain.end !== "nil") return;
  const root = before.roots.find(
    (r) => r.frame === view.root.frame && r.name === view.root.name,
  );
  if (!root) return;
  const old = followChain(before, root, view.field);
  if (old.end !== "nil") return;
  const a = old.nodes,
    b = chain.nodes;
  const match = (x: HeapNode[], y: HeapNode[]) =>
    x.length === y.length && x.every((n, i) => n.id === y[i]?.id);
  if (view.kind === "queue") {
    if (b.length === a.length + 1 && match(a, b.slice(0, -1)))
      return { kind: "enqueue", node: b[b.length - 1]! } as const;
    if (a.length === b.length + 1 && match(a.slice(1), b))
      return { kind: "dequeue", node: a[0]! } as const;
    return;
  }
  if (match(a, b.slice(1)) && b.length === a.length + 1)
    return { kind: "push", node: b[0]! } as const;
  if (match(a.slice(1), b) && a.length === b.length + 1)
    return { kind: "pop", node: a[0]! } as const;
}

export function notices(heap: HeapSnapshot) {
  const messages: string[] = [];
  if (heap.lost?.length) {
    const ids =
      heap.lost.map(address).join(", ") +
      (heap.lostCount! > heap.lost.length ? " …" : "");
    messages.push(
      t("Unreachable", "Inaccessible") +
        " · " +
        ids +
        t(
          ". No pointer can reach this storage. Go back and release it before dropping the last link.",
          ". Aucun pointeur ne mène à cette mémoire. Reviens en arrière et libère-la avant de perdre le dernier lien.",
        ),
    );
  }
  const stale = [
    ...heap.roots
      .filter((r) => r.released)
      .map((r) => r.name + " → " + address(r.to)),
    ...heap.nodes.flatMap((n) =>
      n.links
        .filter((l) => l.released)
        .map((l) => address(n.id) + "^." + l.name + " → " + address(l.to)),
    ),
  ];
  if (stale.length)
    messages.push(
      t("Dangling pointer", "Pointeur invalide") +
        " · " +
        stale.slice(0, 3).join(", ") +
        (stale.length > 3 ? " …" : "") +
        t(
          ". This address was released. Assign Nil before reusing the pointer.",
          ". Cette adresse a été libérée. Affecte Nil avant de réutiliser le pointeur.",
        ),
    );
  if (heap.partial)
    messages.push(
      t(
        "Partial memory view. Reachability was not checked.",
        "Vue mémoire partielle. Accessibilité des cellules non vérifiée.",
      ),
    );
  return messages;
}
