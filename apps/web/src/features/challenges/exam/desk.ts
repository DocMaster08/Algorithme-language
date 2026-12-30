import { t } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import { download } from "../../../account/download.js";
import {
  beginPractice,
  editAnswer,
  expire,
  exportAnswers,
  missingParts,
  submit,
  timeLeft,
  type Attempt,
} from "./attempt.js";
import { dialog } from "./start.js";
import { instructions, marks } from "./instructions.js";
import { answerSheet } from "./writing.js";
import "./desk.css";
import { grade } from "./mark.js";
import { execute } from "./grade-run.js";
import { overview, correction, repairFeedback } from "./report.js";

type Status = "saving" | "saved" | "error";
type Write = (a: Attempt, status: (state: Status) => void) => void;
export function mountDesk(
  root: HTMLElement,
  initial: Attempt,
  label: string,
  signal: AbortSignal,
  write: Write,
  saveNow: boolean,
) {
  let a = initial;
  const { paper } = a,
    track = paper.settings.track;
  const desk = el("section", "", "exam desk"),
    top = el("header", "", "desk-top");
  const heading = el("h1", t("Mock exam", "Examen blanc") + " · " + label);
  heading.tabIndex = -1;
  document.title = heading.textContent + " · Algorithme";
  const clock = el("strong", "", "desk-clock");
  clock.role = "timer";
  clock.ariaLabel = t("Time remaining", "Temps restant");
  let timer = 0;
  const live = el("span", "", "exam-sr");
  live.role = "status";
  const status = el("span", "", "desk-status"),
    warning = el("div", "", "desk-warning");
  warning.role = "alert";
  const nav = el("nav", "", "desk-nav");
  nav.ariaLabel = t("Question navigation", "Navigation des questions");
  const select = el("select");
  select.ariaLabel = t("Question", "Question");
  const handIn = action(
    t("Review & submit", "Relire et rendre"),
    review,
    "primary desk-review",
  );
  const leave = action(t("Leave", "Quitter"), () => {
    if (saving !== "saved") {
      save();
      return;
    }
    location.hash = track;
  });
  leave.title = t(
    "Leave and resume later. Time keeps running.",
    "Quitter et reprendre plus tard. Le temps continue de s’écouler.",
  );
  const tools = el("div", "", "desk-tools");
  const saveFile = action(
    t("Export answers", "Exporter les réponses"),
    () => download("algorithme-" + a.id + ".json", exportAnswers(a)),
    "plain desk-export",
  );
  const retry = action(t("Retry save", "Réessayer"), save);
  const bar = el("div", "", "desk-controls");
  bar.append(clock, select, handIn);
  top.append(bar, status);
  const info = el("div", "", "desk-info");
  const body = el("div", "", "desk-columns");

  const banner = el("div", "", "desk-banner");
  info.append(heading, tools);
  const summaryBox = el("div", "", "grade-summary");
  const detail = el("div");
  const checkCopy = el("div");
  desk.append(top, live, warning, info, banner, summaryBox, nav, detail, body);
  root.replaceChildren(desk);
  // Mobile browsers may pan the visual viewport over the layout viewport
  // when a software keyboard opens. Keep navigation above the active text.
  const viewport = window.visualViewport;
  const position = () => {
    desk.style.setProperty(
      "--keyboard-offset",
      (viewport?.offsetTop ?? 0) + "px",
    );
  };
  position();
  viewport?.addEventListener("resize", position, { signal });
  viewport?.addEventListener("scroll", position, { signal });
  desk.addEventListener(
    "focusin",
    (event) => {
      const field = event.target;
      if (!(
        field instanceof HTMLTextAreaElement ||
        field instanceof HTMLInputElement
      ))
        return;
      requestAnimationFrame(() => {
        if (signal.aborted || document.activeElement !== field) return;
        const gap =
          field.getBoundingClientRect().top -
          top.getBoundingClientRect().bottom;
        if (gap < 0) window.scrollBy(0, gap - 12);
      });
    },
    { signal },
  );
  let practice = false;
  let saving: Status = "saved";
  let view = new AbortController();
  signal.addEventListener(
    "abort",
    () => {
      view.abort();
      desk.querySelector("dialog")?.close();
    },
    { once: true },
  );
  function report(value: Status) {
    saving = value;
    status.textContent =
      value === "saved"
        ? t("Saved locally", "Copie enregistrée")
        : value === "saving"
          ? t("Saving…", "Enregistrement…")
          : t("Not saved", "Non enregistrée");
    leave.disabled = value !== "saved";
    const fresh = tools.querySelector<HTMLButtonElement>(".desk-new");
    if (fresh) fresh.disabled = leave.disabled;
    warning.hidden = value !== "error";
    if (!warning.hidden) {
      warning.replaceChildren(
        el(
          "span",
          t(
            "Latest changes are only in this tab. Keep it open, export your answers and retry saving.",
            "Les dernières modifications restent dans cet onglet. Garde-le ouvert, exporte tes réponses et réessaie.",
          ),
        ),
        retry,
      );
    }
  }
  function save() {
    write(a, report);
  }
  function update(next: Attempt) {
    if (signal.aborted || next === a) return;
    const ended = !a.submitted && !!next.submitted;
    a = next;
    save();
    if (ended) {
      clearInterval(timer);
      void markPaper();
      desk.querySelector("dialog")?.close();
      draw();
      heading.focus();
      window.scrollTo(0, 0);
    }
  }
  function canWrite() {
    if (signal.aborted) return false;
    update(expire(a, Date.now()));
    return !a.submitted;
  }
  function navigate(i: number) {
    if (signal.aborted || !a.tasks[i] || (!a.submitted && !canWrite())) return;
    if (a.submitted) a = { ...a, current: i };
    else update({ ...a, current: i });
    drawQuestion();
    const title = body.querySelector("h2")!;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function summary(i: number) {
    const missing = missingParts(a, i);
    return missing.code && missing.trace
      ? t("Unanswered", "Sans réponse")
      : missing.code
        ? t("Missing code", "Code manquant")
        : missing.trace
          ? t("Missing trace", "Trace manquante")
          : t("Answered", "Réponse saisie");
  }
  function review() {
    if (!canWrite()) return;
    const modal = dialog(
      desk,
      t("Submit the whole paper?", "Rendre toute la copie ?"),
    );
    const countdown = el(
      "strong",
      timeLeft(a.deadline, Date.now()),
      "desk-remaining",
    );
    countdown.role = "timer";
    modal.append(countdown);
    const rows = el("ol");
    a.answers.forEach((answer, i) => {
      const item = el("li");
      item.append(
        action(
          summary(i) + (answer.flagged ? t(" · Flagged", " · À revoir") : ""),
          () => {
            modal.close();
            navigate(i);
          },
        ),
      );
      rows.append(item);
    });
    const missing = a.answers.filter((_, i) => {
      const part = missingParts(a, i);
      return part.trace || part.code;
    }).length;
    const note = el(
      "p",
      t("Incomplete questions", "Questions incomplètes") +
        " · " +
        missing +
        " / " +
        a.answers.length,
    );
    const back = action(t("Keep writing", "Continuer à écrire"), () =>
      modal.close(),
    );
    back.autofocus = true;
    const finish = action(
      t("Submit paper", "Rendre la copie"),
      () => update(submit(a, Date.now())),
      "primary desk-confirm",
    );
    modal.append(
      note,
      rows,
      el(
        "p",
        t(
          "The timer is running. Submitting locks all answers permanently.",
          "Le minuteur continue. Une fois la copie rendue, toutes les réponses seront verrouillées.",
        ),
      ),
      back,
      finish,
    );
    modal.showModal();
  }
  function updateNav() {
    const current = a.current;
    for (const [i, item] of a.answers.entries()) {
      const option = select.options[i]!;
      option.textContent =
        (item.flagged ? "⚑ " : "") +
        "Q" +
        (i + 1) +
        "/" +
        a.answers.length +
        " · " +
        marks(paper.questions[i]!.marks);
      option.label = option.textContent;
      option.ariaLabel =
        option.textContent +
        " · " +
        summary(i) +
        (item.flagged ? t(" · Flagged", " · À revoir") : "");
    }
    select.selectedIndex = current;
  }
  select.onchange = () => navigate(select.selectedIndex);
  for (const _ of a.answers) select.add(new Option());
  let feedback = () => {};
  async function markPaper() {
    if (!a.submitted || a.result || signal.aborted) return;
    const progress = el("p", "", "grade-wait");
    progress.role = "status";
    summaryBox.replaceChildren(progress);
    try {
      const result = await grade(a, execute, signal, (i) => {
        progress.textContent =
          t("Grading question ", "Correction de la question ") +
          (i + 1) +
          " / " +
          a.tasks.length;
      });
      if (signal.aborted) return;
      update({ ...a, result });
      feedback();
    } catch {
      if (signal.aborted) return;
      const pending = el(
        "p",
        t(
          "Grading interrupted. Your submission stays locked. No marks were deducted.",
          "Correction interrompue. Ta copie reste verrouillée. Aucun point retiré.",
        ),
        "grade-wait",
      );
      pending.role = "alert";
      summaryBox.replaceChildren(
        pending,
        action(
          t("Retry grading", "Relancer la correction"),
          () => void markPaper(),
          "plain grade-retry",
        ),
      );
    }
  }
  function drawQuestion() {
    view.abort();
    view = new AbortController();
    const focused = view.signal;
    const i = a.current,
      task = a.tasks[i]!,
      q = paper.questions[i]!;
    const previous = action(t("Previous", "Précédent"), () => navigate(i - 1));
    const next = action(t("Next", "Suivant"), () => navigate(i + 1));
    previous.disabled = i === 0;
    next.disabled = i === a.answers.length - 1;
    const flag = action(
      "",
      () => {
        if (!canWrite()) return;
        sheet.draft.flagged = !sheet.draft.flagged;
        update(editAnswer(a, i, sheet.draft, Date.now()));
        updateFlag();
        updateNav();
      },
      "plain desk-flag",
    );
    function updateFlag() {
      const marked = a.answers[i]!.flagged;
      flag.textContent = marked
        ? t("⚑ Flagged", "⚑ À revoir")
        : t("⚐ Flag", "⚐ Marquer");
      flag.setAttribute("aria-pressed", String(marked));
    }
    updateFlag();
    updateNav();
    nav.replaceChildren(previous);
    if (!a.submitted) nav.append(flag);
    nav.append(el("span", q.minutes + " min · " + marks(q.marks)), next);
    const sheet = answerSheet(
      (practice ? a.practice! : a.answers)[i]!,
      task,
      track !== "fac",
      !!a.submitted && !practice,
      (answer) => {
        if (focused.aborted || signal.aborted) return;
        if (practice)
          checkCopy.querySelector(".grade-repair")?.replaceChildren();
        update(editAnswer(a, i, answer, Date.now(), practice));
        updateNav();
      },
    );
    body.replaceChildren(instructions(task.task, track, q, i), sheet.element);
    feedback = () => {
      if (!a.result || !a.submitted || focused.aborted) return;
      summaryBox.replaceChildren(
        overview(a, (n) => {
          navigate(n);
          const title = detail.querySelector("h3");
          title?.focus();
          title?.scrollIntoView({ block: "start" });
        }),
      );
      detail.replaceChildren();
      if (!practice) {
        detail.append(
          correction(a, i, focused, (key, value) =>
            update({ ...a, reviews: { ...a.reviews, [key]: value } }),
          ),
        );
      } else {
        checkCopy.replaceChildren(repairFeedback(a, i, sheet.draft, focused));
        sheet.element.append(checkCopy);
      }
    };
    feedback();
    if (practice)
      void import("./repair.js")
        .then(({ repairRun }) => {
          if (!focused.aborted)
            sheet.element.append(
              repairRun(task, sheet.draft, track !== "fac", focused),
            );
        })
        .catch(() => {
          if (!focused.aborted)
            sheet.element.append(
              el(
                "p",
                t(
                  "Sample execution unavailable. Reconnect and reopen the copy.",
                  "Exécution indisponible. Reconnecte-toi et rouvre la copie.",
                ),
              ),
            );
        });
  }
  function draw() {
    desk.classList.toggle("desk-live", !a.submitted);
    tools.replaceChildren(saveFile);
    banner.replaceChildren();
    handIn.hidden = !!a.submitted;
    if (!a.submitted) {
      tools.append(leave);
    } else {
      clock.textContent = practice
        ? t("Practice", "Essai")
        : t("Submitted", "Rendue");
      clock.removeAttribute("role");
      clock.removeAttribute("aria-label");
      delete clock.dataset.low;
      banner.role = "status";
      const message = practice
        ? t(
            "Ungraded practice copy. Changes stay separate from the submitted paper.",
            "Copie d’entraînement non notée. Les modifications restent séparées de la copie rendue.",
          )
        : a.submitted.reason === "expired"
          ? t(
              "Time is up. Your answers are locked.",
              "Temps écoulé. Tes réponses sont verrouillées.",
            )
          : t(
              "Paper submitted. Your answers are locked.",
              "Copie rendue. Tes réponses sont verrouillées.",
            );
      banner.append(el("p", message));
      const toggle = action(
        practice
          ? t("View submission", "Voir la copie rendue")
          : t("Practice copy", "Copie d’entraînement"),
        () => {
          if (!practice) update(beginPractice(a));
          practice = !practice;
          draw();
          banner.querySelector("button")?.focus();
        },
        "plain desk-practice",
      );
      banner.append(toggle);
      const fresh = action(
        t("New exam", "Nouvel examen"),
        () => {
          if (saving === "saved") location.hash = track + "/exam";
        },
        "plain desk-new",
      );
      fresh.disabled = saving !== "saved";
      tools.append(fresh);
    }
    drawQuestion();
  }
  let previous = Infinity;
  function tick() {
    if (signal.aborted || a.submitted) return;
    const now = Date.now();
    if (now >= a.deadline) {
      update(expire(a, now));
      return;
    }
    const remaining = Math.ceil((a.deadline - now) / 1000);
    clock.textContent = timeLeft(a.deadline, now);
    const countdown = desk.querySelector(".desk-remaining");
    if (countdown) countdown.textContent = clock.textContent;
    clock.dataset.low = String(remaining <= 300);
    const milestone = [60, 300, 600].find(
      (s) => previous > s && remaining <= s,
    );
    if (milestone)
      live.textContent =
        t("Time remaining", "Temps restant") + " " + clock.textContent;
    previous = remaining;
  }
  report("saved");
  if (saveNow) save();
  draw();
  if (a.submitted) void markPaper();
  tick();
  if (!a.submitted) {
    timer = window.setInterval(tick, 500);
    signal.addEventListener("abort", () => clearInterval(timer), {
      once: true,
    });
    window.addEventListener("focus", tick, { signal });
    document.addEventListener("visibilitychange", tick, { signal });
  }
  heading.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
