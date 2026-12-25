import type { Text } from "../../course.js";
import type { PageId } from "./curriculum.js";

// Work a smaller input so both attempts stay independent.
type Coaching = { concept?: number; step: Text; feedback: Text[] };
const callHelp: Text = [
  "Count each entry, even the call that returns immediately.",
  "Compte chaque entrée, même celle qui renvoie aussitôt un résultat.",
];
export const coaching: Partial<Record<PageId, Coaching>> = {
  firstIndex: {
    step: [
      "In [7,4,7], mark positions 0,1,2. For 7, stop at position 0. If you finish the row without a mark, keep −1.",
      "Pour [7,4,7], note les positions 0,1,2. Pour 7, arrête-toi à la position 0. Si tu termines la ligne sans trouver la valeur, garde −1.",
    ],
    feedback: [
      [
        "Enter the first index. The value you need to find is already in the label.",
        "Écris le premier indice. La valeur à chercher figure déjà dans le libellé.",
      ],
    ],
  },
  counted: {
    concept: 1,
    step: [
      "With 8 down to 1 and Pas −3, write 8, then 8−3 = 5, then 2. The next value, −1, crosses the bound.",
      "De 8 à 1 avec Pas −3, écris 8, puis 8−3 = 5, puis 2. La valeur suivante, −1, dépasse la borne.",
    ],
    feedback: [
      [
        "Start with the initial counter.",
        "Commence par la valeur initiale du compteur.",
      ],
      [
        "Use the previous value and add the negative step once. The counter decreases.",
        "Reprends la valeur précédente et ajoute une seule fois le pas négatif. Le compteur diminue.",
      ],
    ],
  },
  narrowRange: {
    step: [
      "For [2,4,6,8,10] the middle index is 2. Searching for 8 excludes indices 0 through 2. The new interval is [3,4].",
      "Pour [2,4,6,8,10], le milieu a pour indice 2. Chercher 8 élimine les indices de 0 à 2. Le nouvel intervalle est [3,4].",
    ],
    feedback: [
      [
        "Change d only when x is larger than T[mil]. Move past mil.",
        "Modifie d seulement si x dépasse T[mil]. Avance au-delà de mil.",
      ],
      [
        "Change f only when x is smaller than T[mil]. Exclude mil.",
        "Modifie f seulement si x est inférieur à T[mil]. Exclus mil.",
      ],
    ],
  },
  shorterPass: {
    step: [
      "For three unsorted cells at indices 0,1,2, compare (0,1) then (1,2). The largest j is 1 and there are two comparisons.",
      "Pour trois cases à trier aux indices 0,1,2, compare (0,1) puis (1,2). Le dernier j vaut 1 pour deux comparaisons.",
    ],
    feedback: [
      [
        "Leave room for j+1 before the sorted suffix.",
        "Garde une place pour j+1 avant la partie déjà triée.",
      ],
      [
        "Count j = 0 as the first comparison.",
        "Compte j = 0 comme première comparaison.",
      ],
    ],
  },
  calls: {
    step: [
      "Som(2) visits 2,1,0. Count three entries. On return, add 1 then 2 to the base value.",
      "Som(2) visite 2,1,0. Compte trois entrées. Au retour, ajoute 1 puis 2 à la valeur de base.",
    ],
    feedback: [
      callHelp,
      [
        "Read the returns upwards, adding the saved n once per frame.",
        "Remonte les retours en ajoutant une fois le n mémorisé dans chaque appel.",
      ],
    ],
  },
  facFrames: {
    step: [
      "Fact(3) reaches Fact(0) through 2 and 1. Start at 1 and multiply by 1, then 2, then 3.",
      "Fact(3) atteint Fact(0) en passant par 2 et 1. Pars de 1 et multiplie par 1, puis 2, puis 3.",
    ],
    feedback: [
      callHelp,
      [
        "Multiply the saved factors as the calls return.",
        "Multiplie les facteurs mémorisés lors des retours.",
      ],
    ],
  },
  facBank: {
    step: [
      "With NUMERO = [17,50] and SOLDE = [9,12], account 50 is in column 2. Read SOLDE[2] = 12.",
      "Avec NUMERO = [17,50] et SOLDE = [9,12], le compte 50 occupe la colonne 2. Lis SOLDE[2] = 12.",
    ],
    feedback: [
      [
        "Give the column number starting at 1. The account number is the search key.",
        "Donne le numéro de colonne à partir de 1. Le numéro du compte sert à chercher.",
      ],
      [
        "Stay in that column and read the second row.",
        "Reste dans cette colonne et lis la deuxième ligne.",
      ],
    ],
  },
  facGrid: {
    step: [
      "In row 2 of a 6×6 square, the main diagonal uses column 2. The other column is 7−2 = 5.",
      "À la ligne 2 d’un carré 6×6, la diagonale principale passe par la colonne 2. L’autre colonne vaut 7−2 = 5.",
    ],
    feedback: [
      [
        "On the main diagonal the column equals the row.",
        "Sur la diagonale principale, la colonne est égale à la ligne.",
      ],
      [
        "Start at column n in row 1, then move one column left per row.",
        "Pars de la colonne n à la ligne 1, puis recule d’une colonne par ligne.",
      ],
    ],
  },
  facText: {
    step: [
      "In A B, the space has position 2. Long counts all three characters and B starts at 3.",
      "Dans A B, l’espace occupe la position 2. Long compte les trois caractères et B commence en 3.",
    ],
    feedback: [
      [
        "Count spaces and exclude the quotation marks.",
        "Compte les espaces et exclus les guillemets.",
      ],
      [
        "Count from 1 and give the first character of the first match.",
        "Compte à partir de 1 et donne la position du premier caractère de la première occurrence.",
      ],
    ],
  },
  facFifo: {
    step: [
      "For 2 6 0, first queue 2 and 6. The zero removes 2, leaving 6 at the front.",
      "Pour 2 6 0, enfile 2 puis 6. Le zéro retire 2 et laisse 6 en tête.",
    ],
    feedback: [
      [
        "At each zero remove the oldest waiting job. Write −1 if the queue is empty.",
        "À chaque zéro, retire le travail le plus ancien. Écris −1 si la file est vide.",
      ],
    ],
  },
};
