import { download } from "../../account/saves.js";
import { progressStore } from "../challenges/storage.js";
import { recommendations, revisionHistory } from "./revision.js";
import { reasoningExamples } from "./reason-examples.js";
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
  selectEdition as chooseEdition,
} from "../declarations.js";
import { mountNavigation } from "../learn/navigation.js";
import { journal, t, local } from "../learn/journal.js";
import { user } from "../../account/client.js";
import "./playground.css";
import { labelVisualizer } from "./visualizer-button.js";
import "./xray.css";
import { createLab } from "./lab.js";
import { heapExamples } from "./heap-examples.js";
import { callExamples } from "./call-examples.js";
import { structureExamples } from "./structure-examples.js";
import { scoreExample } from "./score-example.js";
import { routineExamples } from "./examples.js";

import { lessonURL, topicFor, version } from "../learn/connections.js";
import { experiments } from "./experiments.js";

const topic = topicFor(new URLSearchParams(location.search).get("lesson"));
const sample = topic && experiments[topic.experiment];
const selectEdition = (edition: Edition) => chooseEdition(edition, !topic);
if (topic) selectEdition(version(topic) === "V2" ? "university" : "school");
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
  score: scoreExample,
  ...structureExamples,
  ...callExamples,
  ...heapExamples,
  ...reasoningExamples,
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
  markEdited();
  example = "";
  examplesSelect.value = "";
  tables?.mark();
  workspace.invalidate();
  if (routines) lab.refresh(true);
}
const workspace = mountWorkspace(
  document.querySelector<HTMLElement>("#playground-workspace")!,
  document.querySelector<HTMLButtonElement>("#run")!,
  {
    language: journal.language,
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
        markEdited();

        return;
      }
      changed();
      tables?.update(draft.source);
    },
  },
);

const lab = createLab(workspace, (i) => tables?.mark(i), markEdited);
const debugButton = document.querySelector<HTMLButtonElement>("#visualize")!;
function reviewLink() {
  const plans = recommendations(revisionHistory());
  document.querySelector(".xray-review-link")?.remove();
  if (!plans.length) return;
  const a = document.createElement("a");
  a.className = "xray-review-link";
  a.href = "./profile.html#xray-revision";
  a.textContent =
    t("X-Ray revision", "Révision X-Ray") + " (" + plans.length + ")";
  document.querySelector("#edition-note")!.after(a);
}
window.addEventListener("revision-cleared", reviewLink);
debugButton.onclick = () => debugDraft(false);
async function debugDraft(predict: boolean) {
  if (debugButton.hasAttribute("aria-busy")) return;
  if (document.querySelector("dialog[open]")) return;
  const draft = workspace.getDraft();
  const request = routines ? lab.prepare(draft, debugButton) : draft;
  if (!request) return;
  workspace.stop();
  tables?.mark();
  const version = revision;
  debugButton.setAttribute("aria-busy", "true");
  debugButton.textContent = t("Opening…", "Ouverture…");
  try {
    const { visualize } = await import("./xray.js");
    if (version !== revision || document.querySelector("dialog[open]")) return;
    visualize(request, (row) => tables?.mark(row), {
      predict,
      onClose: reviewLink,
    });
  } catch {
    if (version === revision)
      workspace.showError(
        t(
          "Could not open X-Ray. Retry or reload the page.",
          "X-Ray indisponible. Réessaie ou recharge la page.",
        ),
      );
  } finally {
    debugButton.removeAttribute("aria-busy");
    labelVisualizer(debugButton);
  }
}
function load(
  program: { filename: string; source: string; input: string; target?: string },
  restore?: View & Partial<SavedDraft>,
  switching = false,
) {
  otherView = undefined;
  filename = program.filename;
  example = examplesSelect.value;
  if (!switching) edited = restore?.edited ?? false;
  const split =
    restore ??
    (school()
      ? splitDeclarations(program.source, routines)
      : { source: program.source, rows: [] });
  rows = split.rows;
  panel.hidden = !school();
  if (!school()) panel.replaceChildren();
  drawTables(split.source);
  workspace.load({ ...program, source: split.source });
  lab.refresh(routines, program.target ?? "");
  if (routines && !switching) lab.restore(restore?.lab);
  restoreButton.hidden = !previous.has(routines);
  updateControls();
}
function drawTables(source: string) {
  tables = school()
    ? declarationTables(
        panel,
        rows,
        source,
        changed,
        journal.language === "fr",
        false,
        routines,
      )
    : undefined;
}
function updateControls() {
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
      ? t(
          "Use TDNT for types and select a routine in TDO for local variables.",
          "Déclare tes types dans le TDNT et choisis le module dans le TDO pour ses variables locales.",
        )
      : t(
          "Write functions and procedures here. Put shared types first.",
          "Écris tes fonctions et procédures après les types communs.",
        )
    : school()
      ? t(
          "Declare objects in TDO and new types in TDNT. String indices start at 0.",
          "Utilise le TDO pour les objets et le TDNT pour les types. Les chaînes commencent à l’indice 0.",
        )
      : t(
          "Declare types and variables in your code. String indices start at 1.",
          "Déclare les types et variables dans ton code. Les chaînes commencent à l’indice 1.",
        );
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
      load(
        {
          ...routineExamples(school())[Number(examplesSelect.value)]!,
          input,
          target: lab.selection(),
        },
        undefined,
        true,
      );
      autosave();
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
      true,
    );
    otherView = previous;
    autosave();
  };
}
interface SavedDraft extends View {
  target: string;
  edition: Edition;
  filename: string;
  input: string;
  example: string;
  alternate: View | undefined;
  edited?: boolean;
  lab?: ReturnType<typeof lab.snapshot>;
}
const saveButton = document.querySelector<HTMLButtonElement>("#save-file")!;
const restoreButton =
  document.querySelector<HTMLButtonElement>("#restore-file")!;
const drafts = new Map<boolean, SavedDraft>();
const previous = new Map<boolean, SavedDraft>();
let ready = false,
  scheduled = false,
  edited = false;
let example = "";
const key = "algo.playground.v2" + (topic ? ".lesson." + topic.lesson : "");
const owner = {};
function rememberDraft() {
  const { source, input } = workspace.getDraft();
  drafts.set(routines, {
    source,
    input,
    rows,
    edition: currentEdition(),
    filename,
    example,
    alternate: otherView,
    target: lab.selection(),
    edited,
    ...(routines ? { lab: lab.snapshot() } : {}),
  });
}
function autosave() {
  if (!ready || scheduled) return;
  scheduled = true;
  queueMicrotask(() => {
    scheduled = false;
    rememberDraft();
    const value = JSON.stringify({
      active: routines,
      drafts: [...drafts],
      previous: [...previous],
    });
    try {
      progressStore.setItem(key, value, owner);
    } catch {
      /* The shared recovery bar keeps the unsaved snapshot. */
    }
  });
}
function markEdited() {
  revision++;
  edited = true;
  autosave();
}
function exportSource() {
  const { source } = workspace.getDraft();
  const combined = school()
    ? assembleDeclarations(source, rows, routines)
    : undefined;
  if (combined?.issue) {
    tables?.mark(combined.issue.row);
    workspace.showError(combined.issue.message);
    return false;
  }
  const name =
    filename.replace(/[\\/:*?"<>|]/g, "_").replace(/\.algo$/i, "") ||
    "programme";
  download(name + ".algo", combined?.source ?? source, "text/plain");
  return true;
}
saveButton.onclick = () => exportSource();
document.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === "s" &&
    !document.querySelector("dialog[open]")
  ) {
    e.preventDefault();
    exportSource();
  }
});
function offerReplacement(open: () => void) {
  const replace = () => {
    if (edited) {
      rememberDraft();
      previous.set(routines, structuredClone(drafts.get(routines)!));
    }
    revision++;
    open();
    autosave();
  };
  if (!edited) {
    replace();
    return;
  }
  const dialog = document.createElement("dialog");
  dialog.className = "work-dialog";
  dialog.setAttribute("aria-labelledby", "replace-title");
  const title = document.createElement("h2");
  title.id = "replace-title";
  title.textContent = t(
    "Keep your current draft?",
    "Conserver ton brouillon ?",
  );
  const message = document.createElement("p");
  message.textContent = t(
    "You can return to this draft with Restore previous draft. The copy includes your inputs.",
    "Tu pourras retrouver ce brouillon et tes entrées avec Restaurer le brouillon précédent.",
  );
  if (previous.has(routines))
    message.textContent += t(
      " This replaces the older backup.",
      " Cette copie remplacera la sauvegarde précédente.",
    );
  const actions = document.createElement("div");
  function button(label: string, run: () => void) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = run;
    actions.append(b);
  }
  button(t("Cancel", "Annuler"), () => dialog.close());
  button(t("Save .algo and open", "Enregistrer .algo et ouvrir"), () => {
    dialog.close();
    if (exportSource()) replace();
  });
  button(t("Keep a copy and open", "Garder une copie et ouvrir"), () => {
    dialog.close();
    replace();
  });
  dialog.append(title, message, actions);
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
}
function showDraft(draft: SavedDraft) {
  selectEdition(draft.edition);
  examplesSelect.value = draft.example;
  load(draft, draft);
  otherView = draft.alternate;
}
restoreButton.onclick = () => {
  const saved = previous.get(routines);
  if (!saved) return;
  rememberDraft();
  previous.set(routines, structuredClone(drafts.get(routines)!));
  revision++;
  showDraft(saved);
  autosave();
  workspace.focusSource();
};
const modes = document.querySelectorAll<HTMLButtonElement>("[data-mode]");
function mode(next: boolean) {
  routines = next;
  modes.forEach((b) =>
    b.setAttribute(
      "aria-pressed",
      String((b.dataset.mode === "routines") === next),
    ),
  );
  examplesSelect.replaceChildren(
    ...(routines
      ? [
          fullExamples[0]!,
          ...routineExamples(school()).map(
            (e, i) => new Option(e.title, String(i)),
          ),
        ]
      : fullExamples),
  );
}
for (const button of modes)
  button.onclick = () => {
    const next = button.dataset.mode === "routines";
    if (next === routines) return;
    rememberDraft();
    revision++;
    mode(next);
    const saved = drafts.get(next);
    if (saved) showDraft(saved);
    else {
      examplesSelect.value = "0";
      load(routineExamples(school())[0]!);
    }
    autosave();
  };
examplesSelect.addEventListener("change", () => {
  const choice = examplesSelect.value;
  const program = routines
    ? routineExamples(school())[Number(choice)]
    : examples[choice as keyof typeof examples];
  examplesSelect.value = example;
  if (program)
    offerReplacement(() => {
      examplesSelect.value = choice;
      load(program);
    });
});
openButton.onclick = () => fileInput.click();
fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];
  fileInput.value = "";
  if (!file) return;
  const requestedRevision = ++revision;
  try {
    const source = await file.text();
    if (revision !== requestedRevision) return;
    offerReplacement(() => {
      examplesSelect.value = "";
      load({ filename: file.name, source, input: "" });
      edited = true;
      workspace.focusSource();
    });
  } catch {
    if (revision === requestedRevision)
      workspace.showError(
        t("Could not read ", "Lecture impossible de ") + file.name + ".",
      );
  }
});
function translate() {
  saveButton.textContent = t("Save .algo", "Enregistrer .algo");
  restoreButton.textContent = t(
    "Restore previous draft",
    "Restaurer le brouillon précédent",
  );
  document.querySelector("#file-note")!.textContent = t(
    "The .algo file includes code and declarations. Test inputs stay on this device.",
    "Le fichier .algo contient le code et les déclarations. Les entrées de test restent sur cet appareil.",
  );
  labelVisualizer(debugButton);
  reviewLink();
  const fr = journal.language === "fr";
  document.querySelector("h1")!.textContent = t("Playground", "Bac à sable");
  document.title = t("Playground", "Bac à sable") + " · Algorithme";
  document.querySelector("#open-label")!.textContent = t("Open", "Ouvrir");
  modes[0]!.textContent = t("Full program", "Programme complet");
  modes[1]!.textContent = t("Routines only", "Modules seuls");
  modes[0]!.parentElement!.ariaLabel = t("Editor mode", "Mode de l’éditeur");
  if (topic && sample) {
    let panel = document.querySelector<HTMLElement>("#experiment");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "experiment";
      document.querySelector(".playground .intro")!.before(panel);
    }
    panel.innerHTML = `<div class="experiment-links"><a href="${lessonURL(topic)}">← ${t("Back to lesson", "Retour à la leçon")}</a><a href="./">${t("My Playground", "Mon bac à sable")} →</a></div>
 <div class="experiment-note"><strong>${t("Experiment", "Expérience")} · ${local(sample.title)}</strong><p>${local(sample.task)}</p></div>`;
    const predict = document.createElement("button");
    predict.type = "button";
    predict.className = "xray-launch";
    predict.textContent = t("Predict my code", "Prédire mon code");
    predict.setAttribute("aria-haspopup", "dialog");
    predict.onclick = () => debugDraft(true);
    panel.querySelector(".experiment-note")!.append(predict);
    document.title = local(sample.title) + " · " + document.title;
  }
  const labels = fr
    ? [
        "Choisis un exemple",
        "Bonjour, Algo !",
        "X-Ray · Suivre le score",
        "X-Ray · Permuter deux cases",
        "X-Ray · Diagonale d’une matrice",
        "X-Ray · Fiches d’élèves",
        "X-Ray · Copie ou Var",
        "X-Ray · Somme récursive",
        "X-Ray · Adresse partagée",
        "X-Ray · Insérer un maillon",
        "X-Ray · Pile · LIFO",
        "X-Ray · File · FIFO",
        "X-Ray · Adresse perdue",
        "X-Ray · Un échange réussi ?",
        "X-Ray · Recherche bloquée",
        "Liste de prix",
        "Supprimer les espaces",
        "Fichiers texte",
        "Liste chaînée",
        "Tableau dynamique",
      ]
    : [
        "Choose an example",
        "Hello, Algo!",
        "X-Ray · Follow the score",
        "X-Ray · Swap two cells",
        "X-Ray · Matrix diagonal",
        "X-Ray · Student records",
        "X-Ray · Copy or Var",
        "X-Ray · Recursive sum",
        "X-Ray · Shared address",
        "X-Ray · Insert a node",
        "X-Ray · Stack · LIFO",
        "X-Ray · Queue · FIFO",
        "X-Ray · Lost address",
        "X-Ray · Did they swap?",
        "X-Ray · Stalled search",
        "Weekly prices",
        "Remove spaces",
        "Text files",
        "Linked list",
        "Dynamic array",
      ];
  fullExamples.forEach((option, i) => (option.textContent = labels[i]!));
  examplesSelect.ariaLabel = t("Examples", "Exemples");
  if (routines)
    routineExamples(school()).forEach(
      (example, i) =>
        (examplesSelect.options[i + 1]!.textContent = example.title),
    );
  workspace.translate(journal.language);
  lab.translate();
  drawTables(workspace.getDraft().source);
  updateControls();
}

// IndexedDB is already partitioned by identity. Older versions saved
// the current tab on pagehide, with the identity in the session key.
function restoreEditor() {
  const tabKey =
    "algo.playground.tab.v1." +
    (user?.id ?? "guest") +
    (topic ? ".lesson." + topic.lesson : "");
  let value: string | null = null;
  try {
    value = progressStore.getItem(key, owner);
  } catch {
    /* Storage blocked. */
  }
  const legacy = !value;
  try {
    value ??= sessionStorage.getItem(tabKey);
    if (!value) return false;
    const saved = JSON.parse(value) as {
      active: boolean;
      drafts: [boolean, SavedDraft][];
      previous?: [boolean, SavedDraft][];
    };
    const active = new Map(saved.drafts).get(saved.active);
    if (!active || typeof saved.active !== "boolean") return false;
    for (const [mode, draft] of [...saved.drafts, ...(saved.previous ?? [])]) {
      if (
        typeof mode !== "boolean" ||
        !draft ||
        typeof draft.source !== "string" ||
        typeof draft.input !== "string" ||
        typeof draft.filename !== "string" ||
        !Array.isArray(draft.rows) ||
        !["school", "university"].includes(draft.edition)
      )
        return false;
      if (legacy) draft.edited = true;
    }
    for (const [mode, draft] of saved.drafts) drafts.set(mode, draft);
    for (const [mode, draft] of saved.previous ?? []) previous.set(mode, draft);
    selectEdition(active.edition);
    mode(saved.active);
    showDraft(active);
    if (legacy) queueMicrotask(autosave);
    return true;
  } catch {
    mode(false);
    return false;
  }
}
if (!restoreEditor()) {
  if (topic && sample) {
    examplesSelect.value = "";
    load({
      filename: topic.lesson + ".algo",
      source: school() ? (sample.schoolSource ?? sample.source) : sample.source,
      input: sample.input,
    });
  } else {
    examplesSelect.value = "hello";
    load(examples.hello);
  }
}
ready = true;
mountNavigation("play", translate, currentEdition);
translate();
