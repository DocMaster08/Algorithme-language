import linkedList from "../../../../../examples/linked-list.algo?raw";
import dynamicArray from "../../../../../examples/dynamic-array.algo?raw";
import { mountWorkspace } from "../../editor/workspace.js";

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
  list: { filename: "linked-list.algo", source: linkedList, input: "" },
  array: { filename: "dynamic-array.algo", source: dynamicArray, input: "4" },
} as const;

const examplesSelect = document.querySelector<HTMLSelectElement>("#examples")!;
const openButton = document.querySelector<HTMLButtonElement>("#open-file")!;
const fileInput = document.querySelector<HTMLInputElement>("#file")!;
let revision = 0;
const workspace = mountWorkspace(
  document.querySelector<HTMLElement>("#playground-workspace")!,
  document.querySelector<HTMLButtonElement>("#run")!,
  {
    language: "en",
    onChange(_, field) {
      if (field !== "source") return;
      revision++;
      examplesSelect.value = "";
    },
  },
);

examplesSelect.addEventListener("change", () => {
  const program = examples[examplesSelect.value as keyof typeof examples];
  if (program) {
    revision++;
    workspace.load(program);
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
    workspace.load({ filename: file.name, source: content, input: "" });
    workspace.focusSource();
  } catch {
    if (revision === requestedRevision)
      workspace.showError("Could not read " + file.name + ".");
  }
});

examplesSelect.value = "hello";
workspace.load(examples.hello);
