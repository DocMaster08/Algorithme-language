import type { PageId } from "./curriculum.js";
import {
  fields,
  table,
  code,
  same,
  type Question,
  type Page,
  type Concept,
} from "./model.js";
import {
  branch,
  loop,
  matrix,
  record,
  binaryFile,
  routine,
  multiplication,
  input,
  binarySearch,
  iterative,
  feature,
  sort,
  type Criterion,
} from "@algo/grading";
import { advanced } from "./advanced.js";
import {
  sample,
  program,
  pair,
  task,
  lines,
  type Tests,
} from "./application-kit.js";
function predictLine(retry: boolean): Question {
  const name = retry ? "prix" : "total",
    n = retry ? 4 : 7;
  return {
    ...fields(
      [
        "Type exactly what appears, including spaces. Leave out the quotation marks.",
        "Recopie exactement la ligne affichée, espaces compris, sans les guillemets.",
      ],
      [["Output line", "Ligne affichée"]],
      [`${name} ${n} ${n + 2}`],
      [
        "The quoted name stays literal. The next argument reads the value and the last adds two without changing it.",
        "Le nom entre guillemets reste du texte. Le deuxième argument lit la valeur et le dernier ajoute deux sans la modifier.",
      ],
      `${name} ← ${n}\nÉcrire("${name}", ${name}, ${name}+2)`,
    ),
    caseSensitive: true,
    exactLine: true,
    scaffold: name + " … …",
  };
}

export function addApplications(pages: Record<PageId, Page>) {
  const add = (id: PageId, c: Concept) => {
    pages[id].concepts.push(c);
  };
  const writing = pages.display.concepts[0]!;
  pages.display.concepts.unshift({
    ...writing,
    questions: [predictLine(false), predictLine(true)],
    hints: [
      [
        "Look for the quoted argument first.",
        "Repère d’abord l’argument entre guillemets.",
      ],
      [
        "Read the value twice and add two only for the final argument.",
        "Lis deux fois la valeur et ajoute deux seulement au dernier argument.",
      ],
    ],
  });
  writing.heading = ["Write the instruction", "Écrire l’instruction"];
  writing.explanation = [
    "Work backwards from the result. Put the fixed part in quotes and the variable in a separate argument.",
    "Pars du résultat attendu. Mets la partie fixe entre guillemets et la variable dans un argument séparé.",
  ];
  writing.blocks = [code('vies ← 3\nÉcrire("Vies", vies)'), sample("Vies 3")];

  add(
    "orderedTests",
    pair(
      ["Repair the order of the tests", "Corriger l’ordre des tests"],
      [
        "A broad condition can hide a more specific one. Here a score of 18 reaches the first branch, so the second is unreachable.",
        "Une condition trop large peut en masquer une autre. Ici 18 déclenche la première branche et la deuxième est inaccessible.",
      ],
      code(
        'Si note >= 10 Alors\n    Écrire("B")\nSinon Si note >= 16 Alors\n    Écrire("A")\nSinon\n    Écrire("C")\nFin Si',
      ),
      [
        "Start with the highest threshold.",
        "Commence par le seuil le plus élevé.",
      ],
      [
        "Test the two boundaries and a value just below each.",
        "Teste chaque seuil et la valeur qui le précède.",
      ],
      (retry) => {
        const [a, b] = retry ? ([8, 14] as const) : ([10, 16] as const);
        return task(
          [
            `Write the complete conditional for a score from 0 to 20. Print A from ${b}, B from ${a} up to but excluding ${b}, otherwise C.`,
            `Écris toute la condition pour une note de 0 à 20. Affiche A dès ${b}, B de ${a} inclus à ${b} exclu, sinon C.`,
          ],
          program("note : entier", "Lire(note)\n□"),
          `Si note >= ${b} Alors\n    Écrire("A")\nSinon Si note >= ${a} Alors\n    Écrire("B")\nSinon\n    Écrire("C")\nFin Si`,
          [0, a - 1, a, b - 1, b, 20].map((n) => [
            String(n),
            n >= b ? "A" : n >= a ? "B" : "C",
          ]),
          [branch],
          `Si note >= ${b} Alors\n    …\nSinon Si …`,
          [
            "The first test handles A. Reaching the second means the score is already below the upper threshold. The final branch covers the rest.",
            "Le premier test traite A. Au deuxième test, la note est déjà sous le seuil supérieur. Le dernier cas couvre le reste.",
          ],
        );
      },
    ),
  );
  add(
    "perfectTrace",
    pair(
      ["From the trace to the test", "De la trace au programme"],
      [
        "A proper divisor is strictly smaller than the number. Finish the loop before comparing the sum with the input.",
        "Un diviseur propre est strictement inférieur au nombre. Termine la boucle avant de comparer la somme au nombre.",
      ],
      sample("8", "1 + 2 + 4 = 7", "7 < 8"),
      ["Start with an empty sum.", "Pars d’une somme nulle."],
      [
        "For each d, add it only if n MOD d is zero.",
        "Pour chaque d, ajoute-le seulement si n MOD d vaut zéro.",
      ],
      (retry) =>
        task(
          retry
            ? [
                "For n from 1 to 100, sum its proper divisors. Print 1 if their sum exceeds n, otherwise 0.",
                "Pour n de 1 à 100, additionne les diviseurs propres. Affiche 1 si leur somme dépasse n, sinon 0.",
              ]
            : [
                "For n from 1 to 100, sum its proper divisors. Print 1 if n is perfect, otherwise 0.",
                "Pour n de 1 à 100, additionne les diviseurs propres. Affiche 1 si n est parfait, sinon 0.",
              ],
          program("n,d,s : entier", "Lire(n)\n□"),
          `s ← 0\nPour d de 1 à n-1 Faire\n    Si n MOD d = 0 Alors\n        s ← s+d\n    Fin Si\nFin Pour\nSi s ${retry ? ">" : "="} n Alors\n    Écrire(1)\nSinon\n    Écrire(0)\nFin Si`,
          [1, 2, 6, 8, 12, 18, 28, 100].map((n) => [
            String(n),
            String(+(retry ? [12, 18, 100] : [6, 28]).includes(n)),
          ]),
          [
            loop,
            feature(
              "Check divisibility with MOD",
              "Tester la divisibilité avec MOD",
              "MOD",
            ),
          ],
          "s ← 0\nPour d de 1 à … Faire\n    Si …",
          [
            "The limit n−1 excludes the number itself. MOD selects divisors. Compare once after the loop, even when n = 1 and no divisor was visited.",
            "La borne n−1 exclut le nombre lui-même. MOD sélectionne les diviseurs. Compare une fois après la boucle, même pour n = 1 sans aucun passage.",
          ],
        ),
    ),
  );

  add(
    "arrayTypes",
    pair(
      ["Link the TDNT to the TDO", "Relier le TDNT au TDO"],
      [
        "A reusable type describes a shape. Declare the object separately and use the type name as its definition.",
        "Un type réutilisable décrit une forme. Déclare l’objet séparément et indique le nom du type comme définition.",
      ],
      table(
        [same("Table"), ["Name", "Nom"], ["Definition", "Définition"]],
        ["TDNT", "Lot", "Tableau de 5 entiers"],
        ["TDO", "notes", "Lot"],
      ),
      [
        "Define the type before the variable.",
        "Définis le type avant la variable.",
      ],
      [
        "Give the number of cells, then repeat the type name in the TDO.",
        "Précise le nombre de cases puis réutilise le nom du type dans le TDO.",
      ],
      (retry) => {
        const [type, size, obj] = retry
          ? (["Equipe", 11, "buts"] as const)
          : (["Mois", 12, "pluie"] as const);
        return {
          ...fields(
            [
              `Build both rows. Define ${type} as an array of ${size} integers, then declare ${obj} with that type.`,
              `Construis les deux lignes. Définis ${type} comme un tableau de ${size} entiers puis déclare ${obj} de ce type.`,
            ],
            [
              ["TDNT · name", "TDNT · nom"],
              ["TDNT · definition", "TDNT · définition"],
              ["TDO · object", "TDO · objet"],
              ["TDO · type", "TDO · type"],
            ],
            [type, `Tableau de ${size} entiers`, obj, type],
            [
              "The TDNT names the array type. Only the TDO reserves the named variable.",
              "Le TDNT nomme le type tableau. Seul le TDO déclare la variable de ce type.",
            ],
          ),
          tdnt: true,
          scaffold: `TDNT    ${type}    Tableau de … entiers\nTDO     …       ${type}`,
          fieldFeedback: [
            ["Name the new type here.", "Indique ici le nom du nouveau type."],
            [
              "Include the capacity and element type.",
              "Précise la capacité et le type des éléments.",
            ],
            [
              "This row starts with the variable name.",
              "Cette ligne commence par le nom de la variable.",
            ],
            [
              "Reuse the first field exactly.",
              "Reprends le nom du premier champ.",
            ],
          ],
        };
      },
    ),
  );
  add(
    "productTotal",
    pair(
      ["Write both loops", "Écrire les deux boucles"],
      [
        "A row total finishes when the inner loop ends. Reset the accumulator at the start of each row. To obtain column totals, reverse the loop order and keep M[i,j].",
        "Le total d’une ligne est prêt à la fin de la boucle interne. Remets le cumul à zéro au début de chaque ligne. Pour les colonnes, inverse les boucles en gardant M[i,j].",
      ],
      table(
        [same("i"), same("j=0"), same("j=1"), ["Row sum", "Somme"]],
        ["0", "3", "5", "8"],
        ["1", "4", "1", "5"],
      ),
      [
        "Which index stays fixed while you build one total?",
        "Quel indice reste fixe pendant un cumul ?",
      ],
      [
        "Reset s inside the outer loop. Print after the inner loop.",
        "Remets s à zéro dans la boucle externe. Affiche après la boucle interne.",
      ],
      (col) =>
        task(
          col
            ? [
                "Write both nested loops. Print one sum per column of the 2×3 matrix, left to right.",
                "Écris les deux boucles imbriquées. Affiche une somme par colonne de la matrice 2×3, de gauche à droite.",
              ]
            : [
                "Write both nested loops. Print one sum per row of the 2×3 matrix, top to bottom.",
                "Écris les deux boucles imbriquées. Affiche une somme par ligne de la matrice 2×3, de haut en bas.",
              ],
          program(
            "M : Tableau[0..1,0..2] de Entier\ni,j,s : entier",
            "Pour i de 0 à 1 Faire\n Pour j de 0 à 2 Faire\n  Lire(M[i,j])\n Fin Pour\nFin Pour\n□",
          ),
          `Pour ${col ? "j de 0 à 2" : "i de 0 à 1"} Faire\n    s ← 0\n    Pour ${col ? "i de 0 à 1" : "j de 0 à 2"} Faire\n        s ← s + M[i,j]\n    Fin Pour\n    Écrire(s)\nFin Pour`,
          [
            [1, 2, 3, 4, 5, 6],
            [-5, 0, 2, 8, -1, 9],
            [0, 0, 0, 0, 0, 1],
          ].map((a) => [
            lines(a),
            lines(
              col
                ? [0, 1, 2].map((j) => a[j]! + a[j + 3]!)
                : [0, 3].map((i) => a[i]! + a[i + 1]! + a[i + 2]!),
            ),
          ]),
          [matrix, loop],
          `Pour ${col ? "j" : "i"} de 0 à … Faire\n    s ← 0\n    Pour …`,
          [
            "Keep the outer index fixed. Read each cell once, then print before the next reset.",
            "Garde l’indice externe fixe. Lis chaque case une fois puis affiche avant la prochaine remise à zéro.",
          ],
          "nested",
        ),
    ),
  );

  add(
    "factorialCall",
    pair(
      ["Build a reusable function", "Construire une fonction réutilisable"],
      [
        "Declare the counter and product inside the function. Each call starts with a fresh product. In this editor put the local Var section between the header and Début.",
        "Déclare le compteur et le produit dans la fonction. Chaque appel repart d’un produit neuf. Ici, écris la partie Var locale entre l’en-tête et Début.",
      ],
      code(
        "Fonction Double(x : entier) : entier\nVar y : entier\nDébut\n    y ← 2*x\n    Retourner y\nFin",
      ),
      ["The product of no factors is 1.", "Un produit sans facteur vaut 1."],
      [
        "Multiply once per factor and return after the loop.",
        "Multiplie une fois par facteur puis renvoie le résultat après la boucle.",
      ],
      (retry) => {
        const name = retry ? "ProduitPairs" : "Fact";
        return task(
          retry
            ? [
                "Write ProduitPairs(n : entier) : entier with local variables and a loop. Multiply 2, 4, …, 2n. For n = 0 return 1. Inputs range from 0 to 8.",
                "Écris la fonction entière ProduitPairs(n : entier) avec variables locales et boucle. Multiplie 2, 4, …, 2n. Pour n = 0 renvoie 1. Les entrées vont de 0 à 8.",
              ]
            : [
                "Write the entire function Fact(n : entier) : entier using local variables and a loop. Return n! for n from 0 to 8.",
                "Écris toute la fonction Fact(n : entier) : entier avec variables locales et boucle. Renvoie n! pour n de 0 à 8.",
              ],
          `□\n${program("a,b : entier", `Lire(a,b)\nÉcrire(${name}(a))\nÉcrire(${name}(b))`)}`,
          `Fonction ${name}(n : entier) : entier\nVar i,p : entier\nDébut\n    p ← 1\n    Pour i de 1 à n Faire\n        p ← p*${retry ? "2*" : ""}i\n    Fin Pour\n    Retourner p\nFin`,
          [
            [3, 0],
            [1, 4],
            [8, 2],
            [5, 5],
          ].map((a) => [
            lines(a),
            lines(
              a.map((n) =>
                Array.from(
                  { length: n },
                  (_, i) => (i + 1) * (retry ? 2 : 1),
                ).reduce((a, b) => a * b, 1),
              ),
            ),
          ]),
          [routine, loop, multiplication],
          `Fonction ${name}(n : entier) : entier\nVar …\nDébut\n    p ← 1\n    …`,
          [
            "Each call sets p to 1, multiplies in the loop, then returns p. At zero the body is skipped.",
            "Chaque appel initialise p à 1, multiplie dans la boucle puis renvoie p. À zéro le corps de boucle est ignoré.",
          ],
          "routine",
        );
      },
    ),
  );

  for (const bubble of [true, false]) {
    const method: Criterion = bubble
      ? {
          label: [
            "Swap only neighbouring cells, including repeated passes.",
            "Échange uniquement des voisins et répète les passages.",
          ],
          pass: (runs) =>
            runs.every((r) => !r.actions.includes("distantMove")) &&
            runs.some(
              (r) => r.swaps >= 6 && r.actions.includes("adjacentMove"),
            ),
        }
      : {
          label: [
            "Select the extreme index before swapping at most once per pass.",
            "Sélectionne l’indice extrême avant de faire au plus un échange par passage.",
          ],
          pass: (runs) =>
            runs.some(
              (r) => r.actions.includes("distantMove") && r.swaps > 0,
            ) && runs.every((r) => r.moves <= r.inputs - 2),
        };
    add(
      bubble ? "cleanPass" : "sortRace",
      pair(
        bubble
          ? ["Sort by adjacent swaps", "Trier par échanges voisins"]
          : ["Sort by selection", "Trier par sélection"],
        bubble
          ? [
              "After one left-to-right pass the largest value has reached the end in ascending order. Repeat until all pairs are ordered.",
              "Après un passage de gauche à droite en ordre croissant, le maximum est à la fin. Répète jusqu’à ce que tous les couples soient ordonnés.",
            ]
          : [
              "Scan the unsorted suffix without moving anything. Save the index of its smallest value for ascending order. Exchange once after the scan.",
              "Parcours la partie non triée sans rien déplacer. Pour l’ordre croissant, retiens l’indice de son minimum. Échange une fois après le parcours.",
            ],
        bubble
          ? sample("4 2 1", "2 4 1", "2 1 4", "1 2 4")
          : sample("4 2 1", "k = 2", "1 2 4"),
        bubble
          ? ["Compare j and j+1.", "Compare j et j+1."]
          : [
              "Initialise k to i each pass.",
              "Initialise k à i à chaque passage.",
            ],
        [
          "For descending order reverse the comparison. Save the displaced value in tmp.",
          "Pour décroître, inverse la comparaison. Sauvegarde la valeur déplacée dans tmp.",
        ],
        (down) => {
          const cmp = down ? "<" : ">";
          const a = bubble ? "j" : "i",
            b = bubble ? "j+1" : "k";
          const swap = `tmp ← T[${a}]\nT[${a}] ← T[${b}]\nT[${b}] ← tmp`;
          return task(
            [
              `Write both loops of ${bubble ? "bubble" : "selection"} sort in ${down ? "descending" : "ascending"} order. Keep all n values (1–12), including duplicates.`,
              `Écris les deux boucles du tri ${bubble ? "à bulles" : "par sélection"} en ordre ${down ? "décroissant" : "croissant"}. Conserve les n valeurs (1 à 12), doublons compris.`,
            ],
            program(
              "T : Tableau[0..11] de entier\ni,j,k,n,tmp : entier\ntrie : booléen",
              "Lire(n)\nPour i de 0 à n-1 Faire\n    Lire(T[i])\nFin Pour\n□\nPour i de 0 à n-1 Faire\n    Écrire(T[i])\nFin Pour",
            ),
            bubble
              ? `Pour i de 1 à n-1 Faire\n    Pour j de 0 à n-2 Faire\n        Si T[j] ${cmp} T[j+1] Alors\n            ${swap.replaceAll("\n", "\n            ")}\n        Fin Si\n    Fin Pour\nFin Pour`
              : `Pour i de 0 à n-2 Faire\n    k ← i\n    Pour j de i+1 à n-1 Faire\n        Si T[k] ${cmp} T[j] Alors\n            k ← j\n        Fin Si\n    Fin Pour\n    Si k <> i Alors\n        ${swap.replaceAll("\n", "\n        ")}\n    Fin Si\nFin Pour`,
            [
              [4, 2, 5, 1],
              [3],
              [1, 1],
              [1, 2, 3, 4, 5],
              [5, 4, 3, 2, 1],
              [0, -2, 6, 0, 1, -1, 9, 7, 8, 5, 4, 2],
            ].map((v) => [
              lines([v.length, ...v]),
              lines([...v].sort((a, b) => (down ? b - a : a - b))),
            ]),
            [sort, method],
            bubble
              ? "Pour i de 1 à n-1 Faire\n    Pour j de 0 à … Faire\n        Si …"
              : "Pour i de 0 à n-2 Faire\n    k ← i\n    Pour j de i+1 à … Faire",
            bubble
              ? [
                  "The inner loop stops at n−2 because it reads j+1. Three assignments exchange the neighbours. At most n−1 passes are needed.",
                  "La boucle interne s’arrête à n−2 car elle lit j+1. Trois affectations échangent les voisins. Au plus n−1 passages suffisent.",
                ]
              : [
                  "Only k changes during the search. Swap after the inner loop so the prefix through i is final.",
                  "Seul k change pendant la recherche. Échange après la boucle interne pour fixer le début du tableau jusqu’à i.",
                ],
            "nested",
          );
        },
      ),
    );
  }
  add(
    "narrowRange",
    pair(
      ["Repair a stalled search", "Débloquer la recherche"],
      [
        "If the middle value is already ruled out, the next interval must exclude its index. Otherwise a two-cell search may repeat forever.",
        "Si la valeur centrale est éliminée, l’intervalle suivant doit exclure son indice. Sinon la recherche peut boucler sur deux cases.",
      ],
      sample("[4,9]", "x = 9", "mil = 0", "[1,1]"),
      [
        "Which half can still contain x?",
        "Quelle moitié peut encore contenir x ?",
      ],
      [
        "Move past the rejected index by exactly one position.",
        "Dépasse l’indice rejeté d’une position.",
      ],
      (left) =>
        task(
          left
            ? [
                "T[mil] is too large. The faulty line f ← mil keeps the rejected cell. Replace it with one assignment to f.",
                "T[mil] est trop grand. La ligne fautive f ← mil conserve la case rejetée. Remplace-la par une affectation à f.",
              ]
            : [
                "T[mil] is too small. Repair d ← mil with one assignment to d. The two-cell case must advance.",
                "T[mil] est trop petit. Corrige d ← mil par une affectation à d. Il faut avancer même avec deux cases.",
              ],
          program(
            "d,f,mil : entier",
            `Lire(mil)\nd ← 0\nf ← 9\n□\nÉcrire(d,f)`,
          ),
          left ? "f ← mil-1" : "d ← mil+1",
          [0, 1, 4, 8].map((i) => [
            String(i),
            left ? `0 ${i - 1}` : `${i + 1} 9`,
          ]),
          [input],
          left ? "f ← mil …" : "d ← mil …",
          [
            "Both updates shorten the interval, even if it becomes empty.",
            "Les deux mises à jour réduisent l’intervalle, quitte à le rendre vide.",
          ],
        ),
    ),
  );
  add(
    "searchRace",
    pair(
      ["Implement binary search", "Programmer la recherche dichotomique"],
      [
        "In a sorted array, compare with the middle cell and discard half the interval. With d = f one candidate remains. With d > f the search has failed.",
        "Dans un tableau trié, compare avec le milieu puis élimine la moitié de l’intervalle. Pour d = f il reste une case. Pour d > f la recherche a échoué.",
      ],
      sample("2 4 8 10 12", "x = 10", "mil = 2", "[3,4]", "mil = 3"),
      [
        "Use DIV 2 on the sum of the bounds.",
        "Applique DIV 2 à la somme des bornes.",
      ],
      [
        "Stop when found or when d passes f.",
        "Arrête dès que la valeur est trouvée ou que d dépasse f.",
      ],
      (retry) => {
        const seq = Array.from({ length: 31 }, (_, i) => 2 * i);
        return task(
          [
            `Write an iterative binary search for x in n distinct ascending integers (1–31). Print ${retry ? "1 if present, 0 otherwise" : "its zero-based index, or −1 if absent"}.`,
            `Écris une recherche dichotomique itérative de x dans n entiers distincts croissants (1 à 31). Affiche ${retry ? "1 si x existe, sinon 0" : "son indice à partir de 0, ou −1 en cas d’absence"}.`,
          ],
          program(
            "T : Tableau[0..30] de entier\ni,n,d,f,mil,x,pos : entier",
            "Lire(n)\nPour i de 0 à n-1 Faire\n    Lire(T[i])\nFin Pour\nLire(x)\n□",
          ),
          `d ← 0\nf ← n-1\npos ← ${retry ? "0" : "-1"}\nTant que (d <= f) ET (pos = ${retry ? "0" : "-1"}) Faire\n    mil ← (d+f) DIV 2\n    Si T[mil] = x Alors\n        pos ← ${retry ? "1" : "mil"}\n    Sinon Si T[mil] < x Alors\n        d ← mil+1\n    Sinon\n        f ← mil-1\n    Fin Si\nFin Tant que\nÉcrire(pos)`,
          [
            [4, 9, 9],
            [2, 2],
            [2, 3],
            [1, 5, 9, 5],
            [2, 4, 6, 1],
            [...seq, 0],
            [...seq, 60],
            [...seq, 33],
          ].map((row) => {
            const a = row.slice(0, -1),
              p = a.indexOf(row.at(-1)!);
            return [lines([a.length, ...row]), String(retry ? +(p >= 0) : p)];
          }),
          [binarySearch, iterative],
          "d ← 0\nf ← n-1\n…\nTant que (d <= f) ET … Faire",
          [
            "The sentinel denotes failure until a match. The middle is computed inside the loop, and each miss removes it from the remaining interval.",
            "La sentinelle indique un échec jusqu’à la première égalité. Le milieu est recalculé dans la boucle et chaque échec l’exclut de l’intervalle.",
          ],
        );
      },
    ),
  );

  add(
    "multiples",
    pair(
      ["Program the next meeting", "Programmer le prochain rendez-vous"],
      [
        "Test positive multiples of the larger period in order. A zero remainder for the smaller period identifies the first shared multiple.",
        "Teste les multiples positifs de la période la plus longue dans l’ordre. Un reste nul pour la plus courte indique le premier multiple commun.",
      ],
      sample("6, 8", "8", "16", "24 MOD 6 = 0"),
      ["Keep the step unchanged.", "Conserve le même pas."],
      [
        "Check the initial candidate before adding the step.",
        "Teste le premier candidat avant d’ajouter le pas.",
      ],
      (retry) =>
        task(
          retry
            ? [
                "With 1 ≤ a,b ≤ 60, find the PPCM by successive multiples. Print the first and second meetings on separate lines.",
                "Pour 1 ≤ a,b ≤ 60, trouve le PPCM par multiples successifs. Affiche les deux premiers rendez-vous sur deux lignes.",
              ]
            : [
                "With 1 ≤ a,b ≤ 60, use a loop and MOD to find and print the PPCM by successive multiples.",
                "Pour 1 ≤ a,b ≤ 60, utilise une boucle et MOD pour calculer puis afficher le PPCM par multiples successifs.",
              ],
          program("a,b,pasFixe,petit,candidat : entier", "Lire(a,b)\n□"),
          "pasFixe ← Max(a,b)\npetit ← Min(a,b)\ncandidat ← pasFixe\nTant que candidat MOD petit <> 0 Faire\n    candidat ← candidat + pasFixe\nFin Tant que\nÉcrire(candidat)" +
            (retry ? "\nÉcrire(2*candidat)" : ""),
          [
            [4, 6, 12],
            [6, 4, 12],
            [5, 5, 5],
            [1, 60, 60],
            [59, 60, 3540],
            [7, 21, 21],
          ].map(([a, b, p]) => [
            a + "\n" + b,
            retry ? p + "\n" + 2 * p! : String(p),
          ]),
          [loop, feature("Test the remainder", "Tester le reste", "MOD")],
          "pasFixe ← Max(a,b)\ncandidat ← pasFixe\n…",
          [
            "Adding the same step keeps every candidate a multiple of the larger period. The first divisible candidate is the PPCM.",
            "Ajouter le même pas conserve un multiple de la grande période. Le premier candidat divisible par la petite est le PPCM.",
          ],
        ),
    ),
  );

  add(
    "staffChecks",
    pair(
      ["Reject invalid entries", "Refuser les saisies invalides"],
      [
        "Read one field repeatedly until it is valid. A rejected value belongs to the same field. Move to the next field only after acceptance.",
        "Relis chaque champ jusqu’à validation. Une valeur refusée concerne toujours le même champ. Passe au suivant seulement après validation.",
      ],
      sample("2 121 5", "G8 G2", "X O", "5 G2 O"),
      [
        "Use one input loop per field.",
        "Prévois une boucle de saisie par champ.",
      ],
      [
        "Join allowed codes with OU and the two size limits with ET.",
        "Relie les codes permis par OU et les bornes de l’effectif par ET.",
      ],
      (retry) =>
        task(
          [
            `Read a valid size (4–120), then ${retry ? "insurance (O or N), then grade (G1 to G4)" : "grade (G1 to G4), then insurance (O or N)"}. Retry each invalid input separately. Print n, g, am on one line.`,
            `Lis un effectif valide (4 à 120), puis ${retry ? "l’assurance (O ou N), puis le grade (G1 à G4)" : "le grade (G1 à G4), puis l’assurance (O ou N)"}. Répète la saisie de chaque champ invalide. Affiche n, g, am sur une ligne.`,
          ],
          program("n : entier\ng : chaîne\nam : caractère", "□"),
          "Répéter\n    Lire(n)\nJusqu'à (n >= 4) ET (n <= 120)\n" +
            [
              `Répéter\n    Lire(g)\nJusqu'à (g = "G1") OU (g = "G2") OU (g = "G3") OU (g = "G4")`,
              `Répéter\n    Lire(am)\nJusqu'à (am = "O") OU (am = "N")`,
            ]
              .map((_, i, a) => a[retry ? 1 - i : i])
              .join("\n") +
            "\nÉcrire(n,g,am)",
          [
            ["4", "G1", "O"],
            ["3\n121\n120", "G0\nG4", "X\nN"],
            ["-1\n0\n8", "G5\nG3", "0\nY\nO"],
            ["21", "X\nG2", "N"],
          ].map((a) => [
            lines(retry ? [a[0]!, a[2]!, a[1]!] : a),
            a.map((x) => x.split("\n").at(-1)).join(" "),
          ]),
          [input],
          "Répéter\n    Lire(n)\nJusqu’à …",
          [
            "A valid value stops just its own loop. The final output always follows the requested field order.",
            "Une valeur valide termine uniquement sa boucle. L’affichage respecte toujours l’ordre demandé.",
          ],
        ),
    ),
  );

  add(
    "gradeCount",
    pair(
      ["Process an entire staff register", "Traiter le personnel au complet"],
      [
        "The main program supplies four calls. Remplir returns the table and its size by reference. Lecture returns the grade. Chercher counts matching records. Afficher prints the roster, count and share.",
        "Le programme principal fournit quatre appels. Remplir transmet le tableau et sa taille par adresse. Lecture fournit le grade. Chercher compte les fiches retenues. Afficher présente les fiches, l’effectif et le pourcentage.",
      ],
      table(
        [
          ["Module", "Module"],
          ["Example", "Exemple"],
        ],
        ["Remplir", "4 · G1 G2 G1 G2"],
        ["Lecture", "G1"],
        ["Chercher", "2"],
        ["Afficher", "2 × 100 / 4 = 50"],
      ),
      [
        "Use @ for the outputs of Remplir and Lecture. Use local counters.",
        "Utilise @ pour les sorties de Remplir et Lecture. Déclare les compteurs localement.",
      ],
      [
        "Read the four fields separately. After printing every record, divide the matching count by n.",
        "Lis les quatre champs séparément. Après toutes les fiches, divise l’effectif retenu par n.",
      ],
      (insured) => {
        const frame = `□
Algorithme Personnel
Type
 Fiche = Enregistrement
    nom : chaîne
    grade : chaîne
    code : entier
    am : caractère
 Fin Fiche
 Tab = Tableau[0..119] de Fiche
Var
 T : Tab
 n,nb : entier
 g : chaîne
Début
 Remplir(T,n)
 Lecture(g)
 nb ← Chercher(T,n,g)
 Afficher(T,n,nb)
Fin`;
        const answer = `Procédure Remplir(@T : Tab, @n : entier)
Var i : entier
Début
    Lire(n)
    Pour i de 0 à n-1 Faire
        Lire(T[i].nom)
        Lire(T[i].grade)
        Lire(T[i].code)
        Lire(T[i].am)
    Fin Pour
Fin

Procédure Lecture(@g : chaîne)
Début
    Lire(g)
Fin

Fonction Chercher(T : Tab, n : entier, g : chaîne) : entier
Var i,k : entier
Début
    k ← 0
    Pour i de 0 à n-1 Faire
        Si (T[i].grade = g)${insured ? ' ET (T[i].am = "O")' : ""} Alors
            k ← k+1
        Fin Si
    Fin Pour
    Retourner k
Fin

Procédure Afficher(T : Tab, n,nb : entier)
Var i : entier
Début
    Pour i de 0 à n-1 Faire
        Écrire(T[i].nom,T[i].grade,T[i].code,T[i].am)
    Fin Pour
    Écrire(nb)
    Écrire(nb*100/n)
Fin`;
        const tests: Tests = [4, 8, 5, 12, 120].map((n) => {
          const rows = Array.from({ length: n }, (_, i) => [
            "Nom " + i,
            "G" + (n === 12 ? 2 : (i % 3) + 1),
            100 + i,
            i % 2 ? "N" : "O",
          ]);
          const g = n === 5 ? "G4" : n === 12 ? "G2" : "G1";
          const k = rows.filter(
            (r) => r[1] === g && (!insured || r[3] === "O"),
          ).length;
          return [
            lines([n, ...rows.flat(), g]),
            lines([...rows.map((a) => a.join(" ")), k, (k * 100) / n]),
          ];
        });
        return task(
          [
            `Write the four complete modules. Input is already valid. Read n (4–120), then name, grade, tax code and insurance on separate lines per employee, then the requested grade. Count ${insured ? "insured employees (O) in" : "everyone in"} that grade. Print every record on one line in input order, then the count and its percentage of all staff on separate lines.`,
            `Écris les quatre modules complets. Les données sont valides. Lis n (4 à 120), puis nom, grade, code fiscal et assurance sur quatre lignes par personne, puis le grade recherché. Compte ${insured ? "les assurés (O) de ce grade" : "tout le personnel de ce grade"}. Affiche chaque fiche sur une ligne dans l’ordre de saisie, puis le nombre retenu et son pourcentage du personnel sur deux lignes.`,
          ],
          frame,
          answer,
          tests,
          [record, routine],
          `Procédure Remplir(@T : Tab, @n : entier)\nVar i : entier\nDébut\n    Lire(n)\n    …`,
          [
            "Remplir preserves each complete record. Lecture sets the search key. Chercher increments once per match. Afficher uses the full roster as denominator, even for a zero count.",
            "Remplir conserve chaque fiche. Lecture fixe le critère. Chercher incrémente une fois par correspondance. Afficher divise par l’effectif total, même si le nombre retenu est nul.",
          ],
          "routine",
        );
      },
    ),
  );

  add(
    "seekFile",
    pair(
      ["Read one record directly", "Lire directement une valeur"],
      [
        "A typed file starts at position zero. Check its size before seeking. After Pointer, one Lire fetches the chosen value.",
        "Un fichier typé commence à la position zéro. Vérifie sa taille avant le déplacement. Après Pointer, un seul Lire fournit la valeur.",
      ],
      sample("6 9 2", "Pointer(f,1)", "Lire(f,v)", "9"),
      [
        "The negative marker is never stored.",
        "Le marqueur négatif ne fait pas partie du fichier.",
      ],
      [
        "Subtract the requested distance from the size.",
        "Soustrais le rang depuis la fin à la taille.",
      ],
      (retry) =>
        task(
          [
            `Use Pointer to read only the ${retry ? "second-to-last" : "last"} stored integer. Print −1 if unavailable. The program stores nonnegative inputs until a negative marker.`,
            `Utilise Pointer pour lire seulement ${retry ? "l’avant-dernier" : "le dernier"} entier enregistré. Affiche −1 s’il manque. Le programme enregistre les entiers positifs ou nuls jusqu’à un marqueur négatif.`,
          ],
          program(
            "f : fichier de entier\nv,n : entier",
            'Ouvrir("n.dat",f,"wb")\nLire(v)\nTant que v >= 0 Faire\n    Écrire(f,v)\n    Lire(v)\nFin Tant que\nFermer(f)\nOuvrir("n.dat",f,"rb")\n□\nFermer(f)',
          ),
          `n ← Taille_fichier(f)\nSi n >= ${retry ? 2 : 1} Alors\n    Pointer(f,n-${retry ? 2 : 1})\n    Lire(f,v)\n    Écrire(v)\nSinon\n    Écrire(-1)\nFin Si`,
          [[7, 0, 3], [], [0], [8, 9], [3, 5, 7, 0, 6]].map((a) => [
            lines([...a, -1]),
            String(a.at(retry ? -2 : -1) ?? -1),
          ]),
          [
            binaryFile,
            {
              label: [
                "Seek directly and read once",
                "Utiliser Pointer puis une seule lecture",
              ],
              pass: (runs) =>
                runs.some((r) => r.fileReads === 1) &&
                runs.every(
                  (r) =>
                    !r.fileReads ||
                    (r.actions.includes("seek") && r.fileReads === 1),
                ),
            },
          ],
          "n ← Taille_fichier(f)\nSi … Alors\n    Pointer(f, …)",
          [
            "The size check prevents a negative position. Pointer moves the cursor. Lire reads the value at that position.",
            "La condition évite une position négative. Pointer déplace le curseur. Lire récupère la valeur à cette position.",
          ],
        ),
    ),
  );

  for (const [id, concept] of advanced()) add(id, concept);
}
