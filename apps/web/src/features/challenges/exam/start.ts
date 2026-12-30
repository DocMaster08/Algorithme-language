import { t } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import type { Paper } from "./generate.js";
import { criteria } from "../../../grading/rubrics.js";
import { allocation } from "./rubric.js";
import { marks } from "./instructions.js";

export function dialog(parent: HTMLElement, heading: string) {
  const modal = el("dialog", "", "desk-dialog");
  const title = el("h2", heading);
  title.id = "exam-dialog-title";
  modal.setAttribute("aria-labelledby", title.id);
  modal.append(title);
  parent.append(modal);
  modal.onclose = () => modal.remove();
  return modal;
}
export function startPrompt(
  main: HTMLElement,
  paper: Paper,
  start: () => void,
) {
  const modal = dialog(main, t("Ready to start?", "Prêt à commencer ?"));
  modal.append(
    el("strong", paper.duration + " min · 20 pts"),
    el(
      "p",
      t(
        "Write without running code, hints or corrections. The clock continues if you leave. The whole paper is submitted at the deadline.",
        "Travaille sans exécution, aide ni correction. Le temps continue de s’écouler si tu quittes la page. À la fin du temps imparti, toute la copie est rendue.",
      ),
    ),
    el(
      "p",
      t(
        "Return on this device in the same browser and profile. Only one tab can edit the exam. Only your final submission is graded.",
        "Reviens sur cet appareil avec le même navigateur et le même profil. Un seul onglet peut modifier la copie. Seule la copie rendue est notée.",
      ),
    ),
  );
  const list = el("ol");
  for (const q of paper.questions) {
    const { trace, code, groups } = allocation(q);
    const li = el(
      "li",
      t("Trace ", "Trace ") +
        marks(trace) +
        " · " +
        t("Code ", "Code ") +
        marks(code),
    );
    const share =
      code % groups.length === 0
        ? String(code / groups.length)
        : code + "/" + groups.length;
    const methods = criteria("challenge", q.id).length;
    const items = groups.map(
      (group) =>
        ({
          ordinary: t("ordinary cases", "cas courants"),
          first: t("first qualifying position", "première position admissible"),
          edges: t("boundary cases", "cas limites"),
          method:
            t("required methods", "méthodes imposées") + " (" + methods + ")",
        })[group],
    );
    li.append(
      el(
        "small",
        t("Points per group · ", "Points par groupe · ") +
          share +
          " — " +
          items.join(", "),
      ),
    );
    list.append(li);
  }

  const rule = el(
    "p",
    t(
      "Checks within each group share its marks equally. The trace is marked independently. Only the final total is rounded.",
      "Les vérifications d’un groupe se partagent ses points à parts égales. La trace est notée séparément. Seule la note finale est arrondie.",
    ),
  );
  const cancel = action(t("Back", "Retour"), () => modal.close());
  cancel.autofocus = true;
  modal.append(
    list,
    rule,
    cancel,
    action(
      t("Start timer", "Démarrer le minuteur"),
      () => {
        modal.close();
        start();
      },
      "primary desk-start",
    ),
  );
  modal.showModal();
}
