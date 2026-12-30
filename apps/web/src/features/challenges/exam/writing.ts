import { highlightTokens } from "../../../editor/highlight.js";
import { declarationTables } from "../../declarations.js";
import { journal, t } from "../../learn/journal.js";
import { marks } from "./instructions.js";
import { el } from "../publication.js";
import type { Answer, FrozenTask } from "./attempt.js";

export function writingField(field: HTMLTextAreaElement) {
  field.spellcheck = false;
  field.autocomplete = "off";
  field.autocapitalize = "off";
  field.setAttribute("autocorrect", "off");
  field.setAttribute("data-gramm", "false");
}
// Only the tokenizer is shared with the executable editor. There is no
// command registry, compiler, completions provider or runner on this path.
export function codeField(source: HTMLTextAreaElement) {
  const box = el("div", "", "desk-editor");
  const numbers = el("pre", "", "desk-lines"),
    paint = el("pre", "", "desk-paint");
  numbers.ariaHidden = paint.ariaHidden = "true";
  source.wrap = "off";
  source.className = "desk-source";
  source.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
  const scroll = () => {
    paint.style.transform =
      "translate(" + -source.scrollLeft + "px," + -source.scrollTop + "px)";
    numbers.style.transform = "translateY(" + -source.scrollTop + "px)";
  };
  source.onscroll = scroll;
  const recolor = () => {
    const tokens = document.createDocumentFragment();
    highlightTokens(source.value, (text, style) => {
      if (text) tokens.append(style ? el("span", text, style) : text);
    });
    tokens.append("\n");
    paint.replaceChildren(tokens);
    numbers.textContent = source.value
      .split("\n")
      .map((_, i) => i + 1)
      .join("\n");
    scroll();
  };
  const surface = el("div");
  surface.append(paint, source);
  box.append(numbers, surface);
  recolor();
  source.addEventListener("input", recolor);
  return box;
}

export function answerSheet(
  value: Answer,
  frozen: FrozenTask,
  school: boolean,
  readOnly: boolean,
  changed: (next: Answer) => void,
) {
  const draft = structuredClone(value);
  const element = el("section", "", "desk-answers");
  function field(key: "source" | "trace" | "scratch", label: string) {
    const input = el("textarea");
    input.name = key;
    input.id = "desk-" + key;
    input.readOnly = readOnly;
    input.value = draft[key];
    writingField(input);
    const title = el("label", label);
    title.htmlFor = input.id;
    element.append(title);
    input.oninput = () => {
      if (readOnly) return;
      draft[key] = input.value;
      if (key === "source") tables?.update(input.value);
      changed(draft);
    };
    return input;
  }
  const { task } = frozen;
  const trace = field(
    "trace",
    t("A. Output by hand", "A. Sortie à la main") +
      " · " +
      marks(task.traceMarks),
  );
  trace.rows = 3;
  element.append(trace);
  const source = field(
    "source",
    (task.headers
      ? t("B. Routines", "B. Modules")
      : t("B. Program", "B. Programme")) +
      " · " +
      marks(task.codeMarks),
  );
  element.append(codeField(source));
  let tables: ReturnType<typeof declarationTables> | undefined;
  if (school) {
    const block = el("details", "", "desk-tables");
    const title = el("summary");
    const update = () => {
      title.textContent =
        t("Declarations", "Déclarations") +
        " (" +
        draft.declarations.length +
        ")";
    };
    const mount = el("div");
    block.append(title, mount);
    update();
    if (readOnly) {
      for (const row of draft.declarations)
        mount.append(
          el(
            "pre",
            [row.table, row.scope, row.name, row.definition]
              .filter(Boolean)
              .join(" · "),
          ),
        );
    } else
      tables = declarationTables(
        mount,
        draft.declarations,
        draft.source,
        () => {
          update();
          changed(draft);
        },
        journal.language === "fr",
        !!task.headers,
        false,
        true,
      );
    element.append(block);
  }
  const scratch = field(
    "scratch",
    t("Scratch work · ungraded", "Brouillon · non noté"),
  );
  scratch.rows = 3;
  element.append(scratch);
  return { element, draft };
}
