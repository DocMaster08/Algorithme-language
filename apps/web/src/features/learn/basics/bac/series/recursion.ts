import {
  ex,
  solve,
  moduleFrame,
  cases,
  lines,
  seq,
  same,
  loop,
  feature,
  array,
  digits,
  recurse,
  multiplication,
  input,
  type Entry,
} from "./kit.js";

export const items: Entry[] = [
  ex(
    21,
    ["Return through the stack", "Remonter la pile"],
    [
      "A call saves its own n while waiting for the smaller sum.",
      "Un appel garde son propre n en attendant la somme précédente.",
    ],
    "Som(3) → 3 + Som(2) → 3 + 2 + 1 + 0",
    [
      "Return zero immediately at n=0. Every other return combines one term with Som(n−1).",
      "Renvoie zéro dès n=0. Chaque autre retour combine un terme et Som(n−1).",
    ],
    (r) =>
      solve(
        [
          `Write recursive Som(n : entier) : entier for the sum of ${r ? "squares of " : ""}integers from 1 through n (0–40).`,
          `Écris Som(n : entier) : entier récursive pour la somme des ${r ? "carrés des " : ""}entiers de 1 à n (0 à 40).`,
        ],
        moduleFrame("n : entier", "Lire(n)\nÉcrire(Som(n))"),
        `Fonction Som(n : entier) : entier
Début
 Si n = 0 Alors
  Retourner 0
 Sinon
  Retourner ${r ? "n*n" : "n"}+Som(n-1)
 Fin Si
Fin`,
        cases([6, 0, 1, 9, 40], (n) =>
          r ? (n * (n + 1) * (2 * n + 1)) / 6 : (n * (n + 1)) / 2,
        ),
        [recurse],
      ),
  ),
  ex(
    22,
    ["Digits among letters", "Chiffres parmi les lettres"],
    [
      "A letter contributes zero but still occupies a position. The empty suffix ends recursion.",
      "Une lettre vaut zéro dans le cumul mais occupe une position. Le suffixe vide arrête la récursion.",
    ],
    "A4z1 → 0 + 4 + 0 + 1",
    [
      "Check the first character before converting its code. Call the function on the rest in both cases.",
      "Teste le premier caractère avant de convertir son code. Dans les deux cas traite ensuite le reste par récursivité.",
    ],
    (r) =>
      solve(
        [
          `Write recursive Som_Chif(ch : chaîne) : entier. Add ${r ? "the squares of " : ""}all decimal digits, skipping other characters. Up to 50 characters.`,
          `Écris Som_Chif(ch : chaîne) : entier récursive. Additionne ${r ? "les carrés des" : "les"} chiffres décimaux en ignorant les autres caractères. Au plus 50 caractères.`,
        ],
        moduleFrame("s : chaîne", "Lire(s)\nÉcrire(Som_Chif(s))"),
        `Fonction Som_Chif(ch : chaîne) : entier
Var d : entier
Début
 Si Long(ch)=0 Alors
  Retourner 0
 Sinon
  d ← 0
  Si (ch[0]>="0") ET (ch[0]<="9") Alors
   d ← Ord(ch[0])-Ord("0")
  Fin Si
  Retourner ${r ? "d*d" : "d"}+Som_Chif(Sous_chaine(ch,1,Long(ch)))
 Fin Si
Fin`,
        ["Bac2023", "abc", "A9 b0", "8", "1234"].map((s) => [
          s,
          String(
            [...s].reduce(
              (a, c) => a + (/[0-9]/.test(c) ? Number(c) ** (r ? 2 : 1) : 0),
              0,
            ),
          ),
        ]),
        [recurse],
      ),
  ),
  ex(
    23,
    ["Power in two ways", "Deux façons de calculer une puissance"],
    [
      "An exponent counts multiplications. Repeating the same step in a loop or on return gives the same power.",
      "L’exposant compte les multiplications. On retrouve la même puissance en boucle ou au retour des appels.",
    ],
    "3⁰ = 1 → 3¹ = 3 → 3² = 9",
    [
      "Initialise the product at 1. Each recursive call reduces the exponent. Both answers must agree.",
      "Initialise le produit à 1. Chaque appel diminue l’exposant. Les deux réponses doivent coïncider.",
    ],
    (r) =>
      solve(
        [
          `Write two integer functions of (x,y : entier), Iter by a loop and Puis by recursion. Both return x^${r ? "(y+1)" : "y"} for x = 1…8 and y = 0…8.`,
          `Écris deux fonctions entières de (x,y : entier), Iter par boucle et Puis par récursion. Les deux renvoient x^${r ? "(y+1)" : "y"} pour x de 1 à 8 et y de 0 à 8.`,
        ],
        moduleFrame(
          "x,y : entier",
          "Lire(x,y)\nÉcrire(Iter(x,y))\nÉcrire(Puis(x,y))",
        ),
        `Fonction Iter(x,y : entier) : entier
Var i,p : entier
Début
 p ← ${r ? "x" : "1"}
 Pour i de 1 à y Faire
  p ← p*x
 Fin Pour
 Retourner p
Fin
Fonction Puis(x,y : entier) : entier
Début
 Si y=0 Alors
  Retourner ${r ? "x" : "1"}
 Sinon
  Retourner x*Puis(x,y-1)
 Fin Si
Fin`,
        [
          [2, 5],
          [1, 3],
          [8, 0],
          [4, 3],
          [3, 6],
        ].map((a) => {
          const v = a[0]! ** (a[1]! + Number(r));
          return [lines(a), lines([v, v])];
        }),
        [
          feature(
            "Iter loops and Puis calls itself",
            "Iter boucle et Puis se rappelle",
            "loop:iter",
            "recursive:puis",
          ),
          multiplication,
        ],
      ),
  ),
  ex(
    24,
    ["Sum a prefix recursively", "Somme récursive d’un préfixe"],
    [
      "n is the occupied length. Its final index is n−1.",
      "n est la longueur utilisée. Le dernier indice vaut n−1.",
    ],
    "[3,8,1] → 1 + Som_Tab(T,2)",
    [
      "The empty prefix contributes zero. Remove one position on each call.",
      "Le préfixe vide apporte zéro. Retire une position à chaque appel.",
    ],
    (r) =>
      solve(
        [
          `Write recursive Som_Tab(T : Tab, n : entier) : entier returning the sum of ${r ? "absolute values of " : ""}the first n elements (0–20).`,
          `Écris Som_Tab(T : Tab, n : entier) : entier récursive qui additionne les ${r ? "valeurs absolues des " : ""}n premiers éléments (0 à 20).`,
        ],
        moduleFrame(
          "T : Tab\nn,i : entier",
          "Lire(n)\nPour i de 0 à n-1 Faire\n Lire(T[i])\nFin Pour\nÉcrire(Som_Tab(T,n))",
          "Tab = Tableau[0..19] de entier",
        ),
        `Fonction Som_Tab(T : Tab, n : entier) : entier
Début
 Si n=0 Alors
  Retourner 0
 Sinon
  Retourner ${r ? "Abs(T[n-1])" : "T[n-1]"}+Som_Tab(T,n-1)
 Fin Si
Fin`,
        [[12, 10, 11, 3, 4, 32], [], [-2], [2, -5, 3], seq(20)].map((a) => [
          lines([a.length, ...a]),
          String(a.reduce((s, x) => s + (r ? Math.abs(x) : x), 0)),
        ]),
        [recurse, array],
      ),
  ),
  ex(
    25,
    ["Both branches of Fibo", "Les deux branches de Fibo"],
    [
      "Two base cases stop the branches. Define their values before tracing a tree.",
      "Deux cas de base arrêtent les branches. Fixe leurs valeurs avant de tracer l’arbre.",
    ],
    "F(4) → F(3) + F(2)",
    [
      "For n ≥ 2 add both smaller terms. Use one base for rank zero and another for rank one.",
      "Pour n ≥ 2 additionne les deux termes précédents. Distingue les rangs zéro et un.",
    ],
    (r) =>
      solve(
        [
          `Write recursive Fibo(n : entier) : entier using F(0)=${r ? 2 : 0}, F(1)=1 and addition. 0 ≤ n ≤ 15.`,
          `Écris Fibo(n : entier) : entier récursive en partant de F(0)=${r ? 2 : 0}, F(1)=1 puis en additionnant les deux précédents. 0 ≤ n ≤ 15.`,
        ],
        moduleFrame("n : entier", "Lire(n)\nÉcrire(Fibo(n))"),
        `Fonction Fibo(n : entier) : entier
Début
 Si n=0 Alors
  Retourner ${r ? 2 : 0}
 Sinon Si n=1 Alors
  Retourner 1
 Sinon
  Retourner Fibo(n-1)+Fibo(n-2)
 Fin Si
Fin`,
        cases([7, 0, 1, 2, 4, 11, 15], (n) => {
          let a = r ? 2 : 0,
            b = 1;
          while (n-- > 0) [a, b] = [b, a + b];
          return a;
        }),
        [recurse],
      ),
  ),
  ex(
    26,
    ["Collapse repeated spaces", "Réduire les espaces superflus"],
    [
      "Each run of spaces becomes one, including a run at either edge. Brackets make the edges visible.",
      "Chaque suite d’espaces devient une seule espace, même aux extrémités. Les crochets rendent les bords visibles.",
    ],
    '"  a    b " → "[ a b ]"',
    [
      "Find a double space, remove one character and recurse. With no pair left, return the string unchanged.",
      "Repère une double espace, supprime un caractère et recommence par appel récursif. Sans paire, renvoie la chaîne telle quelle.",
    ],
    (r) =>
      solve(
        [
          `Write recursive Nettoyage(ch : chaîne) : chaîne. Reduce each run of ${r ? "hyphens" : "spaces"} to one. At most 50 characters. The caller adds brackets.`,
          `Écris Nettoyage(ch : chaîne) : chaîne récursive. Réduis chaque suite ${r ? "de tirets" : "d’espaces"} à un seul caractère. Au plus 50 caractères. L’appelant ajoute les crochets.`,
        ],
        moduleFrame("s : chaîne", 'Lire(s)\nÉcrire("["+Nettoyage(s)+"]")'),
        `Fonction Nettoyage(ch : chaîne) : chaîne
Var i : entier
Début
 i ← Pos("${r ? "--" : "  "}",ch)
 Si i = -1 Alors
  Retourner ch
 Sinon
  Retourner Nettoyage(Sous_chaine(ch,0,i)+Sous_chaine(ch,i+1,Long(ch)))
 Fin Si
Fin`,
        [
          "Anis  ELBAHI    is a   Python Tutor",
          "   A    B   ",
          "--B---A--",
          "a",
          "a  b--b",
          "    ",
        ].map((s) => [
          s,
          "[" + s.replace(r ? /-+/g : / +/g, r ? "-" : " ") + "]",
        ]),
        [recurse],
      ),
  ),
  ex(
    27,
    ["Palindrome by recursion", "Palindrome par récursivité"],
    [
      "Only the two ends matter at each step. A centre of length zero or one is symmetric.",
      "À chaque étape, compare les deux extrémités. Un centre vide ou de longueur un est symétrique.",
    ],
    "radar → ada → d → Vrai",
    [
      "Reject short input in the reader. For a valid word compare the ends then pass only the interior.",
      "Refuse les saisies trop courtes. Pour un mot valide compare les extrémités puis passe uniquement l’intérieur.",
    ],
    (r) =>
      solve(
        [
          `Write Mot() to read until at least 3 characters and Pal(ch : chaîne) to return a Boolean recursively. Compare ${r ? "without regard to ASCII letter case" : "case sensitively"}. Up to 50 characters.`,
          `Écris Mot() pour lire au moins 3 caractères et Pal(ch : chaîne) récursive pour renvoyer un booléen. Compare ${r ? "sans distinguer les majuscules ASCII" : "en distinguant les majuscules"}. Au plus 50 caractères.`,
        ],
        moduleFrame("s : chaîne", "s ← Mot()\nÉcrire(Pal(s))"),
        `Fonction Mot() : chaîne
Var s : chaîne
Début
 Répéter
  Lire(s)
 Jusqu'à Long(s)>=3
 Retourner s
Fin
Fonction Pal(ch : chaîne) : booléen
Var n : entier
Début
 n ← Long(ch)
 Si n<2 Alors
  Retourner Vrai
 Sinon
  Retourner (${r ? "Majus(ch[0]) = Majus(ch[n-1])" : "ch[0] = ch[n-1]"}) ET Pal(Sous_chaine(ch,1,n-1))
 Fin Si
Fin`,
        ["kayak", "x\nab\nabba", "Aba", "abc", "abca", "ReDder"].map((s) => {
          const u = s.split("\n").at(-1)!,
            x = r ? u.toUpperCase() : u;
          return [s, x === [...x].reverse().join("") ? "Vrai" : "Faux"];
        }),
        [recurse],
      ),
  ),
];
