import { outline } from "./outline-data.js";
import type { StepId } from "./course.js";
import type { PageId } from "./reader/curriculum.js";
export type { StepId, Chapter, Lesson, Track } from "./course.js";
export const { chapters, details } = outline;
const lessons = chapters.flatMap((c) => c.lessons);
export const path = chapters.flatMap((c) => c.steps);
export const chapterFor = (id: StepId) =>
  chapters.find((c) => c.steps.includes(id))!;
export const lessonFor = (id: StepId) =>
  lessons.find((l) => l.steps.includes(id))!;
export const stepRoute = (id: StepId) => details[id].href;
export const isPage = (id: StepId): id is PageId =>
  details[id].sizes.length > 0;
export const isReview = (id: StepId) => !!details[id].covered;
