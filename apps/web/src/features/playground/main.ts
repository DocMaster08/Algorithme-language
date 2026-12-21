import "../../editor/styles.css";
import linkedList from "../../../../../examples/linked-list.algo?raw";
import dynamicArray from "../../../../../examples/dynamic-array.algo?raw";
import { mountWorkspace } from "../../editor/workspace.js";

import {
  assembleDeclarations,
  splitDeclarations,
  type Edition,
  type DeclarationRow,
} from "@algo/core";
import {
  declarationTables,
  currentEdition,
  selectEdition,
} from "../declarations.js";
import { openGuide } from "../learn/guide.js";
import "./playground.css";
import { createLab } from "./lab.js";
import { routineExamples } from "./examples.js";

const starter = [
  "Algorithme Bonjour",
  "var",
  "    nombre: entier",
  "debut",
  '    ecrire("Bonjour, Algo !")',
  "",
  "    nombre <- 5",
  '    ecrire("Le carré vaut", nombre ^ 2)',
  "fin",
  "",
].join("\n");

const examples = {
  hello: { filename: "bonjour.algo", source: starter, input: "" },
  prices: {
    filename: "prix.algo",
    input: "12500\n5410\n3000\n4320\n10235\n44500\n2000",
    source: `Algorithme Somme
type
    Tab = tableau [0..6] de entier
var
    T: Tab
    i, s: entier
Début
    s ← 0
    Pour i de 0 à 6 faire
        Lire(T[i])
        s ← s + T[i]
    Fin pour
    Écrire(s)
Fin`,
  },
  spaces: {
    filename: "espaces.algo",
    input: "Algo en Tunisie",
    source: `Algorithme SuperFlux
var
    ch: chaine
Début
    Lire(ch)
    Tant que Pos(" ", ch) ≠ -1 Faire
        Effacer(ch, Pos(" ", ch), Pos(" ", ch) + 1)
    Fin tant que
    Écrire(ch)
Fin`,
  },
  files: {
    filename: "notes.algo",
    input: "",
    source: `Algorithme Notes
var
    f: fichier texte
    ch: chaine
Début
    Ouvrir("notes.txt", f, "w")
    Écrire_nl(f, "14.5")
    Écrire_nl(f, "17")
    Fermer(f)
    Ouvrir("notes.txt", f, "r")
    Tant que Non Fin_fichier(f) Faire
        Lire_ligne(f, ch)
        Écrire(Valeur(ch))
    Fin tant que
    Fermer(f)
Fin`,
  },
  list: { filename: "linked-list.algo", source: linkedList, input: "" },
  array: { filename: "dynamic-array.algo", source: dynamicArray, input: "4" },
} as const;

const examplesSelect = document.querySelector<HTMLSelectElement>("#examples")!;
const openButton = document.querySelector<HTMLButtonElement>("#open-file")!;
const fileInput = document.querySelector<HTMLInputElement>("#file")!;
const fullExamples = Array.from(examplesSelect.options);
let routines = false;
let revision = 0;
let rows: DeclarationRow[] = [];
let filename = "";
// Preserve formatting, comments and table-only details on an unedited round trip.
type View = { source: string; rows: DeclarationRow[] };
let otherView: View | undefined;
const panel = document.querySelector<HTMLElement>("#declarations")!;
let tables: ReturnType<typeof declarationTables> | undefined;
const school = () => currentEdition() === "school";
function changed() {
  otherView = undefined;
  revision++;
  examplesSelect.value = "";
  tables?.mark();
  workspace.stop();
  if (routines) lab.refresh(true);
}
const workspace = mountWorkspace(
  document.querySelector<HTMLElement>("#playground-workspace")!,
  document.querySelector<HTMLButtonElement>("#run")!,
  {
    language: "en",
    prepareRun: (draft) => (routines ? lab.prepare(draft) : draft),
    onClear: () => lab.clear(),
    onFinish(result) {
      if (result.kind === "done" && result.invocation)
        lab.finish(result.invocation);
    },
    declarations: () => (school() ? rows : undefined),
    markRow: (index) => tables?.mark(index),
    onChange(draft, field) {
      if (field !== "source") {
        if (routines) workspace.resetOutput();
        return;
      }
      changed();
      tables?.update(draft.source);
    },
  },
);

const lab = createLab(workspace, (i) => tables?.mark(i));
function load(
  program: { filename: string; source: string; input: string; target?: string },
  restore?: View,
) {
  otherView = undefined;
  filename = program.filename;
  const split =
    restore ??
    (school()
      ? splitDeclarations(program.source, routines)
      : { source: program.source, rows: [] });
  rows = split.rows;
  panel.hidden = !school();
  if (!school()) panel.replaceChildren();
  tables = school()
    ? declarationTables(
        panel,
        rows,
        split.source,
        changed,
        false,
        false,
        routines,
      )
    : undefined;
  workspace.load({ ...program, source: split.source });
  lab.refresh(routines, program.target ?? "");
  document
    .querySelectorAll<HTMLButtonElement>("[data-edition]")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(currentEdition() === b.dataset.edition),
      ),
    );
  document.querySelector("#edition-note")!.textContent = routines
    ? school()
      ? "Use TDNT for types and select a routine in TDO for local variables."
      : "Write functions and procedures here. Put shared types first."
    : school()
      ? "Declare objects in TDO and new types in TDNT. String indices start at 0."
      : "Declare types and variables in your code. String indices start at 1.";
}
for (const button of document.querySelectorAll<HTMLButtonElement>(
  "[data-edition]",
)) {
  button.onclick = () => {
    const next = button.dataset.edition as Edition;
    if (next === currentEdition()) return;
    const { source, input } = workspace.getDraft();
    if (routines && examplesSelect.value !== "") {
      revision++;
      selectEdition(next);
      load({
        ...routineExamples(school())[Number(examplesSelect.value)]!,
        input,
        target: lab.selection(),
      });
      return;
    }
    const combined = school()
      ? assembleDeclarations(source, rows, routines)
      : undefined;
    if (combined?.issue) {
      tables?.mark(combined.issue.row);
      workspace.showError(combined.issue.message);
      return;
    }
    revision++;
    selectEdition(next);
    const previous = { source, rows };
    load(
      {
        filename,
        source: combined?.source ?? source,
        input,
        target: lab.selection(),
      },
      otherView,
    );
    otherView = previous;
  };
}
interface SavedDraft extends View {
  target: string;
  edition: Edition;
  filename: string;
  input: string;
  example: string;
  alternate: View | undefined;
}
const drafts = new Map<boolean, SavedDraft>();
const modes = document.querySelectorAll<HTMLButtonElement>("[data-mode]");
for (const button of modes) {
  button.onclick = () => {
    const next = button.dataset.mode === "routines";
    if (routines === next) return;
    const { source, input } = workspace.getDraft();
    drafts.set(routines, {
      target: lab.selection(),
      edition: currentEdition(),
      source,
      input,
      rows,
      filename,
      alternate: otherView,
      example: examplesSelect.value,
    });
    revision++;
    routines = next;
    modes.forEach((b) => b.setAttribute("aria-pressed", String(button === b)));
    const options = routineExamples(school());
    examplesSelect.replaceChildren(
      ...(routines
        ? [
            fullExamples[0]!,
            ...options.map((e, i) => new Option(e.title, String(i))),
          ]
        : fullExamples),
    );
    const saved = drafts.get(routines);
    if (!saved) {
      examplesSelect.value = "0";
      load(options[0]!);
      return;
    }
    const edition = currentEdition();
    selectEdition(saved.edition);
    examplesSelect.value = saved.example;
    load(saved, saved);
    otherView = saved.alternate;
    if (edition !== saved.edition)
      document
        .querySelector<HTMLButtonElement>(`[data-edition="${edition}"]`)!
        .click();
  };
}
document.querySelector<HTMLButtonElement>("#reference")!.onclick = () =>
  openGuide();
examplesSelect.addEventListener("change", () => {
  const program = routines
    ? routineExamples(school())[Number(examplesSelect.value)]
    : examples[examplesSelect.value as keyof typeof examples];
  if (program) {
    revision++;
    load(program);
  }
});

openButton.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];
  fileInput.value = "";
  if (!file) return;
  const requestedRevision = ++revision;
  try {
    const content = await file.text();
    if (revision !== requestedRevision) return;
    examplesSelect.value = "";
    load({ filename: file.name, source: content, input: "" });
    workspace.focusSource();
  } catch {
    if (revision === requestedRevision)
      workspace.showError("Could not read " + file.name + ".");
  }
});

examplesSelect.value = "hello";
load(examples.hello);

if (
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
) {
  const account = document.createElement("a");
  account.href = "./challenges.html?account=1";
  account.textContent = "Account";
  account.target = "_blank";
  account.rel = "noopener";
  document.querySelector(".site-nav")!.append(account);
}
