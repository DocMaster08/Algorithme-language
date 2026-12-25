import { deepen } from "./fac/depth/index.js";
import { addApplications } from "./applications.js";
import { practiceLinks } from "./practice-links.js";
import { teach } from "./teaching.js";
import { declaration, firstProgram } from "./first-program.js";
import { instructions, division, updates } from "./instructions.js";
import { builtins, letters, numeric, slice } from "./builtins.js";
import {
  lesson,
  fields,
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
  alsoReviews: (keyof typeof topics)[] = [],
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
    alsoReviews,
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
      "A destination can change with each booking. Declare ville to store a city name such as Tunis.",
      "La destination varie selon la réservation. Déclare ville pour mémoriser le nom d’une ville comme Tunis.",
    ]),
    declaration("prix", "Réel", false, [
      "A price changes with each order and may contain a fraction. Declare prix to hold it.",
      "Le prix varie selon la commande et peut avoir une partie décimale. Déclare prix pour le mémoriser.",
    ]),
    0,
    ["variable"],
  ),
  test("expressions", division(46, 7), division(42, 8)),
  test("assignment", updates(40, 8, 5), updates(75, 30, 20), 2),

  {
    heading: ["Does the method work?", "La méthode fonctionne-t-elle ?"],
    explanation: [
      "Check the result and the order of the steps.",
      "Vérifie le résultat et l’ordre des étapes.",
    ],
    blocks: [],
    reviewLesson: "algorithm",
    alsoReviews: ["expressions"],
    hints: [
      [
        "Evaluate each comparison before combining them.",
        "Évalue chaque comparaison avant de les combiner.",
      ],
      [
        "Is the input available when used? Does the method stop after one display?",
        "La donnée est-elle disponible au moment du calcul ? La méthode s’arrête-t-elle après un affichage ?",
      ],
    ],
    questions: [
      fields(
        [
          "Read n, evaluate the expression, display its value once and stop. Answer both questions with Vrai or Faux.",
          "Lire n, évaluer l’expression, afficher sa valeur une fois et terminer. Réponds par Vrai ou Faux aux deux questions.",
        ],
        [
          ["Value for n = 5", "Valeur pour n = 5"],
          [
            "Does this method give one result for any integer?",
            "La méthode donne-t-elle un seul résultat pour tout entier ?",
          ],
        ],
        ["Faux", "Vrai"],
        [
          "5 is odd but below 6. Reading n first lets this finite method work for any integer.",
          "5 est impair mais inférieur à 6. Lire n en premier permet à cette méthode finie de traiter tout entier.",
        ],
        "(n MOD 2 = 1) ET (n >= 6)",
      ),
      fields(
        [
          "Read n once, evaluate the expression and keep displaying its value forever. Answer both questions with Vrai or Faux.",
          "Lire n une fois, évaluer l’expression puis afficher sa valeur indéfiniment. Réponds par Vrai ou Faux aux deux questions.",
        ],
        [
          ["Value for n = 6", "Valeur pour n = 6"],
          [
            "Is this a finite algorithm for displaying one result?",
            "Est-ce un algorithme fini pour afficher un résultat unique ?",
          ],
        ],
        ["Vrai", "Faux"],
        [
          "6 is greater than 1, so the expression is true. The proposed method never stops.",
          "6 dépasse 1, donc l’expression est vraie. La méthode proposée ne se termine jamais.",
        ],
        "NON (n = 6) OU (n > 1)",
      ),
    ],
  },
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
    reviewLesson: "ticketTotal",
    alsoReviews: ["keyboard", "display"],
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
teach(pages);
addApplications(pages);
deepen(pages);
export const pageIds = Object.keys(pages) as PageId[];
for (const id of pageIds) {
  const links = practiceLinks[id];
  if (links) pages[id].concepts.at(-1)!.blocks.push(...links);
}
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
export function reviewTargets(c: Concept): PageId[] {
  return c.reviewLesson
    ? [c.reviewLesson, ...(c.alsoReviews ?? [])].filter(isPage)
    : [];
}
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
