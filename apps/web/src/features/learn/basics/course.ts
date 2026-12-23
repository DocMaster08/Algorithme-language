import { parts, units } from "./syllabus.js";
import type { ReadingId } from "./readings.js";
import {
  arithmeticSteps,
  unitSteps,
  recordSteps,
  fileSteps,
  arithmeticLessons,
  recordLessons,
  fileLessons,
  moduleSteps,
  sortSteps,
  searchSteps,
  moduleLessons,
  sortLessons,
  searchLessons,
} from "./chapters.js";
import { arraySteps } from "./array-steps.js";
import { loopSteps } from "./loop-steps.js";
import { projectSteps, type ProjectId } from "./projects.js";
import { conditionalSteps } from "./conditional-steps.js";
import { pageIds, pageSteps, pages } from "./reader/curriculum.js";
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
export const steps = {
  ...pageSteps,
  duration: projectSteps.duration,
  ...conditionalSteps,
  ticket: projectSteps.ticket,
  ...loopSteps,
  tally: projectSteps.tally,
  ...arraySteps,
  reverseWeek: projectSteps.reverseWeek,
  ...moduleSteps,
  factorialSum: projectSteps.factorialSum,
  ...sortSteps,
  orderFive: projectSteps.orderFive,
  ...searchSteps,
  firstMatch: projectSteps.firstMatch,
  ...arithmeticSteps,
  reduceFraction: projectSteps.reduceFraction,
  ...recordSteps,
  weightedMark: projectSteps.weightedMark,
  ...fileSteps,
  lastEntry: projectSteps.lastEntry,
  ...(Object.fromEntries(
    parts.flatMap((p) => [
      ...p.ids.map((k) => [k, unitSteps[k]]),
      [p.project, projectSteps[p.project]],
    ]),
  ) as typeof unitSteps &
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
const foundations: Lesson[] = [
  ...pageIds.map((id) => ({
    id,
    title: pages[id].title,
    goal: pages[id].goal,
    steps: [id],
  })),
  project("duration"),
];

const decisions: Lesson[] = [
  {
    id: "conditions",
    title: ["Making decisions", "Les structures conditionnelles simples"],
    goal: [
      "Read a comparison, then trace Si with and without Sinon.",
      "Évalue une comparaison puis suis un Si avec et sans Sinon.",
    ],
    steps: ["compareScore", "threshold", "reduced", "complete"],
  },
  {
    id: "parity",
    title: ["Activity 1 · Even or odd?", "Activité 1 · Pair ou impair ?"],
    goal: [
      "Group counters in pairs and write a parity test that works for zero too.",
      "Forme des paires et écris un test de parité qui fonctionne aussi pour zéro.",
    ],
    steps: ["pairs", "remainder", "branches", "parityCode"],
  },
  {
    id: "sign",
    title: [
      "Activity 2 · The sign of a number",
      "Activité 2 · Le signe d’un nombre",
    ],
    goal: [
      "Trace a Sinon Si chain and handle the boundary at zero.",
      "Suis un enchaînement de Sinon Si et traite le cas de zéro.",
    ],
    steps: ["line", "route", "zero", "signCode"],
  },
  project("ticket"),
];
const loops: Lesson[] = [
  {
    id: "for",
    title: [
      "Activity 1 · Perfect numbers",
      "Activité 1 · Les nombres parfaits",
    ],
    goal: [
      "Follow a Pour loop and trace the divisors of 5 and 6.",
      "Suis une boucle Pour et déroule les calculs pour 5 et 6.",
    ],
    steps: ["counter", "divisor", "perfect", "traceFive", "traceSix"],
  },
  {
    id: "repeat",
    title: [
      "Activity 2 · Positive input",
      "Activité 2 · Saisir un entier positif",
    ],
    goal: [
      "Use Répéter to read until the input is valid.",
      "Utilise Répéter pour lire les valeurs jusqu’à une saisie valide.",
    ],
    steps: ["firstRead", "positive", "stopTest"],
  },
  {
    id: "while",
    title: [
      "Activity 3 · Removing spaces",
      "Activité 3 · Supprimer les espaces",
    ],
    goal: [
      "Use Tant que to find and remove one space at a time.",
      "Utilise Tant que pour trouver et effacer un espace à chaque tour.",
    ],
    steps: ["whileTest", "spaces", "eraseRange", "clean"],
  },
  project("tally"),
];
const arrays: Lesson[] = [
  {
    id: "arrays",
    title: ["One-dimensional arrays", "Les tableaux à une dimension"],
    goal: [
      "Find a cell by its index and declare an array in two ways.",
      "Repère une case par son indice et découvre deux façons de déclarer un tableau.",
    ],
    steps: ["elementType", "arrayIndex", "directArray", "namedArray"],
  },
  {
    id: "week",
    title: [
      "Activity 1 · Weekly prices",
      "Activité 1 · Les prix de la semaine",
    ],
    goal: [
      "Fill seven cells and calculate the total for one product.",
      "Remplis sept cases et calcule la somme des prix d’un produit.",
    ],
    steps: ["weekRange", "fillWeek", "weekSum", "weekProgram"],
  },
  {
    id: "matrices",
    title: ["Two-dimensional arrays", "Les tableaux à deux dimensions"],
    goal: [
      "Use a row and a column to locate a cell in a matrix.",
      "Retrouve une case dans une matrice grâce à sa ligne et sa colonne.",
    ],
    steps: ["coordinates", "directMatrix", "namedMatrix"],
  },
  {
    id: "products",
    title: ["Activity 2 · Five products", "Activité 2 · Cinq produits"],
    goal: [
      "Trace nested loops and total a 5 × 7 grid of prices.",
      "Suis deux boucles imbriquées et additionne les prix d’une grille de 5 × 7 cases.",
    ],
    steps: ["nestedBounds", "nextRow", "grandTotal", "matrixProgram"],
  },
  project("reverseWeek"),
];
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
    [...moduleLessons, project("factorialSum")],
  ),
  chapter(
    6,
    ["Sorting algorithms", "Les algorithmes de tri"],
    [...sortLessons, project("orderFive")],
  ),
  chapter(
    7,
    ["Search algorithms", "Les algorithmes de recherche"],
    [...searchLessons, project("firstMatch")],
  ),
  chapter(
    8,
    ["Arithmetic", "Calcul arithmétique"],
    [...arithmeticLessons, project("reduceFraction")],
  ),
  chapter(
    9,
    ["Records", "Les enregistrements"],
    [...recordLessons, project("weightedMark")],
  ),
  chapter(
    10,
    ["Files", "Les fichiers"],
    [...fileLessons, project("lastEntry")],
  ),
  ...parts.map((p, i) =>
    chapter(
      11 + i,
      p.title,
      [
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
