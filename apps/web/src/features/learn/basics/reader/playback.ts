import { traceButton } from "../../../playground/launch.js";
import { programRequest } from "../../trace-example.js";
import {
  compile,
  run,
  type ExecutionObserver,
  type Statement,
} from "@algo/core";
import { local, t } from "../../journal.js";
import type { Concept, Replay } from "./model.js";
import { esc, listing } from "./blocks.js";

type Frame = { name: string; values: Record<string, string> };
const format = (v: unknown) =>
  typeof v === "boolean"
    ? v
      ? "Vrai"
      : "Faux"
    : typeof v === "string"
      ? JSON.stringify(v)
      : String(v);

// Only bounded, authored scalar examples run here. Student programs always run
// in the assessment worker. Capture the values now, before the next mutation.
export async function record(example: Replay) {
  const built = compile(example.source, example.edition);
  if (!built.ok) throw Error(built.diagnostic.message);
  const statements: Statement[] = [],
    inputs = example.input.slice(),
    output: string[] = [];
  const frames: Frame[] = [{ name: t("Main", "Programme"), values: {} }];
  const history: {
    line: number;
    event: string;
    frames: Frame[];
    output: string[];
  }[] = [];
  const current = () => statements.at(-1)!;
  function save(event: string, line = current().span.start.line) {
    history.push({
      event,
      line,
      frames: frames.map((f) => ({ name: f.name, values: { ...f.values } })),
      output: output.slice(),
    });
  }
  const noop = () => {};
  let readIndex = 0;
  const observer: ExecutionObserver = {
    begin(s) {
      statements.push(s);
      readIndex = 0;
    },
    end() {
      statements.pop();
    },
    read: noop,
    member: noop,
    binary: noop,
    builtin: noop,
    file: noop,
    iteration: noop,
    output: noop,
    write(_, v) {
      const s = current();
      const target =
        s.kind === "AssignmentStatement"
          ? s.target
          : s.kind === "ReadStatement"
            ? s.targets[readIndex++]
            : undefined;
      const key =
        s.kind === "ForStatement"
          ? s.variableName
          : target?.kind === "Identifier"
            ? target.name
            : undefined;
      if (!key) return;
      const values = frames.at(-1)!.values;
      const old = values[key] ?? "·";
      values[key] = format(v);
      save(key + "   " + old + " → " + format(v));
    },
    enter(sub, params) {
      const frame: Frame = { name: sub.name.name, values: {} };
      frames.push(frame);
      save(t("Call ", "Appel ") + frame.name, sub.span.start.line);
      // Location.read is asynchronous. Capture the entry values before the
      // interpreter starts the routine, including recursive calls.
      const snapshot = history.at(-1)!.frames.at(-1)!;
      for (const [name, slot] of params)
        void slot.read(sub.span).then((v) => {
          frame.values[name] = snapshot.values[name] = format(v);
        });
    },
    exit(_, returned) {
      const f = frames.pop()!;
      const value = returned ?? f.values[f.name];
      save(
        t("Return from ", "Retour de ") +
          f.name +
          (value === undefined ? "" : " → " + String(value)),
      );
    },
  };
  const result = await run(built.value.program, {
    observer,
    readLine: async () => inputs.shift(),
    writeLine: (v) => {
      output.push(v);
      save(t("Display ", "Affichage ") + v);
    },
  });
  if (!result.ok) throw Error(result.diagnostic.message);
  return history;
}

async function player(host: HTMLElement, example: Replay, signal: AbortSignal) {
  let stopPlayback = () => {};
  const launch = traceButton(
    () => {
      stopPlayback();
      return programRequest(
        example.source,
        example.input.join("\n"),
        example.edition === "school",
      );
    },
    { signal },
  );
  host.append(launch);
  const steps = await record(example);
  if (signal.aborted || !host.isConnected || !steps.length) return;
  const body = host.querySelector("div")!;
  body.innerHTML =
    '<div class="replay-scene"></div><span class="sr-replay" role="status"></span><div class="replay-controls">' +
    [
      t("Restart", "Reprendre au début"),
      t("Back", "Précédent"),
      t("Play", "Lecture"),
      t("Next", "Suivant"),
      t("End", "Fin"),
    ]
      .map((s) => '<button type="button">' + s + "</button>")
      .join("") +
    "</div>";
  const buttons = body.querySelectorAll("button");
  let i = 0,
    timer: number | undefined;
  function draw() {
    const step = steps[i]!;
    const active = document.activeElement;
    const summary = body.querySelector<HTMLElement>(".sr-replay")!;
    summary.textContent =
      t("Step ", "Étape ") +
      (i + 1) +
      " / " +
      steps.length +
      " · " +
      step.event +
      " · " +
      t("Line ", "Ligne ") +
      step.line;
    body.querySelector(".replay-scene")!.innerHTML =
      listing(example.source, step.line) +
      '<div class="replay-state"><div>' +
      (i + 1) +
      " / " +
      steps.length +
      " · " +
      esc(step.event) +
      "</div>" +
      step.frames
        .map(
          (f) =>
            '<div class="replay-frame"><b>' +
            esc(f.name) +
            "</b>" +
            Object.entries(f.values)
              .map(
                ([key, value]) =>
                  "<span>" + esc(key) + " = " + esc(value) + "</span>",
              )
              .join("") +
            "</div>",
        )
        .join("") +
      (step.output.length
        ? "<div>" +
          t("Output", "Sortie") +
          " <samp>" +
          esc(step.output.join("\n")) +
          "</samp></div>"
        : "") +
      "</div>";
    buttons[0]!.disabled = buttons[1]!.disabled = i === 0;
    buttons[3]!.disabled = buttons[4]!.disabled = i === steps.length - 1;
    if (
      active instanceof HTMLButtonElement &&
      active.disabled &&
      body.contains(active)
    )
      buttons[2]!.focus({ preventScroll: true });
  }
  function pause() {
    window.clearInterval(timer);
    timer = undefined;
    buttons[2]!.textContent = t("Play", "Lecture");
  }
  function jump(n: number) {
    pause();
    i = n;
    draw();
  }
  buttons[0]!.onclick = () => jump(0);
  buttons[1]!.onclick = () => jump(i - 1);
  buttons[3]!.onclick = () => jump(i + 1);
  buttons[4]!.onclick = () => jump(steps.length - 1);
  buttons[2]!.onclick = () => {
    if (timer !== undefined) {
      pause();
      return;
    }
    if (i === steps.length - 1) jump(0);
    buttons[2]!.textContent = t("Pause", "Pause");
    timer = window.setInterval(() => {
      if (!host.isConnected) {
        pause();
        return;
      }
      i++;
      draw();
      if (i === steps.length - 1) pause();
    }, 1550);
  };
  stopPlayback = pause;
  body.querySelector(".replay-controls")!.append(launch);
  signal.addEventListener("abort", pause, { once: true });
  draw();
}
export function bindTeaching(
  root: HTMLElement,
  c: Concept,
  signal: AbortSignal,
) {
  for (const walk of root.querySelectorAll<HTMLElement>(".state-walk")) {
    const steps = walk.querySelectorAll<HTMLElement>("[data-step]");
    const prev = walk.querySelector<HTMLButtonElement>("[data-prev]")!,
      next = walk.querySelector<HTMLButtonElement>("[data-next]")!;
    let i = 0;
    function move(delta: number) {
      const target = i + delta;
      if (!steps[target]) return;
      steps[i]!.hidden = true;
      i = target;
      steps[i]!.hidden = false;
      walk.querySelector(".book-actions span")!.textContent =
        i + 1 + " / " + steps.length;
      prev.disabled = i === 0;
      next.disabled = i === steps.length - 1;
      if (next.disabled) prev.focus({ preventScroll: true });
      if (prev.disabled) next.focus({ preventScroll: true });
    }
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
  }
  const replays = root.querySelectorAll<HTMLElement>(".book-replay");
  const checks = root.querySelectorAll<HTMLFormElement>(".book-predict");
  let i = 0,
    j = 0;
  for (const b of c.blocks) {
    if (b.kind === "replay")
      void player(replays[i++]!, b, signal).catch(() => {
        /* the static example stays readable */
      });
    if (b.kind === "declaration") {
      const form = checks[j++]!;
      form.onsubmit = (e) => {
        e.preventDefault();
        const [name, definition] = Array.from(
          form.querySelectorAll("input"),
          (el) => el.value.trim().toLowerCase().replace(/\s+/g, " "),
        );
        form.querySelector("p")!.textContent =
          name !== b.name.toLowerCase()
            ? t(
                "Enter only the requested type name.",
                "Écris uniquement le nom du type demandé.",
              )
            : definition !== b.definition.toLowerCase()
              ? t(
                  "Use Tableau de … entiers with the cell count.",
                  "Utilise Tableau de … entiers avec le nombre de cases.",
                )
              : "✓ " +
                t(
                  "You can now declare T with type ",
                  "Tu peux maintenant déclarer T avec le type ",
                ) +
                b.name +
                ".";
      };
    }
    if (b.kind === "predict") {
      const form = checks[j++]!;
      form.onsubmit = (e) => {
        e.preventDefault();
        const value = form.querySelector("input")!.value;
        const ok = b.exact
          ? value === b.answer
          : value.trim().toLowerCase() === b.answer.toLowerCase();
        form.querySelector("p")!.textContent =
          (ok ? "✓ " : t("Try again. ", "Réessaie. ")) + local(b.why);
      };
    }
  }
}
