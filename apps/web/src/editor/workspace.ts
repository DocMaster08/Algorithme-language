import "./styles.css";
import markup from "./workspace.html?raw";
import { normalizeKeyword } from "@algo/core";
import { startExecution } from "../execution/runner.js";
import type { RunRequest, RunResult } from "../execution/protocol.js";
import { describeRunFailure, editorText, type Language } from "./text.js";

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

export function mountWorkspace(
  container: HTMLElement,
  runButton: HTMLButtonElement,
  options: {
    language: Language;
    onChange?(draft: RunRequest, field: keyof RunRequest): void;
    onFinish?(result: RunResult, output: string, request: RunRequest): void;
  },
) {
  container.innerHTML = markup;
  const text = editorText[options.language];
  const listeners = new AbortController();
  const { signal } = listeners;
  const runLabel = runButton.querySelector("[data-run-label]")!;
  if (/Mac|iPhone|iPad/.test(navigator.platform)) {
    const shortcut = runButton.querySelector("kbd");
    if (shortcut) shortcut.textContent = "⌘ ↵";
  }
  const source = container.querySelector<HTMLTextAreaElement>("#source")!;
  const stdin = container.querySelector<HTMLTextAreaElement>("#stdin")!;
  const highlight = container.querySelector("#highlight")!;
  const numbers = container.querySelector<HTMLElement>("#line-numbers")!;
  const cursorPosition = container.querySelector("#position")!;
  const filename = container.querySelector("#filename")!;
  const clearButton = container.querySelector<HTMLButtonElement>("#clear")!;
  const outputBody = container.querySelector("#output-body")!;
  const output = container.querySelector("#output")!;
  const emptyOutput = container.querySelector<HTMLElement>("#empty-output")!;
  const diagnostic = container.querySelector<HTMLElement>("#diagnostic")!;
  const status = container.querySelector<HTMLElement>("#status")!;
  const statusText = container.querySelector("#status-text")!;

  container
    .querySelector(".editor-panel")!
    .setAttribute("aria-label", text.sourceLabel);
  source.setAttribute("aria-label", text.sourceLabel);
  outputBody.setAttribute("aria-label", text.outputLabel);
  container.querySelector("#output-title span:last-child")!.textContent =
    text.output;
  container.querySelector("#input-title span:last-child")!.textContent =
    text.input;
  container.querySelector("label[for=stdin]")!.textContent = text.inputLabel;
  container.querySelector("#input-help")!.textContent = text.inputHelp;
  stdin.placeholder = text.placeholder;
  clearButton.textContent = text.clear;

  let cancelExecution: (() => void) | undefined;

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
    cursorPosition.textContent = text.position(lines.length, column);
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

  function setStatus(state: State, message: string) {
    status.dataset.state = state;
    statusText.textContent = message;
    runButton.dataset.running = String(state === "running");
    runLabel.textContent = state === "running" ? text.stop : text.run;
  }

  function clearOutput() {
    output.textContent = "";
    diagnostic.textContent = "";
    diagnostic.hidden = true;
    emptyOutput.hidden = false;
    emptyOutput.textContent = cancelExecution ? text.runningOutput : text.empty;
    clearButton.disabled = true;
  }

  function showError(message: string) {
    cancelExecution?.();
    cancelExecution = undefined;
    diagnostic.textContent = message;
    diagnostic.hidden = false;
    emptyOutput.hidden = true;
    clearButton.disabled = false;
    setStatus("error", text.error);
  }

  function getDraft(): RunRequest {
    return { source: source.value, input: stdin.value };
  }

  function stopRun() {
    if (!cancelExecution) return;
    cancelExecution();
    cancelExecution = undefined;
    if (!output.textContent) {
      emptyOutput.textContent = text.stoppedOutput;
      clearButton.disabled = false;
    }
    setStatus("stopped", text.stopped);
  }

  function runProgram() {
    if (runButton.disabled) return;
    if (cancelExecution) {
      stopRun();
      return;
    }

    clearOutput();
    emptyOutput.textContent = text.runningOutput;
    setStatus("running", text.running);
    const started = performance.now();
    const request = getDraft();
    let resultOutput = "";

    try {
      cancelExecution = startExecution(request, {
        onOutput(chunk) {
          resultOutput += chunk;
          emptyOutput.hidden = true;
          clearButton.disabled = false;
          output.append(chunk);
          outputBody.scrollTop = outputBody.scrollHeight;
        },
        onFinish(result) {
          cancelExecution = undefined;
          if (result.kind === "done") {
            if (!output.textContent) {
              emptyOutput.hidden = false;
              emptyOutput.textContent = text.noOutput;
              clearButton.disabled = false;
            }
            setStatus(
              "success",
              text.finished(Math.round(performance.now() - started)),
            );
          } else {
            showError(describeRunFailure(result, options.language));
          }
          options.onFinish?.(result, resultOutput, request);
        },
      });
    } catch {
      showError(text.workerError);
    }
  }

  function load(program: RunRequest & { filename: string }) {
    cancelExecution?.();
    cancelExecution = undefined;
    source.value = program.source;
    source.setSelectionRange(0, 0);
    source.scrollTop = 0;
    source.scrollLeft = 0;
    stdin.value = program.input;
    filename.textContent = program.filename;
    clearOutput();
    setStatus("ready", text.ready);
    renderSource();
  }

  source.addEventListener(
    "input",
    () => {
      renderSource();
      options.onChange?.(getDraft(), "source");
    },
    { signal },
  );
  stdin.addEventListener(
    "input",
    () => options.onChange?.(getDraft(), "input"),
    {
      signal,
    },
  );
  source.addEventListener("scroll", syncScroll, { signal });
  source.addEventListener("selectionchange", updatePosition, { signal });
  runButton.addEventListener("click", runProgram, { signal });
  clearButton.addEventListener(
    "click",
    () => {
      clearOutput();
      if (!cancelExecution) setStatus("ready", text.ready);
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        if (!cancelExecution && !event.repeat) runProgram();
      }
    },
    { signal },
  );

  return {
    load,
    getDraft,
    stop: stopRun,
    showError,
    focusSource: () => source.focus(),
    dispose() {
      cancelExecution?.();
      listeners.abort();
    },
  };
}
