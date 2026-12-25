import {
  ex,
  solve,
  main,
  moduleFrame,
  cases,
  lines,
  seq,
  rounded,
  fact,
  same,
  loop,
  feature,
  matrix,
  digits,
  routine,
  branch,
  type Entry,
} from "./kit.js";

export const items: Entry[] = [
  ex(
    28,
    ["A running matrix total", "Somme cumulée d’une matrice"],
    [
      "A recurrence's order counts the previous results needed for one update. Rows and columns locate the cell, they do not count as earlier results.",
      "L’ordre compte les résultats précédents nécessaires à une mise à jour. La ligne et la colonne repèrent la case, elles ne comptent pas comme résultats.",
    ],
    "[2, −1]    0 → 2 → 1\n[3,  4]    1 → 4 → 8",
    [
      "Start with zero outside both loops. Carry the same total across row boundaries.",
      "Initialise à zéro avant les deux boucles. Garde le cumul au changement de ligne.",
    ],
    (r) =>
      solve(
        [
          `Write Somme(M : Mat, L,C : entier) to return the sum of the ${r ? "squares of the " : ""}entries. Also write Ordre() returning the recurrence order. Each dimension is 1–6.`,
          `Écris Somme(M : Mat, L,C : entier) qui renvoie la somme des ${r ? "carrés des " : ""}éléments. Écris aussi Ordre() qui renvoie l’ordre de récurrence. Dimensions de 1 à 6.`,
        ],
        moduleFrame(
          "M : Mat\nL,C,i,j : entier",
          `Lire(L,C)
Pour i de 0 à L-1 Faire
 Pour j de 0 à C-1 Faire
  Lire(M[i,j])
 Fin Pour
Fin Pour
Écrire(Somme(M,L,C))
Écrire(Ordre())`,
          "Mat = Tableau[0..5,0..5] de entier",
        ),
        `Fonction Somme(M : Mat, L,C : entier) : entier
Var i,j,s : entier
Début
 s ← 0
 Pour i de 0 à L-1 Faire
  Pour j de 0 à C-1 Faire
   s ← s + M[i,j]${r ? "*M[i,j]" : ""}
  Fin Pour
 Fin Pour
 Retourner s
Fin
Fonction Ordre() : entier
Début
 Retourner 1
Fin`,
        [
          [2, 2, 2, -1, 3, 4],
          [1, 1, -5],
          [3, 1, 7, 0, 8],
          [2, 3, 1, 2, 3, -4, 1, 4],
        ].map((a) => [
          lines(a),
          lines([a.slice(2).reduce((s, x) => s + (r ? x * x : x), 0), 1]),
        ]),
        [matrix, routine, loop],
      ),
  ),
  ex(
    29,
    ["Thue–Morse words", "Mots de Thue-Morse"],
    [
      "Each digit becomes a pair. Build a new word from left to right so that newly written digits wait for the next generation.",
      "Chaque chiffre devient une paire. Construis un nouveau mot de gauche à droite pour ne transformer les nouveaux chiffres qu’au tour suivant.",
    ],
    "0 → 01 → 0110 → 01101001",
    [
      "Output the seed as term zero. U₄ has 16 digits. Count how many prior words you read to produce it.",
      "Affiche la graine au rang zéro. U₄ a 16 chiffres. Compte les mots antérieurs lus pour le construire.",
    ],
    (r) => {
      const a = r ? "10" : "01",
        b = r ? "01" : "10";
      return solve(
        [
          `Read a seed string (0 or 1), then N (3–8), repeating each invalid read. Print N words starting with the seed, one per line (0 → ${a}, 1 → ${b}). Finally print the order of recurrence.`,
          `Lis la graine (chaîne 0 ou 1), puis N (3 à 8), en répétant chaque saisie incorrecte. Affiche N mots dès la graine, un par ligne (0 → ${a}, 1 → ${b}). Termine par l’ordre de récurrence.`,
        ],
        main("u,v : chaîne\nn,i,j : entier"),
        `Répéter
 Lire(u)
Jusqu'à (u="0") OU (u="1")
Répéter
 Lire(n)
Jusqu'à (n>=3) ET (n<=8)
Pour i de 1 à n Faire
 Écrire(u)
 v ← ""
 Pour j de 0 à Long(u)-1 Faire
  Si u[j]="0" Alors
   v ← v+"${a}"
  Sinon
   v ← v+"${b}"
  Fin Si
 Fin Pour
 u ← v
Fin Pour
Écrire(1)`,
        ["0\n5", "1\n3", "2\n0\n2\n9\n6", "1\n8"].map((data) => {
          let [u, n] = data === "2\n0\n2\n9\n6" ? ["0", "6"] : data.split("\n"),
            words = [u!];
          while (words.length < Number(n))
            words.push(
              words.at(-1)!.replace(/[01]/g, (c) => (c === "0" ? a : b)),
            );
          return [data, lines([...words, 1])];
        }),
        [loop, branch],
      );
    },
  ),
  ex(
    30,
    ["Pascal’s triangle", "Triangle de Pascal"],
    [
      "Both edges are 1. Each interior cell adds its two parents. Row 0 is the first row, so six rows include the coefficients for power five.",
      "Les bords valent 1. Chaque case intérieure additionne ses deux parents. La première ligne a l’indice 0, il faut donc six lignes pour la puissance cinq.",
    ],
    "  1  2  1\n  ↙↘ ↙↘ ↙↘\n1  3  3  1",
    [
      "Handle j = 0 and j = i before indexing the previous row. Separate coefficients using ConvCh and one space.",
      "Traite j = 0 et j = i avant de lire la ligne précédente. Utilise ConvCh et une espace entre coefficients.",
    ],
    (r) =>
      solve(
        [
          `Read N until 3 ≤ N < 20. Build N rows in M and print one row per line, single spaces, ${r ? "last row first" : "starting at row zero"}.`,
          `Lis N jusqu’à 3 ≤ N < 20. Construis N lignes dans M puis affiche une ligne par rang avec une espace entre valeurs, ${r ? "du dernier rang au premier" : "à partir du rang zéro"}.`,
        ],
        main(
          "M : Tableau[0..18,0..18] de entier\nn,i,j,k : entier\ns : chaîne",
        ),
        `Répéter
 Lire(n)
Jusqu'à (n>=3) ET (n<20)
Pour i de 0 à n-1 Faire
 Pour j de 0 à i Faire
  Si (j=0) OU (j=i) Alors
   M[i,j] ← 1
  Sinon
   M[i,j] ← M[i-1,j-1]+M[i-1,j]
  Fin Si
 Fin Pour
Fin Pour
Pour k de 0 à n-1 Faire
 i ← ${r ? "n-1-k" : "k"}
 s ← "1"
 Pour j de 1 à i Faire
  s ← s+" "+ConvCh(M[i,j])
 Fin Pour
 Écrire(s)
Fin Pour`,
        [3, 5, 6, 19].map((n) => {
          const rows = seq(n).map((i) =>
            seq(i + 1)
              .map((j) => fact(i) / (fact(j) * fact(i - j)))
              .join(" "),
          );
          return [
            n === 5 ? "2\n20\n5" : String(n),
            lines(r ? rows.reverse() : rows),
          ];
        }),
        [matrix, loop],
      ),
  ),
  ex(
    31,
    ["Two Fibonacci functions", "Deux fonctions de Fibonacci"],
    [
      "An iterative window carries two consecutive terms. A recursive call instead requests each predecessor until it reaches a seed.",
      "Une fenêtre itérative garde deux termes consécutifs. Un appel récursif demande chaque prédécesseur jusqu’à une valeur initiale.",
    ],
    "U₁   U₂   U₃   U₄\n 1    1    2    3\n      └────┘ →  3",
    [
      "Save the sum before shifting either value. The number of predecessors also gives the order.",
      "Garde la somme avant de décaler les deux valeurs. Le nombre de prédécesseurs donne aussi l’ordre.",
    ],
    (r) => {
      const b = r ? 3 : 1,
        f = [0, 1, b];
      for (let i = 3; i <= 13; i++) f.push(f[i - 1]! + f[i - 2]!);
      return solve(
        [
          `For U₁ = 1, U₂ = ${b}, write integer functions Iter(n) with a loop and Fibo(n) recursively (1–13). Add Ordre() for the recurrence order. The driver displays the order, first seven terms and both results.`,
          `Pour U₁ = 1, U₂ = ${b}, écris les fonctions entières Iter(n) en boucle et Fibo(n) par récursivité (1 à 13). Ajoute Ordre() pour l’ordre. Le programme affiche l’ordre, les sept premiers termes et les deux résultats.`,
        ],
        moduleFrame(
          "i,n : entier",
          "Lire(n)\nÉcrire(Ordre())\nPour i de 1 à 7 Faire\n Écrire(Iter(i))\nFin Pour\nÉcrire(Iter(n))\nÉcrire(Fibo(n))",
        ),
        `Fonction Iter(n : entier) : entier
Var a,b,c,i : entier
Début
 a ← 1
 b ← ${b}
 Pour i de 2 à n Faire
  c ← a+b
  a ← b
  b ← c
 Fin Pour
 Retourner a
Fin
Fonction Fibo(n : entier) : entier
Début
 Si n=1 Alors
  Retourner 1
 Sinon
  Si n=2 Alors
   Retourner ${b}
  Sinon
   Retourner Fibo(n-1)+Fibo(n-2)
  Fin Si
 Fin Si
Fin
Fonction Ordre() : entier
Début
 Retourner 2
Fin`,
        cases([1, 2, 7, 10, 13], (n) =>
          lines([2, ...f.slice(1, 8), f[n]!, f[n]!]),
        ),
        [
          feature(
            "Iter loops and Fibo calls itself",
            "Iter boucle et Fibo se rappelle",
            "loop:iter",
            "recursive:fibo",
          ),
        ],
      );
    },
  ),
  ex(
    32,
    ["The golden ratio and its rank", "Nombre d’or et rang"],
    [
      "Vₙ = Uₙ / Uₙ₋₁ for Fibonacci terms. V₁ and V₂ both equal 1 by convention. Start comparing at n = 3 to avoid false convergence.",
      "Pour les termes de Fibonacci, Vₙ = Uₙ / Uₙ₋₁. Par convention V₁ et V₂ valent 1. Commence la comparaison à n = 3 pour éviter un arrêt prématuré.",
    ],
    "n    2    3    4    5\nU    1    2    3    5\nV    1    2    1.5  5/3",
    [
      "Keep full precision up to the stop. Ent(100000*v+0.5) rounds the positive value for output.",
      "Garde la précision jusqu’à l’arrêt. Ent(100000*v+0.5) arrondit la valeur positive à afficher.",
    ],
    (r) =>
      solve(
        [
          `Read ε (0.00001–0.1). Stop at the first |Vₙ − Vₙ₋₁| ≤ ε. Print ${r ? "n then Vₙ" : "Vₙ then n"}, one per line, scaling the ratio by 100000 and rounding to an integer.`,
          `Lis ε (0,00001 à 0,1). Arrête-toi dès que |Vₙ − Vₙ₋₁| ≤ ε. Affiche ${r ? "n puis Vₙ" : "Vₙ puis n"}, un par ligne, en multipliant le rapport par 100000 puis en l’arrondissant à l’entier.`,
        ],
        main("a,b,c,n : entier\ne,v,p : réel"),
        `Lire(e)
a ← 1
b ← 1
n ← 2
v ← 1
Répéter
 p ← v
 c ← a+b
 a ← b
 b ← c
 v ← b/a
 n ← n+1
Jusqu'à Abs(v-p)<=e
Écrire(${r ? "n" : "Ent(v*100000+0.5)"})
Écrire(${r ? "Ent(v*100000+0.5)" : "n"})`,
        cases([0.0001, 0.1, 0.001, 0.00001], (e) => {
          let a = 1,
            b = 1,
            n = 2,
            v = 1;
          while (true) {
            [a, b] = [b, a + b];
            n++;
            if (Math.abs(b / a - v) <= e)
              return lines(r ? [n, rounded(b / a)] : [rounded(b / a), n]);
            v = b / a;
          }
        }),
        [loop],
      ),
  ),
];
