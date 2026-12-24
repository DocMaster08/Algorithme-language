import { topic, bool, range, trace } from "./topic.js";
import {
  skill,
  unit,
  assessment,
  predict,
  practice,
  body,
  ints,
  seq,
} from "../practice.js";
import { code, flow, note, same, table, tdo } from "../model.js";
import { advancedSorts as a } from "../../bac/sorts.js";
const shorterPass = topic(
  a.shorterPass,
  [
    code(
      "Pour i de 0 à n-2 Faire\n    Pour j de 0 à n-i-2 Faire\n        Si T[j] > T[j+1] Alors\n            Permuter(T[j], T[j+1])\n        Fin Si\n    Fin Pour\nFin Pour",
    ),
  ],
  ["Leave the sorted suffix alone.", "Évite la partie déjà triée à droite."],
  ["The right neighbour uses j + 1.", "Le voisin de droite utilise j + 1."],
  trace(
    [
      "Give the final j and number of comparisons on this pass after i completed passes.",
      "Donne le dernier j et le nombre de comparaisons de ce passage après i passages terminés.",
    ],
    ["j max", ["Comparisons", "Comparaisons"]],
    [
      ["n = 6   i = 1", 3, 4],
      ["n = 5   i = 3", 0, 1],
      ["n = 8   i = 2", 4, 5],
      ["n = 7   i = 0", 5, 6],
    ],
    [
      "The loop starts at zero and includes n − i − 2.",
      "La boucle commence à zéro et inclut n − i − 2.",
    ],
  ),
  skill(
    ["Stop on a clean pass", "Arrêt sans permutation"],
    [
      "Set trie to Vrai before the first comparison of each pass. A single swap sets it to Faux for the rest of that pass. A pass with no swap proves that all neighbours are in order.",
      "Mets trie à Vrai avant la première comparaison de chaque passage. Une seule permutation le met à Faux jusqu’à la fin du passage. Sans permutation tous les voisins sont dans l’ordre.",
    ],
    [flow(same("3 1 2"), same("1 3 2"), same("1 2 3"), same("trie = Faux"))],
    ["Scan once from the left.", "Fais un passage depuis la gauche."],
    [
      "An equal pair needs no swap.",
      "Une paire égale ne nécessite aucune permutation.",
    ],
    trace(
      [
        "Give the swap count and final flag (Vrai or Faux) after one ascending bubble pass.",
        "Donne le nombre de permutations et la valeur finale de trie (Vrai ou Faux) après un passage croissant.",
      ],
      [["Swaps", "Permutations"], "trie"],
      [
        ["2 1 3 4", 1, "Faux"],
        ["1 1 3 4", 0, "Vrai"],
        ["4 1 3 2", 3, "Faux"],
        ["2 3 1 1", 2, "Faux"],
      ],
      [
        "A later ordered pair cannot cancel a swap.",
        "Une paire ordonnée ensuite n’annule pas une permutation.",
      ],
    ),
  ),
);
const selectionBac = unit(
  ["Selection sort", "Tri par sélection"],
  [
    "Find the minimum of the remaining suffix before exchanging.",
    "Cherche le minimum de la partie restante avant de permuter.",
  ],
  skill(
    ["Remember an index", "Mémoriser un indice"],
    [
      "At position i start with pm equal to i. Compare each later value with T[pm]. A strict comparison keeps the first minimum.",
      "À la position i initialise pm à i. Compare chaque valeur suivante à T[pm]. Une comparaison stricte conserve le premier minimum.",
    ],
    [
      code(
        "pm ← i\nPour j de i+1 à n-1 Faire\n    Si T[j] < T[pm] Alors\n        pm ← j\n    Fin Si\nFin Pour",
      ),
    ],
    ["Ignore indices below i.", "Ignore les indices inférieurs à i."],
    [
      "Store j when a smaller value appears.",
      "Mémorise j quand une valeur inférieure apparaît.",
    ],
    trace(
      [
        "Give pm and T[pm] at the end of the scan.",
        "Donne pm et T[pm] à la fin du parcours.",
      ],
      ["pm", "T[pm]"],
      [
        ["i=1   [1,8,3,5]", 2, 3],
        ["i=0   [4,2,2,9]", 1, 2],
        ["i=2   [1,2,7,3]", 3, 3],
        ["i=1   [0,4,4,8]", 1, 4],
      ],
      [
        "pm is the index of the first minimum in the suffix.",
        "pm est l’indice du premier minimum de la partie restante.",
      ],
    ),
  ),
  skill(
    ["One exchange per pass at most", "Au plus une permutation par passage"],
    [
      "Wait for the full scan before moving the minimum. Skip the exchange if pm already equals i. Repeat up to i = n − 2.",
      "Attends la fin du parcours pour déplacer le minimum. Évite la permutation si pm vaut déjà i. Recommence jusqu’à i = n − 2.",
    ],
    [
      code(
        "Si pm ≠ i Alors\n    tmp ← T[i]\n    T[i] ← T[pm]\n    T[pm] ← tmp\nFin Si",
      ),
    ],
    [
      "The old first value moves to pm.",
      "L’ancienne première valeur passe en pm.",
    ],
    ["Other cells keep their values.", "Les autres cases restent inchangées."],
    trace(
      [
        "Give the three cells after the first ascending selection pass.",
        "Donne les trois cases après le premier passage de sélection croissante.",
      ],
      ["T[0]", "T[1]", "T[2]"],
      [
        ["9 7 1", 1, 7, 9],
        ["2 6 3", 2, 6, 3],
        ["7 2 4", 2, 7, 4],
        ["5 3 0", 0, 3, 5],
      ],
      [
        "Only the minimum is guaranteed to be in its final position after this pass.",
        "Seule la position du minimum est garantie après ce passage.",
      ],
    ),
  ),
);
const insertKey = topic(
  a.insertKey,
  [
    code(
      "v ← T[i]\nj ← i\nTant que (j > 0) ET (T[j-1] > v) Faire\n    T[j] ← T[j-1]\n    j ← j-1\nFin Tant que\nT[j] ← v",
    ),
  ],
  ["Begin with a gap at the right.", "Commence avec une place libre à droite."],
  ["Stop at the first value ≤ v.", "Arrête-toi à la première valeur ≤ v."],
  trace(
    [
      "Give the insertion index and the number of right shifts.",
      "Donne l’indice d’insertion et le nombre de décalages à droite.",
    ],
    ["j", ["Shifts", "Décalages"]],
    [
      ["[2,5,8]  v=4", 1, 2],
      ["[2,5,8]  v=5", 2, 1],
      ["[1,3,9]  v=0", 0, 3],
      ["[2,4,7]  v=9", 3, 0],
    ],
    [
      "Only values strictly greater than the key move.",
      "Seules les valeurs strictement supérieures à la clé bougent.",
    ],
  ),
  skill(
    ["Guard the left boundary", "Protéger la borne gauche"],
    [
      "Test j > 0 before accessing T[j−1]. Each shift moves the gap left. Fill it only after the loop.",
      "Teste j > 0 avant d’accéder à T[j−1]. Chaque décalage déplace le vide à gauche. Remplis-le après la boucle.",
    ],
    [flow(same("3 8 □"), same("3 □ 8"), same("□ 3 8"), same("1 3 8"))],
    ["Copy to T[j].", "Copie vers T[j]."],
    ["Decrease j after the copy.", "Diminue j après la copie."],
    (v) => {
      const x = ["v", "cle", "score", "x"][v]!;
      return practice(
        "Tant que",
        [
          `Insert ${x} after two sorted values. Write the shifting loop for ascending order.`,
          `Insère ${x} après deux valeurs triées. Écris la boucle de décalage pour l’ordre croissant.`,
        ],
        body(
          `T: Tableau[0..2] de entier\nj,${x}: entier`,
          `Lire(T[0],T[1],${x})\nj ← 2\n□\nT[j] ← ${x}\nÉcrire(T[0],T[1],T[2])`,
        ),
        `Tant que (j > 0) ET (T[j-1] > ${x}) Faire\n    T[j] ← T[j-1]\n    j ← j-1\nFin Tant que`,
        [
          ["2\n8\n5", "2 5 8"],
          ["2\n8\n0", "0 2 8"],
          ["2\n8\n9", "2 8 9"],
          ["2\n8\n2", "2 2 8"],
        ],
        [
          "When j reaches zero the loop must stop before reading a negative index.",
          "À zéro il faut arrêter la boucle avant de lire un indice négatif.",
        ],
      );
    },
  ),
);
const shellGap = topic(
  a.shellGap,
  [
    flow(
      same("n = 100"),
      same("1 → 4 → 13 → 40 → 121"),
      same("40 → 13 → 4 → 1"),
    ),
  ],
  [
    "Stop growing when p reaches or exceeds n.",
    "Arrête la croissance dès que p atteint ou dépasse n.",
  ],
  [
    "Divide by three before the first pass.",
    "Divise par trois avant le premier passage.",
  ],
  trace(
    [
      "Give the first gap used and the last positive gap.",
      "Donne le premier pas utilisé et le dernier pas positif.",
    ],
    [
      ["First", "Premier"],
      ["Last", "Dernier"],
    ],
    [
      ["n = 14", 13, 1],
      ["n = 13", 4, 1],
      ["n = 4", 1, 1],
      ["n = 41", 40, 1],
    ],
    [
      "The largest usable gap is strictly below n.",
      "Le plus grand pas utilisable est strictement inférieur à n.",
    ],
  ),
  skill(
    ["Insert at a distance", "Insérer à distance"],
    [
      "Compare positions j and j − p while j ≥ p. The shift travels p cells. A final pass with p = 1 joins the ordered groups.",
      "Compare les positions j et j − p tant que j ≥ p. Le décalage couvre p cases. Le dernier passage de pas 1 réunit les groupes ordonnés.",
    ],
    [
      code(
        "Tant que (j >= p) ET (T[j-p] > v) Faire\n    T[j] ← T[j-p]\n    j ← j-p\nFin Tant que\nT[j] ← v",
      ),
    ],
    ["Subtract p at each shift.", "Soustrais p à chaque décalage."],
    [
      "Stop before an index becomes negative.",
      "Arrête-toi avant un indice négatif.",
    ],
    trace(
      [
        "Give the previous two indices visited if both shifts occur.",
        "Donne les deux indices précédents visités si les deux décalages ont lieu.",
      ],
      ["j₁", "j₂"],
      [
        ["j = 10   p = 4", 6, 2],
        ["j = 8   p = 4", 4, 0],
        ["j = 32   p = 13", 19, 6],
        ["j = 7   p = 1", 6, 5],
      ],
      [
        "All visited indices have the same remainder modulo p.",
        "Les indices visités ont le même reste modulo p.",
      ],
    ),
  ),
);
const rankSort = topic(
  a.rankSort,
  [
    code(
      "nb ← 0\nPour j de 0 à n-1 Faire\n    Si T[j] < T[i] Alors\n        nb ← nb + 1\n    Fin Si\nFin Pour\nV[nb] ← T[i]",
    ),
  ],
  [
    "Count smaller values on both sides.",
    "Compte les valeurs inférieures des deux côtés.",
  ],
  ["The smallest has rank zero.", "Le minimum est de rang zéro."],
  trace(
    [
      "Give the rank of each value in the original order.",
      "Donne le rang de chaque valeur dans l’ordre initial.",
    ],
    ["T[0]", "T[1]", "T[2]"],
    [
      ["8 2 5", 2, 0, 1],
      ["2 9 4", 0, 2, 1],
      ["4 1 8", 1, 0, 2],
      ["7 6 1", 2, 1, 0],
    ],
    [
      "Distinct keys have distinct ranks.",
      "Des clés distinctes ont des rangs distincts.",
    ],
  ),
  skill(
    ["Resolve equal ranks", "Départager des rangs égaux"],
    [
      "Two identical keys target the same cell. To preserve both, add the number of earlier equal keys to the count of smaller keys.",
      "Deux clés identiques visent la même case. Pour garder les deux, ajoute au nombre de clés inférieures celui des clés égales situées avant.",
    ],
    [
      code("(T[j] < T[i]) OU ((T[j] = T[i]) ET (j < i))"),
      flow(same("[4, 2, 4]"), same("1, 0, 2")),
    ],
    [
      "Both copies have the same smaller neighbours.",
      "Les deux exemplaires ont les mêmes valeurs inférieures.",
    ],
    [
      "Add one only for the second copy.",
      "Ajoute un seulement au deuxième exemplaire.",
    ],
    trace(
      [
        "Give the two corrected ranks of the repeated value in order of appearance.",
        "Donne les deux rangs corrigés de la valeur répétée dans l’ordre d’apparition.",
      ],
      [
        ["First", "Premier"],
        ["Second", "Deuxième"],
      ],
      [
        ["2 2 9", 0, 1],
        ["8 1 8", 1, 2],
        ["9 2 3 9", 2, 3],
        ["7 4 2 4", 1, 2],
      ],
      [
        "Earlier equals get the lower ranks.",
        "Les premiers ex æquo obtiennent les plus petits rangs.",
      ],
    ),
  ),
);
const topics = { shorterPass, selectionBac, insertKey, shellGap, rankSort };
export const book = { ...topics, bacSortReview: assessment(topics) };
