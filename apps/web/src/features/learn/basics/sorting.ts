import { mission, sequence, type Move } from "./mission.js";
import { bubbleTrace, frame, selectionTrace } from "./traces.js";

const sortCalls = [
  "TriBulle(T, n)",
  "Afficher(T, n)",
  "Saisir(n)",
  "Remplir(T, n)",
];
const moves = bubbleTrace([5, 1, 3, 2, 6]);
const firstPass = moves.filter((f) => f.pass === 1);
const scan = selectionTrace([6, 4, 7, 1, 3]);
const swapLines = ["x ← y", "y ← aux", "aux ← x"];
export const sortedSample = [1, 2, 3, 4, 5, 6];
export const sorting = {
  rising: mission(
    ["Build a rising staircase", "Construis un escalier croissant"],
    [
      "Tap the bars from smallest to largest. The values move into the next free slot.",
      "Touche les barres de la plus petite à la plus grande. Les valeurs occupent la prochaine place libre.",
    ],
    [
      [4, 2, 5, 1, 3],
      [1, 2, 5, 4, 3],
      [1, 2, 5, 4, 3],
      [1, 2, 3, 4, 5],
      [1, 2, 3, 4, 5],
    ].map((values, fixed) => ({
      row: frame(values, { fixed }),
      question: ["Which value belongs next?", "Quelle valeur vient ensuite ?"],
      answer: values.indexOf(fixed + 1),
    })),
    { row: frame([1, 2, 3, 4, 5], { fixed: 5 }) },
    [
      "Ignore the checked prefix. Find the smallest bar still available.",
      "Ignore le début déjà validé. Cherche la plus petite barre restante.",
    ],
    [
      "In ascending order, every value is at least as large as its left neighbor. Different methods can build that same staircase.",
      "Dans l’ordre croissant, chaque valeur est supérieure ou égale à sa voisine de gauche. Plusieurs méthodes donnent le même escalier.",
    ],
  ),
  neighbors: mission(
    ["Who moves right?", "Qui avance à droite ?"],
    [
      "Bubble sort looks at neighbors. Decide whether to swap each highlighted pair so the smaller value stays on the left.",
      "Le tri à bulles compare des voisins. Décide s’il faut échanger chaque paire surlignée pour garder la plus petite valeur à gauche.",
    ],
    firstPass.slice(0, -1).map((row) => ({
      row,
      question: [
        `Compare ${row.values[row.active[0]!]} and ${row.values[row.active[1]!]}.`,
        `Compare ${row.values[row.active[0]!]} et ${row.values[row.active[1]!]}.`,
      ],
      choices: [
        ["Keep", "Garder"],
        ["Swap", "Permuter"],
      ],
      answer: Number(row.values[row.active[0]!]! > row.values[row.active[1]!]!),
    })),
    { row: firstPass.at(-1)! },
    [
      "Swap only when the left value is larger. Watch the 5 move.",
      "Permute seulement si la valeur de gauche est plus grande. Suis le 5.",
    ],
    [
      "5 passed 1, 3 and 2, then stopped at 6. Look at 3 and 2. One pass can leave work for the next.",
      "5 a dépassé 1, 3 et 2 puis s’est arrêté devant 6. Observe 3 et 2. Un passage peut laisser du travail pour le suivant.",
    ],
  ),
  sortPlan: mission(
    ["Prepare the sort", "Prépare le tri"],
    [
      "Select the calls in execution order to read, sort and display the values. Then choose a valid size n between 5 and 100 inclusive and the last index for filling T.",
      "Sélectionne les appels dans l’ordre pour saisir, trier et afficher les valeurs. Choisis ensuite une taille n entre 5 et 100 inclus, puis le dernier indice pour remplir T.",
    ],
    [
      ...sequence(
        sortCalls,
        [2, 3, 0, 1],
        [
          [
            "Which call sets the size before we fill the array?",
            "Quel appel fixe la taille avant le remplissage ?",
          ],
          [
            "Which call puts the input values in T?",
            "Quel appel place les valeurs saisies dans T ?",
          ],
          [
            "Which call puts those values in ascending order?",
            "Quel appel range les valeurs dans l’ordre croissant ?",
          ],
          [
            "How do you show the sorted row?",
            "Comment afficher le tableau trié ?",
          ],
        ],
      ),
      {
        code: "TDNT · TAB = Tableau de 100 entiers\nTDO · T : TAB\nJusqu’à n >= 5 et n <= 100",
        question: [
          "Which n can Saisir accept?",
          "Quelle valeur de n Saisir peut-elle accepter ?",
        ],
        choices: ["4", "5", "101"],
        answer: 1,
      },
      {
        code: "Procédure Remplir(@T: TAB ; n: entier)\nPour i de 0 à … Faire\n  Lire(T[i])",
        question: [
          "Where does the active part of T end?",
          "Où finit la partie utilisée de T ?",
        ],
        choices: ["n", "100", "n - 1"],
        answer: 2,
      },
    ],
    { code: "Saisir(n)\nRemplir(T, n)\nTriBulle(T, n)\nAfficher(T, n)" },
    [
      "Choose the size, read n cells from index 0, sort and display.",
      "Choisis la taille, lis n cases à partir de 0, trie puis affiche.",
    ],
    [
      "TAB gives the capacity. Remplir and TriBulle change the first n cells through @T.",
      "TAB fixe la capacité. Remplir et TriBulle modifient les n premières cases grâce à @T.",
    ],
  ),
  stopBubble: mission(
    ["Can we stop yet?", "Peut-on déjà s’arrêter ?"],
    [
      "Choose when to swap two neighbors for ascending order. Then decide after each pass whether to stop. The flag b starts each pass at Vrai and stays Faux after the first swap.",
      "Choisis quand permuter deux voisins pour obtenir un ordre croissant. Décide ensuite à la fin de chaque passage si le tri peut s’arrêter. Le témoin b commence chaque passage à Vrai et reste à Faux dès la première permutation.",
    ],
    [
      {
        row: firstPass[0]!,
        code: "Si T[i] … T[i + 1] Alors\n  Permuter(T[i], T[i + 1])\n  b ← Faux",
        question: [
          "Which test sorts in ascending order?",
          "Quel test trie par ordre croissant ?",
        ],
        choices: ["<", ">", "="],
        answer: 1,
      },
      ...moves
        .filter((f) => f.pass && !f.active.length)
        .map((row, i): Move => ({
          row,
          code: "Jusqu’à b",
          question: [
            `Pass ${i + 1} is over. What now?`,
            `Le passage ${i + 1} est fini. Quelle suite ?`,
          ],
          choices: [
            ["Repeat", "Répéter"],
            ["Stop", "Arrêter"],
          ],
          answer: Number(row.sorted),
        })),
    ],
    { row: moves.at(-1)!, code: "b = Vrai" },
    [
      "A sorted-looking row still needs a pass without a swap to confirm it.",
      "Même si le tableau semble trié, il faut un passage sans permutation pour le confirmer.",
    ],
    [
      "Only the third pass kept b true. The loop checked every adjacent pair without a swap.",
      "Seul le troisième passage a gardé b à Vrai. La boucle a comparé chaque paire sans permutation.",
    ],
  ),
  swapMemory: mission(
    ["Save the value before it vanishes", "Sauve la valeur avant de l’écraser"],
    [
      "Permuter receives two cells by reference. Move 8 and 3 through a temporary variable aux without losing either number.",
      "Permuter reçoit deux cases par variable. Échange 8 et 3 à l’aide de la variable temporaire aux sans perdre de valeur.",
    ],
    sequence(
      swapLines,
      [2, 0, 1],
      [
        [
          "Which line saves the original x before we overwrite it?",
          "Quelle ligne sauvegarde la valeur initiale de x avant de la remplacer ?",
        ],
        [
          "Which line moves the value of y into x?",
          "Quelle ligne place la valeur de y dans x ?",
        ],
        [
          "How do we recover the original x and put it in y?",
          "Comment récupérer la valeur initiale de x pour la placer dans y ?",
        ],
      ],
    ).map((m, i) => ({
      ...m,
      slots: [
        ["@x", i === 2 ? "3" : "8"],
        ["@y", "3"],
        ["aux", i ? "8" : "—"],
      ],
    })),
    {
      slots: [
        ["@x", "3"],
        ["@y", "8"],
        ["aux", "8"],
      ],
      code: "aux ← x\nx ← y\ny ← aux",
    },
    [
      "Protect the original x in aux before writing y into x.",
      "Conserve la valeur initiale de x dans aux avant de copier y dans x.",
    ],
    [
      "Both arguments changed. Afficher can now read the updated cells in index order.",
      "Les deux paramètres effectifs ont changé. Afficher peut maintenant parcourir les cases dans l’ordre des indices.",
    ],
  ),
  lockMinimum: mission(
    ["Lock one place at a time", "Fixe une place à la fois"],
    [
      "Selection sort finds the smallest remaining value, then exchanges it with the first free cell. Tap each new minimum to lock the next position.",
      "Le tri par sélection cherche la plus petite valeur restante puis l’échange avec la première case libre. Touche chaque minimum pour fixer la prochaine position.",
    ],
    scan
      .filter((f) => !f.active.length && f.candidate !== undefined)
      .map((f) => ({
        row: frame(f.values, { fixed: f.fixed, swaps: f.swaps }),
        question: [
          `Which cell will fill T[${f.fixed}]?`,
          `Quelle case prendra la place T[${f.fixed}] ?`,
        ],
        answer: f.candidate!,
      })),
    { row: scan.at(-1)! },
    [
      "Leave the checked prefix alone. If the next value is already correct, tap it to keep it.",
      "Ne touche plus au début validé. Si la première case libre est déjà correcte, touche-la pour la garder.",
    ],
    [
      "Once four positions are fixed, the last one must be correct. Selection makes at most one exchange per pass.",
      "Une fois quatre positions fixées, la dernière est forcément correcte. La sélection fait au plus une permutation par passage.",
    ],
  ),
  trackMinimum: mission(
    ["Carry an index", "Retiens un indice"],
    [
      "posmin stores the index of the smallest value seen so far. Compare the cell marked “min” with the new candidate. Tap the cell to remember. On a tie, keep the earlier one.",
      "posmin garde l’indice de la plus petite valeur rencontrée. Compare la case « min » à la nouvelle candidate. Touche la case à retenir. En cas d’égalité, garde la première.",
    ],
    [
      ...scan
        .filter((f) => f.fixed === 0 && f.active.length)
        .map((row): Move => {
          const [a, b] = row.active as [number, number];
          return {
            row,
            code: `Si T[${b}] < T[posmin] Alors\n  posmin ← ${b}\nFin Si`,
            question: [
              "Keep the candidate or replace it?",
              "Garder ou remplacer le minimum ?",
            ],
            answer: row.values[b]! < row.values[a]! ? b : a,
          };
        }),
      {
        row: scan[4]!,
        code: "Retourner posmin",
        question: [
          "What does the function return?",
          "Que renvoie la fonction ?",
        ],
        choices: ["1", "3", "4"],
        answer: 1,
      },
      {
        row: scan[4]!,
        code: "Pour i de p + 1 à … Faire",
        question: [
          "Which final index keeps the scan inside the array?",
          "Quel dernier indice reste dans le tableau ?",
        ],
        choices: ["n - 1", "n", "p"],
        answer: 0,
      },
    ],
    { row: scan[5]!, code: "Permuter(T[0], T[3])" },
    [
      "Store the position of the smallest value seen. If two values tie, keep the earlier one.",
      "Garde l’indice de la plus petite valeur rencontrée. En cas d’égalité, conserve le premier.",
    ],
    [
      "The minimum was 1 at index 3. TriSel uses that index to exchange two cells and reuses Permuter.",
      "Le minimum valait 1 à l’indice 3. TriSel réutilise Permuter avec cet indice pour échanger les deux cases.",
    ],
  ),
  sortRace: mission(
    ["Race the two sorts", "Compare les deux tris"],
    [
      "Start with a sorted array. Predict which method makes fewer value comparisons. Then change the order and replay both algorithms.",
      "Pars d’un tableau trié. Prévois quel tri fait le moins de comparaisons de valeurs. Change ensuite l’ordre et rejoue les deux algorithmes.",
    ],
    [
      {
        row: frame(sortedSample),
        question: [
          "Which one can finish in a single pass?",
          "Lequel peut finir en un seul passage ?",
        ],
        choices: [
          ["Selection", "Sélection"],
          ["Tie", "Égalité"],
          ["Bubble", "Bulles"],
        ],
        answer: 2,
      },
    ],
    {},
    [
      "Bubble sort checks b. Selection still has to search each remaining part.",
      "Le tri à bulles vérifie b. La sélection doit toujours chercher dans chaque partie restante.",
    ],
    [
      "On six ordered values, bubble sort uses 5 comparisons and selection uses 15. Reverse them and compare again.",
      "Sur six valeurs ordonnées, les bulles font 5 comparaisons et la sélection 15. Inverse les valeurs et compare à nouveau.",
    ],
  ),
};
