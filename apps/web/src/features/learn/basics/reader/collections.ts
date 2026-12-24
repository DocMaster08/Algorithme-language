import { code, table, note, flow, same, tdo } from "./model.js";
import {
  assessment,
  unit,
  skill,
  seq,
  predict,
  practice,
  body,
} from "./practice.js";
import {
  weekly,
  products,
  sum,
  matrixType,
  weekType,
} from "../price-program.js";
const line = (a: number[]) =>
  table(
    seq(a.length).map((i) => same("T[" + i + "]")),
    a.map(String),
  );
const cells = unit(
  ["One name, many values", "Un nom, plusieurs valeurs"],
  [
    "Use a zero-based index to locate a value in a one-dimensional array.",
    "Repère une valeur dans un tableau à une dimension avec un indice qui commence à zéro.",
  ],
  skill(
    ["Index or value?", "Indice ou valeur ?"],
    [
      "A week has seven prices of the same type. Instead of seven names, use T with seven numbered cells. The index is the address. T[i] is the value stored there.",
      "Une semaine comporte sept prix de même type. Au lieu de sept noms, utilise T avec sept cases numérotées. L’indice est l’adresse. T[i] est la valeur rangée à cette adresse.",
    ],
    [
      line([12, 5, 9, 3]),
      note(
        "T[1] holds 5. The last of four cells is T[3]. T[4] lies outside the array.",
        "T[1] contient 5. La dernière des quatre cases est T[3]. T[4] sort du tableau.",
      ),
    ],
    ["Number the cells from zero.", "Numérote les cases à partir de zéro."],
    [
      "The last index is the size minus one.",
      "Le dernier indice vaut la taille moins un.",
    ],
    (v) => {
      const a = seq(4 + v, 3 + v).map((i) => i * 2);
      return predict(
        [
          "Give the requested values and the last valid index.",
          "Donne les valeurs demandées et le dernier indice valide.",
        ],
        "T → " + a.join(" | "),
        ["T[0]", "T[2]", "i max"],
        [a[0]!, a[2]!, a.length - 1],
        ["T[2] refers to the third entry.", "T[2] désigne la troisième case."],
      );
    },
  ),
  skill(
    ["Change one cell", "Modifier une case"],
    [
      "Compute the index first. Then evaluate the right side before replacing the value on the left. Copying an element leaves the source cell intact.",
      "Calcule d’abord l’indice. Évalue ensuite le côté droit avant de remplacer la valeur à gauche. Copier une valeur ne modifie pas la case source.",
    ],
    [
      code("i ← 1\nT[i] ← T[i + 1] + 2"),
      flow(same("12 | 5 | 9"), same("9 + 2"), same("12 | 11 | 9")),
    ],
    ["Find the cell on the left.", "Repère la case à gauche."],
    [
      "Only one of the three cells changes.",
      "Une seule des trois cases change.",
    ],
    (v) => {
      const a = [6 + v, 4, 8 + v],
        i = v % 2;
      return predict(
        [
          "Give the three values after the assignment.",
          "Donne les trois valeurs après l’affectation.",
        ],
        `T → ${a.join(" | ")}\ni ← ${i}\nT[i] ← T[i+1] + ${v + 1}`,
        ["T[0]", "T[1]", "T[2]"],
        a.map((x, j) => (j === i ? a[i + 1]! + v + 1 : x)),
        [
          "The source cell is one place to the right.",
          "La case source se trouve une position à droite.",
        ],
      );
    },
  ),
);
const arrayTypes = unit(
  ["Declaring an array", "Déclarer un tableau"],
  [
    "Describe the size and element type directly or reuse a named type.",
    "Indique directement la taille et le type des éléments ou réutilise un type nommé.",
  ],
  skill(
    ["Direct declaration in the TDO", "Déclaration directe dans le TDO"],
    [
      "One TDO row declares the whole array. Its size counts cells, not the last index. The loop counter is a separate integer.",
      "Une ligne du TDO déclare tout le tableau. La taille compte les cases et non le dernier indice. Le compteur de boucle est un entier distinct.",
    ],
    [
      tdo(["T", weekType], ["i", "Entier"]),
      code("Pour i de 0 à 6 Faire\n    Lire(T[i])\nFin Pour"),
    ],
    [
      "Count how many inputs you store.",
      "Compte le nombre de saisies à stocker.",
    ],
    [
      "Use the pattern Tableau de … entiers.",
      "Utilise la forme Tableau de … entiers.",
    ],
    (v) => {
      const n = 5 + v;
      return predict(
        [
          `Complete the TDO definition for T with ${n} integer cells, then give the last index.`,
          `Complète la définition de T dans le TDO pour ${n} cases entières, puis indique le dernier indice.`,
        ],
        "T → ?",
        ["TDO", "i max"],
        [`Tableau de ${n} entiers`, n - 1],
        [
          "The size is one more than the last index.",
          "La taille dépasse le dernier indice d’une unité.",
        ],
      );
    },
  ),
  skill(
    ["A reusable type in the TDNT", "Un type réutilisable dans le TDNT"],
    [
      "Define the shape once in the TDNT. In the TDO, declare each object with that type. Two arrays of the same type still have separate cells.",
      "Définis la forme une fois dans le TDNT. Dans le TDO, déclare chaque objet avec ce type. Deux tableaux du même type gardent des cases distinctes.",
    ],
    [
      table(
        [same("TDNT"), ["Definition", "Définition"]],
        ["Semaine", weekType],
      ),
      tdo(["A, B", "Semaine"]),
      note("A[0] ← 10 changes only A.", "A[0] ← 10 modifie seulement A."),
    ],
    ["Look up the name in the TDNT.", "Repère le nom dans le TDNT."],
    [
      "Reuse that name. Follow each array independently.",
      "Réutilise ce nom. Suis chaque tableau séparément.",
    ],
    (v) => {
      const type = ["Lot", "Serie", "Bloc", "Groupe"][v]!;
      return predict(
        [
          "Give the type name for B, then the final first cell of each array.",
          "Donne le nom du type de B, puis la valeur finale de la première case de chaque tableau.",
        ],
        `TDNT · ${type} = Tableau de 4 entiers\nTDO · A, B : ${type}\nA[0] ← ${v + 4}\nB[0] ← A[0]\nA[0] ← ${12 - v}`,
        ["B : ?", "A[0]", "B[0]"],
        [type, 12 - v, v + 4],
        [
          "B keeps the value copied before the last assignment.",
          "B conserve la valeur copiée avant la dernière affectation.",
        ],
      );
    },
  ),
);
const weekTotal = unit(
  ["Activity 1 · Seven daily prices", "Activité 1 · Sept prix journaliers"],
  [
    "Fill a week in order, then calculate the total in a second pass.",
    "Remplis une semaine dans l’ordre puis calcule le total dans un second parcours.",
  ],
  skill(
    ["Fill before reading back", "Remplir avant de relire"],
    [
      "Each Lire stores the next price at the current index. Once all seven prices are stored, the same indices let us revisit them without asking for new input.",
      "Chaque Lire range le prix suivant à l’indice courant. Après les sept saisies, les mêmes indices permettent de retrouver les prix sans les redemander.",
    ],
    [line(weekly), code("Pour i de 0 à 6 Faire\n    Lire(T[i])\nFin Pour")],
    ["The first price goes into T[0].", "Le premier prix va dans T[0]."],
    ["For day d use index d − 1.", "Pour le jour d utilise l’indice d − 1."],
    (v) => {
      const a = weekly.map((n) => n + v);
      return predict(
        [
          "Read these seven prices into T. Which prices occupy the indicated cells?",
          "Lis ces sept prix dans T. Quels prix occupent les cases indiquées ?",
        ],
        a.join(" | "),
        ["T[1]", "T[4]", "T[6]"],
        [a[1]!, a[4]!, a[6]!],
        ["The seventh day occupies T[6].", "Le septième jour occupe T[6]."],
      );
    },
  ),
  skill(
    ["Sum the stored prices", "Additionner les prix stockés"],
    [
      "Set s to zero once. After pass i, s contains all prices from T[0] through T[i]. For the seven prices above the final total is 81965.",
      "Initialise s à zéro une seule fois. Après le tour i, s contient les prix de T[0] à T[i] inclus. Pour les sept prix ci-dessus le total vaut 81965.",
    ],
    [
      table(
        [same("i"), same("T[i]"), same("s")],
        ["0", "12500", "12500"],
        ["1", "5410", "17910"],
        ["2", "3000", "20910"],
      ),
      note(
        "Resetting s inside the loop would leave only the last price.",
        "Réinitialiser s dans la boucle ne garderait que le dernier prix.",
      ),
    ],
    [
      "Use a second Pour with the same bounds.",
      "Utilise un second Pour avec les mêmes bornes.",
    ],
    ["Add T[i] to the previous s.", "Ajoute T[i] à la valeur précédente de s."],
    (v) => {
      const n = [7, 5, 6, 4][v]!;
      return practice(
        "Pour",
        [
          `T already holds ${n} integers. Write the Pour loop at … to add them to s using i.`,
          `T contient déjà ${n} entiers. Écris à la place de … la boucle Pour qui les ajoute à s avec i.`,
        ],
        body(
          `T: Tableau[0..${n - 1}] de Entier\ni,s: entier`,
          `Pour i de 0 à ${n - 1} Faire\n    Lire(T[i])\nFin Pour\ns ← 0\n□\nÉcrire(s)`,
        ),
        `Pour i de 0 à ${n - 1} Faire\n    s ← s + T[i]\nFin Pour`,
        [
          weekly.slice(0, n),
          seq(n, 1),
          seq(n).map((i) => (i === n - 1 ? 9 : 0)),
        ].map((a) => [a.join("\n"), String(sum(a))]),
        [
          "The sum includes the first and last cells exactly once.",
          "La somme inclut la première et la dernière case une seule fois.",
        ],
      );
    },
  ),
);
const gridCells = unit(
  ["Rows and columns", "Lignes et colonnes"],
  [
    "Locate a matrix cell and declare a rectangular table.",
    "Repère une case dans une matrice et déclare un tableau rectangulaire.",
  ],
  skill(
    ["Row first, column second", "Ligne puis colonne"],
    [
      "A matrix is a two-dimensional array. Read T[i,j] by going down to row i, then across to column j. Both indices start at zero.",
      "Une matrice est un tableau à deux dimensions. Pour lire T[i,j], descends à la ligne i puis avance à la colonne j. Les deux indices commencent à zéro.",
    ],
    [
      table(
        [same("i / j"), same("0"), same("1"), same("2")],
        ["0", "11", "12", "13"],
        ["1", "21", "22", "23"],
      ),
      note(
        "T[1,0] is 21. Reversing the indices gives T[0,1], which is 12.",
        "T[1,0] vaut 21. En inversant les indices, T[0,1] vaut 12.",
      ),
    ],
    ["Choose the row before the column.", "Choisis la ligne avant la colonne."],
    [
      "Index 1 means the second position.",
      "L’indice 1 désigne la deuxième position.",
    ],
    (v) => {
      const a = seq(6, 3 + v * 7);
      return predict(
        [
          "Find three entries in this matrix.",
          "Retrouve trois valeurs de cette matrice.",
        ],
        a.slice(0, 3).join("  ") + "\n" + a.slice(3).join("  "),
        ["T[1,0]", "T[0,1]", "T[1,2]"],
        [a[3]!, a[1]!, a[5]!],
        [
          "Two rows have indices 0 and 1.",
          "Deux lignes portent les indices 0 et 1.",
        ],
      );
    },
  ),
  skill(
    ["Size each dimension", "Dimensionner chaque axe"],
    [
      "For five products over seven days, use one row per product. Declare T directly in the TDO or put its shape in the TDNT under TAB and declare T as TAB.",
      "Pour cinq produits sur sept jours, réserve une ligne par produit. Déclare T directement dans le TDO ou définis TAB dans le TDNT puis déclare T de type TAB.",
    ],
    [
      table([same("TDNT"), ["Definition", "Définition"]], ["TAB", matrixType]),
      tdo(["T", "TAB"], ["i, j, s", "Entier"]),
    ],
    [
      "Subtract one from each dimension separately.",
      "Retire un à chaque dimension séparément.",
    ],
    [
      "Multiply the sizes to count cells.",
      "Multiplie les tailles pour compter les cases.",
    ],
    (v) => {
      const n = 3 + v,
        m = 7 - v;
      return predict(
        [
          "Give the last row index, last column index and total cell count.",
          "Indique les derniers indices de ligne et de colonne puis le nombre de cases.",
        ],
        `T : Tableau de ${n} lignes et ${m} colonnes d’entiers`,
        ["i max", "j max", "n × m"],
        [n - 1, m - 1, n * m],
        [
          "The indices start at zero, the sizes count all cells.",
          "Les indices partent de zéro, les tailles comptent toutes les cases.",
        ],
      );
    },
  ),
);
const productTotal = unit(
  ["Activity 2 · Five products", "Activité 2 · Cinq produits"],
  [
    "Visit all 35 prices exactly once with nested loops.",
    "Parcours les 35 prix exactement une fois avec des boucles imbriquées.",
  ],
  skill(
    ["Restart the inner loop", "Relancer la boucle interne"],
    [
      "Keep i fixed while j visits all seven days. Only then move to the next product. Using i again inside would change the row instead of the day.",
      "Garde i fixe pendant que j parcourt les sept jours. Passe ensuite au produit suivant. Réutiliser i à l’intérieur changerait la ligne au lieu du jour.",
    ],
    [
      code(
        "Pour i de 0 à 4 Faire\n    Pour j de 0 à 6 Faire\n        Lire(T[i,j])\n    Fin Pour\nFin Pour",
      ),
      flow(same("T[0,5]"), same("T[0,6]"), same("T[1,0]")),
    ],
    ["Finish the current row first.", "Termine d’abord la ligne courante."],
    [
      "After column 6, increase i and reset j to zero.",
      "Après la colonne 6, augmente i et remets j à zéro.",
    ],
    (v) =>
      predict(
        [
          "Which cell comes next in row order? Give both indices.",
          "Quelle case suit dans un parcours ligne par ligne ? Donne ses deux indices.",
        ],
        `5 × 7 · T[${v},${v % 2 ? 5 : 6}] → ?`,
        ["i", "j"],
        v % 2 ? [v, 6] : [v + 1, 0],
        [
          "Only crossing a row boundary changes i.",
          "Seul le changement de ligne modifie i.",
        ],
      ),
  ),
  skill(
    ["One total for the whole matrix", "Un total pour toute la matrice"],
    [
      "Use the same nested loops to add the prices. Initialise s before both loops and print it after both. Resetting it for each product would discard earlier rows.",
      "Reprends les boucles imbriquées pour additionner les prix. Initialise s avant les deux boucles et affiche-le après les deux. Le remettre à zéro pour chaque produit effacerait les lignes précédentes.",
    ],
    [
      table(
        [
          ["Product", "Produit"],
          ["Seven prices", "Sept prix"],
          ["Running sum", "Cumul"],
        ],
        ...seq(5).map((i) => [
          String(i),
          products.slice(i * 7, i * 7 + 7).join(" · "),
          String(sum(products.slice(0, i * 7 + 7))),
        ]),
      ),
    ],
    ["Use both i and j.", "Utilise i et j."],
    [
      "Multiply T[i,j] by the quantity before adding to s.",
      "Multiplie T[i,j] par la quantité avant de l’ajouter à s.",
    ],
    (v) => {
      const n = [5, 3, 2, 4][v]!,
        m = [7, 4, 5, 3][v]!,
        quantity = [1, 2, 1, 3][v]!,
        loop = (s: string) =>
          `Pour i de 0 à ${n - 1} Faire\n    Pour j de 0 à ${m - 1} Faire\n        ${s}\n    Fin Pour\nFin Pour`;
      return practice(
        "←",
        [
          `The ${n} × ${m} integer matrix T contains unit prices. Buy ${quantity} of each item. Replace … with one assignment that updates the total cost s.`,
          `La matrice T de ${n} × ${m} entiers contient les prix unitaires. On achète ${quantity} exemplaire${quantity === 1 ? "" : "s"} de chaque article. Remplace … par une affectation qui actualise le coût total s.`,
        ],
        body(
          `T: Tableau[0..${n - 1},0..${m - 1}] de Entier\ni,j,s: entier`,
          loop("Lire(T[i,j])") + "\ns ← 0\n" + loop("□") + "\nÉcrire(s)",
        ),
        quantity === 1 ? "s ← s + T[i,j]" : `s ← s + ${quantity} * T[i,j]`,
        [
          products.slice(0, n * m),
          seq(n * m),
          seq(n * m).map((i) => (i === n * m - 1 ? 15 : 0)),
        ].map((a) => [a.join("\n"), String(quantity * sum(a))]),
        [
          "Each pass adds one item’s cost to the same accumulator.",
          "Chaque tour ajoute le coût d’un article au même accumulateur.",
        ],
      );
    },
  ),
);
const topics = { cells, arrayTypes, weekTotal, gridCells, productTotal };
export const arrayPages = { ...topics, arrayReview: assessment(topics) };
