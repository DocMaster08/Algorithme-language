import { normalizeOutput } from "@algo/grading";
import { t, local, journal } from "../../learn/journal.js";
import { relatedTo, lessonURL, activityURL } from "../../learn/connections.js";
import { traceButton } from "../../playground/launch.js";
import { describeRunFailure } from "../../../editor/text.js";
import { action, el } from "../publication.js";
import { topics } from "./bank.js";
import type { Attempt, Answer } from "./attempt.js";
import { requestFor, markQuestion, type Mark } from "./mark.js";
import { execute } from "./grade-run.js";
import { hasVariant } from "./variants.js";
import { weakTopics } from "./revision.js";
import { reference, type Group } from "./rubric.js";
import "./report.css";

const labels: Record<Group, readonly [string, string]> = {
  trace: ["Hand trace", "Trace manuelle"],
  ordinary: ["Ordinary cases", "Cas courants"],
  edges: ["Boundary cases", "Cas limites"],
  first: ["First qualifying position", "Première position admissible"],
  method: ["Required methods", "Méthodes imposées"],
};
export function points(n: number) {
  return new Intl.NumberFormat(journal.language, {
    maximumFractionDigits: 2,
  }).format(n);
}
function retake(a: Attempt, i?: number) {
  location.hash =
    a.paper.settings.track +
    "/exam/retest." +
    a.id +
    (i === undefined ? "" : "." + i);
}
export function overview(a: Attempt, go: (i: number) => void) {
  const result = a.result!;
  const head = el("section", "", "grade-overview");
  const title = el("h2", t("Automatic score", "Note automatique"));
  title.append(el("strong", points(result.total) + " / 20", "grade-total"));
  const nav = el("nav");
  nav.ariaLabel = t("Marks by question", "Notes par question");
  for (const [i, m] of result.marks.entries()) {
    const q = a.paper.questions[i]!;
    const button = action(
      "Q" + (i + 1) + " · " + points(m.earned) + " / " + q.marks,
      () => go(i),
    );
    if (a.current === i) button.setAttribute("aria-current", "true");
    if (m.disputed) button.append(" *");
    nav.append(button);
  }
  head.append(title, nav);
  const gaps = weakTopics(a);
  if (gaps.length) {
    const next = el("div", "", "grade-next");
    next.append(
      el(
        "span",
        t("Review first · ", "À revoir en priorité · ") +
          gaps.map((id) => local(topics[id])).join(" · "),
      ),
      action(
        t("Retest weak topics", "Retester mes points faibles"),
        () => retake(a),
        "primary grade-retest",
      ),
    );
    head.append(next);
  }
  if (result.marks.some((m) => m.disputed))
    head.append(
      el(
        "p",
        t(
          "* Correct outputs with method marks to review.",
          "* Sorties correctes avec des points de méthode à vérifier.",
        ),
      ),
    );
  return head;
}
function breakdown(m: Mark) {
  const table = el("table", "", "grade-parts");
  const line = table.createTHead().insertRow();
  for (const title of [
    t("Criterion", "Critère"),
    t("Passed", "Validés"),
    t("Earned", "Obtenus"),
    t("Lost", "Perdus"),
  ])
    line.append(el("th", title));
  const body = table.createTBody();
  for (const p of m.parts) {
    const row = body.insertRow();
    const label = el("th", local(labels[p.group]));
    label.scope = "row";
    row.append(label);
    for (const value of [
      p.passed + " / " + p.count,
      points(p.earned) + " / " + points(p.max),
      points(p.max - p.earned),
    ])
      row.insertCell().textContent = value;
  }
  return table;
}
function example(label: string, text: string) {
  const col = el("div");
  col.append(el("strong", label), el("pre", text || "—"));
  return col;
}
function explain(a: Attempt, i: number, m: Mark) {
  const box = el("div", "", "grade-evidence");
  const task = a.tasks[i]!;
  const answer = a.answers[i]!;
  if (!m.parts[0]!.passed) {
    box.append(el("h4", t("Trace correction", "Correction de la trace")));
    const pair = el("div", "", "grade-example");
    pair.append(
      example(t("Your trace", "Ta trace"), answer.trace),
      example(t("Expected", "Attendu"), task.trace),
    );
    box.append(pair);
  }
  if (m.blank)
    box.append(
      el(
        "p",
        t(
          "No program was submitted for this question.",
          "Aucun programme rendu pour cette question.",
        ),
      ),
    );
  if (m.constant)
    box.append(
      el(
        "p",
        t(
          "The output stayed constant without evidence that it used the input. Matching a sample alone earns no code marks.",
          "La sortie reste constante sans utilisation détectée de l’entrée. Reproduire un exemple seul ne rapporte aucun point de code.",
        ),
      ),
    );
  const fail = m.failure;
  if (fail) {
    const [input, expected] = task.tests[fail.index]!;
    const error = fail.error;
    if (error) {
      let message: string;
      if (error === "timeout")
        message = t(
          "Time limit reached. Check the loop or recursion stopping condition.",
          "Temps limite atteint. Vérifie la condition d’arrêt de la boucle ou de la récursivité.",
        );
      else if (error === "output")
        message = t(
          "Output limit reached. Check repeated writes.",
          "Limite de sortie atteinte. Vérifie les écritures répétées.",
        );
      else message = describeRunFailure(error, journal.language);
      box.append(el("p", message, "grade-issue"));
    }
    if (
      !error ||
      typeof error === "string" ||
      error.diagnostic.phase === "runtime"
    ) {
      box.append(el("h4", t("A failing case", "Un cas en échec")));
      const pair = el("div", "", "grade-example");
      pair.append(
        example(t("Input", "Entrée"), input),
        example(t("Expected", "Attendu"), expected),
        example(t("Actual", "Obtenu"), fail.actual),
      );
      box.append(pair);
    }
  }
  return box;
}
function targetOutput(a: Attempt, i: number, m: Mark) {
  if (!m.failure || m.failure.error || !m.failure.actual) return {};
  const expected = normalizeOutput(
    a.tasks[i]!.tests[m.failure.index]![1],
  ).split("\n");
  const index = m.failure.actual
    .split("\n")
    .findIndex((line, n) => expected[n] !== line);
  return index < 0 ? {} : { predictOutput: index };
}
export function correction(
  a: Attempt,
  i: number,
  signal: AbortSignal,
  onReview: (key: string, value: boolean) => void,
) {
  const task = a.tasks[i]!,
    q = a.paper.questions[i]!,
    m = a.result!.marks[i]!;
  const answer = a.answers[i]!;
  const section = el("section", "", "grade-correction");
  const title = el(
    "h3",
    t("Correction", "Correction") +
      " · Q" +
      (i + 1) +
      " · " +
      local(task.task.title) +
      " · " +
      points(m.earned) +
      " / " +
      q.marks,
  );
  title.tabIndex = -1;
  section.append(title);
  const grid = el("div", "", "grade-grid");
  const left = el("div");
  left.append(breakdown(m));
  if (m.methods.length) {
    left.append(
      el("h4", t("Execution evidence", "Indices observés à l’exécution")),
    );
    const list = el("ul");
    for (const [j, met] of m.methods.entries()) {
      const li = el(
        "li",
        (met ? t("Detected", "Détecté") : t("Not detected", "Non détecté")) +
          " · " +
          local(task.task.methods[j]!),
      );
      list.append(li);
    }
    left.append(list);
  }
  if (m.disputed) {
    const method = m.parts.find((p) => p.group === "method")!;
    left.append(
      el(
        "p",
        points(method.max - method.earned) +
          t(
            " pts for review. Outputs match, but the method check is inconclusive. Self-review leaves the automatic score unchanged.",
            " pts à vérifier. Les sorties sont correctes, mais la méthode reste incertaine. L’autoévaluation ne change pas la note automatique.",
          ),
      ),
    );
    m.methods.forEach((met, j) => {
      if (met) return;
      const key = i + "." + j;
      const label = el("label");
      const field = el("input");
      field.type = "checkbox";
      field.checked = !!a.reviews?.[key];
      field.onchange = () => onReview(key, field.checked);
      label.append(
        field,
        t("I verified this method · ", "J’ai vérifié cette méthode · ") +
          local(task.task.methods[j]!),
      );
      left.append(label);
    });
  }
  const right = explain(a, i, m);
  const guide = task.guide ?? reference(q).guide;
  right.append(el("h4", t("How to reason about it", "Comment raisonner")));
  if (
    m.failure &&
    !m.failure.error &&
    q.id === "threshold" &&
    (task.categories ?? [])[m.failure.index] === "first"
  )
    right.append(
      el(
        "p",
        t(
          "When a midpoint qualifies, can an earlier position still qualify? Trace the left half before returning an index.",
          "Quand le milieu convient, une position antérieure peut-elle aussi convenir ? Suis la moitié gauche avant de retourner un indice.",
        ),
      ),
    );
  right.append(el("p", local(guide.explanation)));
  const details = el("details");
  details.append(
    el("summary", t("One possible solution", "Une solution possible")),
  );
  for (const row of guide.declarations)
    details.append(
      el(
        "pre",
        [row.table, row.scope, row.name, row.definition]
          .filter(Boolean)
          .join(" · "),
      ),
    );
  details.append(el("pre", guide.source));
  right.append(details);
  grid.append(left, right);
  section.append(grid);
  const links = el("div", "", "grade-links");
  if (!m.blank) {
    const input = m.failure
      ? task.tests[m.failure.index]![0]
      : !m.parts[0]!.passed
        ? task.task.traceInput
        : task.task.example[0];
    links.append(
      traceButton(
        () => requestFor(answer, task, input, a.paper.settings.track !== "fac"),
        { signal, predict: true, ...targetOutput(a, i, m) },
        m.failure || !m.parts[0]!.passed
          ? t("Explain my mistake", "Expliquer mon erreur")
          : t("Replay in X-Ray", "Revoir dans X-Ray"),
      ),
    );
  }
  if (hasVariant(q.id))
    links.append(
      action(
        t("Try the other variant", "Essayer l’autre variante"),
        () => retake(a, i),
        "plain grade-variant",
      ),
    );
  const related = relatedTo("challenges", q.id, a.paper.settings.track, null);
  if (related) {
    const lesson = el("a", t("Review lesson", "Revoir le cours"));
    lesson.href = lessonURL(related);
    const practice = el("a", t("Related practice", "Exercice lié"));
    practice.href = activityURL(related, "practice", related.practice);
    links.append(lesson, practice);
  }
  section.append(links);
  return section;
}

export function repairFeedback(
  a: Attempt,
  i: number,
  draft: Answer,
  signal: AbortSignal,
) {
  const section = el("div", "", "grade-links");
  const task = a.tasks[i]!,
    m = a.result!.marks[i]!,
    school = a.paper.settings.track !== "fac";
  const input = m.failure
    ? task.tests[m.failure.index]![0]
    : !m.parts[0]!.passed
      ? task.task.traceInput
      : task.task.example[0];
  const feedback = el("div", "", "grade-repair");
  feedback.role = "status";
  const test = action(t("Check repair", "Vérifier la correction"), async () => {
    test.disabled = true;
    const copy = structuredClone(draft);
    feedback.textContent = t("Checking…", "Vérification…");
    try {
      const result = await markQuestion(
        a.paper.questions[i]!,
        task,
        copy,
        school,
        execute,
        signal,
      );
      if (signal.aborted) return;
      if (JSON.stringify(copy) !== JSON.stringify(draft)) {
        feedback.textContent = t(
          "Your copy changed. Check again.",
          "Ta copie a changé. Relance la vérification.",
        );
        return;
      }
      feedback.replaceChildren(
        el(
          "strong",
          t("Practice only · ", "Entraînement · ") +
            points(result.earned) +
            " / " +
            a.paper.questions[i]!.marks,
        ),
        breakdown(result),
        explain(
          { ...a, answers: a.answers.map((x, n) => (n === i ? copy : x)) },
          i,
          result,
        ),
      );
    } catch {
      if (!signal.aborted)
        feedback.textContent = t(
          "Check interrupted. Retry.",
          "Vérification interrompue. Réessaie.",
        );
    } finally {
      test.disabled = false;
    }
  });
  section.append(test);
  if (!m.blank)
    section.append(
      traceButton(
        () => requestFor(a.answers[i]!, task, input, school),
        {
          signal,
          repair: () => draft.source,
          ...(school ? { repairDeclarations: draft.declarations } : {}),
        },
        t("Compare in X-Ray", "Comparer dans X-Ray"),
      ),
    );
  section.append(feedback);
  return section;
}
