import type { Text } from "../course.js";
import type { Lesson, StepId } from "./course.js";
import { missionSteps, type Mission } from "./mission.js";
import { modules } from "./modules.js";
import { sorting } from "./sorting.js";
import { searching } from "./searching.js";

export const moduleSteps = missionSteps(modules);
export const sortSteps = missionSteps(sorting);
export const searchSteps = missionSteps(searching);
const missions = { ...modules, ...sorting, ...searching };
export type MissionId = keyof typeof missions;
export function isMission(id: StepId): id is MissionId {
  return Object.hasOwn(missions, id);
}
export function getMission(id: MissionId): Mission {
  return missions[id];
}

function lesson(
  id: string,
  title: Text,
  goal: Text,
  steps: MissionId[],
): Lesson {
  return { id, title, goal, steps };
}
export const moduleLessons = [
  lesson(
    "modules",
    ["Modular design", "L’analyse modulaire"],
    [
      "Replace repeated work with a named module.",
      "Remplace un traitement répété par un module nommé.",
    ],
    ["splitTask"],
  ),
  lesson(
    "returns",
    ["Functions", "Les fonctions"],
    [
      "Trace a returned value back to its caller.",
      "Suis une valeur renvoyée au programme appelant.",
    ],
    ["returnValue"],
  ),
  lesson(
    "procedures",
    ["Procedures", "Les procédures"],
    [
      "See what changes when a parameter uses @.",
      "Découvre l’effet de @ sur un paramètre.",
    ],
    ["reference"],
  ),
  lesson(
    "combination",
    ["Activity · Combinations", "Activité · Combinaisons"],
    [
      "Use factorials to count teams and run Combinaison.",
      "Compte les équipes avec des factorielles puis exécute Combinaison.",
    ],
    ["callTree", "validGroup", "factorial", "combine", "arguments"],
  ),
];
export const sortLessons = [
  lesson(
    "ordering",
    ["Ascending order", "L’ordre croissant"],
    [
      "Arrange the bars from smallest to largest.",
      "Range les barres de la plus petite à la plus grande.",
    ],
    ["rising"],
  ),
  lesson(
    "bubbles",
    ["Bubble sort", "Le tri à bulles"],
    [
      "Compare neighbors and recognize a clean pass.",
      "Compare les voisins et repère un passage sans permutation.",
    ],
    ["neighbors", "sortPlan", "stopBubble", "swapMemory"],
  ),
  lesson(
    "selection",
    ["Selection sort", "Le tri par sélection"],
    [
      "Find each minimum and race the two sorts.",
      "Cherche chaque minimum et compare les deux tris.",
    ],
    ["lockMinimum", "trackMinimum", "sortRace"],
  ),
];
export const searchLessons = [
  lesson(
    "sequential",
    ["Sequential search", "La recherche séquentielle"],
    [
      "Reveal one cell at a time and decide when to stop.",
      "Découvre les cases une à une et décide quand t’arrêter.",
    ],
    ["uncover", "searchPlan", "exhausted", "firstCell"],
  ),
  lesson(
    "binary",
    ["Binary search", "La recherche dichotomique"],
    [
      "Narrow the interval and compare the two searches.",
      "Réduis l’intervalle et compare les deux recherches.",
    ],
    ["sortedOnly", "halve", "crossed", "searchRace"],
  ),
];
export const reviews: Record<number, { title: Text; lines: [string, Text][] }> =
  {
    5: {
      title: ["What comes back from a call?", "Que renvoie un appel ?"],
      lines: [
        [
          "Procédure Saisir(@a: entier)",
          [
            "A procedure can update n through a reference. A value parameter receives a copy.",
            "Une procédure peut modifier n par référence. Un paramètre passé par valeur reçoit une copie.",
          ],
        ],
        [
          "c ← Calculer(n, p)",
          [
            "Match the number, order and types of arguments. Use the returned value in an expression.",
            "Respecte le nombre, l’ordre et les types des paramètres. Utilise le résultat dans une expression.",
          ],
        ],
        [
          "Fact(n) / (Fact(p) * Fact(n - p))",
          [
            "Each call has its own local variables. Fact(0) returns 1.",
            "Chaque appel a ses propres variables locales. Fact(0) renvoie 1.",
          ],
        ],
      ],
    },
    6: {
      title: ["Two ways to order a row", "Deux façons de trier un tableau"],
      lines: [
        [
          "T[i] > T[i + 1]",
          [
            "Bubble sort exchanges inverted neighbors. Stop after a full pass without a swap.",
            "Le tri à bulles échange les voisins mal ordonnés. Arrête-toi après un passage sans permutation.",
          ],
        ],
        [
          "posmin ← ChercherPosMin(T, n, i)",
          [
            "Selection scans indices i to n − 1. Each pass fixes the next position.",
            "La sélection examine les indices de i à n − 1. Chaque passage fixe la prochaine position.",
          ],
        ],
        [
          "Permuter(T[i], T[posmin])",
          [
            "Save one value in aux before overwriting it. Both parameters use @.",
            "Sauvegarde une valeur dans aux avant de l’écraser. Les deux paramètres utilisent @.",
          ],
        ],
      ],
    },
    7: {
      title: ["What rules out a cell?", "Comment éliminer une case ?"],
      lines: [
        [
          "res ← T[i] = x",
          [
            "Sequential search works in any order. Test index 0 before advancing.",
            "La recherche séquentielle fonctionne même si le tableau n’est pas trié. Teste l’indice 0 avant d’avancer.",
          ],
        ],
        [
          "mil ← (d + f) div 2",
          [
            "In ascending order, use f ← mil − 1 for a smaller target or d ← mil + 1 for a larger one.",
            "En ordre croissant, utilise f ← mil − 1 pour une cible plus petite ou d ← mil + 1 pour une plus grande.",
          ],
        ],
        [
          "d > f",
          [
            "One remaining cell still needs checking. Only crossed bounds mean the interval is empty.",
            "Il faut encore tester la dernière case. Les bornes croisées signalent un intervalle vide.",
          ],
        ],
      ],
    },
  };
