import { isPage, pages } from "./reader/curriculum.js";
import { progressStore } from "../../challenges/storage.js";
import { hasExample } from "./course-examples.js";
import { isPriceProgram, isArrayStep } from "./array-steps.js";
import { restoreDraft, isProject, type Draft } from "./projects.js";
import { isDemo } from "./loop-steps.js";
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
  mistake?: number;
  hint?: boolean;
  input?: string;
  draft?: Draft;
  retryDraft?: Draft;
  conditions?: string[];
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

export function loadProgress(track: Track = "course"): Progress {
  const result: Progress = { track, attempts: {} };
  try {
    const saved = JSON.parse(
      progressStore.getItem(storageKey(track)) ?? "null",
    );
    if (!saved) return result;
    const ids = path.filter((id) => chapterFor(id).track === track);
    if (ids.includes(saved.last)) result.last = saved.last;
    for (const id of ids) {
      const entry = saved.attempts?.[id];
      if (
        !entry ||
        !Number.isInteger(entry.position) ||
        entry.position < 0 ||
        entry.position > lengthOf(id)
      )
        continue;
      const attempt: Attempt = {
        position: entry.position,
        completed: entry.completed === true || entry.position === lengthOf(id),
      };
      if (
        Number.isInteger(entry.mistake) &&
        entry.mistake >= 0 &&
        entry.mistake <=
          (id === "facBishop"
            ? 63
            : isArrayStep(id) || track !== "course"
              ? 34
              : 6)
      )
        attempt.mistake = entry.mistake;
      if (
        (id === "parityCode" || id === "signCode") &&
        typeof entry.input === "string"
      )
        attempt.input = entry.input.slice(0, 8);
      if (isPage(id) && entry.study) {
        const study = entry.study;
        attempt.study = {
          values: Array.isArray(study.values)
            ? study.values
                .slice(0, 6)
                .map((v: unknown) =>
                  typeof v === "string" ? v.slice(0, 600) : "",
                )
            : [],
          hints: study.hints === 2 ? 2 : study.hints === 1 ? 1 : 0,
          variant: study.variant === 1 ? 1 : 0,
          revealed: study.revealed === true,
          tested: study.tested === true,
        };
      }
      if (id === "parityCode" || id === "signCode") {
        attempt.conditions = [0, 1].map((i) =>
          typeof entry.conditions?.[i] === "string"
            ? entry.conditions[i].slice(0, 80)
            : "",
        );
      }
      if (track !== "course" && typeof entry.input === "string")
        attempt.input = entry.input.slice(0, 30);
      if (isDemo(id) && typeof entry.input === "string")
        attempt.input = entry.input.slice(0, 160);
      if (
        (id === "sortRace" || id === "searchRace" || id === "combine") &&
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
      if (isPriceProgram(id)) {
        attempt.expressions = [0, 1].map((i) =>
          typeof entry.expressions?.[i] === "string"
            ? entry.expressions[i].slice(0, 72)
            : "",
        );
        if (
          Array.isArray(entry.prices) &&
          entry.prices.length === (id === "weekProgram" ? 7 : 35) &&
          entry.prices.every(
            (v: unknown) => typeof v === "string" && v.length <= 8,
          )
        )
          attempt.prices = entry.prices;
      }
      if (isProject(id)) {
        attempt.draft = restoreDraft(entry.draft);
        if (id === "duration" && entry.retryDraft)
          attempt.retryDraft = restoreDraft(entry.retryDraft);
        if (entry.methodChecked === true) attempt.methodChecked = true;
      }
      attempt.hint = entry.hint === true;
      result.attempts[id] = attempt;
    }
  } catch {
    /* Use a fresh in-memory course if storage is unavailable. */
  }
  return result;
}
export function saveProgress(progress: Progress) {
  try {
    progressStore.setItem(storageKey(progress.track), JSON.stringify(progress));
  } catch {
    /* The learner can still finish in this tab. */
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
