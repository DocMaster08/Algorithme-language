import { upgradeOutputLesson } from "./reader-version.js";
import {
  isPage,
  isReview,
  reviewTargets,
  pages,
  type PageId,
} from "./reader/curriculum.js";
import { progressStore } from "../../challenges/storage.js";
import { hasExample } from "./course-examples.js";
import { restoreDraft, isProject, type Draft } from "./projects.js";
import { path, chapterFor, steps, type Track, type StepId } from "./course.js";

// Existing Practice journals, including the original Find 9 puzzle, stay independent.
const storageKey = (track: Track = "course") =>
  track === "fac"
    ? "algo.learn.fac.v1"
    : track === "bac"
      ? "algo.learn.4si.v1"
      : "algo.learn.3si.v1";
export interface Attempt {
  position: number;
  completed: boolean;
  methodChecked?: boolean;
  guided?: number;
  mistake?: number;
  hint?: boolean;
  input?: string;
  workshop?: string;
  draft?: Draft;
  retryDraft?: Draft;
  lab?: string[];
  example?: string[];
  prices?: string[];
  expressions?: string[];
  study?: {
    values: string[];
    variant: 0 | 1;
    hints: number;
    revealed?: boolean;
    tested?: boolean;
  };
}
export interface Progress {
  track?: Track;
  last?: StepId;
  attempts: Partial<Record<StepId, Attempt>>;
}
export function fresh(): Attempt {
  return { position: 0, completed: false };
}
export function lengthOf(id: StepId) {
  return isPage(id) ? pages[id].concepts.length : steps[id].answer.length || 1;
}
export function finished(id: StepId, attempt: Attempt) {
  return attempt.position === lengthOf(id);
}

// Review credit is independent of the practice cursor. Never replace a
// learner's answers, optional activity or project with a blank attempt.
export function creditReview(progress: Progress, id: PageId) {
  if (!isReview(id) || !progress.attempts[id]?.completed) return;
  const chapter = chapterFor(id);
  const covered = new Set(pages[id].concepts.flatMap(reviewTargets));
  for (const key of covered) {
    if (isReview(key) || !chapter.steps.includes(key)) continue;
    const attempt = (progress.attempts[key] ??= {
      position: lengthOf(key),
      completed: true,
    });
    attempt.completed = true;
    attempt.study = {
      ...(attempt.study ?? { values: [], hints: 0, variant: 0 }),
      tested: true,
    };
  }
}

export function loadProgress(track: Track = "course"): Progress {
  const result: Progress = { track, attempts: {} };
  try {
    const saved = JSON.parse(
      progressStore.getItem(storageKey(track), result) ?? "null",
    );
    if (!saved) return result;
    if (track === "course") upgradeOutputLesson(saved);
    const ids = path.filter((id) => chapterFor(id).track === track);
    if (ids.includes(saved.last)) result.last = saved.last;
    for (const id of ids) {
      const entry = saved.attempts?.[id];
      // The older guided activities reused some IDs but measured progress in clicks.
      const legacy =
        saved.readerVersion !== 2 &&
        saved.readerVersion !== 3 &&
        isPage(id) &&
        chapterFor(id).number >= 6 &&
        !entry?.study;
      const numbers =
        id === "seekFile" && legacy
          ? saved.attempts?.positiveFile?.example?.[0]
          : undefined;
      if (!entry && typeof numbers === "string") {
        result.attempts[id] = { ...fresh(), input: numbers.slice(0, 240) };
        continue;
      }
      if (
        !entry ||
        !Number.isInteger(entry.position) ||
        entry.position < 0 ||
        (!legacy && entry.position > lengthOf(id))
      )
        continue;
      const attempt: Attempt = {
        position: legacy ? 0 : entry.position,
        completed:
          !legacy &&
          (entry.completed === true || entry.position === lengthOf(id)),
      };
      if (
        !legacy &&
        Number.isInteger(entry.mistake) &&
        entry.mistake >= 0 &&
        entry.mistake <= (id === "facBishop" ? 63 : track !== "course" ? 34 : 6)
      )
        attempt.mistake = entry.mistake;
      if (track !== "course" && isPage(id)) {
        const index = legacy ? entry.position : entry.guided;
        if (Number.isInteger(index) && index >= 0 && index <= 100)
          attempt.guided = index;
      }
      if (isPage(id) && typeof entry.workshop === "string")
        attempt.workshop = entry.workshop.slice(0, 4000);
      if (isPage(id) && entry.study) {
        const study = entry.study;
        attempt.study = {
          values: Array.isArray(study.values)
            ? study.values
                .slice(
                  0,
                  Math.max(
                    6,
                    pages[id].concepts[attempt.position]?.questions[
                      study.variant === 1 ? 1 : 0
                    ].answer.length ?? 0,
                  ),
                )
                .map((v: unknown) =>
                  typeof v === "string" ? v.slice(0, 4000) : "",
                )
            : [],
          hints:
            study.hints === 3
              ? 3
              : study.hints === 2
                ? 2
                : study.hints === 1
                  ? 1
                  : 0,
          variant: study.variant === 1 ? 1 : 0,
          revealed: study.revealed === true,
          tested: study.tested === true,
        };
      }
      if (track !== "course" && typeof entry.input === "string")
        attempt.input = entry.input.slice(0, 30);
      if (
        ["perfectTrace", "positiveInput", "removeSpaces", "seekFile"].includes(
          id,
        ) &&
        typeof entry.input === "string"
      )
        attempt.input = entry.input.slice(0, id === "seekFile" ? 240 : 160);
      if (
        (id === "sortRace" || id === "searchRace" || id === "teams") &&
        Array.isArray(entry.lab) &&
        entry.lab.length === 2 &&
        entry.lab.every((v: unknown) => typeof v === "string" && v.length <= 40)
      )
        attempt.lab = entry.lab;
      if (
        hasExample(id) &&
        Array.isArray(entry.example) &&
        entry.example.length <= 481 &&
        entry.example.every(
          (v: unknown) => typeof v === "string" && v.length <= 300,
        )
      )
        attempt.example = entry.example;
      if (id === "weekTotal" || id === "productTotal") {
        attempt.expressions = [0, 1].map((i) =>
          typeof entry.expressions?.[i] === "string"
            ? entry.expressions[i].slice(0, 72)
            : "",
        );
        if (
          Array.isArray(entry.prices) &&
          entry.prices.length === (id === "weekTotal" ? 7 : 35) &&
          entry.prices.every(
            (v: unknown) => typeof v === "string" && v.length <= 8,
          )
        )
          attempt.prices = entry.prices;
      }
      if (isProject(id)) {
        attempt.draft = restoreDraft(entry.draft);
        if (entry.retryDraft)
          attempt.retryDraft = restoreDraft(entry.retryDraft);
        if (entry.methodChecked === true) attempt.methodChecked = true;
      }
      if (typeof numbers === "string") attempt.input = numbers.slice(0, 240);
      attempt.hint = !legacy && entry.hint === true;
      result.attempts[id] = attempt;
    }
    // Backfill credit for lessons completed before a saved review.
    for (const id of ids)
      if (isPage(id) && isReview(id)) creditReview(result, id);
  } catch {
    /* Use a fresh in-memory course if storage is unavailable. */
  }
  return result;
}
export function saveProgress(progress: Progress) {
  try {
    progressStore.setItem(
      storageKey(progress.track),
      JSON.stringify({
        ...progress,
        readerVersion: !progress.track || progress.track === "course" ? 3 : 2,
      }),
      progress,
    );
    return true;
  } catch {
    return false;
  }
}
export function resume(
  progress: Progress,
  ids: StepId[] = path.filter(
    (id) => chapterFor(id).track === (progress.track ?? "course"),
  ),
) {
  const { last, attempts } = progress;
  if (last && ids.includes(last) && !finished(last, attempts[last] ?? fresh()))
    return last;
  return ids.find((id) => !attempts[id]?.completed) ?? ids[0]!;
}
export function pick(id: StepId, attempt: Attempt, index: number) {
  if (
    finished(id, attempt) ||
    !steps[id].answer.length ||
    !Number.isInteger(index) ||
    index < 0
  )
    return;
  delete attempt.hint;
  if (steps[id].answer[attempt.position] !== index) {
    attempt.mistake = index;
    return;
  }
  delete attempt.mistake;
  attempt.position++;
  if (finished(id, attempt)) attempt.completed = true;
}
