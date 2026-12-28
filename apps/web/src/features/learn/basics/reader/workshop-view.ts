import { traceButton } from "../../../playground/launch.js";
import { programRequest } from "../../trace-example.js";
import { splitDeclarations } from "@algo/core";
import type { Summary } from "@algo/grading";
import { local, t, journal } from "../../journal.js";
import { runCase } from "../../assessment.js";
import { describeRunFailure } from "../../../../editor/text.js";
import type { Attempt } from "../progress.js";
import type { PageId } from "./curriculum.js";
import { esc, listing } from "./blocks.js";
import { workshops, criteria } from "./workshops.js";

export function mountWorkshop(
  root: HTMLElement,
  id: PageId,
  attempt: Attempt,
  signal: AbortSignal,
  save: () => void,
) {
  const task = workshops[id];
  if (!task) return;
  const box = document.createElement("details");
  box.className = "book-lab workshop";
  box.innerHTML = `<summary>${t("Write and test the code", "Écris et teste le code")}</summary>
 <p>${esc(local(task.task))}</p>${listing(task.frame)}
 <label>${t("Replace □ with your code", "Remplace □ par ton code")}<textarea spellcheck="false" rows="9" maxlength="4000"></textarea></label>
 <div class="book-actions"><button type="button">←</button><button type="button" class="book-primary">${t("Test my code", "Tester mon code")}</button></div>
 <p role="status"></p><details><summary>${t("Hint", "Indice")}</summary><p>${esc(local(task.hint))}</p></details>
 <details><summary>${t("Worked solution", "Correction")}</summary>${listing(task.answer)}<p>${esc(local(task.hint))}</p></details>`;
  root.append(box);
  const area = box.querySelector("textarea")!,
    status = box.querySelector<HTMLElement>("[role=status]")!;
  const buttons = box.querySelectorAll("button");
  const submit = buttons[1]!;
  area.value = attempt.workshop ?? "";
  let version = 0;
  area.oninput = () => {
    version++;
    status.textContent = "";
    attempt.workshop = area.value;
    save();
  };
  buttons[0]!.ariaLabel = t(
    "Insert an assignment arrow",
    "Insérer une flèche d’affectation",
  );
  buttons[0]!.onclick = () => {
    area.setRangeText("←", area.selectionStart, area.selectionEnd, "end");
    area.dispatchEvent(new Event("input"));
    area.focus();
  };
  submit.after(
    traceButton(
      () =>
        programRequest(
          task.frame.replace("□", () => area.value),
          task.tests[0]![0],
          !task.edition,
        ),
      { signal },
    ),
  );
  submit.onclick = async () => {
    if (!area.value.trim()) {
      area.focus();
      return;
    }
    const ticket = version;
    const full = task.frame.replace("□", () => area.value);
    const { source, rows } = task.edition
      ? { source: full, rows: undefined }
      : splitDeclarations(full);
    const summaries: Summary[] = [];
    submit.disabled = true;
    try {
      for (const [index, [input, answer]] of task.tests.entries()) {
        status.textContent =
          t("Checking ", "Test ") + (index + 1) + " / " + task.tests.length;
        const trial = await runCase(
          {
            source,
            input,
            trace: true,
            ...(rows ? { declarations: rows } : {}),
          },
          signal,
        );
        if (!trial || !box.isConnected || ticket !== version) return;
        if (trial.result.kind !== "done") {
          status.textContent = describeRunFailure(
            trial.result,
            journal.language,
          );
          return;
        }
        if (trial.output.trimEnd() !== answer) {
          status.textContent =
            t("Input", "Entrée") +
            "  " +
            input.split("\n").join(" · ") +
            "\n" +
            t("Expected", "Attendu") +
            "  " +
            (answer || "∅") +
            "\n" +
            t("Received", "Obtenu") +
            "  " +
            (trial.output.trimEnd() || "∅");
          return;
        }
        if (trial.result.summary) summaries.push(trial.result.summary);
      }
      const missed = criteria[id]?.find((c) => !c.pass(summaries));
      status.textContent = missed
        ? t(...missed.label)
        : "✓ " + t("All cases passed.", "Tous les tests sont réussis.");
    } finally {
      submit.disabled = false;
    }
  };
}
