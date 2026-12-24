import { declaration, firstProgram } from "./first-program.js";
import { instructions, division, updates } from "./instructions.js";
import { builtins, letters, numeric, slice } from "./builtins.js";
import {
  lesson,
  fields,
  same,
  write,
  type Page,
  type Question,
  type Concept,
} from "./model.js";
import type { Step } from "../course.js";

const topics = { ...firstProgram, ...instructions, ...builtins };
function test(
  id: keyof typeof topics,
  q: Question,
  retry: Question,
  part = 0,
): Concept {
  const source = topics[id];
  const example = source.concepts[part]!;
  return {
    heading: source.title,
    explanation: source.goal,
    blocks: [],
    hints: [example.hints[0], example.questions[0].why],
    questions: [q, retry],
    reviewLesson: id,
  };
}
function order(name: string): Question {
  return write(
    "skeleton",
    [
      "Write the three lines of an empty algorithm named " + name + ".",
      "Écris les trois lignes d’un algorithme vide nommé " + name + ".",
    ],
    "Algorithme " + name + "\nDébut\nFin",
    [
      "The name comes first, followed by a block with a definite end.",
      "Le nom vient en premier, suivi d’un bloc qui a une fin précise.",
    ],
  );
}
const split = (n: number) =>
  write(
    "split",
    [
      "An integer n is already declared. Read n, then print how many full teams of " +
        n +
        " you can form and how many players are left. Use DIV and MOD and print one number per line. Write just the three instructions.",
      "Un entier n est déjà déclaré. Lis n, puis affiche le nombre d’équipes complètes de " +
        n +
        " et le nombre de joueurs restants. Utilise DIV et MOD et affiche un nombre par ligne. Écris seulement les trois instructions.",
    ],
    "Lire(n)\nÉcrire(n DIV " + n + ")\nÉcrire(n MOD " + n + ")",
    [
      "DIV counts complete teams. MOD counts the remaining players. The same input feeds both calculations.",
      "DIV compte les équipes complètes. MOD compte les joueurs restants. Les deux calculs utilisent la même entrée.",
    ],
    "n",
  );
const review = lesson(
  ["Chapter review", "Bilan des acquis"],
  [
    "Check your skills or test out of the lessons. Pass every question to earn credit for the lessons and move on to the independent project.",
    "Vérifie tes acquis ou passe directement le test. Réussis chaque question pour valider les leçons et passer au projet autonome.",
  ],
  test("structure", order("Equipe"), order("Panier")),
  test(
    "constant",
    declaration("Tarif", "12", true, [
      "Declare Tarif, a fixed price of 12, in the TDO.",
      "Déclare dans le TDO le prix fixe Tarif de valeur 12.",
    ]),
    declaration("Max", "50", true, [
      "Declare Max, a fixed limit of 50, in the TDO.",
      "Déclare dans le TDO la limite fixe Max de valeur 50.",
    ]),
  ),
  test(
    "dataTypes",
    declaration("ville", "Chaîne", false, [
      "Declare ville to hold a city name such as Tunis.",
      "Déclare ville pour mémoriser le nom d’une ville comme Tunis.",
    ]),
    declaration("prix", "Réel", false, [
      "Declare prix for a price that may contain a fraction.",
      "Déclare prix pour un prix qui peut avoir une partie décimale.",
    ]),
  ),
  test("expressions", division(46, 7), division(42, 8)),
  test("assignment", updates(40, 8, 5), updates(75, 30, 20), 2),
  test(
    "expressions",
    fields(
      ["Predict the truth value.", "Prévois la valeur logique."],
      [same("(5 MOD 2 = 1) ET (3 < 3)")],
      ["Faux"],
      ["3 < 3 is false.", "3 < 3 est faux."],
    ),
    fields(
      ["Predict the truth value.", "Prévois la valeur logique."],
      [same("NON (5 = 5) OU (6 > 1)")],
      ["Vrai"],
      ["6 > 1 is true.", "6 > 1 est vrai."],
    ),
    1,
  ),
  test("numericCalls", numeric(4.6, 7), numeric(9.7, 8)),
  test("characterCalls", letters("G"), letters("J")),
  test("stringCalls", slice("orange", 1, 5), slice("stylo", 2, 5)),
  {
    heading: ["Input and output", "Entrées et sorties"],
    explanation: ["Apply the full sequence.", "Applique la séquence complète."],
    blocks: [],
    hints: [
      [
        "Use n twice after reading it. You have two outputs.",
        "Utilise n deux fois après la lecture. Tu as deux sorties.",
      ],
      [
        "Put a division in the first Écrire and a remainder in the second.",
        "Place une division dans le premier Écrire et un reste dans le second.",
      ],
    ],
    questions: [split(5), split(3)],
  },
);
import { facPages } from "./fac/index.js";
import { bacPages } from "./bac/index.js";
import { sortPages } from "./sorting.js";
import { searchPages } from "./searching.js";
import { arithmeticPages } from "./arithmetic.js";
import { recordPages } from "./records.js";
import { filePages } from "./files.js";
import { loopPages } from "./iterations.js";
import { arrayPages } from "./collections.js";
import { modulePages } from "./routines.js";
import { decisions } from "./decisions.js";
const foundations = { ...topics, skillsReview: review };
export const pages = {
  ...foundations,
  ...decisions,
  ...loopPages,
  ...arrayPages,
  ...modulePages,
  ...sortPages,
  ...searchPages,
  ...arithmeticPages,
  ...recordPages,
  ...filePages,
  ...bacPages,
  ...facPages,
} satisfies Record<string, Page>;
export type PageId = keyof typeof pages;
export const pageIds = Object.keys(pages) as PageId[];
export function isPage(id: string): id is PageId {
  return Object.hasOwn(pages, id);
}
export const foundationIds = Object.keys(
  foundations,
) as (keyof typeof foundations)[];
export const decisionIds = Object.keys(decisions) as (keyof typeof decisions)[];
export const loopIds = Object.keys(loopPages) as (keyof typeof loopPages)[];
export const arrayIds = Object.keys(arrayPages) as (keyof typeof arrayPages)[];
export const moduleIds = Object.keys(
  modulePages,
) as (keyof typeof modulePages)[];
export const sortIds = Object.keys(sortPages) as (keyof typeof sortPages)[];
export const searchIds = Object.keys(
  searchPages,
) as (keyof typeof searchPages)[];
export const arithmeticIds = Object.keys(
  arithmeticPages,
) as (keyof typeof arithmeticPages)[];
export const recordIds = Object.keys(
  recordPages,
) as (keyof typeof recordPages)[];
export const fileIds = Object.keys(filePages) as (keyof typeof filePages)[];
export function isReview(id: string) {
  return isPage(id) && id.endsWith("Review");
}
export function pageSteps<K extends PageId>(ids: K[]) {
  return Object.fromEntries(
    ids.map((id): [K, Step] => {
      const p = pages[id];
      return [
        id,
        {
          title: p.title,
          prompt: p.goal,
          start: p.goal,
          hint: p.concepts[0]!.hints[0],
          success: p.goal,
          answer: [] as number[],
        },
      ];
    }),
  ) as Record<K, Step>;
}
export const pageReadings = Object.fromEntries(
  pageIds.map((id) => {
    const p = pages[id],
      c = p.concepts[0]!;
    return [
      id,
      {
        question: p.title,
        explanation: c.explanation,
        example: c.questions[0].why,
      },
    ];
  }),
) as Record<
  PageId,
  { question: Page["title"]; explanation: Page["goal"]; example: Page["goal"] }
>;
