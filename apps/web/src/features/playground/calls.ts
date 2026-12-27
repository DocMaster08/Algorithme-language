import type { DebugFrame, MemoryCell } from "@algo/core";
import { t } from "../learn/journal.js";
import { callStep, routine, scopeOf, signature } from "./call-model.js";
import type { Timeline } from "./timeline.js";

function node(tag: string, content: string, css = "") {
  const el = document.createElement(tag);
  el.textContent = content;
  el.className = css;
  return el;
}
function kind(frame: DebugFrame) {
  switch (frame.kind) {
    case "function":
      return t("Function", "Fonction");
    case "procedure":
      return t("Procedure", "Procédure");
    case "global":
      return t("Global scope", "Portée globale");
    case "main":
      return t("Main program", "Programme principal");
  }
}
function value(c: MemoryCell) {
  if (c.state === "unset") return t("Unset", "Non initialisé");
  if (c.state === "unavailable") return t("Unavailable", "Indisponible");
  if (c.state === "released") return c.value + t(" · released", " · libéré");
  return c.value;
}
function details(
  frame: DebugFrame,
  global: DebugFrame | undefined,
  returned?: string,
) {
  const frag = document.createDocumentFragment();
  const { parameters, locals, result } = scopeOf(frame);
  const line = frame.site?.start.line;
  frag.append(
    node(
      "h3",
      kind(frame) +
        " · " +
        frame.name +
        (line ? t(" · called on line ", " · appel ligne ") + line : ""),
    ),
  );
  function group(label: string, cells: readonly MemoryCell[]) {
    if (!cells.length) return;
    frag.append(node("h4", label));
    for (const c of cells) {
      const row = node("div", "", "xc-value");
      const name = node("div", "");
      const data = node("code", value(c));
      if (c.binding) {
        const arg = c.binding.argument ?? t("Input", "Entrée");
        name.append(
          node(
            "small",
            c.byReference
              ? t("Var · shared", "Var · partagé")
              : t("Value · copy", "Valeur · copie"),
          ),
          node("code", arg + (c.byReference ? " ↔ " : " → ") + c.name),
        );
        if (c.binding.initial !== c.value)
          data.prepend(node("span", c.binding.initial + " → ", "xr-old"));
      } else name.append(node("code", c.name), node("small", c.type));
      if (c.shadowsGlobal)
        name.append(
          node(
            "small",
            t("Hides a global", "Masque une variable globale"),
            "xc-shadow",
          ),
        );
      row.append(name, data);
      frag.append(row);
    }
  }
  group(t("Parameters", "Paramètres"), parameters);
  group(
    routine(frame)
      ? t("Local variables", "Variables locales")
      : frame.kind === "global"
        ? t("Globals", "Variables globales")
        : t("Program variables", "Variables du programme"),
    locals,
  );
  if (returned !== undefined)
    frag.append(
      node("h4", t("Returned value", "Valeur renvoyée")),
      node("code", returned),
    );
  else if (result && result.state !== "unset")
    group(t("Function result slot", "Case résultat de la fonction"), [result]);
  if (!frame.cells.length)
    frag.append(
      node(
        "p",
        t(
          "No variables shown in this frame.",
          "Aucune variable affichée dans ce cadre.",
        ),
      ),
    );
  if (global && frame !== global)
    group(t("Globals", "Variables globales"), scopeOf(global).locals);
  return frag;
}

export function mountCalls(
  dialog: HTMLDialogElement,
  history: Timeline,
  select: (id: number) => void,
) {
  const toggle = dialog.querySelector<HTMLButtonElement>(".xc-toggle")!;
  const count = toggle.querySelector("span")!;
  const panel = dialog.querySelector<HTMLElement>(".xc-panel")!;
  const list = panel.querySelector<HTMLElement>(".xc-list")!;
  const detail = panel.querySelector<HTMLElement>(".xc-detail")!;
  const event = panel.querySelector<HTMLElement>(".xc-event")!;
  let selected: number | undefined;
  let lastIndex = -1;

  toggle.onclick = () => {
    const open = dialog.classList.toggle("xc-open");
    toggle.setAttribute("aria-expanded", String(open));
    if (open) draw(selected);
  };
  function draw(id?: number) {
    const p = history.current;
    if (!p) return;
    toggle.hidden = !history.moments[0]?.hasRoutines;
    count.textContent = String(p.depth);
    selected = id;
    if (!dialog.classList.contains("xc-open")) return;
    const frame = p.frames.find((f) => f.id === id) ?? p.frames[0]!;
    const { entering, returning, leaving, receiver, returned } = callStep(
      p,
      history.moments[history.index - 1],
    );
    const focus = list.contains(document.activeElement);
    if (lastIndex !== history.index) {
      lastIndex = history.index;
      const notes: string[] = [];
      if (leaving && receiver)
        notes.push(
          signature(leaving) +
            (returned === undefined ? "" : " = " + returned) +
            " → " +
            signature(receiver),
        );
      if (entering)
        notes.push(
          (entering.recursion
            ? t("Recursive call", "Appel récursif")
            : t("Call", "Appel")) +
            " · " +
            signature(entering),
        );
      if (returning)
        notes.push(
          t("Return", "Retour") +
            (p.result === undefined ? "" : " · " + p.result) +
            (p.frames[1] ? " → " + signature(p.frames[1]) : ""),
        );
      event.textContent =
        notes.join("   /   ") ||
        t("Call stack", "Pile d’appels") +
          " · " +
          t("Depth ", "Profondeur ") +
          p.depth;
      list.replaceChildren();
      p.frames.forEach((f, i) => {
        const row = document.createElement("button");
        row.type = "button";
        const title = signature(f);
        const state =
          i === 0
            ? returning
              ? t("Returning", "Retour")
              : p.phase === "complete"
                ? t("Finished", "Terminé")
                : t("Active", "Actif")
            : t("Waiting", "En attente");
        const desc = state + (f.recursion ? " · ↻ " + (f.recursion + 1) : "");
        row.append(
          node("span", String(p.depth - i)),
          node("code", title),
          node("small", desc),
        );
        row.title = title + " · " + desc;
        if (i === 0)
          row.className = returning ? "xc-out" : entering ? "xc-in" : "";
        row.onclick = () => select(f.id);
        list.append(row);
      });
      panel.querySelector<HTMLElement>(".xc-notice")!.hidden = !p.truncated;
    }
    p.frames.forEach((f, i) => {
      const row = list.children[i] as HTMLButtonElement;
      row.setAttribute("aria-pressed", String(frame === f));
      if (frame === f) {
        if (focus) row.focus({ preventScroll: true });
        if (
          row.offsetTop < list.scrollTop ||
          row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight
        )
          list.scrollTop = row.offsetTop;
      }
    });
    detail.replaceChildren(
      details(
        frame,
        p.frames.find((f) => f.kind === "global"),
        frame === returning ? p.result : undefined,
      ),
    );
    detail.scrollTop = 0;
  }
  return draw;
}
