import { topic, bool, range } from "./topic.js";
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
import { revision as a } from "../../bac/review.js";
const cubes = topic(
  a.cubes,
  [
    tdo(["s", "Réel"], ["i, n", "Entier"]),
    code("s ← 0\nPour i de 1 à n Faire\n    s ← s + 1 / (i*i*i)\nFin Pour"),
  ],
  [
    "The denominator contains three factors.",
    "Le dénominateur contient trois facteurs.",
  ],
  [
    "For the next term increase i before cubing.",
    "Pour le terme suivant augmente i avant de le mettre au cube.",
  ],
  (v) => {
    const i = v + 2;
    return predict(
      [
        "Give the denominators of two successive reciprocal cubes.",
        "Donne les dénominateurs de deux inverses de cubes consécutifs.",
      ],
      `i = ${i}`,
      ["i³", "(i+1)³"],
      [i ** 3, (i + 1) ** 3],
      [
        "The cube applies to the entire index.",
        "Le cube porte sur l’indice entier.",
      ],
    );
  },
  skill(
    ["Validate before calculating", "Valider avant de calculer"],
    [
      "For a trapezoid, read each strictly positive length with Répéter. Multiply the mean of the bases by the height. Real division keeps the half unit when the sum is odd.",
      "Pour un trapèze, lis chaque longueur strictement positive avec Répéter. Multiplie la moyenne des bases par la hauteur. La division réelle conserve la demi-unité si la somme est impaire.",
    ],
    [
      code("Répéter\n    Lire(h)\nJusqu'à h > 0\n// b1 = 3, b2 = 4, h = 5"),
      flow(same("3 + 4"), same("7 / 2"), same("3.5 × 5 = 17.5")),
    ],
    [
      "Group the bases before multiplying.",
      "Regroupe les bases avant de multiplier.",
    ],
    ["Divide the product by two with /.", "Divise le produit par deux avec /."],
    (v) => {
      const h = ["h", "hauteur", "longueur", "ht"][v]!;
      return practice(
        "←",
        [
          `Assign the trapezoid area to aire. Bases a, b and height ${h} are positive reals.`,
          `Affecte à aire la surface du trapèze. Les bases a, b et la hauteur ${h} sont des réels positifs.`,
        ],
        body(`a,b,${h},aire: réel`, `Lire(a,b,${h})\n□\nÉcrire(aire)`),
        `aire ← (a+b)*${h}/2`,
        [
          ["4\n5\n3", "13.5"],
          ["1\n1\n1", "1"],
          ["2.5\n3.5\n4", "12"],
        ],
        [
          "Each extra unit of height adds the mean base length to the area.",
          "Chaque unité de hauteur supplémentaire ajoute la longueur moyenne des bases à l’aire.",
        ],
      );
    },
  ),
);
const armstrong = topic(
  a.armstrong,
  [
    code(
      "x ← n\ns ← 0\nRépéter\n    c ← x MOD 10\n    s ← s + c*c*c\n    x ← x DIV 10\nJusqu'à x = 0",
    ),
  ],
  ["Start at the units digit.", "Commence par les unités."],
  ["Cube before adding.", "Calcule le cube avant l’addition."],
  (v) => {
    const n = [125, 153, 210, 407][v]!;
    return predict(
      [
        "Trace the first iteration and the final sum of cubed digits.",
        "Déroule le premier tour et calcule la somme finale des cubes des chiffres.",
      ],
      `n = ${n}`,
      ["c₁", "x₁", ["Final s", "s final"]],
      [
        n % 10,
        Math.floor(n / 10),
        [...String(n)].reduce((s, d) => s + Number(d) ** 3, 0),
      ],
      [
        "DIV reduces the copy. The comparison still needs n.",
        "DIV réduit la copie. La comparaison utilise encore n.",
      ],
    );
  },
  skill(
    ["Filter a vector of integers", "Filtrer un vecteur d’entiers"],
    [
      "Visit the n occupied cells, where 5 ≤ n ≤ 50. You can change the filter without changing the traversal. A prime is greater than one and has no divisor from 2 through its square root.",
      "Parcours les n cases occupées avec 5 ≤ n ≤ 50. On peut changer le filtre en gardant le parcours. Un nombre premier dépasse un et n’a aucun diviseur de 2 à sa racine carrée incluse.",
    ],
    [
      code(
        "Pour i de 0 à n - 1 Faire\n    Si Premier(T[i]) Alors\n        Écrire(T[i])\n    Fin Si\nFin Pour",
      ),
      note(
        "For 25 the divisor 5 must be tested.",
        "Pour 25 il faut tester le diviseur 5.",
      ),
    ],
    ["Exclude 1.", "Écarte 1."],
    [
      "Repeated primes print more than once.",
      "Un nombre premier répété est affiché plusieurs fois.",
    ],
    (v) => {
      const x = [7, 9, 11, 25][v]!;
      return predict(
        [
          "Give the number of lines printed and their sum when each prime prints once per occurrence.",
          "Donne le nombre de lignes affichées et la somme des valeurs si chaque occurrence d’un nombre premier est affichée.",
        ],
        `T = [1, 2, ${x}, 4, 2, 13]`,
        [
          ["Lines", "Lignes"],
          ["Sum", "Somme"],
        ],
        v % 2 ? [3, 17] : [4, 17 + x],
        [
          "The two occurrences of 2 both pass the filter.",
          "Les deux occurrences de 2 passent le filtre.",
        ],
      );
    },
  ),
);
const diagonals = topic(
  a.diagonals,
  [
    code(
      "p ← 0\ns ← 0\nPour i de 0 à n - 1 Faire\n    p ← p + M[i,i]\n    s ← s + M[i,n-1-i]\nFin Pour",
    ),
  ],
  [
    "Start the column count at zero.",
    "Numérote les colonnes à partir de zéro.",
  ],
  ["Subtract the row from n − 1.", "Soustrais la ligne de n − 1."],
  (v) =>
    predict(
      [
        "Give the two column indices in this row.",
        "Donne les deux indices de colonne pour cette ligne.",
      ],
      `n = ${4 + v}    i = ${v}`,
      [
        ["Main", "Principale"],
        ["Secondary", "Secondaire"],
      ],
      [v, 3],
      [
        "One column increases as the other decreases.",
        "Une colonne augmente quand l’autre diminue.",
      ],
    ),
  skill(
    ["Visit every cell", "Visiter chaque case"],
    [
      "For a square of order 3 to 10, use two nested loops to sum all values and find the maximum. Start the maximum at an actual cell. Restart the column loop for each row.",
      "Pour un carré d’ordre 3 à 10, utilise deux boucles imbriquées pour la somme et le maximum. Initialise le maximum avec une vraie case. Recommence le parcours des colonnes à chaque ligne.",
    ],
    [
      code(
        "maxi ← M[0,0]\ns ← 0\nPour i de 0 à n-1 Faire\n    Pour j de 0 à n-1 Faire\n        s ← s + M[i,j]\n        Si M[i,j] > maxi Alors\n            maxi ← M[i,j]\n        Fin Si\n    Fin Pour\nFin Pour",
      ),
    ],
    ["Add by rows.", "Additionne ligne par ligne."],
    [
      "The maximum can lie outside both diagonals.",
      "Le maximum peut se trouver hors des diagonales.",
    ],
    (v) =>
      predict(
        [
          "Find the sum of all nine entries and the largest value.",
          "Trouve la somme des neuf cases et la plus grande valeur.",
        ],
        `10  ${50 + v}  12\n13  14  15\n16  17  18`,
        ["s", "maxi"],
        [165 + v, 50 + v],
        [
          "A diagonal scan alone misses the largest cell here.",
          "Ici le parcours des diagonales seules manque la plus grande case.",
        ],
      ),
  ),
);
const developer = topic(
  a.developer,
  [
    code(
      "Date = Enregistrement\n    j, m, a : entier\nFin Date\nDeveloppeur = Enregistrement\n    prog : Tableau de 5 chaînes\n    dt : Date\nFin Developpeur",
    ),
  ],
  ["Choose prog on the record.", "Sélectionne prog dans la fiche."],
  ["Subtract one from the language number.", "Retire un au numéro du langage."],
  (v) =>
    predict(
      [
        `Give the expressions for language number ${v + 2} (numbered from 1) and the birth year.`,
        `Donne les expressions du langage numéro ${v + 2} (numérotés à partir de 1) et de l’année de naissance.`,
      ],
      `d : Developpeur\nd.prog[0..4]   d.dt = (j,m,a)`,
      [
        ["Language", "Langage"],
        ["Year", "Année"],
      ],
      [`d.prog[${v + 1}]`, "d.dt.a"],
      [
        "Use an index for the language and a field name for the year.",
        "Utilise un indice pour le langage et un nom de champ pour l’année.",
      ],
    ),
  skill(
    ["Select the person first", "Choisir d’abord la personne"],
    [
      "In an array of developers the first index selects a person. A second index on prog selects a language within that person’s profile.",
      "Dans un tableau de développeurs le premier indice choisit une personne. Un second indice sur prog désigne un langage dans sa fiche.",
    ],
    [
      flow(same("T[2]"), same("T[2].prog"), same("T[2].prog[0]")),
      code('T[2].prog[0] ← "Algo"'),
    ],
    ["Start with T and the given index.", "Commence par T et l’indice donné."],
    ["The language index follows prog.", "L’indice du langage suit prog."],
    (v) =>
      predict(
        [
          "Write the complete expression for the indicated language using numeric indices.",
          "Écris l’expression complète du langage demandé avec des indices numériques.",
        ],
        `T[i].prog[j]   i = ${v}   j = ${4 - v}`,
        ["T"],
        [`T[${v}].prog[${4 - v}]`],
        [
          "Each index belongs to its own array.",
          "Chaque indice appartient à son tableau.",
        ],
      ),
  ),
);
const rankRecords = topic(
  a.rankRecords,
  [
    code(
      "Si T[i].mg < T[i+1].mg Alors\n    tmp ← T[i]\n    T[i] ← T[i+1]\n    T[i+1] ← tmp\nFin Si",
    ),
  ],
  ["Higher averages come first.", "Les meilleures moyennes passent devant."],
  [
    "With equality keep the original order.",
    "En cas d’égalité conserve l’ordre initial.",
  ],
  (v) => {
    const x = [9, 12, 16, 10][v]!;
    return predict(
      [
        "Give the names in descending order after comparing the pair. Preserve ties.",
        "Donne les noms par moyenne décroissante après comparaison. Conserve l’ordre des ex æquo.",
      ],
      `Amir ${x} | Inès 12`,
      ["T[0].nom", "T[1].nom"],
      x >= 12 ? ["Amir", "Inès"] : ["Inès", "Amir"],
      [
        "The strict comparison keeps equal records in order.",
        "La comparaison stricte conserve l’ordre des fiches à égalité.",
      ],
    );
  },
  skill(
    ["Rank first, filter second", "Classer puis filtrer"],
    [
      "Bubble sort repeatedly compares neighbours. Selection sort finds the best remaining record and moves it into place. After ranking, display students whose average reaches the pass mark of 10.",
      "Le tri à bulles compare les voisins sur plusieurs passages. Le tri par sélection place la meilleure fiche restante. Après le classement affiche les élèves dont la moyenne atteint le seuil de 10.",
    ],
    [
      code(
        "Pour i de 0 à n-1 Faire\n    Si T[i].mg >= 10 Alors\n        Écrire(T[i].nom)\n    Fin Si\nFin Pour",
      ),
    ],
    ["The mark 10 qualifies.", "La moyenne 10 suffit."],
    ["Only the display is filtered.", "Seul l’affichage est filtré."],
    (v) => {
      const x = [9, 11, 17, 8][v]!;
      return predict(
        [
          "After descending ranking, give the first displayed name and the number admitted.",
          "Après le tri décroissant donne le premier nom affiché et le nombre d’admis.",
        ],
        `Lina 14 | Anis 10 | Ali ${x} | Rim 7`,
        [
          ["First", "Premier"],
          ["Count", "Effectif"],
        ],
        [x > 14 ? "Ali" : "Lina", x >= 10 ? 3 : 2],
        [
          "The threshold is inclusive and all records stay in memory.",
          "La borne est incluse et toutes les fiches restent en mémoire.",
        ],
      );
    },
  ),
);
const topics = { cubes, armstrong, diagonals, developer, rankRecords };
export const book = { ...topics, revisionReview: assessment(topics) };
