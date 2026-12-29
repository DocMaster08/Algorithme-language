import { t } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import type { Paper } from "./generate.js";
import { allocation } from "./attempt.js";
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
        "Return on this device in the same browser and profile. Only one tab can edit the exam. Automatic grading is not available yet.",
        "Reviens sur cet appareil avec le même navigateur et le même profil. Un seul onglet peut modifier la copie. La notation automatique n’est pas encore disponible.",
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
    li.append(
      el(
        "small",
        groups.length === 4
          ? t(
              "Four equal shares for ordinary cases, first match, boundaries and binary search.",
              "Quatre parts égales pour les cas courants, la première position, les limites et la dichotomie.",
            )
          : t(
              "Three equal shares for ordinary cases, boundary cases and required methods.",
              "Trois parts égales pour les cas courants, les limites et les méthodes imposées.",
            ),
      ),
    );
    list.append(li);
  }
  const cancel = action(t("Back", "Retour"), () => modal.close());
  cancel.autofocus = true;
  modal.append(
    list,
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
