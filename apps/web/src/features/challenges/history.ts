import { t, journal, local } from "../learn/journal.js";
import type { ExerciseLinks } from "../learn/basics/project-view.js";
import { save, type Entry } from "./progress.js";
import {
  newId,
  attemptsFor,
  commit,
  persistent,
  type AttemptRecord,
} from "./storage.js";
import {
  accepted,
  acceptedPrefix,
  identifier,
  resolveLinks,
  routineSource,
} from "./collections.js";
import type { Sheet } from "./library.js";
import type { Challenge } from "./model.js";

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text: string) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

export function attachHistory(
  root: HTMLElement,
  p: Challenge,
  progress: Entry,
  signal: AbortSignal,
  render: () => void,
  sheet?: Sheet,
): ExerciseLinks | undefined {
  if (!persistent()) return;

  const c = sheet?.collection;
  const links = c && resolveLinks(c, p.id);
  const dependencies = links?.dependencies ?? [];
  const required: string[] = [];
  const libraries: string[] = [];
  const panel = element("section", "");
  panel.className = "exercise-history";
  root.querySelector(".method-check")!.before(panel);
  if (links?.stale) {
    progress.position = 0;
    progress.methodChecked = false;
  }
  if (links?.needs.length && sheet) {
    panel.append(
      element(
        "strong",
        p.localExercise?.contract
          ? t("Reuse your routines", "Réutilise tes modules")
          : t(
              "Final question · Combine your routines",
              "Question finale · Combine tes modules",
            ),
      ),
    );
    panel.append(
      element(
        "p",
        links.missing.length
          ? t(
              "Open each question marked below and choose Check all cases to save a passing version. Your draft stays here.",
              "Ouvre chaque question indiquée et choisis Vérifier tous les cas pour enregistrer une version validée. Ton brouillon reste ici.",
            )
          : t(
              "Call each required routine in your answer. Your last passing versions are included automatically. The full reference includes the helpers. Leave their definitions out of your editor.",
              "Appelle chaque module demandé dans ta réponse. Les dernières versions validées sont incluses automatiquement. La solution complète contient les modules. Ne recopie pas leurs définitions dans l’éditeur.",
            ),
      ),
    );
    if (links.stale && progress.completed)
      panel.append(
        element(
          "p",
          t(
            "The linked versions changed. Check again to confirm this solution.",
            "Les versions liées ont changé. Relance les tests pour confirmer cette solution.",
          ),
        ),
      );
    for (const item of sheet.items) {
      const missing = links.missing.includes(item.id);
      const row = links.linked.find((r) => r.exercise === item.id);
      if (!row && !missing) continue;
      const direct = links.needs.includes(item.id);
      if (direct) required.push(identifier(item.definition.routine!));
      const title =
        "Q" +
        item.number +
        " · " +
        (item.definition.routine ?? local(item.definition.title));
      const a = element("a", title + " →");
      a.href = "#" + p.track + "/" + item.id;
      if (row) {
        const source = routineSource(row, p.track !== "fac");
        libraries.push(source);
        const info = element("details", "");
        info.append(
          element(
            "summary",
            title +
              (direct
                ? t(" · required", " · requis")
                : t(" · helper", " · auxiliaire")),
          ),
          element("pre", source),
          a,
        );
        panel.append(info);
      } else {
        a.textContent = t("Check ", "Vérifier ") + a.textContent;
        panel.append(a);
      }
    }
  }
  const history = element("details", "");
  const summary = element("summary", "");
  history.append(summary);
  panel.append(history);
  let revision = 0;
  async function refresh() {
    const version = ++revision;
    const rows = await attemptsFor(p.id);
    if (signal.aborted || version !== revision) return;
    summary.textContent =
      t("Attempt history", "Historique des essais") + " (" + rows.length + ")";
    history.replaceChildren(summary);
    if (!rows.length)
      history.append(
        element(
          "p",
          t(
            "Run or check your answer to save an attempt.",
            "Exécute ou vérifie ta réponse pour enregistrer un essai.",
          ),
        ),
      );
    let shown = 0;
    function more() {
      for (const row of rows.slice(shown, shown + 10)) {
        const detail = element("details", "");
        const label =
          row.kind === "run"
            ? t("Run", "Exécution")
            : t("Check", "Vérification");
        const restore = element(
          "button",
          t("Restore draft", "Restaurer le brouillon"),
        );
        restore.className = "plain";
        restore.onclick = () => {
          if (
            !confirm(
              t(
                "Replace the current draft with this attempt?",
                "Remplacer le brouillon actuel par cet essai ?",
              ),
            )
          )
            return;
          progress.draft = structuredClone(row.draft);
          progress.position = 0;
          progress.methodChecked = false;
          save(p);
          render();
        };
        const tables = row.draft.declarations
          .map((d) => [d.scope, d.table, d.name, d.definition].join(" "))
          .join("\n");
        detail.append(
          element(
            "summary",
            (row.success ? "✓ " : "× ") +
              label +
              " · " +
              new Date(row.time).toLocaleString(journal.language),
          ),
          element("p", row.detail),
          element("pre", [tables, row.draft.source].filter(Boolean).join("\n")),
          element("pre", t("Input · ", "Entrée · ") + row.draft.input),
          restore,
        );
        history.append(detail);
      }
      shown += 10;
      if (shown < rows.length) {
        const button = element(
          "button",
          t("Show older attempts", "Voir les essais précédents"),
        );
        button.className = "plain";
        button.onclick = () => {
          button.remove();
          more();
        };
        history.append(button);
      }
    }
    more();
  }
  const failed = () => window.dispatchEvent(new Event("library-write-error"));
  void refresh().catch(failed);
  return {
    libraries,
    required,
    blocked: !!links?.missing.length,
    record(kind, success, detail, draft) {
      const row: AttemptRecord = {
        key: newId(),
        exercise: p.id,
        time: Date.now(),
        kind,
        success,
        detail: detail.slice(0, 2000),
        draft: structuredClone(draft),
        dependencies,
      };
      const old = accepted(p.id);
      const changed =
        !old ||
        old.draft.source !== draft.source ||
        JSON.stringify(old.draft.declarations) !==
          JSON.stringify(draft.declarations) ||
        JSON.stringify(old.dependencies) !== JSON.stringify(dependencies);
      void commit(
        kind === "check" && success && changed
          ? [[acceptedPrefix + p.id, JSON.stringify(row)]]
          : [],
        [row],
      )
        .then(refresh)
        .catch(failed);
    },
  };
}
