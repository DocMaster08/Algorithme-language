export type Text = readonly [string, string];
export interface Frame {
  cells: (number | string)[];
  focus: number[];
  caption: Text;
}
export interface Guide {
  question: Text;
  options: string[];
  answer: number;
  explanation: Text;
  frames: Frame[];
  view?: "swap" | "chain" | "record" | "bars";
}
export interface Problem {
  id: string;
  title: Text;
  goal: Text;
  source: string;
  cases: [string, string][];
  hints: Text[];
  guide?: Guide;
}
export interface Topic {
  id: string;
  title: Text;
  symbol: string;
  items: Problem[];
}
export function program(vars: string, body: string, types = "") {
  return [
    "Algorithme Exercice",
    types && "type\n" + types,
    "var",
    vars,
    "debut",
    body,
    "fin",
  ]
    .filter(Boolean)
    .join("\n");
}
const four = `    t: tableau [1..4] de entier
    i, j, x, tmp: entier`;
const readFour = `    pour i de 1 a 4 faire
        lire(t[i])
    fin pour`;
const printFour = `    pour i de 1 a 4 faire
        ecrire(t[i])
    fin pour`;
const swap = `            tmp <- t[j]
            t[j] <- t[j+1]
            t[j+1] <- tmp`;
export const recordType = `    Produit: enregistrement
        prix, stock: entier
    fin enregistrement`;
export const nodeType = `    Noeud: enregistrement
        valeur: entier
        suivant: ^Noeud
    fin enregistrement`;
const buildList = `    allouer(tete)
    p <- tete
    lire(p^.valeur)
    pour i de 2 a 3 faire
        allouer(p^.suivant)
        p <- p^.suivant
        lire(p^.valeur)
    fin pour
    p^.suivant <- nil
    p <- tete`;
const links = `    tete, p: ^Noeud
    i, total, x: entier`;
const word = `    mot, resultat: chaine
    i, n: entier`;
const readWord = `    lire(mot)
    lire(n)`;
const digits = "    n, r: entier";
const pairVars = "    x, y, r: entier";
const sortedCases: Problem["cases"] = [
  ["4\n1\n3\n2", "1\n2\n3\n4"],
  ["9\n6\n3\n0", "0\n3\n6\n9"],
  ["-1\n2\n-1\n0", "-1\n-1\n0\n2"],
  ["2\n2\n3\n4", "2\n2\n3\n4"],
];
export const topics: Topic[] = [
  {
    id: "arithmetic",
    title: ["Arithmetic", "Arithmétique"],
    symbol: "÷",
    items: [
      {
        id: "digits",
        title: ["Peel off a digit", "Extraire un chiffre"],
        goal: [
          "Read a nonnegative integer. Print its last decimal digit.",
          "Lisez un entier positif ou nul. Affichez son dernier chiffre décimal.",
        ],
        guide: {
          question: [
            "Which digit remains after removing all complete tens from 347?",
            "Quel chiffre reste après avoir retiré toutes les dizaines de 347 ?",
          ],
          options: ["3", "34", "7"],
          answer: 2,
          explanation: [
            "347 contains 34 tens and 7 units. div counts whole groups and mod keeps the remainder.",
            "347 contient 34 dizaines et 7 unités. div compte les groupes entiers et mod conserve le reste.",
          ],
          frames: [
            {
              cells: [3, 4, 7],
              focus: [],
              caption: ["Read the number 347.", "Lisez le nombre 347."],
            },
            {
              cells: [34, "× 10", "+", 7],
              focus: [0, 1],
              caption: [
                "34 complete groups of ten account for 340.",
                "34 dizaines représentent 340.",
              ],
            },
            {
              cells: [7],
              focus: [0],
              caption: [
                "The remaining units give the last digit.",
                "Les unités restantes donnent le dernier chiffre.",
              ],
            },
          ],
        },
        source: program(
          digits,
          `    lire(n)
    r <- n div 10
    ecrire(r)`,
        ),
        cases: [
          ["347", "7"],
          ["20", "0"],
          ["6", "6"],
          ["1004", "4"],
        ],
        hints: [
          [
            "Which operator keeps the leftover units?",
            "Quel opérateur garde les unités restantes ?",
          ],
          [
            "Use mod with a group size of ten.",
            "Utilisez mod avec des groupes de dix.",
          ],
        ],
      },
      {
        id: "gcd",
        title: ["Euclid’s algorithm", "Algorithme d’Euclide"],
        goal: [
          "Read two positive integers. Print their greatest common divisor.",
          "Lisez deux entiers positifs. Affichez leur plus grand diviseur commun.",
        ],
        guide: {
          question: [
            "Which pair follows (48, 18) when the second number replaces the first and the remainder replaces the second?",
            "Quel couple suit (48, 18) si le second nombre remplace le premier et le reste remplace le second ?",
          ],
          options: ["18, 12", "12, 18", "18, 2"],
          answer: 0,
          explanation: [
            "A common divisor of 48 and 18 also divides 48 − 2 × 18. Each smaller pair has the same GCD.",
            "Un diviseur commun de 48 et 18 divise aussi 48 − 2 × 18. Le PGCD reste le même à chaque étape.",
          ],
          frames: [
            [48, 18],
            [18, 12],
            [12, 6],
            [6, 0],
          ].map(([a, b]) => ({
            cells: [a!, b!],
            focus: [1],
            caption: b
              ? [`${a} mod ${b} = ${a! % b}`, `${a} mod ${b} = ${a! % b}`]
              : [
                  "The last nonzero divisor is 6.",
                  "Le dernier diviseur non nul est 6.",
                ],
          })),
        },
        source: program(
          pairVars,
          `    lire(x, y)
    tant que y <> 0 faire
        r <- 0
        x <- y
        y <- r
    fin tant que
    ecrire(x)`,
        ),
        cases: [
          ["48\n18", "6"],
          ["13\n7", "1"],
          ["6\n24", "6"],
          ["12\n12", "12"],
        ],
        hints: [
          [
            "Trace r in the first iteration.",
            "Suivez r pendant le premier tour.",
          ],
          [
            "Save the remainder before changing x.",
            "Conservez le reste avant de modifier x.",
          ],
        ],
      },
      {
        id: "digit-sum",
        title: ["Sum the digits", "Somme des chiffres"],
        goal: [
          "Read a nonnegative integer and print the sum of its decimal digits.",
          "Lisez un entier positif ou nul et affichez la somme de ses chiffres.",
        ],
        source: program(
          digits,
          `    lire(n)
    r <- 0
    // ...
    ecrire(r)`,
        ),
        cases: [
          ["347", "14"],
          ["0", "0"],
          ["805", "13"],
          ["9999", "36"],
        ],
        hints: [
          [
            "Accumulate one digit per iteration.",
            "Ajoutez un chiffre par tour.",
          ],
          [
            "After using n mod 10, drop the last digit with n div 10.",
            "Après n mod 10, retirez le dernier chiffre avec n div 10.",
          ],
        ],
      },
    ],
  },
  {
    id: "strings",
    title: ["String manipulation", "Chaînes de caractères"],
    symbol: "Aa",
    items: [
      {
        id: "reverse",
        title: ["Reverse a word", "Inverser un mot"],
        goal: [
          "Read a word and its length n on separate lines. Print the word backwards.",
          "Lisez un mot puis sa longueur n sur deux lignes. Affichez le mot à l’envers.",
        ],
        guide: {
          question: [
            "Read LUNE from right to left. Which letter comes second?",
            "Lisez LUNE de droite à gauche. Quelle lettre vient en deuxième ?",
          ],
          options: ["U", "N", "E"],
          answer: 1,
          explanation: [
            "String positions start at 1. At step i, the mirror position is n − i + 1.",
            "Les positions commencent à 1. À l’étape i, la position symétrique est n − i + 1.",
          ],
          frames: [0, 1, 2, 3, 4].map((i) => ({
            cells: [..."LUNE"],
            focus: i ? [4 - i] : [],
            caption: [
              `Output so far · ${"ENUL".slice(0, i) || "∅"}`,
              `Résultat actuel · ${"ENUL".slice(0, i) || "∅"}`,
            ],
          })),
        },
        source: program(
          word,
          `${readWord}
    resultat <- ""
    pour i de 1 a n faire
        resultat <- resultat + mot[i]
    fin pour
    ecrire(resultat)`,
        ),
        cases: [
          ["LUNE\n4", "ENUL"],
          ["été\n3", "été"],
          ["a\n1", "a"],
          ["algo\n4", "ogla"],
        ],
        hints: [
          [
            "The first position you need is n.",
            "La première position voulue est n.",
          ],
          [
            "Replace i inside the brackets with its mirror position.",
            "Remplacez i entre les crochets par sa position symétrique.",
          ],
        ],
      },
      {
        id: "palindrome",
        title: ["Meet in the middle", "Deux indices face à face"],
        goal: [
          "Read a word and its length. Print Vrai if it reads the same backwards, otherwise Faux. Respect case.",
          "Lisez un mot et sa longueur. Affichez Vrai si le mot est un palindrome, sinon Faux. Respectez la casse.",
        ],
        guide: {
          question: [
            "For RADAR, how many mirrored pairs need comparing?",
            "Pour RADAR, combien de paires symétriques faut-il comparer ?",
          ],
          options: ["2", "3", "5"],
          answer: 0,
          explanation: [
            "An odd middle character matches itself. A single mismatched pair rules out a palindrome.",
            "La lettre centrale est sa propre image. Une seule paire différente suffit pour exclure un palindrome.",
          ],
          frames: [
            {
              cells: [..."RADAR"],
              focus: [0, 4],
              caption: ["R matches R.", "Les deux R correspondent."],
            },
            {
              cells: [..."RADAR"],
              focus: [1, 3],
              caption: ["A matches A.", "Les deux A correspondent."],
            },
            {
              cells: [..."RADAR"],
              focus: [2],
              caption: ["Skip the center.", "Ignorez le centre."],
            },
          ],
        },
        source: program(
          word + "\n    ok: booleen",
          `${readWord}
    ok <- Vrai
    pour i de 1 a (n div 2) faire
        si mot[i] <> mot[i] alors
            ok <- Faux
        fin si
    fin pour
    ecrire(ok)`,
        ),
        cases: [
          ["RADAR\n5", "Vrai"],
          ["chat\n4", "Faux"],
          ["abba\n4", "Vrai"],
          ["abca\n4", "Faux"],
        ],
        hints: [
          ["Compare opposite ends.", "Comparez les extrémités opposées."],
          ["Use n − i + 1 on the right.", "Utilisez n − i + 1 à droite."],
        ],
      },
      {
        id: "filter",
        title: ["Remove repeated neighbors", "Supprimer les doublons voisins"],
        goal: [
          "Read a nonempty word and its length. Print one letter from each group of identical neighbors. For example, AABBA becomes ABA.",
          "Lisez un mot non vide et sa longueur. Affichez une lettre par groupe de lettres identiques consécutives. Par exemple, AABBA devient ABA.",
        ],
        source: program(
          word,
          `${readWord}
    resultat <- ""
    // ...
    ecrire(resultat)`,
        ),
        cases: [
          ["aaabbca\n7", "abca"],
          ["bbb\n3", "b"],
          ["z\n1", "z"],
          ["abaabb\n6", "abab"],
        ],
        hints: [
          [
            "Always keep the first character.",
            "Gardez toujours le premier caractère.",
          ],
          [
            "Starting at 2, compare each character with the previous one.",
            "À partir de 2, comparez chaque caractère au précédent.",
          ],
        ],
      },
    ],
  },
  {
    id: "arrays",
    title: ["Arrays & loops", "Tableaux et boucles"],
    symbol: "[ ]",
    items: [
      {
        id: "maximum",
        title: ["Track the maximum", "Suivre le maximum"],
        goal: [
          "Read four integers, one per line. Print the largest, including when every value is negative.",
          "Lisez quatre entiers, un par ligne. Affichez le plus grand, même si tous sont négatifs.",
        ],
        guide: {
          question: [
            "After the first three cells, what is the best value seen?",
            "Après les trois premières cases, quelle est la plus grande valeur rencontrée ?",
          ],
          options: ["0", "-5", "-2"],
          answer: 2,
          explanation: [
            "Start with a real candidate. Starting at zero invents a value when all entries are negative.",
            "Partez d’un candidat du tableau. Zéro serait une valeur inventée si tous les nombres sont négatifs.",
          ],
          frames: [-7, -2, -5, -1].map((v, i, a) => ({
            cells: a,
            focus: [i],
            caption: [
              `Best through position ${i + 1} · ${Math.max(...a.slice(0, i + 1))}`,
              `Maximum jusqu’à la position ${i + 1} · ${Math.max(...a.slice(0, i + 1))}`,
            ],
          })),
        },
        source: program(
          four,
          `${readFour}
    x <- 0
    pour i de 2 a 4 faire
        si t[i] > x alors
            x <- t[i]
        fin si
    fin pour
    ecrire(x)`,
        ),
        cases: [
          ["-7\n-2\n-5\n-1", "-1"],
          ["8\n2\n0\n3", "8"],
          ["2\n2\n2\n2", "2"],
        ],
        hints: [
          [
            "The loop begins at position 2.",
            "La boucle commence à la position 2.",
          ],
          [
            "Seed x with the first cell.",
            "Initialisez x avec la première case.",
          ],
        ],
      },
      {
        id: "window",
        title: ["Slide a window", "Faire glisser une fenêtre"],
        goal: [
          "Read four integers. Print each adjacent pair’s sum on its own line, from left to right.",
          "Lisez quatre entiers. Affichez la somme de chaque paire voisine sur une ligne, de gauche à droite.",
        ],
        guide: {
          question: [
            "The first window contains 3 and 5. What is the next sum?",
            "La première fenêtre contient 3 et 5. Quelle est la somme suivante ?",
          ],
          options: ["7", "10", "8"],
          answer: 0,
          explanation: [
            "Subtract the number leaving the window and add the new arrival. The shared cell stays in the sum.",
            "Soustrayez le nombre qui sort de la fenêtre et ajoutez celui qui entre. La case commune reste dans la somme.",
          ],
          frames: ["3 + 5 = 8", "8 − 3 + 2 = 7", "7 − 5 + 8 = 10"].map(
            (v, i) => ({
              cells: [3, 5, 2, 8],
              focus: [i, i + 1],
              caption: [v, v],
            }),
          ),
        },
        source: program(
          four,
          `${readFour}
    x <- t[1] + t[2]
    ecrire(x)
    pour i de 3 a 4 faire
        x <- x - t[i-1] + t[i]
        ecrire(x)
    fin pour`,
        ),
        cases: [
          ["3\n5\n2\n8", "8\n7\n10"],
          ["0\n-1\n4\n0", "-1\n3\n4"],
          ["9\n1\n2\n3", "10\n3\n5"],
        ],
        hints: [
          [
            "Which index drops out when i is 3?",
            "Quel indice sort quand i vaut 3 ?",
          ],
          [
            "The outgoing entry is two places behind i.",
            "L’élément sortant est deux positions avant i.",
          ],
        ],
      },
      {
        id: "pair",
        title: ["Best adjacent pair", "Meilleure paire voisine"],
        goal: [
          "Read four integers. Print the largest sum of two neighboring cells.",
          "Lisez quatre entiers. Affichez la plus grande somme de deux cases voisines.",
        ],
        source: program(
          four,
          `${readFour}
    // ...
    ecrire(x)`,
        ),
        cases: [
          ["3\n5\n2\n8", "10"],
          ["-3\n-1\n-1\n-4", "-2"],
          ["7\n9\n1\n2", "16"],
          ["5\n1\n2\n6", "8"],
        ],
        hints: [
          [
            "Use the first pair as your initial best.",
            "Commencez par la première paire.",
          ],
          [
            "Compare the next two windows against the running maximum.",
            "Comparez les deux fenêtres suivantes au maximum courant.",
          ],
        ],
      },
    ],
  },
  {
    id: "search",
    title: ["Searching", "Recherche"],
    symbol: "⌕",
    items: [
      {
        id: "scan",
        title: ["First match", "Première occurrence"],
        goal: [
          "Read four integers followed by a target. Print its first position (1 to 4), or 0 if absent.",
          "Lisez quatre entiers puis une cible. Affichez sa première position (de 1 à 4) ou 0 si elle est absente.",
        ],
        guide: {
          question: [
            "Counting from position 1, where should a search for 5 stop?",
            "En comptant à partir de 1, où arrêter la recherche de 5 ?",
          ],
          options: ["1", "2", "4"],
          answer: 1,
          explanation: [
            "Once a match is stored, later matches must leave it alone.",
            "Une fois la position enregistrée, les correspondances suivantes doivent la préserver.",
          ],
          frames: [0, 1, 2, 3].map((i) => ({
            cells: [7, 5, 3, 5],
            focus: [i],
            caption: [
              `First match · ${i ? 2 : 0}`,
              `Première position · ${i ? 2 : 0}`,
            ],
          })),
        },
        source: program(
          four,
          `${readFour}
    lire(x)
    j <- 0
    pour i de 1 a 4 faire
        si t[i] = x alors
            j <- i
        fin si
    fin pour
    ecrire(j)`,
        ),
        cases: [
          ["7\n5\n3\n5\n5", "2"],
          ["1\n2\n3\n4\n8", "0"],
          ["8\n8\n8\n8\n8", "1"],
          ["0\n1\n2\n3\n3", "4"],
        ],
        hints: [
          ["What does j = 0 tell you?", "Que signifie j = 0 ?"],
          [
            "Require both a match and j = 0 with et.",
            "Exigez à la fois une correspondance et j = 0 avec et.",
          ],
        ],
      },
      {
        id: "find9",
        title: ["Find 9", "Trouver 9"],
        goal: [
          "Repair a binary search that keeps repeating.",
          "Corrigez une recherche dichotomique qui se répète.",
        ],
        source: "",
        cases: [],
        hints: [],
      },
      {
        id: "boundary",
        title: ["Find the boundary", "Trouver la frontière"],
        goal: [
          "Read four sorted integers and a target. Print the first position (1 to 4) with a value at least as large as the target, or 5 if none qualifies.",
          "Lisez quatre entiers triés puis une cible. Affichez la première position (de 1 à 4) de valeur supérieure ou égale à la cible, ou 5 si aucune ne convient.",
        ],
        source: program(
          four,
          `${readFour}
    lire(x)
    // ...
    ecrire(j)`,
        ),
        cases: [
          ["2\n4\n4\n9\n4", "2"],
          ["2\n4\n4\n9\n5", "4"],
          ["1\n2\n3\n4\n9", "5"],
          ["1\n2\n3\n4\n0", "1"],
        ],
        hints: [
          [
            "Start with the fallback position 5.",
            "Partez de la position par défaut 5.",
          ],
          [
            "Scan from left to right, updating j only while it still equals 5.",
            "Parcourez de gauche à droite et modifiez j uniquement tant qu’il vaut 5.",
          ],
        ],
      },
    ],
  },
  {
    id: "sorting",
    title: ["Sorting", "Tri"],
    symbol: "↗",
    items: [
      {
        id: "swap",
        title: ["Swap two cells", "Échanger deux cases"],
        goal: [
          "Read two integers and print them in ascending order, one per line.",
          "Lisez deux entiers et affichez-les dans l’ordre croissant, un par ligne.",
        ],
        guide: {
          view: "swap",
          question: [
            "Which pair breaks ascending order?",
            "Quelle paire rompt l’ordre croissant ?",
          ],
          options: ["1 ↔ 7", "7 ↔ 3", "3 ↔ 9"],
          answer: 1,
          explanation: [
            "Save the old left value before overwriting it. Without a temporary variable the first write loses a number.",
            "Conservez l’ancienne valeur de gauche avant de l’écraser. Sans variable temporaire, la première écriture perd un nombre.",
          ],
          frames: [
            {
              cells: [1, 7, 3, 9],
              focus: [],
              caption: [
                "Look for a larger number immediately before a smaller one.",
                "Repérez une valeur supérieure à celle qui la suit.",
              ],
            },
            {
              cells: [1, 3, 3, 9],
              focus: [1],
              caption: [
                "tmp = 7 · Copy 3 to the left.",
                "tmp = 7 · Copiez 3 à gauche.",
              ],
            },
            {
              cells: [1, 3, 7, 9],
              focus: [2],
              caption: ["Restore 7 on the right.", "Replacez 7 à droite."],
            },
          ],
        },
        source: program(
          pairVars,
          `    lire(x, y)
    si x > y alors
        r <- x
        x <- y
        y <- x
    fin si
    ecrire(x)
    ecrire(y)`,
        ),
        cases: [
          ["7\n3", "3\n7"],
          ["0\n-1", "-1\n0"],
          ["1\n2", "1\n2"],
          ["4\n4", "4\n4"],
        ],
        hints: [
          [
            "Which value is lost when x changes?",
            "Quelle valeur disparaît quand x change ?",
          ],
          ["r still holds the old x.", "r contient encore l’ancien x."],
        ],
      },
      {
        id: "bubble",
        title: ["One bubble pass", "Une passe de tri à bulles"],
        goal: [
          "Read four integers. Make one left-to-right pass, swapping adjacent values when the left is larger. Print the four resulting values on separate lines.",
          "Lisez quatre entiers. Faites une passe de gauche à droite en échangeant les voisins si celui de gauche est plus grand. Affichez les quatre valeurs, une par ligne.",
        ],
        guide: {
          view: "bars",
          question: [
            "Which number reaches the last position after one pass?",
            "Quel nombre arrive en dernière position après une passe ?",
          ],
          options: ["2", "3", "8"],
          answer: 2,
          explanation: [
            "Each comparison moves the larger neighbor right. The maximum reaches its final position after one pass.",
            "Chaque comparaison déplace le plus grand voisin vers la droite. Le maximum atteint sa place définitive en une passe.",
          ],
          frames: [
            [8, 1, 3, 2],
            [1, 8, 3, 2],
            [1, 3, 8, 2],
            [1, 3, 2, 8],
          ].map((cells, i) => ({
            cells,
            focus: [i],
            caption: [`Swaps · ${i}`, `Échanges · ${i}`],
          })),
        },
        source: program(
          four,
          `${readFour}
    pour j de 1 a 2 faire
        si t[j] > t[j+1] alors
${swap}
        fin si
    fin pour
${printFour}`,
        ),
        cases: [
          ["8\n1\n3\n2", "1\n3\n2\n8"],
          ["3\n1\n2\n0", "1\n2\n0\n3"],
          ["1\n2\n3\n4", "1\n2\n3\n4"],
        ],
        hints: [
          ["Count the adjacent pairs.", "Comptez les paires voisines."],
          [
            "The last comparison begins at j = 3.",
            "La dernière comparaison commence à j = 3.",
          ],
        ],
      },
      {
        id: "sort",
        title: ["Sort four numbers", "Trier quatre nombres"],
        goal: [
          "Read four integers. Sort them in ascending order and print one value per line. Preserve duplicates.",
          "Lisez quatre entiers. Triez-les par ordre croissant et affichez une valeur par ligne. Conservez les doublons.",
        ],
        source: program(
          four,
          `${readFour}
    // ...
${printFour}`,
        ),
        cases: sortedCases,
        hints: [
          [
            "One pass places one maximum.",
            "Une passe met un maximum à sa place.",
          ],
          [
            "Repeat the adjacent comparison pass three times.",
            "Répétez trois fois la passe de comparaisons voisines.",
          ],
        ],
      },
    ],
  },
  {
    id: "records",
    title: ["Records", "Enregistrements"],
    symbol: "{ }",
    items: [
      {
        id: "stock",
        title: ["Value a product", "Valoriser un produit"],
        goal: [
          "Read a product’s unit price and quantity in stock. Print the total value of the stock.",
          "Lisez le prix unitaire et la quantité en stock d’un produit. Affichez la valeur totale du stock.",
        ],
        guide: {
          view: "record",
          question: [
            "Which field changes when two units are sold at the same price?",
            "Quel champ change lors de la vente de deux unités au même prix ?",
          ],
          options: ["prix", "stock", "prix + stock"],
          answer: 1,
          explanation: [
            "A field update changes one part of a record. The stock value depends on both fields.",
            "Une mise à jour de champ modifie une partie de l’enregistrement. La valeur du stock dépend des deux champs.",
          ],
          frames: [
            {
              cells: ["prix = 7", "stock = 5"],
              focus: [],
              caption: ["Before the sale", "Avant la vente"],
            },
            {
              cells: ["prix = 7", "stock = 3"],
              focus: [1],
              caption: ["7 × 3 = 21", "7 × 3 = 21"],
            },
          ],
        },
        source: program(
          "    p: Produit",
          `    lire(p.prix, p.stock)
    ecrire(p.prix + p.stock)`,
          recordType,
        ),
        cases: [
          ["7\n5", "35"],
          ["8\n0", "0"],
          ["1\n9", "9"],
        ],
        hints: [
          [
            "Each item contributes its price.",
            "Chaque unité apporte son prix.",
          ],
          ["Multiply the two fields.", "Multipliez les deux champs."],
        ],
      },
      {
        id: "copy",
        title: ["Copy a record", "Copier un enregistrement"],
        goal: [
          "Read price and stock. Copy the record, add one unit to the copy, then print the original and new stock on separate lines.",
          "Lisez le prix et le stock. Copiez la fiche, ajoutez une unité à la copie, puis affichez les deux stocks sur deux lignes, original en premier.",
        ],
        guide: {
          view: "record",
          question: [
            "If b is a copy of a and b.stock increases by 1, what is a.stock?",
            "Si b est une copie de a et que b.stock augmente de 1, que vaut a.stock ?",
          ],
          options: ["3", "4", "5"],
          answer: 1,
          explanation: [
            "Record assignment copies the fields. Each record has its own stock.",
            "L’affectation copie les champs. Chaque fiche possède son propre stock.",
          ],
          frames: [
            {
              cells: ["a.stock = 4", "b.stock = 4"],
              focus: [],
              caption: ["b <- a", "b <- a"],
            },
            {
              cells: ["a.stock = 4", "b.stock = 5"],
              focus: [1],
              caption: ["b.stock <- b.stock + 1", "b.stock <- b.stock + 1"],
            },
          ],
        },
        source: program(
          "    a, b: Produit",
          `    lire(a.prix, a.stock)
    b <- a
    a.stock <- b.stock + 1
    ecrire(a.stock)
    ecrire(b.stock)`,
          recordType,
        ),
        cases: [
          ["7\n4", "4\n5"],
          ["9\n0", "0\n1"],
          ["1\n15", "15\n16"],
        ],
        hints: [
          [
            "Look at the assignment target.",
            "Regardez la cible de l’affectation.",
          ],
          [
            "Write to the stock field of b.",
            "Écrivez dans le champ stock de b.",
          ],
        ],
      },
      {
        id: "basket",
        title: ["Compare two inventories", "Comparer deux stocks"],
        goal: [
          "Read the price and stock of A, then of B. Print A or B for the higher total value. Choose A on ties.",
          "Lisez le prix et le stock de A, puis ceux de B. Affichez A ou B pour la valeur totale la plus élevée. En cas d’égalité, choisissez A.",
        ],
        source: program(
          "    a, b: Produit",
          `    lire(a.prix, a.stock)
    lire(b.prix, b.stock)
    // ...`,
          recordType,
        ),
        cases: [
          ["2\n9\n7\n2", "A"],
          ["7\n2\n2\n9", "B"],
          ["2\n4\n4\n2", "A"],
          ["5\n5\n2\n8", "A"],
        ],
        hints: [
          [
            "Compute each product’s total separately.",
            "Calculez chaque total séparément.",
          ],
          [
            "Use >= to include a tie in the first branch.",
            "Utilisez >= pour inclure l’égalité dans la première branche.",
          ],
        ],
      },
    ],
  },
  {
    id: "lists",
    title: ["Linked lists", "Listes chaînées"],
    symbol: "→",
    items: [
      {
        id: "walk",
        title: ["Follow the links", "Suivre les liens"],
        goal: [
          "Three input values form a linked list. Print each node’s value in order on a separate line.",
          "Trois valeurs saisies forment une liste chaînée. Affichez chaque valeur dans l’ordre sur une ligne distincte.",
        ],
        guide: {
          view: "chain",
          question: [
            "Starting at the head, which node does p reach after following two links?",
            "En partant de la tête, quel nœud p atteint-il après avoir suivi deux liens ?",
          ],
          options: ["8", "3", "6"],
          answer: 2,
          explanation: [
            "Each move follows exactly one suivant link. Check p against nil before reading a field.",
            "Chaque déplacement suit un seul lien suivant. Vérifiez que p est différent de nil avant de lire un champ.",
          ],
          frames: [
            "p = tete",
            "p = tete^.suivant",
            "p = tete^.suivant^.suivant",
            "p = nil",
          ].map((v, i) => ({
            cells: [8, 3, 6, "nil"],
            focus: [i],
            caption: [v, v],
          })),
        },
        source: program(
          links,
          `${buildList}
    tant que p <> nil faire
        ecrire(p^.valeur)
        p <- nil
    fin tant que`,
          nodeType,
        ),
        cases: [
          ["8\n3\n6", "8\n3\n6"],
          ["0\n0\n0", "0\n0\n0"],
          ["-1\n2\n3", "-1\n2\n3"],
        ],
        hints: [
          [
            "The loop currently stops after one node.",
            "La boucle s’arrête après un nœud.",
          ],
          [
            "Read suivant through the current pointer.",
            "Lisez suivant via le pointeur courant.",
          ],
        ],
      },
      {
        id: "prepend",
        title: ["Prepend a node", "Insérer en tête"],
        goal: [
          "Read the first value, then a new value. Insert the new node before the old head and print both values in list order, one per line.",
          "Lisez la première valeur puis une nouvelle valeur. Insérez le nouveau nœud avant la tête et affichez les deux valeurs dans l’ordre de la liste, une par ligne.",
        ],
        guide: {
          view: "chain",
          question: [
            "Before moving the head to 2, where should the new node point?",
            "Avant de déplacer la tête vers 2, que doit viser le nouveau nœud ?",
          ],
          options: ["2", "8", "nil"],
          answer: 1,
          explanation: [
            "Save the old head as the successor first. Moving the head too early can lose the original list.",
            "Conservez d’abord l’ancienne tête comme successeur. Déplacer la tête trop tôt peut faire perdre la liste initiale.",
          ],
          frames: [
            {
              cells: [8, "nil"],
              focus: [0],
              caption: [
                "Head at 8. New value is 2.",
                "Tête sur 8. Nouvelle valeur 2.",
              ],
            },
            {
              cells: [2, 8, "nil"],
              focus: [1],
              caption: ["p^.suivant <- tete", "p^.suivant <- tete"],
            },
            {
              cells: [2, 8, "nil"],
              focus: [0],
              caption: ["tete <- p", "tete <- p"],
            },
          ],
        },
        source: program(
          links,
          `    allouer(tete)
    lire(tete^.valeur)
    tete^.suivant <- nil
    allouer(p)
    lire(p^.valeur)
    p^.suivant <- nil
    tete <- p
    ecrire(tete^.valeur)
    ecrire(tete^.suivant^.valeur)`,
          nodeType,
        ),
        cases: [
          ["8\n2", "2\n8"],
          ["0\n3", "3\n0"],
          ["-1\n4", "4\n-1"],
        ],
        hints: [
          [
            "The second print needs a live successor.",
            "Le deuxième affichage nécessite un successeur valide.",
          ],
          [
            "Connect p to tete before replacing tete.",
            "Reliez p à tete avant de remplacer tete.",
          ],
        ],
      },
      {
        id: "sum-list",
        title: ["Sum a chain", "Somme d’une liste"],
        goal: [
          "The starter builds three nodes from three integers. Traverse from p to nil and print the sum of all node values.",
          "Le programme crée trois nœuds à partir de trois entiers. Parcourez la liste de p à nil et affichez la somme des valeurs.",
        ],
        source: program(
          links,
          `${buildList}
    total <- 0
    // ...
    ecrire(total)`,
          nodeType,
        ),
        cases: [
          ["8\n3\n6", "17"],
          ["-7\n1\n6", "0"],
          ["0\n0\n5", "5"],
          ["2\n2\n2", "6"],
        ],
        hints: [
          [
            "Stop before dereferencing nil.",
            "Arrêtez-vous avant de déréférencer nil.",
          ],
          [
            "Accumulate p^.valeur, then advance through p^.suivant.",
            "Ajoutez p^.valeur, puis avancez avec p^.suivant.",
          ],
        ],
      },
    ],
  },
];
export const problems = topics.flatMap((topic) => topic.items);
export const challenges = topics.map((topic) => topic.items.at(-1)!);
