import { units } from "./bac/index.js";
import type { ReadingId } from "./readings.js";
import type { Text } from "../course.js";
import type { Lesson, StepId } from "./course.js";
import { missionSteps, type Mission } from "./mission.js";
import { modules } from "./modules.js";
import { sorting } from "./sorting.js";
import { searching } from "./searching.js";

import { arithmetic } from "./arithmetic.js";
import { records } from "./records.js";
import { files } from "./files.js";
export const arithmeticSteps = missionSteps(arithmetic);
export const recordSteps = missionSteps(records);
export const fileSteps = missionSteps(files);
export const moduleSteps = missionSteps(modules);
export const sortSteps = missionSteps(sorting);
export const searchSteps = missionSteps(searching);
export const bacSteps = missionSteps(units);
const missions = {
  ...units,
  ...modules,
  ...sorting,
  ...searching,
  ...arithmetic,
  ...records,
  ...files,
};
export type MissionId = keyof typeof missions;
export function isMission(id: StepId): id is MissionId {
  return Object.hasOwn(missions, id);
}
export function getMission(id: MissionId): Mission {
  return missions[id];
}

function lesson(
  id: ReadingId,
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
export const arithmeticLessons = [
  lesson(
    "pgcd",
    ["Activity 1 · Greatest common divisor", "Activité 1 · Le PGCD"],
    [
      "Cut equal lengths and rebuild Euclid’s algorithm.",
      "Découpe des longueurs égales et reconstruis l’algorithme d’Euclide.",
    ],
    ["commonDivisor", "euclid", "euclidCode"],
  ),
  lesson(
    "ppcm",
    ["Least common multiple", "Le PPCM"],
    [
      "Find when two bells ring together.",
      "Cherche quand deux cloches sonnent ensemble.",
    ],
    ["multiples"],
  ),
  lesson(
    "primes",
    ["Prime numbers", "Les nombres premiers"],
    [
      "Compare two ways of testing primality.",
      "Compare deux méthodes de test de primalité.",
    ],
    ["countDivisors", "primeStop"],
  ),
  lesson(
    "factorials",
    ["Factorials", "La factorielle"],
    ["Accumulate a product from 1.", "Calcule un produit à partir de 1."],
    ["product"],
  ),
  lesson(
    "factors",
    ["Prime factors", "La décomposition en facteurs premiers"],
    [
      "Collect repeated prime factors in an array.",
      "Range les facteurs premiers dans un tableau.",
    ],
    ["factorTree"],
  ),
];
export const recordLessons = [
  lesson(
    "note",
    [
      "Activity 1 · Declare a record",
      "Activité 1 · Déclarer un enregistrement",
    ],
    ["Define each field of a mark.", "Définis chaque champ d’une note."],
    ["fields", "declareNote"],
  ),
  lesson(
    "student",
    ["Activity 2 · Student file", "Activité 2 · Fiche d’un élève"],
    [
      "Read, update and display named fields.",
      "Lis, modifie et affiche les champs.",
    ],
    ["dotField", "studentCard"],
  ),
  lesson(
    "class",
    ["Activity 3 · A class roster", "Activité 3 · Une classe"],
    [
      "Navigate nested records inside an array.",
      "Parcours des fiches imbriquées dans un tableau.",
    ],
    ["studentDate"],
  ),
  lesson(
    "staff",
    ["Activity 4 · Employee management", "Activité 4 · Gestion du personnel"],
    [
      "Validate entries and calculate the percentage for a grade.",
      "Contrôle les saisies puis calcule le pourcentage par grade.",
    ],
    ["validateStaff", "staffPlan", "gradeCount"],
  ),
];
export const fileLessons = [
  lesson(
    "access",
    ["File organization and access", "Organisation et accès"],
    [
      "Move a file cursor sequentially or directly.",
      "Déplace le pointeur en accès séquentiel ou direct.",
    ],
    ["blocks", "direct"],
  ),
  lesson(
    "textFile",
    ["Activity 1 · Read notes.txt", "Activité 1 · Lire notes.txt"],
    [
      "Read marks line by line or in one call.",
      "Lis les notes ligne par ligne ou en un seul appel.",
    ],
    ["textTypes", "openNotes", "readLines", "readWhole"],
  ),
  lesson(
    "average",
    ["Activity 2 · Write moyenne.txt", "Activité 2 · Écrire moyenne.txt"],
    [
      "Calculate and save the class mean.",
      "Calcule et enregistre la moyenne de classe.",
    ],
    ["averageFile"],
  ),
  lesson(
    "carnet",
    ["Activity 3 · Student data file", "Activité 3 · Le fichier CARNET"],
    [
      "Write records, read them back and count matches.",
      "Écris des fiches, relis-les et compte les correspondances.",
    ],
    ["carnetTypes", "writeStudent", "readStudent", "countBoys"],
  ),
  lesson(
    "numbers",
    ["Activity 4 · FichePositif", "Activité 4 · FichePositif"],
    [
      "Store numbers up to a stop value and seek by position.",
      "Stocke des nombres jusqu’à une valeur d’arrêt puis accède aux positions.",
    ],
    ["positiveFile", "seekFile"],
  ),
];
export const reviews: Record<number, { title: Text; lines: [string, Text][] }> =
  {
    8: {
      title: ["From remainders to factors", "Des restes aux facteurs"],
      lines: [
        [
          "PGCD(a, b) = PGCD(b, a mod b)",
          [
            "Stop at b = 0. The remaining a is the greatest common divisor.",
            "Arrête-toi à b = 0. La valeur de a est le PGCD.",
          ],
        ],
        [
          "PPCM(6, 8) = 24",
          [
            "Test successive multiples of 8 until one is divisible by 6.",
            "Teste les multiples successifs de 8 jusqu’au premier divisible par 6.",
          ],
        ],
        [
          "4! = 24 · 24 = 2 × 2 × 2 × 3",
          [
            "A factorial multiplies consecutive integers. Prime decomposition repeatedly divides out prime factors.",
            "La factorielle multiplie des entiers consécutifs. La décomposition extrait les facteurs premiers par divisions successives.",
          ],
        ],
      ],
    },
    9: {
      title: ["From one field to a whole class", "D’un champ à une classe"],
      lines: [
        [
          "resultat.matiere",
          [
            "Use a field name to access one part of a record.",
            "Utilise le nom du champ pour accéder à une partie de la fiche.",
          ],
        ],
        [
          "T[0].date_nais.annee",
          [
            "Select the record by index, then follow the dots.",
            "Sélectionne la fiche par indice puis suis les points.",
          ],
        ],
        [
          "nb * 100 / n",
          [
            "Count the matching records and divide by the total after multiplying by 100.",
            "Compte les fiches correspondantes, multiplie par 100 et divise par l’effectif.",
          ],
        ],
      ],
    },
    10: {
      title: ["From opening to closing", "De l’ouverture à la fermeture"],
      lines: [
        [
          'Ouvrir("notes.txt", fiche, "r")',
          [
            "r reads, w replaces and a appends. Use Lire_ligne for a line or Lire for all remaining text.",
            "r lit, w remplace et a ajoute. Utilise Lire_ligne pour une ligne ou Lire pour tout le texte restant.",
          ],
        ],
        [
          "Tant que Non Fin_fichier(f) Faire",
          [
            "Data files use rb, wb or ab. Each read advances one element. Close the handle before changing modes.",
            "Les fichiers de données utilisent rb, wb ou ab. Chaque lecture avance d’un élément. Ferme le fichier avant de changer de mode.",
          ],
        ],
        [
          "Pointer(f, Taille_fichier(f) - 1)",
          [
            "For a nonempty data file, this selects the last record. Virtual files last one run.",
            "Pour un fichier de données non vide, cette instruction vise le dernier élément. Les fichiers virtuels durent une exécution.",
          ],
        ],
      ],
    },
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
