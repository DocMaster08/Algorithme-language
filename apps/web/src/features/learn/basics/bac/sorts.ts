import { choose, enter, tape, unit } from "./activities.js";
import type { Move } from "../mission.js";

// Commit only the shifts already made. The held key stays outside the array.
function insertion(values: number[], start: number, gap: number): Move[] {
  const a = values.slice(),
    v = a[start]!,
    moves: Move[] = [];
  let j = start;
  while (j >= gap && a[j - gap]! > v) {
    const k = j - gap;
    moves.push({
      ...tape(
        "T",
        a.map((x, i) => (i === j ? "□" : x)),
      ),
      code: `v = ${v}    j = ${j}    p = ${gap}`,
      answer: k,
      question: [
        "Tap the larger value one gap left of the hole to shift it right.",
        "Touche la valeur plus grande située un pas à gauche du trou pour la décaler à droite.",
      ],
      miss: [
        `The previous index is ${j} − ${gap}.`,
        `L’indice précédent vaut ${j} − ${gap}.`,
      ],
    });
    a[j] = a[k]!;
    j = k;
  }
  moves.push({
    ...tape(
      "T",
      a.map((x, i) => (i === j ? "□" : x)),
    ),
    code: `v = ${v}    p = ${gap}`,
    answer: j,
    question: [
      `No more shifts. Where does ${v} go?`,
      `Fin des décalages. Où insérer ${v} ?`,
    ],
  });
  return moves;
}
const data = [14, 2, 21, 5, 7, 36];
const ranks = data.map((x) => data.filter((v) => v < x).length);
export const advancedSorts = {
  shorterPass: unit(
    ["Shorter bubble passes", "Des passages plus courts"],
    ["Which comparisons can we skip?", "Quelles comparaisons éviter ?"],
    [
      "After i complete passes the last i values are final. The next pass compares T[j] with T[j+1] only through j = n − i − 2.",
      "Après i passages complets, les i dernières valeurs sont placées. Le passage suivant compare T[j] à T[j+1] jusqu’à j = n − i − 2 inclus.",
    ],
    [
      "With six cells and two completed passes, compare pairs (0,1), (1,2) and (2,3).",
      "Avec six cases et deux passages terminés, compare les paires (0,1), (1,2) et (2,3).",
    ],
    {
      title: ["Trim the scan", "Réduire le parcours"],
      prompt: [
        "The marked suffix is fixed. For each pass, select the left cell of the last pair still worth comparing.",
        "La fin surlignée est triée. À chaque passage, touche la case gauche de la dernière paire encore à comparer.",
      ],
      moves: [
        [5, 3, 2, 1, 4],
        [3, 2, 1, 4, 5],
        [2, 1, 3, 4, 5],
        [1, 2, 3, 4, 5],
      ].map((a, i) => ({
        ...tape("T", a, a.map((_, k) => k).slice(5 - i)),
        code: `i = ${i}    n = 5`,
        question: ["What is the last j?", "Quel est le dernier j ?"],
        answer: 3 - i,
      })),
      result: { code: "4 + 3 + 2 + 1 = 10" },
      hint: [
        "Leave room for j + 1 before the fixed suffix.",
        "Garde une place pour j + 1 avant la fin triée.",
      ],
      success: [
        "The last comparison moves left by one cell after each pass.",
        "La dernière comparaison recule d’une case après chaque passage.",
      ],
    },
  ),
  insertKey: unit(
    ["Insertion sort", "Tri par insertion"],
    ["Why leave a hole?", "Pourquoi laisser un trou ?"],
    [
      "Save T[i] in v. The values to its left are already sorted. While j > 0 and T[j−1] > v, copy the neighbor into the hole and move the hole left. Then write v once.",
      "Sauvegarde T[i] dans v. Les valeurs à gauche sont déjà triées. Tant que j > 0 et T[j−1] > v, copie le voisin dans le trou et déplace le trou à gauche. Écris enfin v une seule fois.",
    ],
    [
      "Insert 4 into [2, 6, 8]. Shift 8 and 6 to get [2, □, 6, 8], then fill the hole.",
      "Insère 4 dans [2, 6, 8]. Décale 8 puis 6 pour obtenir [2, □, 6, 8], puis comble le trou.",
    ],
    {
      title: ["Carry the key", "Garder la clé"],
      prompt: [
        "Insert 3 into the sorted prefix, then insert 1. Tap each value to shift, then the hole to put the key back. Here p = 1.",
        "Insère 3 dans la partie triée, puis 1. Touche chaque valeur à décaler, puis le trou pour remettre la clé. Ici p = 1.",
      ],
      moves: [
        ...insertion([2, 5, 8, 3, 1], 3, 1),
        ...insertion([2, 3, 5, 8, 1], 4, 1),
        choose(
          { code: "Tant que … et T[j-1] > v Faire" },
          [
            "Which guard prevents reading index −1?",
            "Quelle condition empêche de lire l’indice −1 ?",
          ],
          ["j ≥ 0", "j > 0", "j < n"],
          1,
        ),
      ],
      result: tape("T", [1, 2, 3, 5, 8]),
      hint: [
        "Compare only the immediate left neighbor. At index 0, stop.",
        "Compare seulement le voisin de gauche. À l’indice 0, arrête-toi.",
      ],
      success: [
        "Each insertion grows the sorted prefix by one.",
        "Chaque insertion agrandit la partie triée d’une case.",
      ],
    },
  ),
  shellGap: unit(
    ["Shell sort", "Tri Shell"],
    ["How can a key travel farther?", "Comment déplacer une clé plus loin ?"],
    [
      "Use insertion with a gap p. Build gaps from 1 using 3p + 1, then use the ones smaller than n in decreasing order. Reduce p with DIV 3. Finish at gap 1.",
      "Utilise une insertion de pas p. Construis les pas depuis 1 avec 3p + 1, puis utilise ceux inférieurs à n en ordre décroissant. Réduis p avec DIV 3. Termine au pas 1.",
    ],
    [
      "For n = 10 the gaps are 4 then 1. At gap 4, indices 0, 4 and 8 form one group.",
      "Pour n = 10, les pas sont 4 puis 1. Au pas 4, les indices 0, 4 et 8 forment un groupe.",
    ],
    {
      title: ["Jump across a row", "Sauter des cases"],
      prompt: [
        "Compute the first gap for 100 cells. Then try one insertion at gap 4 on a smaller row. Follow only positions four cells apart.",
        "Calcule le premier pas pour 100 cases. Essaie ensuite une insertion de pas 4 sur un petit tableau. Ne suis que les positions distantes de quatre cases.",
      ],
      moves: [
        enter(
          { code: "1 → 4 → 13 → ? → 121" },
          ["Largest gap below 100?", "Plus grand pas inférieur à 100 ?"],
          40,
          ["Compute 3 × 13 + 1.", "Calcule 3 × 13 + 1."],
        ),
        ...insertion([8, 3, 4, 1, 2, 6, 7], 4, 4),
        choose(
          tape("T", [2, 3, 4, 1, 8, 6, 7]),
          [
            "Which gap finishes the whole array?",
            "Quel pas termine le tri global ?",
          ],
          ["4", "0", "1"],
          2,
        ),
      ],
      result: tape("T", [1, 2, 3, 4, 6, 7, 8]),
      hint: [
        "Subtract p from the hole index. The last pass is insertion sort.",
        "Soustrais p à l’indice du trou. Le dernier passage est un tri par insertion.",
      ],
      success: [
        "Long jumps reduce disorder. The final pass compares neighbors.",
        "Les grands sauts réduisent le désordre. Le dernier passage compare les voisins.",
      ],
    },
  ),
  rankSort: unit(
    ["Counting smaller values", "Tri par comptage"],
    [
      "Can a value tell us its final index?",
      "Comment déduire l’indice final d’une valeur ?",
    ],
    [
      "For distinct values, count how many elements are strictly smaller than x. That count is its zero-based rank. Write x at that index in a separate array V.",
      "Pour des valeurs distinctes, compte les éléments strictement inférieurs à x. Cet effectif donne son rang à partir de zéro. Écris x à cet indice dans un autre tableau V.",
    ],
    [
      "In [8, 1, 4], two values are smaller than 8, so V[2] receives 8.",
      "Dans [8, 1, 4], deux valeurs sont inférieures à 8, donc V[2] reçoit 8.",
    ],
    {
      title: ["Build V by rank", "Remplir V par rang"],
      prompt: [
        "For each x in T, count the smaller values. Tap that index in V. Finish by testing what happens with a tie.",
        "Pour chaque x de T, compte les valeurs plus petites. Touche cet indice dans V. Examine enfin le cas d’une égalité.",
      ],
      moves: [
        ...data.map((x, i) => ({
          ...tape(
            "V",
            data.map((_, j) =>
              ranks.indexOf(j) < i ? data[ranks.indexOf(j)]! : "□",
            ),
          ),
          code: "T = [14, 2, 21, 5, 7, 36]",
          question: [`Where does ${x} belong?`, `Où placer ${x} ?`] as const,
          answer: ranks[i]!,
          miss: [
            `Count only values below ${x} in T, including those already placed.`,
            `Compte toutes les valeurs de T inférieures à ${x}, même celles déjà placées.`,
          ] as const,
        })),
        enter(
          { code: "T = [2, 5, 5]" },
          [
            "Which index would both copies of 5 claim?",
            "Quel indice les deux 5 réclament-ils ?",
          ],
          1,
          ["Only 2 is smaller.", "Seul 2 est plus petit."],
        ),
      ],
      result: tape("V", [2, 5, 7, 14, 21, 36]),
      hint: [
        "The smallest value has rank 0. Equal values get the same rank.",
        "Le minimum est de rang 0. Deux valeurs égales ont le même rang.",
      ],
      success: [
        "With ties, count earlier equal values too to avoid collisions.",
        "En cas d’égalité, compte aussi les valeurs égales précédentes pour éviter les collisions.",
      ],
    },
  ),
};
