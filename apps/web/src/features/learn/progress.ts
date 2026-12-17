import type { Language } from "../../editor/text.js";
import type { RunRequest } from "../../execution/protocol.js";
import { lessons } from "./content.js";

const KEY = "algo.learn.first-programs.v1";

export interface Progress {
  language: Language;
  lastActivity?: string;
  steps: Record<string, number>;
  drafts: Record<string, RunRequest>;
  completed: string[];
  passedChallenge: boolean;
}

export const activityKey = (lessonId: string, activityId: string) =>
  lessonId + "/" + activityId;
const lessonIds = lessons.map(({ id }) => id);
const activityKeys = lessons.flatMap(({ id, activities }) =>
  activities.map((activity) => activityKey(id, activity.id)),
);

export function readProgress(): Progress {
  const progress: Progress = {
    language: "en",
    steps: {},
    drafts: {},
    completed: [],
    passedChallenge: false,
  };

  try {
    const saved: Partial<Progress> | null = JSON.parse(
      localStorage.getItem(KEY) ?? "null",
    );
    if (!saved) return progress;
    if (saved.language === "fr") progress.language = "fr";
    if (
      saved.lastActivity &&
      [...lessonIds, "challenge"].includes(saved.lastActivity)
    ) {
      progress.lastActivity = saved.lastActivity;
    }
    for (const lesson of lessons) {
      const index = saved.steps?.[lesson.id];
      if (
        typeof index === "number" &&
        Number.isInteger(index) &&
        index >= 0 &&
        index < lesson.activities.length
      ) {
        progress.steps[lesson.id] = index;
      }
    }
    for (const key of [...activityKeys, "challenge"]) {
      const draft = saved.drafts?.[key];
      if (
        typeof draft?.source === "string" &&
        typeof draft.input === "string"
      ) {
        progress.drafts[key] = draft;
      }
    }
    if (Array.isArray(saved.completed)) {
      progress.completed = activityKeys.filter((key) =>
        saved.completed!.includes(key),
      );
    }
    progress.passedChallenge = saved.passedChallenge === true;
  } catch {
    // The road remains usable when browser storage is unavailable or invalid.
  }
  return progress;
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // The learner can continue in this tab when storage is unavailable.
  }
}
