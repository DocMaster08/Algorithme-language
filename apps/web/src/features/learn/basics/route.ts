import { isPage } from "./reader/curriculum.js";
import { chapterFor, lessons, type StepId } from "./course.js";
import { isProject } from "./projects.js";
export const lessonFor = (id: StepId) =>
  lessons.find((l) => l.steps.includes(id))!;
export const stepRoute = (id: StepId) =>
  isPage(id)
    ? "#" +
      [
        "",
        "foundations",
        "conditions",
        "loops",
        "arrays",
        "modules",
        "sorting",
        "search",
        "arithmetic",
        "records",
        "files",
      ][chapterFor(id).number] +
      "/" +
      id
    : "#" +
      (chapterFor(id).track !== "course" && !isProject(id)
        ? chapterFor(id).track
        : lessonFor(id).id) +
      "/" +
      id;
