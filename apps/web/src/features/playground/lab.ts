import { t, journal } from "../learn/journal.js";
import type { InvocationResult, RoutineInfo, Snapshot } from "@algo/core";
import {
  createFields,
  generateSample,
  updateSample,
  argument,
  parseCall,
  syncLinks,
  type Field,
} from "@algo/testing";
import type { mountWorkspace } from "../../editor/workspace.js";
import { describeRunFailure } from "../../editor/text.js";
import type { RunRequest, RunResult } from "../../execution/protocol.js";
import { startExecution } from "../../execution/runner.js";
import { button, node, paintFields, virtualFiles } from "./samples.js";
import "./lab.css";

function showResult(target: HTMLElement, result: InvocationResult) {
  target.replaceChildren();
  function display(name: string, after: Snapshot, before?: Snapshot) {
    const group = node("div", "", "result-group");
    if (after.chain) {
      group.append(node("strong", name));
      const original = new Map(
        before?.chain?.map((id, i) => [id, before.entries[i]?.value]),
      );
      function chain(title: string, snapshot: Snapshot) {
        const line = node("div", "", "result-values result-chain");
        if (title) line.append(node("small", title));
        for (const [i, e] of snapshot.entries.entries()) {
          if (i)
            line.append(
              snapshot.doublyLinked && i < snapshot.chain!.length ? "↔" : "→",
            );
          const cell = node("span", e.value || '""');
          const id = snapshot.chain?.[i];
          if (
            title === t("After", "Après") &&
            id !== undefined &&
            original.get(id) !== e.value
          )
            cell.className = "modified";
          cell.title = e.index;
          line.append(cell);
        }
        group.append(line);
      }
      if (before) chain(t("Before", "Avant"), before);
      chain(before ? t("After", "Après") : "", after);
      target.append(group);
      return;
    }
    group.append(node("strong", before ? name + " · Before → After" : name));
    const previous = new Map(before?.entries.map((e) => [e.index, e.value]));
    const values = node("div", "", "result-values");
    const entries = new Map(after.entries.map((e) => [e.index, e.value]));
    const render = (s: string | undefined) =>
      s === undefined ? "—" : s === "" ? '""' : s;
    for (const key of new Set([...previous.keys(), ...entries.keys()])) {
      const value = node("span");
      if (key)
        value.append(
          node(
            "small",
            (/^-?\d+(,-?\d+)?$/.test(key) ? "[" + key + "]" : key) + " ",
          ),
        );
      if (before) {
        if (previous.get(key) !== entries.get(key))
          value.className = "modified";
        value.append(node("samp", render(previous.get(key))), " → ");
      }
      value.append(node("b", render(entries.get(key))));
      values.append(value);
    }
    if (!values.childNodes.length)
      values.append(t("No initialized cells", "Aucune case initialisée"));
    group.append(values);
    target.append(group);
  }
  if (result.returned)
    display(t("Return value", "Valeur retournée"), result.returned);
  for (const change of result.changes)
    display(
      change.file ? t("File · ", "Fichier · ") + change.name : change.name,
      change.after,
      change.file &&
        JSON.stringify(change.before) === JSON.stringify(change.after)
        ? undefined
        : change.before,
    );
  if (!target.childNodes.length)
    target.append(
      node("strong", t("Procedure completed", "Procédure terminée")),
    );
}

export function createLab(
  workspace: ReturnType<typeof mountWorkspace>,
  markRow: (i: number) => void,
  onEdit: () => void,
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
        f.link ? undefined : generateSample(f.parameter, f.shape, f.settings),
      );
      fields.forEach((f, i) => {
        if (samples[i]) updateSample(f, samples[i]!);
      });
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
      'Use [12, 5, 8] for a list or array, {nom: "Nour", note: 15} for a record, and nil for an empty pointer.',
    ),
  );
  const extra = node("details");
  extra.append(node("summary", "Extra input for Lire"));
  const fixtures = virtualFiles(() => workspace.resetOutput());
  body.append(select, message, inputs, quick, extra, fixtures.section);
  panel.append(bar, body);
  const saved = new Map<string, Field[]>();
  // Capture generated values and nested sample changes as well as typing.
  for (const event of ["input", "change", "submit", "click"])
    panel.addEventListener(event, (e) => {
      if (event !== "click" || (e.target as Element).closest("button"))
        onEdit();
    });
  let signatures: RoutineInfo[] = [];
  let fields: Field[] = [];
  let selected: RoutineInfo | undefined;
  let preferred = "";
  let timer: number | undefined, cancel: (() => void) | undefined;
  let pending = false,
    runWhenReady: HTMLButtonElement | undefined;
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
    try {
      fields = provided ?? saved.get(key) ?? createFields(r);
    } catch (e) {
      selected = undefined;
      fail((e as Error).message);
      return;
    }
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
  function showSignatures() {
    select.replaceChildren(
      ...signatures.map(
        (s) =>
          new Option(
            s.name +
              " · " +
              (s.returns
                ? t("Function → ", "Fonction → ") + s.returns
                : t("Procedure", "Procédure")),
            s.name,
          ),
      ),
    );
  }
  function refresh(active: boolean, target?: string) {
    clearTimeout(timer);
    cancel?.();
    runWhenReady = undefined;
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
      select.replaceChildren(
        new Option(t("Waiting for a routine", "En attente d’un module"), ""),
      );
      inputs.append(
        node(
          "small",
          t(
            "Write or paste a Fonction or Procédure in the editor. Its test inputs will appear here.",
            "Écris ou colle une fonction ou une procédure. Ses entrées apparaîtront ici.",
          ),
        ),
      );
      return;
    }
    select.replaceChildren(
      new Option(t("Checking routines…", "Vérification des modules…"), ""),
    );
    timer = window.setTimeout(
      () => {
        function finish(result: RunResult) {
          pending = false;
          if (result.kind === "done" && result.signatures?.length) {
            signatures = result.signatures;
            select.disabled = false;
            quick.hidden = false;
            showSignatures();
            choose(
              signatures.find((s) => s.name === preferred) ?? signatures[0]!,
            );
          } else {
            failure =
              result.kind === "done"
                ? {
                    kind: "error",
                    message: t(
                      "Write a function or procedure to start testing.",
                      "Écris une fonction ou une procédure pour commencer.",
                    ),
                  }
                : result;
            select.replaceChildren(
              new Option(t("No routine ready", "Aucun module disponible"), ""),
            );
            fail(describeRunFailure(failure, journal.language));
          }
          if (runWhenReady) {
            const trigger = runWhenReady;
            runWhenReady = undefined;
            trigger.click();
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
            message: t(
              "Unable to start the interpreter.",
              "Impossible de démarrer l’interpréteur.",
            ),
          });
        }
      },
      target === undefined ? 220 : 0,
    );
  }
  function prepare(draft: RunRequest, trigger = run): RunRequest | undefined {
    if (pending) {
      runWhenReady = trigger;
      return;
    }
    if (failure) {
      const row = failure.kind === "diagnostic" ? failure.row : undefined;
      if (row !== undefined) markRow(row);
      workspace.showError(
        describeRunFailure(failure, journal.language),
        failure.kind === "diagnostic" && row === undefined
          ? failure.diagnostic.span
          : undefined,
      );
      return;
    }
    if (!selected || selected.unsupported) {
      workspace.showError(
        selected?.unsupported ??
          t(
            "Write a function or procedure first.",
            "Écris d’abord une fonction ou une procédure.",
          ),
      );
      return;
    }
    for (const f of fields) {
      if (
        f.link?.kind === "item" &&
        (fields[f.link.source]!.nil || !fields[f.link.source]!.cells.length)
      ) {
        workspace.showError(
          t(
            "Add values before choosing an item for ",
            "Ajoute des valeurs avant de choisir un élément pour ",
          ) +
            f.parameter.name +
            ".",
        );
        return;
      }
    }
    message.hidden = true;
    return {
      ...draft,
      routine: {
        name: selected.name,
        args: fields.map(argument),
        textFiles: fixtures.files,
      },
    };
  }
  return {
    translate() {
      heading.textContent = t("Test routine", "Tester un module");
      generateAll.textContent = t("Generate all", "Tout générer");
      select.ariaLabel = t("Routine to test", "Module à tester");
      call.ariaLabel = t("Quick call", "Appel rapide");
      quick.querySelector("summary")!.textContent = call.ariaLabel;
      quick.querySelector("small")!.textContent = t(
        'Use [12, 5, 8] for a list or array, {nom: "Nour", note: 15} for a record, and nil for an empty pointer.',
        'Utilise [12, 5, 8] pour une liste ou un tableau, {nom: "Nour", note: 15} pour un enregistrement et nil pour un pointeur vide.',
      );
      extra.querySelector("summary")!.textContent = t(
        "Extra input for Lire",
        "Entrées pour Lire",
      );
      submit.textContent = t("Run call", "Exécuter");
      fixtures.translate();
      if (selected) {
        showSignatures();
        select.value = selected.name;
        paint();
      }
    },
    refresh,
    prepare,
    selection: () => preferred,
    snapshot: () =>
      structuredClone({
        samples: [...saved],
        call: call.value,
        files: fixtures.files,
      }),
    restore(data?: {
      samples: [string, Field[]][];
      call: string;
      files: typeof fixtures.files;
    }) {
      saved.clear();
      for (const [key, values] of data?.samples ?? [])
        saved.set(key, structuredClone(values));
      call.value = data?.call ?? "";
      quick.open = !!call.value;
      fixtures.files.splice(
        0,
        fixtures.files.length,
        ...structuredClone(data?.files ?? []),
      );
      fixtures.translate();
    },
    clear: () => output.replaceChildren(),
    finish(result: InvocationResult) {
      showResult(output, result);
      output.parentElement!.scrollTop = 0;
    },
  };
}
