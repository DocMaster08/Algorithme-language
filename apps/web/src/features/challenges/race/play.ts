import { declarationTables } from "../../declarations.js";
import { t, local, journal } from "../../learn/journal.js";
import { action, el } from "../publication.js";
import { newId } from "../../../account/id.js";
import { readValue, saveValue } from "../storage.js";
import { codeField, writingField } from "../exam/writing.js";
import { startExecution } from "../../../execution/runner.js";
import { describeRunFailure } from "../../../editor/text.js";
import { traceButton } from "../../playground/launch.js";
import { topicFor, lessonURL } from "../../learn/connections.js";
import type { Draft, Snapshot } from "../../../../race/contract.js";
import { message } from "./copy.js";
import "../exam/desk.css";
type Entry = {
  draft: Draft;
  sent?: { ticket: string; draft: Draft };
  retry?: boolean;
  practice?: Draft;
};
function request(d: Draft, school: boolean, input: string) {
  return {
    source: d.source,
    input,
    ...(school ? { declarations: d.declarations } : {}),
  };
}
export function play(
  root: HTMLElement,
  initial: Snapshot,
  signal: AbortSignal,
  memory: Map<string, string>,
  send: (data: { op: string } & Record<string, unknown>) => Promise<string>,
) {
  const problem = initial.problem!,
    review = initial.review;
  const school = initial.settings.track !== "fac";
  const key =
    "race.draft." + initial.code + "." + initial.round + "." + initial.me;
  const empty: Draft = { source: "", declarations: [] };
  let entry: Entry = { draft: empty };
  try {
    const data = memory.get(key) ?? readValue(key);
    if (data) {
      const saved = JSON.parse(data);
      if (
        typeof saved?.draft?.source === "string" &&
        Array.isArray(saved.draft.declarations)
      )
        entry = saved;
    }
  } catch {}
  const draft = review
    ? (entry.practice ??= structuredClone(entry.draft))
    : entry.draft;
  const storage = el("div");
  storage.role = "alert";
  const save = () => {
    const data = JSON.stringify(entry);
    memory.set(key, data);
    try {
      saveValue(key, data);
    } catch {
      storage.textContent = t(
        "Local save failed. Keep this tab open.",
        "Enregistrement local impossible. Garde cet onglet ouvert.",
      );
    }
  };
  const info = el("article", "", "race-problem");
  info.append(el("h2", local(problem.title)), el("p", local(problem.prompt)));
  const sample = el("div", "", "race-sample");
  for (const [title, value] of [
    [t("Sample input", "Exemple d’entrée"), problem.example[0]],
    [t("Expected output", "Sortie attendue"), problem.example[1]],
  ] as const) {
    const node = el("section");
    node.append(el("strong", title), el("pre", value));
    sample.append(node);
  }
  info.append(sample);
  const work = el("section", "", "race-work");
  const input = el("textarea");
  input.value = problem.example[0];
  input.rows = 4;
  input.ariaLabel = t("Custom input", "Entrée libre");
  input.spellcheck = false;
  const output = el(
    "pre",
    t(
      "Run locally as often as you like. Submit to enter the race.",
      "Exécution locale illimitée. Envoie ta réponse pour participer.",
    ),
    "race-output",
  );
  output.role = "status";
  const src = el("textarea");
  src.maxLength = 12000;
  src.ariaLabel = t("Algo source code", "Code source Algo");
  src.value = draft.source;
  writingField(src);
  const code = codeField(src);
  const answer = el("p", "", "race-verdict");
  answer.role = "status";
  let stop: (() => void) | undefined;
  signal.addEventListener("abort", () => stop?.(), { once: true });
  const run = action(
    t("Run locally", "Exécuter"),
    () => {
      if (stop) {
        stop();
        stop = undefined;
        run.textContent = t("Run locally", "Exécuter");
        output.textContent = t("Stopped", "Arrêt");
        return;
      }
      let lines = "";
      output.textContent = t("Running…", "Exécution…");
      try {
        stop = startExecution(request(draft, school, input.value), {
          onOutput(text) {
            lines += text;
          },
          onFinish(result) {
            stop = undefined;
            run.textContent = t("Run locally", "Exécuter");
            output.textContent =
              result.kind === "done"
                ? lines || t("No output", "Aucune sortie")
                : describeRunFailure(result, journal.language);
          },
        });
        run.textContent = t("Stop", "Arrêter");
      } catch {
        output.textContent = message("fault");
      }
    },
    "plain race-run",
  );
  let busy = false;
  const submit = action(
    t("Submit", "Envoyer"),
    async () => {
      if (busy || signal.aborted) return;
      if (!draft.source.trim()) {
        answer.textContent = t(
          "Write your program first.",
          "Écris ton programme.",
        );
        return;
      }
      const last = entry.sent;
      if (!entry.retry || !last)
        entry.sent = { ticket: newId(), draft: structuredClone(draft) };
      entry.retry = true;
      save();
      busy = true;
      refresh(state);
      answer.textContent = t("Judging…", "Correction…");
      const error = await send({ op: "submit", ...entry.sent });
      busy = false;
      if (signal.aborted) return;
      entry.retry = error === "offline";
      if (error && !entry.retry) {
        if (last) entry.sent = last;
        else delete entry.sent;
      }
      save();
      refresh(state);
    },
    "primary race-submit",
  );
  const actions = el("div", "", "race-row");
  actions.append(run);
  const count = el("small", "", "race-remaining");
  if (!review) actions.append(submit, count);
  work.append(
    el(
      "h2",
      review
        ? t("Untimed practice", "Entraînement libre")
        : t("Your program", "Ton programme"),
    ),
    code,
  );
  if (school) {
    const holder = el("details");
    holder.className = "desk-tables";
    holder.open = draft.declarations.length > 0;
    const mount = el("div");
    holder.append(
      el("summary", t("Declaration tables", "Tableaux de déclaration")),
      mount,
    );
    const tables = declarationTables(
      mount,
      draft.declarations,
      draft.source,
      save,
      journal.language === "fr",
      false,
      false,
      true,
    );
    src.addEventListener("input", () => tables.update(src.value));
    work.append(holder);
  }
  src.addEventListener("input", () => {
    draft.source = src.value;
    save();
  });
  work.append(actions, answer, storage);
  info.append(el("strong", t("Test input", "Entrée de test")), input, output);
  if (review) {
    output.textContent = t(
      "Practice without a timer.",
      "Entraîne-toi sans minuteur.",
    );
    input.value = review.input;
    const note = el("details");
    note.append(
      el("summary", t("Reviewed solution", "Solution commentée")),
      el("p", local(review.tip)),
    );
    for (const row of review.solution.declarations)
      note.append(
        el("pre", row.table + " · " + row.name + " · " + row.definition),
      );
    note.append(el("pre", review.solution.source));
    const result = el("details");
    result.append(
      el(
        "summary",
        t("Expected output for the replay", "Sortie attendue de la relecture"),
      ),
      el("pre", review.expected),
    );
    info.append(
      el(
        "p",
        t(
          "Predict the next output before comparing the two programs.",
          "Prévois la prochaine sortie avant de comparer les deux programmes.",
        ),
      ),
      result,
      note,
    );
    const submitted =
      entry.sent?.ticket === initial.receipt?.ticket
        ? entry.sent?.draft
        : undefined;
    if (submitted) {
      const original = () => request(submitted, school, review.input);
      actions.append(
        traceButton(
          original,
          {
            signal,
            predict: true,
            ...(review.divergence !== null
              ? { predictOutput: review.divergence }
              : {}),
          },
          t("Predict in X-Ray", "Prédire dans X-Ray"),
        ),
        traceButton(
          original,
          {
            signal,
            repair: () => review.solution.source,
            ...(school
              ? { repairDeclarations: review.solution.declarations }
              : {}),
          },
          t("Compare with reference", "Comparer au corrigé"),
        ),
      );
    } else {
      info.append(
        el(
          "p",
          t(
            "Your last submission is unavailable here. Try the same problem at your pace.",
            "Ta dernière réponse n’est pas disponible ici. Reprends le même défi à ton rythme.",
          ),
        ),
      );
      actions.append(
        traceButton(() => request(draft, school, input.value), {
          signal,
          predict: true,
        }),
      );
    }
    const links = school
      ? { conditions: "orderedTests", loops: "counted", arrays: "cells" }
      : { conditions: "facCalendar", loops: "facPerfect", arrays: "facAbove" };
    const topic = topicFor(links[problem.topic]);
    if (topic) {
      const link = el("a", t("Review lesson", "Revoir le cours"));
      link.href = lessonURL(topic);
      info.append(link);
    }
  }
  root.replaceChildren(info, work);
  let state = initial;
  function refresh(s: Snapshot) {
    state = s;
    if (review) return;
    const receipt = s.receipt;
    if (receipt && entry.retry && receipt.ticket === entry.sent?.ticket) {
      entry.retry = false;
      save();
    }
    const waiting = receipt && receipt.verdict === null;
    const locked = s.phase !== "running" || receipt?.verdict === "ok";
    if (s.remaining !== undefined)
      count.textContent =
        t("Submissions left · ", "Envois restants · ") + s.remaining + "/12";
    submit.disabled = !!(
      busy ||
      waiting ||
      locked ||
      (s.remaining === 0 && !entry.retry)
    );
    src.readOnly = locked || busy || !!entry.retry;
    work
      .querySelectorAll<HTMLInputElement>(
        "details :is(input,textarea,button,select)",
      )
      .forEach((field) => (field.disabled = src.readOnly));
    submit.textContent = entry.retry
      ? t("Retry submission", "Réessayer l’envoi")
      : t("Submit", "Envoyer");
    const msg =
      entry.retry && !busy
        ? t(
            "Receipt unknown. Retry the same submission.",
            "Reçu inconnu. Renvoie la même réponse.",
          )
        : waiting || busy
          ? t("Judging…", "Correction…")
          : receipt?.verdict
            ? message(receipt.verdict)
            : "";
    if (answer.textContent !== msg) answer.textContent = msg;
  }
  refresh(initial);
  return refresh;
}
