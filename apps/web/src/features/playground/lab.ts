import type { InvocationResult, RoutineInfo, Snapshot } from "@algo/core";
import {
  createFields,
  generate,
  parseCall,
  syncLinks,
  type Field,
} from "@algo/testing";
import type { mountWorkspace } from "../../editor/workspace.js";
import { describeRunFailure } from "../../editor/text.js";
import type { RunRequest, RunResult } from "../../execution/protocol.js";
import { startExecution } from "../../execution/runner.js";
import { button, node, paintFields } from "./samples.js";
import "./lab.css";

function showResult(target: HTMLElement, result: InvocationResult) {
  target.replaceChildren();
  function display(name: string, after: Snapshot, before?: Snapshot) {
    const group = node("div", "", "result-group");
    group.append(node("strong", name));
    const previous = new Map(before?.entries.map((e) => [e.index, e.value]));
    const values = node("div", "", "result-values");
    const entries = new Map(after.entries.map((e) => [e.index, e.value]));
    const render = (s: string | undefined) =>
      s === undefined ? "—" : s === "" ? '""' : s;
    for (const key of new Set([...previous.keys(), ...entries.keys()])) {
      const value = node("span");
      if (key) value.append(node("small", "[" + key + "] "));
      if (before) {
        if (previous.get(key) !== entries.get(key))
          value.className = "modified";
        value.append(node("samp", render(previous.get(key))), " → ");
      }
      value.append(node("b", render(entries.get(key))));
      values.append(value);
    }
    if (!values.childNodes.length) values.append("No initialized cells");
    group.append(values);
    target.append(group);
  }
  if (result.returned) display("Return value", result.returned);
  for (const change of result.changes)
    display(change.name + " · Before → After", change.after, change.before);
  if (!target.childNodes.length)
    target.append(node("strong", "Procedure completed"));
}

export function createLab(
  workspace: ReturnType<typeof mountWorkspace>,
  markRow: (i: number) => void,
) {
  const root = document.querySelector<HTMLElement>("#playground-workspace")!;
  const side = root.querySelector(".side-panels")!;
  const stdin = root.querySelector(".input-panel")!;
  const run = document.querySelector<HTMLButtonElement>("#run")!;
  const output = node("div", "", "routine-result");
  root.querySelector("#output-body")!.prepend(output);
  const panel = node("section", "", "panel routine-lab");
  const bar = node("div", "", "panel-bar");
  const heading = node("h2", "Test routine");
  const generateAll = button("Generate all", () => {
    try {
      const samples = fields.map((f) =>
        f.link ? f.cells : generate(f.parameter, f.shape, f.settings),
      );
      fields.forEach((f, i) => (f.cells = samples[i]!));
      syncLinks(fields, true);
      reset();
      paint();
    } catch (e) {
      fail((e as Error).message);
    }
  });
  bar.append(heading, generateAll);
  const body = node("div", "", "lab-body");
  const select = node("select", "", "routine-picker");
  select.ariaLabel = "Routine to test";
  const message = node("div", "", "lab-error");
  message.role = "status";
  const inputs = node("div", "", "sample-fields");
  const quick = node("details");
  const form = node("form", "", "sample-line");
  const call = node("input");
  call.ariaLabel = "Quick call";
  call.spellcheck = false;
  const submit = node("button", "Run call", "lab-action");
  form.append(call, submit);
  quick.append(node("summary", "Quick call"), form);
  quick.append(
    node(
      "small",
      "Enter literal values, such as Somme([12, 5, 8], 3). Quote strings and characters.",
    ),
  );
  const extra = node("details");
  extra.append(node("summary", "Extra input for Lire"));
  body.append(select, message, inputs, quick, extra);
  panel.append(bar, body);
  const saved = new Map<string, Field[]>();
  let signatures: RoutineInfo[] = [];
  let fields: Field[] = [];
  let selected: RoutineInfo | undefined;
  let preferred = "";
  let timer: number | undefined, cancel: (() => void) | undefined;
  let pending = false,
    runWhenReady = false;
  let failure: Exclude<RunResult, { kind: "done" }> | undefined;
  const fail = (text: string) => {
    message.textContent = text;
    message.hidden = false;
  };
  function reset() {
    workspace.resetOutput();
    message.hidden = true;
  }
  function paint() {
    paintFields(inputs, fields, reset, fail);
    generateAll.disabled = !fields.length;
    call.placeholder =
      selected?.name +
      "(" +
      fields.map((f) => f.parameter.name).join(", ") +
      ")";
  }
  function choose(r: RoutineInfo, provided?: Field[]) {
    reset();
    preferred = select.value = r.name;
    selected = r;
    inputs.replaceChildren();
    fields = [];
    generateAll.disabled = true;
    if (r.unsupported) {
      fail(r.unsupported);
      return;
    }
    const key = JSON.stringify([!!workspace.getDraft().declarations, r]);
    fields = provided ?? saved.get(key) ?? createFields(r);
    if (saved.size >= 40 && !saved.has(key))
      saved.delete(saved.keys().next().value!);
    saved.set(key, fields);
    paint();
  }
  select.onchange = () => {
    call.value = "";
    choose(signatures.find((s) => s.name === select.value)!);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    try {
      const parsed = parseCall(signatures, call.value);
      choose(parsed.routine, parsed.fields);
      run.click();
    } catch (e) {
      fail((e as Error).message);
    }
  };
  function refresh(active: boolean, target?: string) {
    clearTimeout(timer);
    cancel?.();
    runWhenReady = false;
    pending = active;
    root.classList.toggle("testing", active);
    if (!active) {
      panel.remove();
      side.append(stdin);
      return;
    }
    if (!panel.isConnected) {
      side.prepend(panel);
      extra.append(stdin);
    }
    if (target !== undefined) {
      preferred = target;
      call.value = "";
      quick.open = false;
      extra.open = false;
      body.scrollTop = 0;
    }
    workspace.resetOutput();
    failure = undefined;
    selected = undefined;
    generateAll.disabled = true;
    select.disabled = true;
    quick.hidden = true;
    message.hidden = true;
    inputs.replaceChildren();
    if (!workspace.getDraft().source.trim()) {
      pending = false;
      select.replaceChildren(new Option("Waiting for a routine", ""));
      inputs.append(
        node(
          "small",
          "Write or paste a Fonction or Procédure in the editor. Its test inputs will appear here.",
        ),
      );
      return;
    }
    select.replaceChildren(new Option("Checking routines…", ""));
    timer = window.setTimeout(
      () => {
        function finish(result: RunResult) {
          pending = false;
          if (result.kind === "done" && result.signatures?.length) {
            signatures = result.signatures;
            select.disabled = false;
            quick.hidden = false;
            select.replaceChildren(
              ...signatures.map(
                (s) =>
                  new Option(
                    s.name +
                      " · " +
                      (s.returns ? "Function → " + s.returns : "Procedure"),
                    s.name,
                  ),
              ),
            );
            choose(
              signatures.find((s) => s.name === preferred) ?? signatures[0]!,
            );
          } else {
            failure =
              result.kind === "done"
                ? {
                    kind: "error",
                    message: "Write a function or procedure to start testing.",
                  }
                : result;
            select.replaceChildren(new Option("No routine ready", ""));
            fail(describeRunFailure(failure, "en"));
          }
          if (runWhenReady) {
            runWhenReady = false;
            run.click();
          }
        }
        try {
          cancel = startExecution(
            { ...workspace.getDraft(), routine: "inspect" },
            { onOutput() {}, onFinish: finish },
          );
        } catch {
          finish({
            kind: "error",
            message: "Unable to start the interpreter.",
          });
        }
      },
      target === undefined ? 220 : 0,
    );
  }
  function prepare(draft: RunRequest): RunRequest | undefined {
    if (pending) {
      runWhenReady = true;
      return;
    }
    if (failure) {
      const row = failure.kind === "diagnostic" ? failure.row : undefined;
      if (row !== undefined) markRow(row);
      workspace.showError(
        describeRunFailure(failure, "en"),
        failure.kind === "diagnostic" && row === undefined
          ? failure.diagnostic.span
          : undefined,
      );
      return;
    }
    if (!selected || selected.unsupported) {
      workspace.showError(
        selected?.unsupported ?? "Write a function or procedure first.",
      );
      return;
    }
    for (const f of fields) {
      if (f.link?.kind === "item" && !fields[f.link.source]!.cells.length) {
        workspace.showError(
          "Add values before choosing an item for " + f.parameter.name + ".",
        );
        return;
      }
    }
    message.hidden = true;
    return {
      ...draft,
      routine: {
        name: selected.name,
        args: fields.map(({ shape, cells }) => ({ shape, cells })),
      },
    };
  }
  return {
    refresh,
    prepare,
    selection: () => preferred,
    clear: () => output.replaceChildren(),
    finish(result: InvocationResult) {
      showResult(output, result);
      output.parentElement!.scrollTop = 0;
    },
  };
}
