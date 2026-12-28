import { t, local } from "../journal.js";
import {
  stepRoute,
  lessonFor,
  details,
  isReview,
  type Chapter,
  type StepId,
} from "./outline.js";
import type { PageId } from "./reader/curriculum.js";
import type { Progress } from "./progress.js";
import { isProject } from "./projects.js";
export const esc = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const title = (id: StepId) => esc(local(lessonFor(id).title));
export function done(progress: Progress, ids: StepId[]) {
  return ids.filter((id) => progress.attempts[id]?.completed).length;
}
function stateLabel(progress: Progress, id: StepId) {
  const a = progress.attempts[id];
  if (a?.completed)
    return a.study?.tested
      ? t("Tested", "Validé au test")
      : isProject(id)
        ? t("Mastered", "Maîtrisé")
        : t("Complete", "Terminé");
  if (a?.study?.revealed) return t("Needs practice", "À retravailler");
  if (a) return t("In progress", "En cours");
  if (isProject(id)) return t("Project", "Projet");
  if (isReview(id)) return t("10 questions", "10 questions");
  return "";
}
export function index(progress: Progress, ids: StepId[], current?: PageId) {
  return ids
    .map((id, i) => {
      const completed = progress.attempts[id]?.completed;
      const state = stateLabel(progress, id);
      return `<a href="${stepRoute(id)}" class="book-link ${completed ? "checked" : ""}" ${id === current ? 'aria-current="step"' : ""}>
 <span class="book-num">${completed ? "✓" : String(i + 1).padStart(2, "0")}</span>
 <span>${title(id)}${!current ? `<small>${esc(local(details[id].start ?? lessonFor(id).goal))}</small>` : ""}</span>
 ${!current ? `<span class="book-state ${state ? "" : "empty"}">${state || "→"}</span>` : ""}</a>`;
    })
    .join("");
}
export function overviewChapter(progress: Progress, chapter: Chapter) {
  const ids = chapter.steps;
  const count = done(progress, ids);
  return `<details class="book-overview" ${count === ids.length ? "" : "open"}>
 <summary><strong>${t("Chapter", "Chapitre") + " " + chapter.part + " · " + local(chapter.title)}</strong><span>${count} / ${ids.length}</span></summary>
 <div class="book-quick"><a href="#read/${chapter.number}">${t("Read chapter", "Lire le chapitre")}</a>
 <a href="${stepRoute(ids.find(isReview)!)}">${t("Test your knowledge", "Teste tes acquis")} →</a>
 ${count === ids.length ? '<a href="' + chapter.recap + '">' + t("Recap", "Bilan") + "</a>" : ""}</div>
 ${index(progress, ids)}</details>`;
}
