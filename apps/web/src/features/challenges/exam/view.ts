import { t, local } from "../../learn/journal.js";
import type { Track } from "../../learn/basics/outline.js";
import { action, el } from "../publication.js";
import { savedState } from "../progress.js";
import { bank, topics, type Topic } from "./bank.js";
import {
  defaults,
  generate,
  questionKey,
  topicsFor,
  durations,
  extraTime,
  maxTopics,
  type Settings,
  type Result,
  type Paper,
} from "./generate.js";
import { statement, preview } from "./paper.js";
import "./exam.css";

// Each track has its own in-memory selection. Changing language should
// never reroll the paper or mark a normal challenge as attempted.
type Session = {
  settings: Settings;
  seed: number;
  result?: Result;
  open: boolean;
};
const sessions = new Map<Track, Session>();
const revealed = new Set<string>();
const names = (ids: Topic[]) => ids.map((id) => local(topics[id])).join(" · ");
const time = (n: number) => n + " min";
const marks = (n: number) => n + (n === 1 ? " pt" : " pts");

export function showExam(
  root: HTMLElement,
  track: Track,
  tracks: Record<Track, string>,
  levels: string[],
) {
  document.title =
    t("Mock exam", "Examen blanc") + " · " + tracks[track] + " · Algorithme";
  const state: Session = sessions.get(track) ?? {
    settings: defaults(track),
    seed: Math.floor(Math.random() * 2 ** 32),
    open: false,
  };
  sessions.set(track, state);
  const s = state.settings;
  const group = bank.filter((q) => q.challenge.track === track);
  const edition = track === "fac" ? "V2" : "V1";
  const seen = new Set(revealed);
  for (const { challenge } of group)
    if (savedState(challenge.id) !== "new") seen.add(challenge.id);
  const main = el("section", "", "exam");
  root.replaceChildren(main);

  function setup() {
    main.classList.remove("exam-open");
    const heading = el("header", "", "exam-heading");
    heading.append(
      el("h1", t("Mock exam", "Examen blanc")),
      el(
        "p",
        t(
          "Build a paper to solve by hand. Preview the marks and timing before opening the questions.",
          "Compose un sujet à traiter sur papier. Vérifie le barème et la durée avant de découvrir les questions.",
        ),
      ),
    );
    const menu = el("nav", "", "tracks");
    menu.ariaLabel = t("Curriculum", "Cursus");
    for (const level of Object.keys(tracks) as Track[]) {
      const a = el("a", tracks[level]);
      a.href = "#" + level + "/exam";
      if (level === track) a.setAttribute("aria-current", "page");
      menu.append(a);
    }
    const columns = el("div", "", "exam-columns"),
      options = el("section", "", "exam-settings"),
      result = el("section", "", "exam-preview");
    const summary = el("p", "", "exam-sr");
    summary.role = "status";
    const settings = el("div", "", "exam-controls");
    function select<K extends "minutes" | "extra" | "difficulty">(
      key: K,
      label: string,
      values: readonly Settings[K][],
      display: (n: number) => string,
    ) {
      const wrap = el("label", label),
        field = el("select");
      field.name = key;
      for (const n of values) field.add(new Option(display(n), String(n)));
      field.value = String(s[key]);
      field.onchange = () => {
        s[key] = Number(field.value) as Settings[K];
        if (key === "extra" && state.result && "paper" in state.result) {
          const paper = state.result.paper;
          state.result = {
            paper: {
              ...paper,
              settings: { ...paper.settings, extra: s.extra },
              duration: paper.working + paper.review + s.extra,
            },
          };
          renderPreview();
        } else refresh();
      };
      wrap.append(field);
      settings.append(wrap);
    }
    select("minutes", t("Duration", "Durée"), durations, time);
    select("extra", t("Extra time", "Temps majoré"), extraTime, (n) =>
      n ? "+" + time(n) : t("None", "Aucun"),
    );
    select(
      "difficulty",
      t("Difficulty", "Difficulté"),
      [0, 1, 2, 3],
      (n) => levels[n]!,
    );
    const choices = el("fieldset");
    const legend = el("legend", t("Topics", "Notions"));
    const note = el(
      "p",
      t(
        "Choose up to five. Leave blank for a mixed paper. Counts show matching challenges.",
        "Choisis jusqu’à cinq notions. Laisse tout décoché pour un sujet varié. Les nombres indiquent les défis disponibles.",
      ),
    );
    note.id = "exam-topic-note";
    choices.setAttribute("aria-describedby", note.id);
    const list = el("div", "", "exam-topics");
    const checks = topicsFor(track).map((id) => {
      const label = el("label");
      const box = el("input");
      box.type = "checkbox";
      box.value = id;
      box.checked = s.topics.includes(id);
      const count = el("small");
      box.onchange = () => {
        s.topics = box.checked
          ? [...s.topics, id]
          : s.topics.filter((x) => x !== id);
        refresh();
      };
      label.append(box, el("span", local(topics[id])), count);
      list.append(label);
      return { box, count, id };
    });
    const reset = action(
      t("Clear topics", "Effacer la sélection"),
      () => {
        s.topics = [];
        for (const { box } of checks) box.checked = false;
        refresh();
        checks.find((c) => !c.box.disabled)?.box.focus();
      },
      "exam-link",
    );
    choices.append(legend, note, list, reset);
    const jump = action(
      t("Skip to preview", "Aller à l’aperçu"),
      () => {
        const target = result.querySelector("h2")!;
        target.tabIndex = -1;
        target.focus();
        target.scrollIntoView({ block: "start" });
      },
      "exam-link exam-jump",
    );
    options.append(settings, jump, choices);
    columns.append(options, result);
    main.replaceChildren(heading, menu, columns, summary);
    function counts() {
      for (const { box, count, id } of checks) {
        const n = group.filter(
          (q) =>
            q.primary === id &&
            (!s.difficulty || q.challenge.difficulty === s.difficulty),
        ).length;
        count.textContent = String(n);
        box.disabled = !box.checked && (s.topics.length === maxTopics || !n);
      }
      reset.hidden = !s.topics.length;
    }
    function refresh(again = false) {
      counts();
      const old = state.result;
      const avoid = new Set(
        again && old && "paper" in old
          ? old.paper.questions.map(questionKey)
          : [],
      );
      if (again) state.seed = (state.seed + 1) >>> 0;
      state.result = generate(s, state.seed, { seen, avoid });
      renderPreview();
      if (again) {
        const same =
          old &&
          "paper" in old &&
          "paper" in state.result &&
          old.paper.questions.length === state.result.paper.questions.length &&
          state.result.paper.questions.every((q) => avoid.has(questionKey(q)));
        if (same) {
          const message = t(
            "No other combination fits. Try another topic or difficulty.",
            "Aucune autre combinaison ne convient. Essaie une autre notion ou difficulté.",
          );
          result.append(el("p", message, "exam-note"));
          summary.textContent = message;
        }
        result
          .querySelector<HTMLButtonElement>(".exam-again")
          ?.focus({ preventScroll: true });
      }
    }
    function renderPreview() {
      const output = state.result!;
      result.replaceChildren();
      const title = el("h2", t("Paper preview", "Aperçu du sujet"));
      const top = el("header");
      top.append(title, el("span", edition));
      result.append(top);
      if ("missing" in output) {
        const msg =
          output.minimum !== null && output.minimum > 75
            ? t(
                "These topics need " +
                  output.minimum +
                  " minutes of work. Choose fewer topics to fit the longest paper.",
                "Ces notions demandent " +
                  output.minimum +
                  " minutes de travail. Choisis moins de notions pour respecter la durée maximale.",
              )
            : output.minimum !== null
              ? t(
                  "These topics need at least " +
                    output.minimum +
                    " minutes of work. Choose a longer paper or fewer topics.",
                  "Ces notions demandent au moins " +
                    output.minimum +
                    " minutes de travail. Choisis une durée plus longue ou moins de notions.",
                )
              : output.missing.length
                ? t(
                    "No match at this difficulty for ",
                    "Aucun défi de cette difficulté pour ",
                  ) + names(output.missing)
                : t(
                    "No challenges at this difficulty.",
                    "Aucun défi de cette difficulté.",
                  );
        summary.textContent = msg;
        result.append(el("p", msg, "exam-note"));
        return;
      }
      const paper = output.paper;
      const overview = el("div", "", "exam-summary");
      const length = paper.questions.length;
      const headline =
        time(paper.duration) +
        " · " +
        length +
        " " +
        (length === 1
          ? t("question", "question")
          : t("questions", "questions")) +
        " · 20 pts";
      overview.append(el("strong", headline));
      const breakdown =
        time(paper.working) +
        t(" writing", " de rédaction") +
        " + " +
        time(paper.review) +
        t(" review", " de relecture") +
        (s.extra ? " + " + time(s.extra) + t(" extra", " en plus") : "");
      overview.append(el("span", breakdown));
      result.append(overview);
      let notice = "";
      if (paper.duration < s.minutes + s.extra) {
        notice = t(
          "Short paper. This combination is shorter than the requested duration. Add a topic or change the difficulty for more options.",
          "Sujet court. Cette sélection ne couvre pas la durée demandée sans répétition. Ajoute une notion ou change la difficulté.",
        );
        result.append(el("p", notice, "exam-note"));
      }
      const rows = el("ol");
      for (const q of preview(paper)) {
        const li = el("li");
        const name = el("strong", names([q.primary, ...q.also]));
        const detail = el(
          "span",
          levels[q.difficulty] + " · " + time(q.minutes),
        );
        if (q.variant) detail.append(t(" · Variant", " · Variante"));
        if (q.familiar) detail.append(t(" · Seen before", " · Déjà vu"));
        li.append(name, el("b", marks(q.marks)), detail);
        rows.append(li);
      }
      result.append(rows);
      const prereqs = [
        ...new Set(paper.questions.flatMap((q) => q.needs)),
      ].filter(
        (id) =>
          !paper.questions.some((q) => q.primary === id || q.also.includes(id)),
      );
      if (prereqs.length)
        result.append(
          el(
            "p",
            t("Assumes familiarity with ", "À connaître aussi · ") +
              names(prereqs),
            "exam-needs",
          ),
        );
      const actions = el("div", "", "exam-actions");
      const reveal = action(
        t("Open printable paper", "Ouvrir le sujet imprimable"),
        () => {
          state.open = true;
          for (const q of paper.questions) {
            revealed.add(questionKey(q));
            seen.add(questionKey(q));
          }
          state.result = {
            paper: {
              ...paper,
              questions: paper.questions.map((q) => ({ ...q, familiar: true })),
            },
          };
          showPaper(paper);
          main.querySelector("h1")!.focus();
          window.scrollTo(0, 0);
        },
        "primary",
      );
      const again = action(
        t("Another paper", "Autre sujet"),
        () => refresh(true),
        "plain exam-again",
      );
      actions.append(reveal, again);
      result.append(
        actions,
        el(
          "p",
          t(
            "Use your own timer. Print or save the paper before reloading to keep these questions.",
            "Utilise ton propre minuteur. Imprime ou enregistre le sujet avant de recharger la page pour le conserver.",
          ),
          "exam-fine",
        ),
      );
      summary.textContent =
        headline +
        " " +
        breakdown +
        " " +
        notice +
        " " +
        paper.questions
          .map((q) => names([q.primary, ...q.also]) + " " + marks(q.marks))
          .join(", ");
    }
    if (state.result) {
      counts();
      renderPreview();
    } else refresh();
  }
  function showPaper(paper: Paper) {
    main.classList.add("exam-open");
    const head = el("header", "", "exam-heading");
    const h = el("h1", t("Mock exam", "Examen blanc") + " · " + tracks[track]);
    h.tabIndex = -1;
    head.append(
      h,
      el(
        "p",
        time(paper.duration) +
          " · 20 pts · " +
          t("Allow ", "Prévois ") +
          time(paper.review) +
          t(
            " to review. Work without running the code.",
            " de relecture. Travaille sans exécuter le code.",
          ),
      ),
    );
    const bar = el("div", "", "exam-actions");
    bar.append(
      action(
        t("Print / Save PDF", "Imprimer / Enregistrer en PDF"),
        () => window.print(),
        "primary",
      ),
      action(
        t("Back to setup", "Retour aux réglages"),
        () => {
          state.open = false;
          setup();
          main
            .querySelector<HTMLButtonElement>(".exam-actions .primary")
            ?.focus();
        },
        "plain",
      ),
    );
    main.replaceChildren(head, bar);
    for (const [i, q] of paper.questions.entries()) {
      const task = statement(q);
      const part = el("article", "", "exam-question");
      part.append(
        el(
          "h2",
          String(i + 1) + ". " + local(task.title) + " · " + marks(q.marks),
        ),
        el("p", local(task.prompt)),
      );
      const pair = el("div", "", "exam-example");
      for (const [label, text] of [
        [t("Sample input", "Exemple d’entrée"), task.example[0]],
        [t("Expected output", "Sortie attendue"), task.example[1]],
      ] as const) {
        const col = el("div");
        col.append(el("strong", label), el("pre", text || "—"));
        pair.append(col);
      }
      part.append(
        pair,
        el(
          "h3",
          t("A. Trace by hand", "A. Trace manuelle") +
            " · " +
            marks(task.traceMarks),
        ),
        el(
          "p",
          t(
            "Write the exact output for this input.",
            "Donne la sortie exacte pour cette entrée.",
          ),
        ),
        el("pre", task.traceInput || "—"),
      );
      part.append(
        el(
          "h3",
          (task.headers
            ? t("B. Complete the routines", "B. Complète les modules")
            : t("B. Write the program", "B. Écris le programme")) +
            " · " +
            marks(task.codeMarks),
        ),
      );
      if (task.headers) {
        part.append(
          el(
            "p",
            t(
              "Use these signatures with the supplied caller.",
              "Respecte ces signatures et utilise le programme fourni.",
            ),
          ),
          el("pre", task.headers.join("\n")),
          el("pre", task.caller),
        );
      } else
        part.append(
          el(
            "p",
            track === "fac"
              ? t(
                  "Include inline declarations.",
                  "Inclus les déclarations dans le programme.",
                )
              : t(
                  "Include your declaration tables.",
                  "Ajoute tes tableaux de déclaration.",
                ),
          ),
        );
      const rules = el("ul");
      for (const label of task.methods) rules.append(el("li", local(label)));
      part.append(rules);
      main.append(part);
    }
  }
  if (state.open && state.result && "paper" in state.result)
    showPaper(state.result.paper);
  else setup();
}
