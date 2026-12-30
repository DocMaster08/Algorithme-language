import type { Challenge } from "../model.js";

type Variation = Pick<
  Challenge,
  "title" | "prompt" | "explanation" | "cases"
> & { change: [string, string][] };
const long = Array.from({ length: 31 }, (_, i) => 2 * i).join("|");
// The reference changes are local to the exam. Never replace a catalog
// definition or reuse its answers when the statement changes.
const variants: Record<string, Variation> = {
  stopwatch: {
    title: ["Packing cartons", "Mise en cartons"],
    prompt: [
      "Read the number of bottles (0–10000). Print the number of full cartons of 12, then the number of loose bottles, one per line.",
      "Lis le nombre de bouteilles (0 à 10000). Affiche le nombre de cartons complets de 12, puis le nombre de bouteilles restantes, un nombre par ligne.",
    ],
    explanation: [
      "Divide by 12 and keep the remainder for loose bottles.",
      "Divise par 12 et garde le reste pour les bouteilles hors carton.",
    ],
    change: [
      ["DIV 60", "DIV 12"],
      ["MOD 60", "MOD 12"],
    ],
    cases: [
      ["29", "2|5"],
      ["24", "2|0"],
      ["0", "0|0"],
      ["11", "0|11"],
    ],
  },
  postage: {
    title: ["Museum admission", "Entrée au musée"],
    prompt: [
      "Read an age in whole years (0–120). Entry costs 0 dinars before age 6, 4 from age 6 through 17 and 9 thereafter. Print the price.",
      "Lis un âge en années entières (0 à 120). L’entrée est gratuite avant 6 ans, coûte 4 dinars de 6 à 17 ans inclus et 9 ensuite. Affiche le prix.",
    ],
    explanation: [
      "The fare changes at ages 6 and 18.",
      "Le tarif change à 6 et à 18 ans.",
    ],
    change: [
      ["g<=500", "g<6"],
      ["g<=2000", "g<18"],
      ["Écrire(3)", "Écrire(0)"],
      ["Écrire(5)", "Écrire(4)"],
      ["Écrire(8)", "Écrire(9)"],
    ],
    cases: [
      ["14", "4"],
      ["18", "9"],
      ["5", "0"],
      ["6", "4"],
      ["17", "4"],
    ],
  },
  warm: {
    title: ["Frost", "Gel"],
    prompt: [
      "Read n (1–100), then n integer temperatures. Print the longest consecutive run of days strictly below zero, or 0 if there is none.",
      "Lis n (1 à 100), puis n températures entières. Affiche la durée de la plus longue série de jours consécutifs strictement sous zéro, ou 0 si elle est absente.",
    ],
    explanation: [
      "Reset the counter on zero as well as positive values.",
      "Remets le compteur à zéro dès que la température est positive ou nulle.",
    ],
    change: [["x>=35", "x<0"]],
    cases: [
      ["4|-2|-3|0|-1", "2"],
      ["5|-1|0|-3|-4|-1", "3"],
      ["1|0", "0"],
      ["2|-1|-1", "2"],
    ],
  },
  peaks: {
    title: ["Valleys", "Creux"],
    prompt: [
      "Read n (3–50) and n integer heights into an array. Count interior values strictly below both neighbours. Ignore endpoints.",
      "Lis n (3 à 50) et n hauteurs entières dans un tableau. Compte les valeurs intérieures strictement inférieures à leurs deux voisines. Ignore les extrémités.",
    ],
    explanation: [
      "Check both neighbours with strict comparisons.",
      "Compare strictement chaque hauteur à ses deux voisines.",
    ],
    change: [["h[i]>h[i-1] Et h[i]>h[i+1]", "h[i]<h[i-1] Et h[i]<h[i+1]"]],
    cases: [
      ["3|4|1|2", "1"],
      ["5|4|1|5|2|6", "2"],
      ["4|3|2|2|4", "0"],
      ["3|1|2|1", "0"],
    ],
  },
  threshold: {
    title: ["Above the limit", "Au-dessus du seuil"],
    prompt: [
      "Read n (1–100), x and n integers in ascending order. Use binary search to print the first zero-based index with a value strictly greater than x. Print −1 if none qualifies.",
      "Lis n (1 à 100), x et n entiers triés par ordre croissant. Utilise la dichotomie pour afficher le premier indice, à partir de 0, dont la valeur dépasse strictement x. Affiche −1 si aucune ne convient.",
    ],
    explanation: [
      "Discard the midpoint when it equals the limit.",
      "Écarte aussi le milieu lorsqu’il est égal au seuil.",
    ],
    change: [["a[m]>=x", "a[m]>x"]],
    cases: [
      ["4|3|1|3|3|5", "3"],
      ["3|5|5|5|5", "-1"],
      ["1|0|1", "0"],
      ["31|58|" + long, "30"],
      ["31|2|" + long, "2"],
      ["5|2|1|2|3|3|4", "2"],
    ],
  },
  transpose: {
    title: ["Quarter turn", "Quart de tour"],
    prompt: [
      "Read n and m (1–10), then an n × m integer matrix row by row. Rotate it 90° clockwise. Print the result row by row, one value per line.",
      "Lis n et m (1 à 10), puis une matrice de n × m entiers ligne par ligne. Tourne-la de 90° dans le sens horaire. Affiche le résultat ligne par ligne, une valeur par ligne.",
    ],
    explanation: [
      "Each new row is an original column read from bottom to top.",
      "Chaque nouvelle ligne est une colonne initiale lue de bas en haut.",
    ],
    change: [["Écrire(a[i,j])", "Écrire(a[n-1-i,j])"]],
    cases: [
      ["2|3|1|2|3|4|5|6", "4|1|5|2|6|3"],
      ["2|2|9|0|1|7", "1|9|7|0"],
      ["1|2|0|1", "0|1"],
      ["2|1|-3|2", "2|-3"],
    ],
  },
  swapmax: {
    title: ["Recursive minimum", "Minimum récursif"],
    prompt: [
      "Read two real numbers. Implement Quoi(a,b) recursively. Return a if a ≤ b, otherwise return Quoi(b,a). Print the result.",
      "Lis deux réels. Programme Quoi(a,b) récursivement. Renvoie a si a ≤ b, sinon renvoie Quoi(b,a). Affiche le résultat.",
    ],
    explanation: [
      "Equality is part of the stopping condition.",
      "L’égalité fait partie de la condition d’arrêt.",
    ],
    change: [["a-b>=0", "a<=b"]],
    cases: [
      ["7|3", "3"],
      ["-4|0", "-4"],
      ["2|2", "2"],
      ["0|-1.5", "-1.5"],
    ],
  },
  rotate: {
    title: ["Rotate right", "Permutation à droite"],
    prompt: [
      "Read integers x, y and z. Move z to x, x to y and y to z using their original values. Print the new x, y and z on separate lines.",
      "Lis trois entiers x, y et z. Place les valeurs initiales de z dans x, de x dans y et de y dans z. Affiche les nouvelles valeurs de x, y et z sur des lignes distinctes.",
    ],
    explanation: [
      "Save the last value before moving the other two.",
      "Sauvegarde la dernière valeur avant de décaler les deux autres.",
    ],
    change: [
      [
        "tmp ← x\n  x ← y\n  y ← z\n  z ← tmp",
        "tmp ← z\n  z ← y\n  y ← x\n  x ← tmp",
      ],
    ],
    cases: [
      ["1|2|3", "3|1|2"],
      ["-3|0|1", "1|-3|0"],
      ["4|4|8", "8|4|4"],
    ],
  },
  consecutive: {
    title: ["Countdown", "Compte à rebours"],
    prompt: [
      "Read n (1–100) and n integers into an array. Print Vrai if every value after the first is exactly one less than the previous value, otherwise Faux.",
      "Lis n (1 à 100) et n entiers dans un tableau. Affiche Vrai si chaque valeur après la première vaut la précédente moins un, sinon Faux.",
    ],
    explanation: [
      "A single value satisfies the rule automatically.",
      "Un tableau à une seule valeur satisfait la règle.",
    ],
    change: [["a[i-1]+1", "a[i-1]-1"]],
    cases: [
      ["3|1|0|-1", "Vrai"],
      ["3|8|7|5", "Faux"],
      ["2|0|1", "Faux"],
      ["1|0", "Vrai"],
    ],
  },
  occur: {
    title: ["Below a target", "Sous un seuil"],
    prompt: [
      "Read n (1–100), n integers and x. Write a function Occur to count values strictly less than x. Print the result.",
      "Lis n (1 à 100), n entiers et x. Écris une fonction Occur qui compte les valeurs strictement inférieures à x. Affiche le résultat.",
    ],
    explanation: [
      "Skip values equal to the target.",
      "Ignore les valeurs égales au seuil.",
    ],
    change: [["a[j]=v", "a[j]<v"]],
    cases: [
      ["3|3|2|1|3", "2"],
      ["4|0|-2|-3|1|0", "2"],
      ["1|2|2", "0"],
      ["2|1|3|5", "2"],
    ],
  },
};

export const hasVariant = (id: string) => Object.hasOwn(variants, id);
export function alternate(base: Challenge): Challenge {
  const variant = variants[base.id];
  if (!variant) throw Error("No reviewed variant for " + base.id);
  const { change, cases, ...text } = variant;
  let solution = base.solution;
  for (const [from, to] of change) {
    if (!solution.includes(from)) throw Error("Review variant for " + base.id);
    solution = solution.replace(from, to);
  }
  return {
    ...base,
    ...text,
    solution,
    cases: cases.map(([x, y]) => [
      x.replaceAll("|", "\n"),
      y.replaceAll("|", "\n"),
    ]),
  };
}
