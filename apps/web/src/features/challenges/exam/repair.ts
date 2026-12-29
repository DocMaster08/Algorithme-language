import { t, journal } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import type { Answer, FrozenTask } from "./attempt.js";
import { startExecution } from "../../../execution/runner.js";
import { describeRunFailure } from "../../../editor/text.js";

// Loaded only when a submitted paper is copied for practice. The worker
// gets the editable copy and the visible example, never the grading tests.
export function repairRun(
  task: FrozenTask,
  draft: Answer,
  school: boolean,
  signal: AbortSignal,
) {
  const section = el("section", "", "desk-run");
  const output = el("pre");
  output.role = "status";
  let stop: (() => void) | undefined;
  const run = action(t("Run sample", "Exécuter l’exemple"), () => {
    if (signal.aborted) return;
    output.textContent = t("Running…", "Exécution…");
    run.disabled = true;
    let lines = "";
    try {
      stop = startExecution(
        {
          source: draft.source,
          input: task.task.example[0],
          ...(school ? { declarations: draft.declarations } : {}),
          ...(task.driver ? { driver: task.driver } : {}),
        },
        {
          onOutput(text) {
            lines += text;
          },
          onFinish(result) {
            run.disabled = false;
            output.textContent =
              result.kind === "done"
                ? lines || t("No output", "Aucune sortie")
                : describeRunFailure(result, journal.language);
          },
        },
      );
    } catch {
      run.disabled = false;
      output.textContent = t(
        "Execution unavailable.",
        "Exécution indisponible.",
      );
    }
  });
  signal.addEventListener("abort", () => stop?.(), { once: true });
  section.append(run, output);
  return section;
}
