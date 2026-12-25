import {
  ex,
  solve,
  fill,
  moduleFrame,
  cases,
  lines,
  seq,
  grade,
  prime,
  fact,
  gcd,
  same,
  loop,
  feature,
  routine,
  procedure,
  multiplication,
  textFile,
  some,
  input,
  type Text,
  type Tests,
  type Entry,
} from "./kit.js";

import { workshops } from "../../reader/workshops.js";
const pair = (name: string) =>
  feature(
    "Use a loop in " + name + " and recursion in Rec",
    "Utiliser une boucle dans " + name + " et la récursivité dans Rec",
    "loop:" + name.toLowerCase(),
    "recursive:rec",
  );
const difference = grade(
  "Reduce by subtraction until equal",
  "Soustraire jusqu’à égalité",
  (runs) =>
    runs.every((x) => !x.used.includes("MOD")) &&
    runs.some((x) => x.used.includes("MINUS")),
);
const interval = workshops.factorFile!;
export const items: Entry[] = [
  ex(
    33,
    ["Prime or composite?", "Premier ou composé ?"],
    [
      "A factor larger than √x has a partner at most √x. Include equality to catch perfect squares. A prime must also be at least two.",
      "Un facteur supérieur à √x a un partenaire inférieur ou égal à √x. Inclus l’égalité pour détecter les carrés. Un premier vaut au moins deux.",
    ],
    "49 → 2, 3, 4, 5, 6, 7 → 49 MOD 7 = 0",
    [
      "Stop on the first divisor. Distinguish leaving the loop with a divisor from exhausting the search.",
      "Arrête-toi au premier diviseur. Distingue une sortie sur diviseur d’une recherche épuisée.",
    ],
    (r) =>
      solve(
        [
          `Write Boolean Premier(x) for integers from −5 to 1000. Test ${r ? "whether both x and x+2 are prime" : "whether x is prime"}.`,
          `Écris Premier(x) booléenne pour un entier de −5 à 1000. Vérifie si ${r ? "x et x+2 sont tous deux premiers" : "x est premier"}.`,
        ],
        moduleFrame("x : entier", "Lire(x)\nÉcrire(Premier(x))"),
        `Fonction ${r ? "Simple" : "Premier"}(x : entier) : booléen
Var d : entier
Début
 d ← 2
 Tant que (d*d<=x) ET (x MOD d<>0) Faire
  d ← d+1
 Fin Tant que
 Retourner (x>=2) ET (d*d>x)
Fin${r ? "\nFonction Premier(x : entier) : booléen\nDébut\n Retourner Simple(x) ET Simple(x+2)\nFin" : ""}`,
        cases([17, -2, 0, 1, 2, 3, 7, 49, 97, 121, 997], (x) =>
          prime(x) && (!r || prime(x + 2)) ? "Vrai" : "Faux",
        ),
        [routine, feature("Test divisors", "Tester les diviseurs", "MOD")],
      ),
  ),
  ex(
    34,
    ["Factorial in two forms", "Deux formes de la factorielle"],
    [
      "A product starts at one. At zero there are no factors, so the initial value survives. Each positive rank adds a single factor.",
      "Un produit commence à un. Au rang zéro il n’y a aucun facteur, la valeur initiale reste donc intacte. Chaque rang positif ajoute un facteur.",
    ],
    "3! = 3 × 2 × 1 = 6\n4! = 4 × 6 = 24",
    [
      "Count up to the target in Fact. In Rec reduce the argument by one and return one at the base case.",
      "Monte jusqu’à la cible dans Fact. Dans Rec diminue l’argument de un et renvoie un au cas de base.",
    ],
    (r) =>
      solve(
        [
          `Write Fact(x) iteratively and Rec(x) recursively. Both return ${r ? "(x+1)!" : "x!"} for integers 0–10.`,
          `Écris Fact(x) itérative et Rec(x) récursive. Les deux renvoient ${r ? "(x+1)!" : "x!"} pour un entier de 0 à 10.`,
        ],
        moduleFrame("x : entier", "Lire(x)\nÉcrire(Fact(x))\nÉcrire(Rec(x))"),
        `Fonction Fact(x : entier) : entier
Var i,p : entier
Début
 p ← 1
 Pour i de 2 à x${r ? "+1" : ""} Faire
  p ← p*i
 Fin Pour
 Retourner p
Fin
Fonction Rec(x : entier) : entier
Début
 Si x=0 Alors
  Retourner 1
 Sinon
  Retourner (${r ? "x+1" : "x"})*Rec(x-1)
 Fin Si
Fin`,
        cases([5, 6, 0, 1, 8, 10], (x) =>
          lines(Array(2).fill(fact(x + Number(r)))),
        ),
        [pair("Fact"), multiplication],
      ),
  ),
  ex(
    35,
    ["Integer powers", "Puissances entières"],
    [
      "The exponent counts copies of the base. Removing one copy divides the problem into one multiplication and a smaller power.",
      "L’exposant compte les copies de la base. En enlever une ramène le problème à une multiplication et une puissance plus petite.",
    ],
    "2³ = 2 × (2 × (2 × 1))",
    [
      "The empty product is 1. Keep x fixed while y decreases.",
      "Le produit vide vaut 1. Garde x fixe pendant que y diminue.",
    ],
    (r) =>
      solve(
        [
          `Write Puis(x,y) with a loop and Rec(x,y) with recursion. Both return ${r ? "(−x)" : "x"} raised to y. Use integer multiplication (1 ≤ x ≤ 9, 0 ≤ y ≤ 8).`,
          `Écris Puis(x,y) en boucle et Rec(x,y) récursive. Les deux renvoient ${r ? "(−x)" : "x"} puissance y. Utilise des multiplications entières (1 ≤ x ≤ 9, 0 ≤ y ≤ 8).`,
        ],
        moduleFrame(
          "x,y : entier",
          "Lire(x,y)\nÉcrire(Puis(x,y))\nÉcrire(Rec(x,y))",
        ),
        `Fonction Puis(x,y : entier) : entier
Var i,p : entier
Début
 p ← 1
 Pour i de 1 à y Faire
  p ← p*(${r ? "-" : ""}x)
 Fin Pour
 Retourner p
Fin
Fonction Rec(x,y : entier) : entier
Début
 Si y=0 Alors
  Retourner 1
 Sinon
  Retourner (${r ? "-" : ""}x)*Rec(x,y-1)
 Fin Si
Fin`,
        [
          [5, 2],
          [3, 5],
          [8, 0],
          [1, 7],
          [2, 1],
          [7, 8],
        ].map((a) => [
          lines(a),
          lines(Array(2).fill(((r ? -1 : 1) * a[0]!) ** a[1]!)),
        ]),
        [pair("Puis"), multiplication],
      ),
  ),
  ex(
    36,
    [
      "A procedure for perfect numbers",
      "Une procédure pour les nombres parfaits",
    ],
    [
      "Compare the sum of positive proper divisors with the input. Exclude the input itself. For 1 the sum is empty.",
      "Compare la somme des diviseurs positifs propres au nombre. Exclus le nombre lui-même. Pour 1 la somme est vide.",
    ],
    "6 → 1 + 2 + 3 = 6 → Vrai",
    [
      "Accumulate every divisor from 1 through n DIV 2 and display the comparison once.",
      "Cumule chaque diviseur de 1 à n DIV 2 puis affiche une seule fois la comparaison.",
    ],
    (r) =>
      solve(
        [
          `Write procedure Parfait(n) for integers 1–1000. Print ${r ? "the proper divisor sum on its own line, then " : ""}Vrai if perfect, Faux otherwise.`,
          `Écris la procédure Parfait(n) pour un entier de 1 à 1000. Affiche ${r ? "la somme des diviseurs propres sur une ligne puis " : ""}Vrai si le nombre est parfait, Faux sinon.`,
        ],
        moduleFrame("n : entier", "Lire(n)\nParfait(n)"),
        `Procédure Parfait(n : entier)
Var i,s : entier
Début
 s ← 0
 Pour i de 1 à n DIV 2 Faire
  Si n MOD i=0 Alors
   s ← s+i
  Fin Si
 Fin Pour
 ${r ? "Écrire(s)\n " : ""}Écrire(s=n)
Fin`,
        cases([10, 1, 6, 12, 28, 496], (n) => {
          const s = seq(n - 1, 1)
            .filter((x) => n % x === 0)
            .reduce((a, b) => a + b, 0);
          return (r ? s + "\n" : "") + (s === n ? "Vrai" : "Faux");
        }),
        [
          procedure,
          loop,
          feature("Check divisors", "Tester les diviseurs", "MOD"),
        ],
      ),
  ),
  ex(
    37,
    ["GCD by subtraction", "PGCD par différences"],
    [
      "A common divisor also divides the difference. Replacing only the larger operand keeps both numbers positive and preserves their common divisors.",
      "Un diviseur commun divise aussi la différence. En remplaçant seulement le plus grand opérande on garde deux nombres positifs et les mêmes diviseurs communs.",
    ],
    "(18,12) → (6,12) → (6,6)",
    [
      "Stop on equality, even if it occurs before the first subtraction.",
      "Arrête-toi à l’égalité, même avant la première soustraction.",
    ],
    (r) =>
      solve(
        [
          `Write PGCD(x,y) for positive integers ≤ 200. Subtract the smaller from the larger until equal and return ${r ? "the number of subtractions" : "their GCD"}.`,
          `Écris PGCD(x,y) pour deux entiers positifs ≤ 200. Soustrais le plus petit du plus grand jusqu’à égalité et renvoie ${r ? "le nombre de soustractions" : "leur PGCD"}.`,
        ],
        moduleFrame("x,y : entier", "Lire(x,y)\nÉcrire(PGCD(x,y))"),
        `Fonction PGCD(x,y : entier) : entier
Var k : entier
Début
 k ← 0
 Tant que x<>y Faire
  Si x>y Alors
   x ← x-y
  Sinon
   y ← y-x
  Fin Si
  k ← k+1
 Fin Tant que
 Retourner ${r ? "k" : "x"}
Fin`,
        [
          [120, 50],
          [8, 8],
          [7, 19],
          [99, 3],
          [8, 12],
        ].map((a) => {
          let x = a[0]!,
            y = a[1]!,
            k = 0;
          while (x !== y) {
            if (x > y) x -= y;
            else y -= x;
            k++;
          }
          return [lines(a), String(r ? k : x)];
        }),
        [routine, loop, difference],
      ),
  ),
  ex(
    38,
    ["Trace Quoi", "Tournage de Quoi"],
    [
      "Each recursive call receives a new pair. A returned value travels back unchanged when no operation follows the call.",
      "Chaque appel récursif reçoit un nouveau couple. Si aucune opération ne suit l’appel, le résultat remonte sans changement.",
    ],
    "(17,5) → (5,2) → (2,1) → (1,0)",
    [
      "Shift y into the first slot. The remainder becomes the second slot. Never take a remainder by zero.",
      "Place y en première position et le reste en seconde. Ne calcule jamais de reste par zéro.",
    ],
    (r) => {
      const a = r ? [99, 36] : [120, 50],
        rows: [string | Text, string | number][] = [];
      let [x, y] = a as [number, number],
        i = 1;
      while (y) {
        [x, y] = [y, x % y];
        rows.push(["x" + i, x], ["y" + i, y]);
        i++;
      }
      return fill(
        [
          "Give each subsequent pair, the returned integer and the operation (PGCD or PPCM).",
          "Donne chaque couple suivant, l’entier renvoyé et l’opération (PGCD ou PPCM).",
        ],
        `Quoi(${a.join(",")})\nSi y=0 Alors\n Retourner x\nSinon\n Retourner Quoi(y,x MOD y)\nFin Si`,
        [...rows, [["Return", "Retour"], x], ["Opération", "PGCD"]],
      );
    },
  ),
  ex(
    39,
    ["First common multiple", "Premier multiple commun"],
    [
      "List the multiples of x from x upwards. The first one divisible by y is already the smallest common multiple.",
      "Parcours les multiples de x à partir de x. Le premier divisible par y est déjà le plus petit multiple commun.",
    ],
    "4, 8, 12, 16, …\n12 MOD 6 = 0",
    [
      "Keep the step fixed. Test the first candidate before adding the next step.",
      "Garde un pas fixe. Teste le premier candidat avant d’ajouter le pas suivant.",
    ],
    (r) =>
      solve(
        [
          `Write PPCM(x,y) for integers from 1 to 60. Search successive positive multiples of x. Return ${r ? "the multiplier k for the first common multiple k×x" : "the first multiple divisible by y"}.`,
          `Écris PPCM(x,y) pour des entiers de 1 à 60. Parcours les multiples positifs de x. Renvoie ${r ? "le multiplicateur k du premier multiple commun k×x" : "le premier multiple divisible par y"}.`,
        ],
        moduleFrame("x,y : entier", "Lire(x,y)\nÉcrire(PPCM(x,y))"),
        `Fonction PPCM(x,y : entier) : entier
Var m : entier
Début
 m ← x
 Tant que m MOD y<>0 Faire
  m ← m+x
 Fin Tant que
 Retourner ${r ? "m DIV x" : "m"}
Fin`,
        [
          [5, 6],
          [7, 7],
          [3, 12],
          [15, 3],
          [14, 21],
          [11, 37],
        ].map((a) => [
          lines(a),
          String(((r ? 1 : a[0]!) * a[1]!) / gcd(a[0]!, a[1]!)),
        ]),
        [
          routine,
          loop,
          feature("Test multiples", "Tester les multiples", "MOD"),
        ],
      ),
  ),
  ex(
    40,
    ["From an interval to decomp.txt", "D’un intervalle à decomp.txt"],
    [
      "Keep one copy of each number for the label. Repeatedly divide another copy by its smallest available divisor. The same factor can appear more than once.",
      "Garde une copie de chaque nombre pour le libellé. Divise l’autre copie par le plus petit diviseur disponible. Un même facteur peut se répéter.",
    ],
    "17 18\n17=17\n18=2.3.3",
    [
      "Check the interval first. Close the file before rereading. Use a separator only between factors.",
      "Contrôle d’abord les bornes. Ferme le fichier avant la relecture. Sépare uniquement les facteurs.",
    ],
    (r) =>
      solve(
        [
          interval.task[0] +
            (r ? " Use * instead of dots." : "") +
            " Repeat the pair of inputs until valid. Tests use short intervals.",
          interval.task[1] +
            (r ? " Remplace les points par *." : "") +
            " Répète la saisie du couple jusqu’à validité. Les tests utilisent des intervalles courts.",
        ],
        interval.frame.replace("Lire(p,q)\n  ", ""),
        `Répéter
 Lire(p,q)
Jusqu'à (p>10) ET (p<q) ET (q<100000)
${r ? interval.answer.replace('+"."', '+"*"') : interval.answer}`,
        interval.tests.map(([i, o], k) => [
          (k === 1 ? "10\n11\n15\n15\n11\n100000\n" : "") + i,
          r ? o.replaceAll(".", "*") : o,
        ]),
        [textFile, loop],
      ),
  ),
];
