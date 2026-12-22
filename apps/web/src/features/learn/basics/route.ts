import { chapterFor, lessons, type StepId } from "./course.js";
import { isProject } from "./projects.js";
export const lessonFor = (id: StepId) =>
  lessons.find((l) => l.steps.includes(id))!;
export const stepRoute = (id: StepId) =>
  "#" +
  (chapterFor(id).track !== "course" && !isProject(id)
    ? chapterFor(id).track
    : lessonFor(id).id) +
  "/" +
  id;
