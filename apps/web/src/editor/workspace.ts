import markup from "./workspace.html?raw";
import { indentation } from "./indent.js";
import { type SourceSpan, normalizeKeyword, builtinNames } from "@algo/core";
import { startExecution } from "../execution/runner.js";
import type { RunRequest, RunResult } from "../execution/protocol.js";
import { describeRunFailure, editorText, type Language } from "./text.js";

const keywords = new Set(
  "algorithme debut fin type types const var variables fonction procedure retourner si alors sinon selon faire pour de par pas tant que repeter jusqua jusqu'a et ou xor concat non div mod finsi finpour finselon tantque fintq fintantque finstruct finstructure".split(
    " ",
  ),
);
const types = new Set(
  "entier reel booleen caractere chaine tableau fichier texte enregistrement structure struct".split(
    " ",
  ),
);
const builtins = new Set(["ecrire", "lire", "allouer", ...builtinNames]);
const literals = new Set(["vrai", "faux", "nil"]);
const tokens =
  /\(\*[\s\S]*?(?:\*\)|$)|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|[\p{L}_][\p{L}\p{M}\p{N}_]*(?:'[\p{L}\p{M}]+)?|\d+(?:\.\d+)?/gu;

function tokenClass(token: string): string {
  if (token.startsWith("/") || token.startsWith("(*")) return "t-comment";
  if (token.startsWith('"') || token.startsWith("'")) return "t-string";
  if (/^\d/.test(token)) return "t-number";

  const normalized = normalizeKeyword(token);
  if (keywords.has(normalized)) return "t-keyword";
  if (types.has(normalized)) return "t-type";
  if (builtins.has(normalized)) return "t-builtin";
  if (literals.has(normalized)) return "t-number";
  return "";
}
export function highlightTokens(
  text: string,
  append: (value: string, style?: string) => void,
) {
  let offset = 0;
  if (text.length <= 100_000)
    for (const match of text.matchAll(tokens)) {
      append(text.slice(offset, match.index));
      append(match[0], tokenClass(match[0]));
      offset = match.index + match[0].length;
    }
  append(text.slice(offset));
}

type State = "ready" | "running" | "success" | "error" | "stopped";

export function mountWorkspace(
  container: HTMLElement,
  runButton: HTMLButtonElement,
  options: {
    language: Language;
    driver?: RunRequest["driver"];
    declarations?(): NonNullable<RunRequest["declarations"]> | undefined;
    markRow?(index: number | undefined): void;
    onChange?(draft: RunRequest, field: keyof RunRequest): void;
    prepareRun?(draft: RunRequest): RunRequest | undefined;
    onClear?(): void;
    onFinish?(result: RunResult, output: string, request: RunRequest): void;
  },
) {
  container.innerHTML = markup;
  let text = editorText[options.language];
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

  const jump = container.querySelector<HTMLButtonElement>("#jump-error")!;
  const outcome = document.createElement("button");
  outcome.type = "button";
  outcome.className = "run-outcome";
  outcome.hidden = true;
  runButton.closest(".intro, .project-actions")?.after(outcome);
  outcome.addEventListener(
    "click",
    () => {
      const panel = outputBody as HTMLElement;
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "center" });
    },
    { signal },
  );
  let duration = 0;
  function updateOutcome() {
    const state = status.dataset.state;
    outcome.hidden = state === "ready" || state === "running";
    outcome.dataset.state = state;
    outcome.textContent =
      statusText.textContent +
      " · " +
      (state === "error" ? text.details : text.view) +
      " ↓";
  }
  function translate(language: Language) {
    const previous = text;
    options.language = language;
    text = editorText[language];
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

    container.querySelector("#editor-keys")!.textContent = text.keyboard;
    jump.textContent = text.jump;
    runLabel.textContent =
      runButton.dataset.running === "true" ? text.stop : text.run;
    for (const key of ["ready", "running", "stopped", "error"] as const)
      if (statusText.textContent === previous[key])
        statusText.textContent = text[key];
    for (const key of [
      "empty",
      "noOutput",
      "stoppedOutput",
      "runningOutput",
    ] as const)
      if (emptyOutput.textContent === previous[key])
        emptyOutput.textContent = text[key];
    if (status.dataset.state === "success")
      statusText.textContent = text.finished(duration);
    updateOutcome();
    updatePosition();
  }
  let issue: SourceSpan | undefined;
  let releaseTab = false;
  let cancelExecution: (() => void) | undefined;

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
    const lineNumbers = text.split("\n").map((_, i) => String(i + 1));
    if (issue) {
      const row = issue.start.line - 1;
      const number = document.createElement("strong");
      number.className = "error-number";
      number.textContent = lineNumbers[row]!;
      numbers.replaceChildren(
        lineNumbers.slice(0, row).join("\n") + (row ? "\n" : ""),
        number,
        (row + 1 < lineNumbers.length ? "\n" : "") +
          lineNumbers.slice(row + 1).join("\n"),
      );
    } else numbers.textContent = lineNumbers.join("\n");

    const fragment = document.createDocumentFragment();
    let offset = 0;
    function append(value: string, style = "") {
      if (!value) return;

      const start = issue ? Math.max(0, issue.start.offset - offset) : Infinity;
      const end = issue ? Math.min(value.length, issue.end.offset - offset) : 0;
      // Render a visible caret at a missing token or at the end of the file.
      const point =
        issue &&
        issue.start.offset === issue.end.offset &&
        offset <= issue.start.offset &&
        start < value.length;
      if (start < end || point) {
        const element = document.createElement("span");
        element.className = style;
        const mark = document.createElement("mark");
        mark.className = "error-token";
        mark.textContent = value.slice(start, point ? start : end);
        element.append(
          value.slice(0, start),
          mark,
          value.slice(point ? start : end),
        );
        fragment.append(element);
      } else if (style) {
        const element = document.createElement("span");
        element.className = style;
        element.textContent = value;
        fragment.append(element);
      } else fragment.append(value);
      offset += value.length;
    }

    highlightTokens(text, append);
    append("\n");
    highlight.replaceChildren(fragment);
    syncScroll();
    updatePosition();
  }

  function setStatus(state: State, message: string) {
    status.dataset.state = state;
    statusText.textContent = message;
    updateOutcome();
    runButton.dataset.running = String(state === "running");
    runLabel.textContent = state === "running" ? text.stop : text.run;
  }

  function clearOutput() {
    options.onClear?.();
    options.markRow?.(undefined);
    clearIssue();
    output.textContent = "";
    diagnostic.textContent = "";
    diagnostic.hidden = true;
    emptyOutput.hidden = false;
    emptyOutput.textContent = cancelExecution ? text.runningOutput : text.empty;
    clearButton.disabled = true;
  }

  function clearIssue() {
    if (issue) {
      issue = undefined;
      source.removeAttribute("aria-invalid");
      source.removeAttribute("aria-errormessage");
      renderSource();
    }
    jump.hidden = true;
  }

  function markIssue(span: SourceSpan) {
    issue = span;
    source.setAttribute("aria-invalid", "true");
    source.setAttribute("aria-errormessage", "diagnostic");
    jump.hidden = false;
    renderSource();
  }

  jump.addEventListener(
    "click",
    () => {
      if (!issue) return;
      source.focus();
      source.setSelectionRange(issue.start.offset, issue.end.offset);
      syncScroll();
      const mark = highlight.querySelector("mark");
      if (mark) {
        const target = mark.getBoundingClientRect();
        const box = source.getBoundingClientRect();
        source.scrollTop += target.top - box.top - box.height / 3;
        if (target.left < box.left || target.right > box.right)
          source.scrollLeft += target.left - box.left - 24;
        syncScroll();
      }
    },
    { signal },
  );

  function showError(message: string, span?: SourceSpan) {
    clearIssue();
    cancelExecution?.();
    cancelExecution = undefined;
    diagnostic.textContent = message;
    if (span) markIssue(span);
    diagnostic.hidden = false;
    emptyOutput.hidden = true;
    clearButton.disabled = false;
    setStatus("error", text.error);
  }

  function getDraft(): RunRequest {
    const declarations = options.declarations?.();
    return {
      source: source.value,
      ...(options.driver ? { driver: options.driver } : {}),
      input: stdin.value,
      ...(declarations ? { declarations } : {}),
    };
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

  function invalidate() {
    if (status.dataset.state === "ready") return;
    cancelExecution?.();
    cancelExecution = undefined;
    clearOutput();
    setStatus("ready", text.ready);
  }
  function runProgram() {
    if (runButton.disabled) return;
    if (cancelExecution) {
      stopRun();
      return;
    }

    clearOutput();
    setStatus("ready", text.ready);
    const draft = getDraft();
    const request = options.prepareRun ? options.prepareRun(draft) : draft;
    if (!request) return;
    emptyOutput.textContent = text.runningOutput;
    setStatus("running", text.running);
    const started = performance.now();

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
              emptyOutput.hidden = !!result.invocation;
              emptyOutput.textContent = text.noOutput;
              clearButton.disabled = false;
            }
            duration = Math.round(performance.now() - started);
            setStatus("success", text.finished(duration));
          } else if (result.kind === "diagnostic" && result.row !== undefined) {
            options.markRow?.(result.row);
            showError(describeRunFailure(result, options.language));
          } else {
            showError(
              describeRunFailure(result, options.language),
              result.kind === "diagnostic" && request.source === source.value
                ? result.diagnostic.span
                : undefined,
            );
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
      const marked = !!issue;
      invalidate();
      if (!marked) renderSource();
      options.onChange?.(getDraft(), "source");
    },
    { signal },
  );
  stdin.addEventListener(
    "input",
    () => {
      invalidate();
      options.onChange?.(getDraft(), "input");
    },
    {
      signal,
    },
  );
  source.addEventListener(
    "blur",
    () => {
      releaseTab = false;
    },
    { signal },
  );
  source.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        releaseTab = true;
        return;
      }
      if (event.key === "Shift") return;
      const leave = releaseTab;
      releaseTab = false;
      if (
        leave ||
        event.key !== "Tab" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing
      )
        return;
      event.preventDefault();
      const direction = source.selectionDirection;
      const edit = indentation(
        source.value,
        source.selectionStart,
        source.selectionEnd,
        event.shiftKey,
      );
      if (
        edit.replacement === source.value.slice(edit.from, edit.to) &&
        event.shiftKey
      )
        return;
      source.setSelectionRange(edit.from, edit.to);
      // Native editing preserves the browser undo stack where supported.
      const command = edit.replacement ? "insertText" : "delete";
      if (!document.execCommand?.(command, false, edit.replacement)) {
        source.setRangeText(edit.replacement, edit.from, edit.to, "end");
        source.dispatchEvent(new Event("input", { bubbles: true }));
      }
      source.setSelectionRange(edit.start, edit.end, direction);
      updatePosition();
    },
    { signal },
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
      if (
        !document.querySelector("dialog[open]") &&
        event.key === "Enter" &&
        (event.ctrlKey || event.metaKey)
      ) {
        event.preventDefault();
        if (!cancelExecution && !event.repeat) runProgram();
      }
    },
    { signal },
  );

  translate(options.language);
  return {
    translate,
    load,
    getDraft,
    stop: stopRun,
    invalidate,
    resetOutput() {
      stopRun();
      clearOutput();
      setStatus("ready", text.ready);
    },
    showError,
    focusSource: () => source.focus(),
    dispose() {
      cancelExecution?.();
      outcome.remove();
      listeners.abort();
    },
  };
}
