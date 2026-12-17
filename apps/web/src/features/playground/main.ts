import "./styles.css";
import linkedList from "../../../../../examples/linked-list.algo?raw";
import dynamicArray from "../../../../../examples/dynamic-array.algo?raw";
import { normalizeKeyword, type Diagnostic } from "@algo/core";
import { startExecution } from "../../execution/runner.js";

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

const source = document.querySelector<HTMLTextAreaElement>("#source")!;
const stdin = document.querySelector<HTMLTextAreaElement>("#stdin")!;
const highlight = document.querySelector("#highlight")!;
const numbers = document.querySelector<HTMLElement>("#line-numbers")!;
const cursorPosition = document.querySelector("#position")!;
const filename = document.querySelector("#filename")!;
const examplesSelect = document.querySelector<HTMLSelectElement>("#examples")!;
const openButton = document.querySelector<HTMLButtonElement>("#open-file")!;
const fileInput = document.querySelector<HTMLInputElement>("#file")!;
const runButton = document.querySelector<HTMLButtonElement>("#run")!;
const runLabel = document.querySelector("#run-label")!;
const clearButton = document.querySelector<HTMLButtonElement>("#clear")!;
const outputBody = document.querySelector("#output-body")!;
const output = document.querySelector("#output")!;
const emptyOutput = document.querySelector<HTMLElement>("#empty-output")!;
const diagnostic = document.querySelector<HTMLElement>("#diagnostic")!;
const status = document.querySelector<HTMLElement>("#status")!;
const statusText = document.querySelector("#status-text")!;

if (/Mac|iPhone|iPad/.test(navigator.platform)) {
  document.querySelector("#shortcut")!.textContent = "⌘ ↵";
}

const keywords = new Set(
  "algorithme debut fin type const var fonction procedure retourner si alors sinon selon faire pour de pas tant que repeter jusqua jusqu'a et ou non div mod".split(
    " ",
  ),
);
const types = new Set(
  "entier reel booleen caractere chaine tableau enregistrement structure".split(
    " ",
  ),
);
const builtins = new Set(["ecrire", "lire", "allouer"]);
const literals = new Set(["vrai", "faux", "nil"]);
const tokens =
  /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|[\p{L}_][\p{L}\p{M}\p{N}_]*(?:'[\p{L}\p{M}]+)?|\d+(?:\.\d+)?/gu;

type State = "ready" | "running" | "success" | "error" | "stopped";
let cancelExecution: (() => void) | undefined;
let revision = 0;

function tokenClass(token: string): string {
  if (token.startsWith("/")) return "t-comment";
  if (token.startsWith('"') || token.startsWith("'")) return "t-string";
  if (/^\d/.test(token)) return "t-number";

  const normalized = normalizeKeyword(token);
  if (keywords.has(normalized)) return "t-keyword";
  if (types.has(normalized)) return "t-type";
  if (builtins.has(normalized)) return "t-builtin";
  if (literals.has(normalized)) return "t-number";
  return "";
}

function syncScroll() {
  highlight.scrollTop = source.scrollTop;
  highlight.scrollLeft = source.scrollLeft;
  numbers.style.transform = "translateY(" + -source.scrollTop + "px)";
}

function updatePosition() {
  const lines = source.value.slice(0, source.selectionStart).split("\n");
  const column = [...lines.at(-1)!].length + 1;
  cursorPosition.textContent = "Ln " + lines.length + ", Col " + column;
}

function renderSource() {
  const text = source.value;
  numbers.textContent = text
    .split("\n")
    .map((_, index) => index + 1)
    .join("\n");

  // Keep the native editor responsive for unusually large pasted files.
  if (text.length > 100_000) {
    highlight.textContent = text + "\n";
  } else {
    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of text.matchAll(tokens)) {
      const token = match[0];
      fragment.append(text.slice(offset, match.index));
      const style = tokenClass(token);
      if (style) {
        const span = document.createElement("span");
        span.className = style;
        span.textContent = token;
        fragment.append(span);
      } else {
        fragment.append(token);
      }
      offset = match.index + token.length;
    }
    fragment.append(text.slice(offset) + "\n");
    highlight.replaceChildren(fragment);
  }

  syncScroll();
  updatePosition();
}

function setStatus(state: State, text: string) {
  status.dataset.state = state;
  statusText.textContent = text;
  runButton.dataset.running = String(state === "running");
  runLabel.textContent = state === "running" ? "Stop" : "Run code";
}

function clearOutput() {
  output.textContent = "";
  diagnostic.textContent = "";
  diagnostic.hidden = true;
  emptyOutput.hidden = false;
  emptyOutput.textContent = "Run your code to see output.";
  clearButton.disabled = true;
}

function stopWorker() {
  cancelExecution?.();
  cancelExecution = undefined;
}

function showError(message: string) {
  diagnostic.textContent = message;
  diagnostic.hidden = false;
  emptyOutput.hidden = true;
  clearButton.disabled = false;
  setStatus("error", "Error");
}

function startRun() {
  clearOutput();
  emptyOutput.textContent = "Running…";
  setStatus("running", "Running");

  const started = performance.now();
  try {
    cancelExecution = startExecution(
      { source: source.value, input: stdin.value },
      {
        onOutput(text) {
          emptyOutput.hidden = true;
          clearButton.disabled = false;
          output.append(text);
          outputBody.scrollTop = outputBody.scrollHeight;
        },
        onFinish(result) {
          cancelExecution = undefined;
          switch (result.kind) {
            case "error":
              showError(result.message);
              break;
            case "diagnostic":
              showError(formatDiagnostic(result.diagnostic));
              break;
            case "done":
              if (!output.textContent) {
                emptyOutput.hidden = false;
                emptyOutput.textContent = "Program finished without output.";
                clearButton.disabled = false;
              }
              setStatus(
                "success",
                "Finished in " +
                  Math.round(performance.now() - started) +
                  " ms",
              );
              break;
          }
        },
      },
    );
  } catch {
    showError("The playground could not run this program.");
  }
}

function formatDiagnostic({ phase, span, message }: Diagnostic): string {
  const name = phase[0]!.toUpperCase() + phase.slice(1);
  const { line, column } = span.start;
  return `${name} error at ${line}:${column}\n${message}`;
}

function stopRun() {
  stopWorker();
  if (!output.textContent) {
    emptyOutput.textContent = "Execution stopped.";
    clearButton.disabled = false;
  }
  setStatus("stopped", "Stopped");
}

function loadProgram(program: {
  filename: string;
  source: string;
  input: string;
}) {
  revision++;
  stopWorker();
  source.value = program.source;
  source.setSelectionRange(0, 0);
  source.scrollTop = 0;
  source.scrollLeft = 0;
  stdin.value = program.input;
  filename.textContent = program.filename;
  clearOutput();
  setStatus("ready", "Ready");
  renderSource();
}

source.addEventListener("input", () => {
  revision++;
  examplesSelect.value = "";
  renderSource();
});
source.addEventListener("scroll", syncScroll);
source.addEventListener("selectionchange", updatePosition);

examplesSelect.addEventListener("change", () => {
  const key = examplesSelect.value as keyof typeof examples;
  const program = examples[key];
  if (program) loadProgram(program);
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
    loadProgram({ filename: file.name, source: content, input: "" });
    source.focus();
  } catch {
    if (revision !== requestedRevision) return;
    stopWorker();
    showError("Could not read " + file.name + ".");
  }
});

runButton.addEventListener("click", () =>
  cancelExecution ? stopRun() : startRun(),
);
clearButton.addEventListener("click", () => {
  clearOutput();
  if (cancelExecution) {
    emptyOutput.textContent = "Running…";
  } else {
    setStatus("ready", "Ready");
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    if (!cancelExecution && !event.repeat) startRun();
  }
});

examplesSelect.value = "hello";
loadProgram(examples.hello);
