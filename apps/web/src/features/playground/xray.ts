import { observe, predictionSkill, promptId } from "./revision.js";
import { listingSource } from "./trace-request.js";
import { mountComparison } from "./compare-view.js";
import { mountPredict } from "./predict-view.js";
import { startExecution } from "../../execution/runner.js";
import type { RunRequest, RunResult } from "../../execution/protocol.js";
import { highlightTokens } from "../../editor/workspace.js";
import { describeRunFailure, editorText } from "../../editor/text.js";
import { t, journal } from "../learn/journal.js";
import { Timeline } from "./timeline.js";
import { mountCalls } from "./calls.js";
import "./xray.css";
import "./explain.css";
import "./structures.css";
import "./calls.css";
import { mountStructures } from "./structures.js";
import { mountExplanation } from "./explain.js";

const textNode = (name: string, text: string, css = "") => {
  const el = document.createElement(name);
  el.className = css;
  el.textContent = text;
  return el;
};
import { icon, logo } from "./visualizer-button.js";
const play = icon("M6 4l13 8-13 8Z");
const pause = icon("M8 5v14M16 5v14");
const playLabel = () => play + t("Play", "Lecture");
const render = () => `
<header class="xr-title">
<div class="xr-logo">${logo}</div><h2 id="xr-title">Algo X-Ray</h2>
<span class="xr-version"></span>
<button class="xp-toggle" aria-pressed="false" aria-controls="xp-panel" disabled>${icon("M7 8a5 5 0 1 1 8 4c-2 1-3 2-3 4m0 4h.01")}${t("Predict", "Prédire")}</button>
<button class="xi-toggle" disabled>${icon("M4 4h5v16H4zM15 4h5v16h-5z")}${t("What if?", "Et si ?")}</button>
<button class="xc-toggle" aria-expanded="false" aria-controls="xc-panel" hidden>${icon("M3 6l9-4 9 4-9 4-9-4Zm0 6 9 4 9-4M3 18l9 4 9-4")}${t("Calls", "Appels")} <span></span></button>
<button class="xr-close" aria-label="${t("Close debugger", "Fermer le débogueur")}">${icon("M6 6l12 12M18 6L6 18")}</button>
</header>
<div class="xr-body">
<section class="xr-program">
<div class="xr-pane-head"><strong>${t("Program", "Programme")}</strong><span class="xr-line"></span></div>
<div class="xr-source" aria-describedby="xr-key-help" tabindex="0" role="region" aria-label="${t("Program listing", "Code du programme")}"></div>
<span id="xr-key-help" class="xr-sr">${t("Tab to a line number. Use Up and Down to move between executable lines, then Enter to toggle a breakpoint.", "Utilise Tab pour atteindre un numéro, les flèches haut et bas pour changer de ligne et Entrée pour activer ou retirer un point d’arrêt.")}</span><div class="xr-help"><span aria-hidden="true"></span>${t("Select a line number to set a breakpoint.", "Clique sur un numéro de ligne pour placer un point d’arrêt.")}</div>
</section>
<div class="xr-inspector">
<section class="xp-panel" id="xp-panel" aria-live="polite"></section>
<section id="xc-panel" class="xc-panel" aria-label="${t("Call stack", "Pile d’appels")}">
<div class="xc-event" role="status"></div>
<div class="xc-list" role="group" aria-label="${t("Select a frame", "Choisir un cadre")}"></div>
<div class="xc-detail" tabindex="0" role="region" aria-label="${t("Scope and parameters", "Portée et paramètres")}"></div>
<p class="xc-notice" hidden>${t("Partial view. Some values or frames are shortened.", "Vue partielle. Certaines valeurs ou certains cadres sont abrégés.")}</p>
</section>
<section class="xv-panel">
 <div class="xv-head" data-label="${t("Memory & output", "Mémoire et sortie")}"><h3 class="xv-title"></h3><span class="xv-origin"></span>
 <button class="xv-swap"></button>
 <button class="xv-expand" aria-controls="xv-scene">${icon("M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6")}</button></div>
 <div class="xv-stage" id="xv-scene" tabindex="0" role="region" aria-label="${t("Step explanation", "Explication de l’étape")}"></div>
</section>
<section class="xr-memory">
<div class="xr-pane-head"><h3>${t("Memory", "Mémoire")}</h3><select class="xr-scope" aria-label="${t("Call frame", "Cadre d’appel")}"></select></div>
<div class="xr-table" tabindex="0" role="region" aria-label="${t("Memory values", "Valeurs en mémoire")}"><table><thead><tr><th>${t("Name", "Nom")}</th><th>Type</th><th>${t("Value", "Valeur")}</th></tr></thead><tbody></tbody></table>
<p class="xr-empty"></p><p class="xr-cut" hidden>${t("Partial view. Large values or deep frames are shortened.", "Vue partielle. Certaines valeurs ou piles d’appels ont été abrégées.")}</p></div>
</section>
<section class="xr-console">
<div class="xr-pane-head"><h3>${t("Output", "Sortie")}</h3><span class="xr-input"></span></div>
<pre tabindex="0" role="region" aria-label="${t("Program output", "Sortie du programme")}"></pre>
</section>
</div>
</div>
<footer class="xr-controls">
<div class="xr-fault" role="alert" hidden></div>
<div class="xr-progress"><span class="xr-count"></span><input type="range" min="0" value="0" max="0" aria-label="${t("Recorded history", "Historique enregistré")}"><strong role="status"></strong></div>
<div class="xr-buttons">
<button data-act="first" title="${t("Return to start", "Retour au début")}" aria-label="${t("Return to start", "Retour au début")}">${icon("M4 5v14M19 5L8 12l11 7Z")}</button>
<button data-act="back">${icon("M15 6l-6 6 6 6")}${t("Back", "Retour")}</button>
<button data-act="step" class="xr-primary">${t("Step", "Pas suivant")}${icon("M9 6l6 6-6 6")}</button>
<button data-act="play"></button>
<select class="xr-speed" aria-label="${t("Playback speed", "Vitesse de lecture")}"><option value="1600">0.5×</option><option value="800" selected>1×</option><option value="400">2×</option><option value="200">4×</option></select>
<button data-act="continue">${icon("M4 5l10 7-10 7ZM19 5v14")}${t("Continue", "Continuer")}</button>
</div></footer>`;

export function visualize(
  request: RunRequest,
  markRow: (row: number) => void,
  options: import("./launch.js").LaunchOptions = {},
) {
  request = { ...request, debugSeed: Math.floor(Math.random() * 4294967296) };
  const opener = document.activeElement;
  const dialog = document.createElement("dialog");
  dialog.className = "xray";
  dialog.setAttribute("aria-labelledby", "xr-title");
  dialog.innerHTML = render();
  document.body.append(dialog);
  const get = <T extends HTMLElement = HTMLElement>(s: string) =>
    dialog.querySelector<T>(s)!;
  const action = (key: string) =>
    get<HTMLButtonElement>('[data-act="' + key + '"]');
  const source = get(".xr-source"),
    memory = get("tbody"),
    consoleBox = get("pre"),
    scope = get<HTMLSelectElement>(".xr-scope"),
    range = get<HTMLInputElement>("input"),
    speed = get<HTMLSelectElement>(".xr-speed"),
    status = get(".xr-progress [role=status]"),
    fault = get(".xr-fault");
  const history = new Timeline();
  const showExplanation = mountExplanation(dialog);
  const structureView = mountStructures(dialog);
  let errorLine: number | undefined;
  const code = listingSource(request);
  const predict = mountPredict(dialog, history, code, {
    pause: pauseRun,
    draw,
    run: () => playRun("continue"),
    seek,
    record: (a) =>
      observe(
        predictionSkill(history.moments, a),
        !!request.declarations,
        a.correct,
        promptId(code.split("\n")[history.moments[a.index]!.line - 1] ?? ""),
      ),
  });
  const compareView = mountComparison(
    dialog,
    request,
    options.repairDeclarations,
  );
  const whatIf = get<HTMLButtonElement>(".xi-toggle");
  whatIf.onclick = () => {
    pauseRun();
    controls();
    compareView.open(
      history.index,
      history.atBreakpoint ? history.current!.line : (activeLine() ?? 1),
    );
  };
  const activeLine = () =>
    (history.latest ? errorLine : undefined) ??
    (predict.asking() ? history.current?.line : history.displayLine);
  let output = "",
    mode: "step" | "play" | "continue" = "step",
    lastLine: HTMLElement | undefined;
  let failure = "",
    focusedId: number | undefined,
    timer: number | undefined;
  let resume: (() => void) | undefined, stop: (() => void) | undefined;
  let pending = true;
  const rows: HTMLElement[] = [];
  get(".xr-version").textContent = request.declarations
    ? "V1 · Lycée"
    : "V2 · Faculté";
  // The source is read-only while inspecting this exact run. Use text nodes
  // throughout so learner code, variable values and output stay literal.
  function listing() {
    const stops: HTMLButtonElement[] = [];
    let selected = 0;
    let row: HTMLElement;
    function start() {
      const n = rows.length + 1;
      row = textNode("div", "", "xr-row");
      if (history.executable.has(n)) {
        const toggle = document.createElement("button");
        toggle.textContent = String(n);
        const position = stops.length;
        toggle.tabIndex = position ? -1 : 0;
        stops.push(toggle);
        toggle.onfocus = () => {
          stops[selected]!.tabIndex = -1;
          selected = position;
          toggle.tabIndex = 0;
        };
        toggle.onkeydown = (e) => {
          const target =
            e.key === "ArrowDown"
              ? position + 1
              : e.key === "ArrowUp"
                ? position - 1
                : e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? stops.length - 1
                    : undefined;
          if (target === undefined || e.ctrlKey || e.altKey || e.metaKey)
            return;
          e.preventDefault();
          stops[target]?.focus();
        };
        toggle.setAttribute(
          "aria-label",
          t("Breakpoint on line ", "Point d’arrêt à la ligne ") + n,
        );
        toggle.setAttribute("aria-pressed", "false");
        toggle.onclick = () => {
          history.toggle(n);
          toggle.setAttribute(
            "aria-pressed",
            String(history.breakpoints.has(n)),
          );
        };
        row.append(toggle);
      } else row.append(textNode("span", String(n)));
      rows.push(row);
      source.append(row);
    }
    start();
    highlightTokens(code, (token, style) => {
      token.split("\n").forEach((piece, i) => {
        if (i) start();
        if (piece)
          row.append(
            style
              ? textNode("span", piece, style)
              : document.createTextNode(piece),
          );
      });
    });
  }
  const drawCalls = mountCalls(dialog, history, (id) => {
    scope.value = String(id);
    focusedId = id === history.current?.frames[0]?.id ? undefined : id;
    drawFrame();
  });
  function drawFrame() {
    const m = history.current;
    const frame = m?.frames.find((f) => f.id === Number(scope.value));
    if (!frame || !m) return;
    drawCalls(frame.id);
    const before = history.previousFrame(frame.id);
    structureView.draw(frame, before, m, history.moments[history.index - 1]);
    const previous = new Map(before?.cells.map((cell) => [cell.name, cell]));
    const fragment = document.createDocumentFragment();
    for (const cell of frame.cells) {
      const tr = document.createElement("tr");
      const old = previous.get(cell.name);
      const changed =
        before &&
        (!old || cell.value !== old.value || cell.state !== old.state);
      const label =
        cell.state === "unset"
          ? t("Unset", "Non initialisé")
          : cell.state === "unavailable"
            ? t("Unavailable", "Indisponible")
            : cell.state === "released"
              ? cell.value + t(" · released", " · libéré")
              : cell.value;
      const result = textNode("td", label);
      if (cell.state !== "value") result.className = "xr-muted";
      if (changed) {
        tr.className = "xr-change";
        result.prepend(textNode("span", (old?.value ?? "—") + " → ", "xr-old"));
      }
      tr.append(
        textNode("th", cell.name),
        textNode("td", (cell.byReference ? "Var " : "") + cell.type),
        result,
      );
      fragment.append(tr);
    }
    memory.replaceChildren(fragment);
    get(".xr-empty").hidden = !!frame.cells.length;
    get(".xr-empty").textContent = t(
      "No variables in this frame.",
      "Aucune variable dans ce cadre.",
    );
  }
  scope.onchange = () => {
    get(".xr-table").scrollTop = 0;
    focusedId = Number(scope.value);
    drawFrame();
  };

  function controls() {
    const busy = mode !== "step";
    whatIf.disabled = pending || busy || !history.current;
    const end = history.latest && !resume && !pending;
    const active = document.activeElement;
    action("first").disabled = action("back").disabled =
      history.index <= 0 || pending;
    action("step").disabled = pending || end || busy;
    action("play").disabled = !busy && (pending || end);
    action("continue").disabled = busy || pending || end;
    const playing = action("play");
    const label = busy ? pause + t("Pause", "Pause") : playLabel();
    if (playing.dataset.mode !== mode) {
      playing.innerHTML = label;
      playing.dataset.mode = mode;
    }
    range.disabled = history.moments.length < 2 || pending;
    if (
      active instanceof HTMLButtonElement &&
      active.disabled &&
      dialog.contains(active)
    ) {
      const next = [
        action("step"),
        action("back"),
        action("play"),
        get<HTMLButtonElement>(".xr-close"),
      ].find((btn) => !btn.disabled);
      next?.focus({ preventScroll: true });
    }
  }
  function revealLine() {
    if (!dialog.open || !lastLine || !source.clientHeight) return;
    const y = lastLine.offsetTop;
    if (
      y < source.scrollTop ||
      y + lastLine.offsetHeight + 6 > source.scrollTop + source.clientHeight
    )
      source.scrollTop = Math.max(0, y - source.clientHeight / 3);
  }
  function highlight(line: number) {
    const target = rows[line - 1];
    if (lastLine !== target) {
      lastLine?.removeAttribute("aria-current");
      target?.setAttribute("aria-current", "step");
      lastLine = target;
      revealLine();
    }
    get(".xr-line").textContent = t("Line ", "Ligne ") + line;
  }
  function draw() {
    const m = history.current;
    controls();
    predict.render(pending || mode !== "step", !!failure && history.latest);
    if (m) {
      highlight(activeLine()!);
      showExplanation(m, history.moments[history.index - 1]);
      scope.replaceChildren(
        ...m.frames.map(
          (f, i) => new Option(m.depth - i + " · " + f.name, String(f.id)),
        ),
      );
      if (focusedId !== undefined && m.frames.some((f) => f.id === focusedId))
        scope.value = String(focusedId);
      else focusedId = undefined;
      drawFrame();
      get(".xr-cut").hidden = !m.truncated;
      range.max = String(history.moments.length - 1);
      range.value = String(history.index);
      get(".xr-count").textContent =
        t("Step ", "Étape ") +
        (history.index + 1) +
        " / " +
        history.moments.length;
      range.setAttribute(
        "aria-valuetext",
        get(".xr-count").textContent! + " · " + get(".xr-line").textContent,
      );
      get(".xr-input").textContent =
        t("Inputs read", "Entrées lues") + " · " + m.inputs;
      const shown = output.slice(0, m.outputEnd);
      consoleBox.textContent = shown || t("No output yet", "Aucune sortie");
      consoleBox.classList.toggle("xr-muted", !shown);
      consoleBox.scrollTop = consoleBox.scrollHeight;
    } else {
      get(".xr-count").textContent = "—";
      scope.hidden = true;
    }
    if (m) scope.hidden = false;
    fault.hidden = !(failure && history.latest);
    fault.textContent = fault.hidden ? "" : failure;
    const description = !fault.hidden
      ? t("Stopped", "Arrêt")
      : !m
        ? t("Preparing…", "Préparation…")
        : m.phase === "complete"
          ? t("Finished", "Terminé")
          : m.phase === "return"
            ? t("Return", "Retour")
            : history.atBreakpoint
              ? t("Breakpoint", "Point d’arrêt")
              : t("Next", "Suite");
    status.setAttribute("aria-live", mode === "step" ? "polite" : "off");
    status.title = status.textContent =
      description +
      (m?.result !== undefined
        ? " → " + m.result
        : m && m.phase === "before"
          ? " · " + t("line ", "ligne ") + m.line
          : "");
  }
  function pauseRun() {
    clearTimeout(timer);
    mode = "step";
  }
  function schedule() {
    if (mode === "step" || pending) return;
    // Even Continue yields to the browser between steps, so Pause and
    // Escape stay responsive on long loops or a replay of saved points.
    timer = window.setTimeout(
      advance,
      mode === "continue" ? 0 : Number(speed.value),
    );
  }
  function arrived() {
    if (
      predict.arriving() ||
      history.atBreakpoint ||
      history.current?.phase === "complete" ||
      (history.latest && failure)
    )
      pauseRun();
    if (mode !== "continue" || history.index % 30 === 0) draw();
    schedule();
  }
  function advance() {
    if (pending) return;
    if (!history.latest) {
      history.seek(history.index + 1);
      arrived();
    } else if (resume) {
      pending = true;
      const step = resume;
      resume = undefined;
      step();
    } else {
      pauseRun();
      draw();
    }
  }
  function seek(index: number) {
    if (pending) return;
    pauseRun();
    predict.reset();
    history.seek(index);
    draw();
  }
  function playRun(next: "play" | "continue") {
    if (mode !== "step") {
      pauseRun();
      draw();
      return;
    }
    mode = next;
    controls();
    predict.render(true, false);
    advance();
  }
  action("back").onclick = () => seek(history.index - 1);
  action("first").onclick = () => seek(0);
  action("step").onclick = advance;
  action("play").onclick = () => playRun("play");
  action("continue").title = t(
    "Run to the next breakpoint or the end",
    "Aller au prochain point d’arrêt ou à la fin",
  );
  action("continue").onclick = () => playRun("continue");
  speed.onchange = () => {
    clearTimeout(timer);
    schedule();
  };
  range.oninput = () => seek(range.valueAsNumber);
  dialog.onkeydown = (event) => {
    if (
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLSelectElement ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (event.target instanceof HTMLElement &&
        (event.target === source ||
          event.target.matches('[tabindex="0"]:not(button)')))
    )
      return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    action(event.key === "ArrowLeft" ? "back" : "step").click();
  };
  const close = get<HTMLButtonElement>(".xr-close");
  close.onclick = () => dialog.close();
  // Resize only repositions the viewport. Avoid changing the observed
  // layout during delivery, especially while the dialog is closing.
  let revealRequest = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(revealRequest);
    revealRequest = requestAnimationFrame(revealLine);
  });
  observer.observe(source);
  const dismiss = () => dialog.close();
  options.signal?.addEventListener("abort", dismiss, { once: true });
  const dispose = () => {
    if (!dialog.isConnected) return;
    options.signal?.removeEventListener("abort", dismiss);
    observer.disconnect();
    cancelAnimationFrame(revealRequest);
    structureView.dispose();
    compareView.dispose();
    pauseRun();
    stop?.();
    dialog.remove();
    if (
      opener instanceof HTMLElement &&
      opener.isConnected &&
      document.activeElement === document.body
    )
      opener.focus();
    options.onClose?.();
    window.removeEventListener("pagehide", dispose);
  };
  dialog.onclose = dispose;
  window.addEventListener("pagehide", dispose);
  dialog.showModal();
  draw();
  if (options.repair) compareView.compareRepair(options.repair());
  function finish(result: RunResult) {
    pending = false;
    resume = undefined;
    pauseRun();
    if (result.kind !== "done") {
      if (result.kind === "diagnostic" && result.row === undefined)
        errorLine = result.diagnostic.span.start.line;
      if (
        result.kind === "diagnostic" &&
        /^Array index -?\d+ is out of bounds/.test(result.diagnostic.message)
      )
        observe("index", !!request.declarations, false);
      failure = describeRunFailure(result, journal.language);
      if (result.kind === "diagnostic" && result.row !== undefined)
        markRow(result.row);
      if (!history.current) {
        dialog.classList.add("xv-error");
        if (!rows.length && sourceAllowed) listing();
        if (result.kind === "diagnostic" && result.row === undefined)
          highlight(result.diagnostic.span.start.line);
        get(".xr-empty").textContent = t(
          "Close X-Ray to edit your program.",
          "Ferme X-Ray pour modifier ton programme.",
        );
      }
    }
    draw();
  }
  let target = options.startLine;
  let outputTarget = options.predictOutput;
  let writes = 0;
  const sourceAllowed =
    code.length <= 100_000 && code.split("\n").length <= 3000;
  if (!sourceAllowed) {
    finish({
      kind: "error",
      message: t(
        "X-Ray supports up to 3,000 lines and 100,000 characters.",
        "X-Ray accepte jusqu’à 3 000 lignes et 100 000 caractères.",
      ),
    });
    return;
  }
  try {
    stop = startExecution(request, {
      onOutput: (chunk) => {
        output += chunk;
      },
      onStep(point, next) {
        pending = false;
        if (!history.add(point, output.length)) {
          stop?.();
          finish({
            kind: "error",
            message: t(
              "Recording limit reached. Rewind to inspect the recorded steps or try a smaller input.",
              "Limite d’enregistrement atteinte. Reviens sur les étapes enregistrées ou essaie une entrée plus petite.",
            ),
          });
          return;
        }
        if (history.index === 0) listing();
        if (point.phase !== "complete") resume = next;
        if (target !== undefined || outputTarget !== undefined) {
          // Stop before writing the first discrepant line. On long runs keep
          // the session interactive by falling back to a nearer prediction.
          const atOutput =
            point.prompt?.kind === "write" && writes++ === outputTarget;
          if (
            point.line === target ||
            atOutput ||
            (outputTarget !== undefined &&
              history.index >= 300 &&
              point.prompt) ||
            point.phase === "complete" ||
            history.atBreakpoint
          ) {
            target = undefined;
            outputTarget = undefined;
            pauseRun();
            predict.enable(true);
          } else if (history.index === 0) mode = "continue";
        } else if (history.index === 0 && options.predict) predict.enable(true);
        arrived();
      },
      onFinish: finish,
    });
  } catch {
    finish({
      kind: "error",
      message: editorText[journal.language].workerError,
    });
  }
}
