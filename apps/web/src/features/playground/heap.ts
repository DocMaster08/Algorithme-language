import type { HeapSnapshot, HeapNode, HeapRoot } from "@algo/core";
import type { DebugPoint } from "../../execution/protocol.js";
import { t } from "../learn/journal.js";
import {
  notices,
  operation,
  address,
  aliases,
  followChain,
  type ChainView,
  changed,
  moved,
  type View,
} from "./heap-model.js";
import "./heap.css";

function tag(text: string, style: string) {
  const el = document.createElement("span");
  el.className = style;
  el.textContent = text;
  return el;
}
export function drawHeap(
  body: HTMLElement,
  info: HTMLElement,
  detail: HTMLElement,
  point: DebugPoint,
  before: HeapSnapshot | undefined,
  view: View,
  reveal: () => void,
) {
  const heap = point.heap!;
  const focused = body.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).dataset.key
    : undefined;
  body.replaceChildren();
  detail.scrollTop = 0;
  const strip = tag("", "xh-strip");
  body.append(strip);
  const cards: HTMLButtonElement[] = [];
  const rootName = (r: HeapRoot) =>
    heap.roots.some((other) => other !== r && other.name === r.name)
      ? r.name + " #" + r.frame
      : r.name;
  function card(
    id: number | null,
    node?: HeapNode,
    extra = "",
    holder = strip,
  ) {
    const roots = aliases(heap, id);
    const released =
      roots.some((r) => r.released) ||
      (heap.event?.kind === "release" && heap.event.id === id);
    const addr = address(id);
    const button = document.createElement("button");
    button.className = "xh-card " + extra;
    button.dataset.key = addr;
    const refs = roots.map(rootName).join(", ");
    const cap = tag(refs ? refs + " ↓" : "", "xh-cap");
    const top = tag(addr, "xh-addr");
    const text = [refs ? refs + " → " + addr : addr];
    if (node) {
      text.push(node.type);
      const data = node.data.map(
        (d) => (d.name ? d.name + " = " : "") + d.value,
      );
      const links = [...node.links]
        .sort((a, b) =>
          view.kind === "memory"
            ? 0
            : Number(b.name === view.field) - Number(a.name === view.field),
        )
        .map(
          (l) =>
            (l.name || "^") +
            " → " +
            address(l.to) +
            (l.released ? t(" · released", " · libéré") : ""),
        );
      text.push(...data, ...links);
      const values = tag(node.data[0]?.value ?? node.type, "xh-value");
      if (node.data[0]?.name)
        values.prepend(tag(node.data[0].name + " = ", "xh-field"));
      if (data.length > 1)
        values.append(tag(" +" + (data.length - 1), "xh-more"));
      button.append(cap, top, values);
      if (links.length)
        button.append(
          tag(
            links[0]! + (links.length > 1 ? " +" + (links.length - 1) : ""),
            "xh-link",
          ),
        );
      const old = before?.nodes.find((n) => n.id === id);
      if (
        old &&
        node.links.some((l) =>
          old.links.some((prev) => prev.name === l.name && prev.to !== l.to),
        )
      )
        button.classList.add("xh-rewired");
      if (changed(node, before)) button.classList.add("xh-changed");
    } else {
      const state =
        id === null
          ? t("No address", "Sans adresse")
          : released
            ? t("Released", "Libéré")
            : t("Not shown", "Hors vue");
      button.append(cap, top, tag(state, "xh-value"));
      button.classList.add(released ? "xh-dead" : "xh-end");
      text.push(state);
    }
    if (roots.some((r) => moved(r, before))) button.classList.add("xh-moved");
    button.title = text.join(" · ");
    button.setAttribute("aria-label", button.title);
    const inspect = () => {
      for (const c of cards) {
        c.classList.toggle("xs-current", c === button);
        c.tabIndex = c === button ? 0 : -1;
      }
      detail.textContent = button.title;
      reveal();
    };
    button.onfocus = inspect;
    button.onclick = inspect;
    cards.push(button);
    holder.append(button);
  }
  function linked(lens: ChainView) {
    const chain = followChain(heap, lens.root, lens.field);
    const { nodes, end, target } = chain;
    const queue = lens.kind === "queue";
    const stack = lens.kind === "stack";
    const op = operation(lens, chain, before);
    const lane = tag("", stack ? "xh-pile" : "xh-lane");
    strip.append(lane);
    const arrow = () => lane.append(tag(stack ? "↓" : "→", "xh-arrow"));
    if (stack) lane.append(tag(t("Top ↓", "Sommet ↓"), "xh-start"));
    else {
      lane.append(
        tag(queue ? t("Front", "Tête") : rootName(lens.root), "xh-start"),
      );
      arrow();
    }
    for (const node of nodes) {
      card(node.id, node, op?.node === node ? "xh-added" : "", lane);
      if (!stack) arrow();
    }
    if (!stack || end !== "nil" || !nodes.length)
      lane.append(
        tag(
          end === "nil"
            ? "Nil"
            : end === "cycle"
              ? "↻ " + address(target)
              : end === "released"
                ? address(target) + t(" released", " libéré")
                : "…",
          "xh-tail " + (end === "released" ? "xh-alert" : ""),
        ),
      );
    if (queue) {
      info.title = info.textContent = "FIFO · " + nodes.length;
      if (end === "nil" && nodes.length)
        cards.at(-1)!.append(tag(t("Rear", "Dernier"), "xh-link"));
    }
    if (stack) info.title = info.textContent = "LIFO · " + nodes.length;

    if (op) {
      const add = op.kind === "push" || op.kind === "enqueue";
      const label = queue
        ? add
          ? t("Enqueue", "Enfiler")
          : t("Dequeue", "Défiler")
        : add
          ? t("Push", "Empiler")
          : t("Pop", "Dépiler");
      const action =
        label +
        " · " +
        address(op.node.id) +
        " · " +
        (op.node.data[0]?.value ?? op.node.type);
      info.title = action;
      strip.prepend(tag(action, "xh-event " + (add ? "xh-add" : "xh-remove")));
    }
    const rest = heap.nodes.filter((n) => !nodes.includes(n));
    if (rest.length) {
      strip.append(tag(t("Other cells", "Autres cellules"), "xh-other"));
      for (const node of rest) card(node.id, node);
    }
    const description =
      rootName(lens.root) +
      " → " +
      nodes.map((n) => address(n.id) + " → ").join("") +
      (end === "nil"
        ? "Nil"
        : end === "cycle"
          ? t("Cycle to ", "Cycle vers ") + address(target)
          : end === "released"
            ? t("Released ", "Libéré ") + address(target)
            : "…");
    return description;
  }
  function memory() {
    for (const n of heap.nodes) card(n.id, n);
    const missing = new Set(heap.roots.map((r) => r.to));
    for (const n of heap.nodes) missing.delete(n.id);
    if (heap.event?.kind === "release") missing.add(heap.event.id);
    for (const id of missing) card(id);
  }
  info.title = info.textContent =
    t("Allocated cells", "Cellules allouées") + " · " + heap.live;
  const route = view.kind === "memory" ? undefined : linked(view);
  if (!route) memory();
  const warnings = notices(heap);
  if (warnings.length) {
    info.title = warnings.join(" ");
    info.textContent =
      "⚠ " +
      (heap.partial
        ? t("Partial view", "Vue partielle")
        : t("Check memory", "Vérifie la mémoire"));
    info.classList.add("xh-alert");
  }
  if (heap.lost)
    strip.append(
      tag(
        t("Unreachable", "Inaccessible") +
          " · " +
          heap.lost.map(address).join(", "),
        "xh-event xh-remove",
      ),
    );
  const active =
    cards.find((c) => c.dataset.key === focused) ??
    cards.find(
      (c) => c.dataset.key === address(heap.event?.id ?? null) && heap.event,
    ) ??
    cards.find((c) => c.classList.contains("xh-moved")) ??
    cards.find((c) => c.classList.contains("xh-changed")) ??
    cards[0];
  for (const c of cards) c.tabIndex = c === active ? 0 : -1;
  active?.classList.add("xs-current");
  detail.textContent =
    route ??
    active?.title ??
    t("No reachable cell", "Aucune cellule accessible");
  if (focused) (active ?? detail).focus({ preventScroll: true });
  body.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = cards.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const next = (
      {
        ArrowRight: i + 1,
        ArrowLeft: i - 1,
        ArrowUp: i - 1,
        ArrowDown: i + 1,
        Home: 0,
        End: cards.length - 1,
      } as Record<string, number>
    )[e.key];
    if (next === undefined) return;
    e.stopPropagation();
    e.preventDefault();
    cards[next]?.focus({ preventScroll: true });
  };
}
