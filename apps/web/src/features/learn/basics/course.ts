import { facBooks, type FacId } from "./reader/fac/index.js";
import { bacBooks, type BacId } from "./reader/bac/index.js";
import { parts, units } from "./syllabus.js";
import type { ReadingId } from "./readings.js";
import { unitSteps } from "./chapters.js";
import { projectSteps, type ProjectId } from "./projects.js";
import {
  foundationIds,
  decisionIds,
  loopIds,
  arrayIds,
  moduleIds,
  fileIds,
  recordIds,
  arithmeticIds,
  searchIds,
  sortIds,
  pageSteps,
  pages,
} from "./reader/curriculum.js";
import type { Text } from "../course.js";

export interface Step {
  title: Text;
  prompt: Text;
  start: Text;
  retry?: Text;
  success: Text;
  hint: Text;
  // Button indices in the expected order. The free-text declaration has a separate check.
  answer: readonly number[];
}
const books = { ...bacBooks, ...facBooks };
function book(project: ProjectId) {
  return Object.hasOwn(books, project)
    ? (Object.keys(books[project as keyof typeof books]) as (BacId | FacId)[])
    : undefined;
}
export const steps = {
  ...pageSteps(foundationIds),
  duration: projectSteps.duration,
  ...pageSteps(decisionIds),
  ticket: projectSteps.ticket,
  ...pageSteps(loopIds),
  tally: projectSteps.tally,
  ...pageSteps(arrayIds),
  reverseWeek: projectSteps.reverseWeek,
  ...pageSteps(moduleIds),
  factorialSum: projectSteps.factorialSum,
  ...pageSteps(sortIds),
  orderFive: projectSteps.orderFive,
  ...pageSteps(searchIds),
  firstMatch: projectSteps.firstMatch,
  ...pageSteps(arithmeticIds),
  reduceFraction: projectSteps.reduceFraction,
  ...pageSteps(recordIds),
  weightedMark: projectSteps.weightedMark,
  ...pageSteps(fileIds),
  lastEntry: projectSteps.lastEntry,
  ...(Object.fromEntries(
    parts.flatMap((p): [string, Step][] => [
      ...(book(p.project)
        ? Object.entries(pageSteps(book(p.project)!))
        : p.ids.map((k): [string, Step] => [k, unitSteps[k]])),
      [p.project, projectSteps[p.project]],
    ]),
  ) as typeof unitSteps &
    Record<BacId | FacId, Step> &
    Pick<typeof projectSteps, (typeof parts)[number]["project"]>),
} satisfies Record<string, Step>;
export type StepId = keyof typeof steps;
export interface Lesson {
  id: ReadingId | "project";
  title: Text;
  goal: Text;
  steps: StepId[];
}
function project(id: ProjectId): Lesson {
  return {
    id: "project",
    title: projectSteps[id].title,
    goal: [
      "Write and test a complete algorithm from scratch.",
      "Écris et teste un algorithme complet en partant de zéro.",
    ],
    steps: [id],
  };
}
function readerLessons(
  ids: (keyof typeof pages)[],
  final: ProjectId,
): Lesson[] {
  return [
    ...ids.map((id) => ({
      id,
      title: pages[id].title,
      goal: pages[id].goal,
      steps: [id],
    })),
    project(final),
  ];
}
const foundations = readerLessons(foundationIds, "duration");
const decisions = readerLessons(decisionIds, "ticket");
const loops = readerLessons(loopIds, "tally");
const arrays = readerLessons(arrayIds, "reverseWeek");
export type Track = "course" | "bac" | "fac";
function chapter(
  number: number,
  title: Text,
  lessons: Lesson[],
  track: Track = "course",
  part = number,
) {
  return {
    number,
    track,
    part,
    level:
      track === "fac"
        ? "V2 · Faculté"
        : track === "bac"
          ? "4ème SI"
          : "3ème SI",
    title,
    lessons,
    steps: lessons.flatMap((l) => l.steps),
    recap: number === 1 ? "#recap" : "#recap/" + number,
  };
}
export const chapters = [
  chapter(1, ["Foundations", "Les bases"], foundations),
  chapter(
    2,
    ["Conditional structures", "Les structures conditionnelles"],
    decisions,
  ),
  chapter(3, ["Loops", "Les structures itératives"], loops),
  chapter(4, ["Arrays", "Les tableaux"], arrays),
  chapter(
    5,
    ["Subprograms", "Les sous-programmes"],
    readerLessons(moduleIds, "factorialSum"),
  ),
  chapter(
    6,
    ["Sorting algorithms", "Les algorithmes de tri"],
    readerLessons(sortIds, "orderFive"),
  ),
  chapter(
    7,
    ["Search algorithms", "Les algorithmes de recherche"],
    readerLessons(searchIds, "firstMatch"),
  ),
  chapter(
    8,
    ["Arithmetic", "Calcul arithmétique"],
    readerLessons(arithmeticIds, "reduceFraction"),
  ),
  chapter(
    9,
    ["Records", "Les enregistrements"],
    readerLessons(recordIds, "weightedMark"),
  ),
  chapter(10, ["Files", "Les fichiers"], readerLessons(fileIds, "lastEntry")),
  ...parts.map((p, i) =>
    chapter(
      11 + i,
      p.title,
      book(p.project)
        ? readerLessons(book(p.project)!, p.project)
        : [
            ...p.ids.map((id): Lesson => ({
              id,
              title: units[id].topic,
              goal: units[id].reading.question,
              steps: [id],
            })),
            project(p.project),
          ],
      p.track,
      p.part,
    ),
  ),
];
export type Chapter = (typeof chapters)[number];
export const lessons = chapters.flatMap((c) => c.lessons);
export const path = chapters.flatMap((c) => c.steps);
export const chapterFor = (id: StepId) =>
  chapters.find((c) => c.steps.includes(id))!;
