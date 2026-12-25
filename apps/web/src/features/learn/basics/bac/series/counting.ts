import {
  ex,
  solve,
  fill,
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
  digits,
  routine,
  procedure,
  multiplication,
  type Criterion,
  type Entry,
} from "./kit.js";

const choose = (n: number, p: number) => fact(n) / fact(p) / fact(n - p);
const select = moduleFrame("n,p : entier", "Lire(n,p)\nÉcrire(Calcul(n,p))");
function divisibility(
  k: number,
  values: number[],
  method: string,
  criteria: Criterion[],
  retry: boolean,
) {
  return solve(
    [
      `Implement the Boolean function Test(x) using the rule above for ${k}. Return true for ${retry ? "nonmultiples" : "multiples"} of ${k}. Inputs are integers from ${k === 3 ? 1 : 0} to 999999.`,
      `Implémente la fonction booléenne Test(x) avec la règle de divisibilité par ${k} ci-dessus. Renvoie Vrai pour les ${retry ? "non-multiples" : "multiples"} de ${k}. Entrées entières de ${k === 3 ? 1 : 0} à 999999.`,
    ],
    moduleFrame("x : entier", "Lire(x)\nÉcrire(Test(x))"),
    `Fonction Test(x : entier) : booléen
Var d,s : entier
Début
 ${retry ? method.replace("Retourner ", "Retourner Non (") + ")" : method}
Fin`,
    cases(values, (x) => ((x % k === 0) !== retry ? "Vrai" : "Faux")),
    [routine, ...criteria],
  );
}
const units = feature(
  "Extract the units digit with MOD 10",
  "Extraire les unités avec MOD 10",
  "suffix:10",
);
export const items: Entry[] = [
  ex(
    41,
    ["Finite exponential sum", "Somme exponentielle finie"],
    [
      "The term at rank k equals the previous term times x/k. This avoids recomputing the whole power and factorial. Rank zero already contributes 1.",
      "Le terme de rang k vaut le précédent multiplié par x/k. On évite ainsi de recalculer toute la puissance et la factorielle. Le rang zéro apporte déjà 1.",
    ],
    "x = 2\nk      0    1    2     3\nxᵏ/k!  1    2    2    4/3",
    [
      "Start with term and total equal to one. Round only when displaying with Ent(value*100000+0.5).",
      "Initialise le terme et le cumul à un. Arrondis uniquement à l’affichage avec Ent(valeur*100000+0.5).",
    ],
    (r) =>
      solve(
        [
          `Write procedure Somme(x : réel, n : entier) for 0 < x ≤ 4, 1 ≤ n ≤ 10. Sum xᵏ/k! from k=0 through ${r ? "n+1" : "n"}. Print the total times 100000 rounded to the nearest integer.`,
          `Écris la procédure Somme(x : réel, n : entier) pour 0 < x ≤ 4 et 1 ≤ n ≤ 10. Cumule xᵏ/k! de k=0 à ${r ? "n+1" : "n"} inclus. Affiche le total multiplié par 100000 arrondi à l’entier.`,
        ],
        moduleFrame("x : réel\nn : entier", "Lire(x)\nLire(n)\nSomme(x,n)"),
        `Procédure Somme(x : réel, n : entier)
Var k : entier
 s,t : réel
Début
 t ← 1
 s ← 1
 Pour k de 1 à n${r ? "+1" : ""} Faire
  t ← t*x/k
  s ← s+t
 Fin Pour
 Écrire(Ent(s*100000+0.5))
Fin`,
        [
          [2, 3],
          [1, 1],
          [0.5, 5],
          [2.5, 7],
          [3, 10],
        ].map((a) => [
          lines(a),
          String(
            rounded(
              seq(a[1]! + 1 + Number(r)).reduce(
                (s, k) => s + a[0]! ** k / fact(k),
                0,
              ),
            ),
          ),
        ]),
        [procedure, loop, multiplication],
      ),
  ),
  ex(
    42,
    ["Pairs with and without order", "Couples et paires"],
    [
      "A captain and deputy have distinct roles. Two team members have interchangeable roles. Count without repeating a person.",
      "Un capitaine et un adjoint ont des rôles distincts. Deux membres d’équipe ont des rôles interchangeables. Ne choisis personne deux fois.",
    ],
    "ab ≠ ba    {a,b} = {b,a}",
    [
      "List each first choice with every remaining letter. Then merge mirror pairs.",
      "Associe à chaque premier choix toutes les lettres restantes. Regroupe ensuite les couples inversés.",
    ],
    (r) =>
      fill(
        [
          "Count ordered pairs and unordered pairs of distinct elements. How many orders belong to each unordered pair?",
          "Compte les couples ordonnés et les paires non ordonnées d’éléments distincts. Combien d’ordres correspondent à chaque paire ?",
        ],
        r ? "S = {a,b,c,d}" : "S = {a,b,c}",
        [
          [["Arrangements", "Arrangements"], r ? 12 : 6],
          [["Combinations", "Combinaisons"], r ? 6 : 3],
          [["Orders per pair", "Ordres par paire"], 2],
        ],
      ),
  ),
  ex(
    43,
    ["Ordered selections", "Arrangements"],
    [
      "Filling p distinct positions leaves one fewer choice at every step. Stop after p factors even if more objects remain.",
      "Chaque place occupée laisse un choix de moins. Arrête le produit après p facteurs même s’il reste des objets.",
    ],
    "A(5,3) = 5 × 4 × 3 = 60",
    [
      "When i starts at zero, the next factor is n−i.",
      "Si i commence à zéro, le facteur suivant vaut n−i.",
    ],
    (r) =>
      solve(
        [
          `Write integer function Calcul(n,p) with a product of p factors. Count arrangements of p from ${r ? "n+1" : "n"} objects (1 ≤ p ≤ n ≤ 10).`,
          `Écris la fonction entière Calcul(n,p) avec un produit de p facteurs. Compte les arrangements de p objets parmi ${r ? "n+1" : "n"} (1 ≤ p ≤ n ≤ 10).`,
        ],
        select,
        `Fonction Calcul(n,p : entier) : entier
Var i,a : entier
Début
 a ← 1
 Pour i de 0 à p-1 Faire
  a ← a*(n${r ? "+1" : ""}-i)
 Fin Pour
 Retourner a
Fin`,
        [
          [5, 3],
          [1, 1],
          [7, 1],
          [8, 8],
          [10, 4],
        ].map((a) => {
          const n = a[0]! + Number(r);
          return [lines(a), String(fact(n) / fact(n - a[1]!))];
        }),
        [routine, multiplication, loop],
      ),
  ),
  ex(
    44,
    ["Choose a team", "Choisir une équipe"],
    [
      "Dividing the arrangement by p! removes duplicate orders. Choosing a team or its complement gives the same count.",
      "Diviser l’arrangement par p! élimine les ordres en double. Choisir une équipe ou son complément donne le même nombre de possibilités.",
    ],
    "C(4,1) = C(4,3) = 4",
    [
      "Start at C(n,0) = 1. Multiply by n−i+1 before the exact division by i.",
      "Pars de C(n,0) = 1. Multiplie par n−i+1 avant la division exacte par i.",
    ],
    (r) =>
      solve(
        [
          `Write integer function Calcul(n,p) to return C(${r ? "n+1" : "n"},p), choosing p without order (0 ≤ p ≤ n ≤ 12).`,
          `Écris la fonction entière Calcul(n,p) qui renvoie C(${r ? "n+1" : "n"},p), choix de p éléments sans ordre (0 ≤ p ≤ n ≤ 12).`,
        ],
        select,
        `Fonction Calcul(n,p : entier) : entier
Var c,i : entier
Début
 c ← 1
 Pour i de 1 à p Faire
  c ← c*(n+${r ? 2 : 1}-i) DIV i
 Fin Pour
 Retourner c
Fin`,
        [
          [5, 2],
          [5, 3],
          [5, 0],
          [5, 4],
          [5, 5],
          [0, 0],
          [12, 7],
        ].map((a) => [lines(a), String(choose(a[0]! + Number(r), a[1]!))]),
        [routine, loop],
      ),
  ),
  ex(
    45,
    ["Verify the binomial expansion", "Vérifier la formule du binôme"],
    [
      "In term k, the exponent of a falls while the exponent of b rises. Use the Pascal coefficients C(n,k) and compare the sum with the direct power.",
      "Au terme k, l’exposant de a diminue quand celui de b augmente. Utilise les coefficients de Pascal C(n,k) et compare la somme à la puissance directe.",
    ],
    "(a+b)² = 1·a² + 2·ab + 1·b²",
    [
      "Update the coefficient only after using it. Compare real numbers with an absolute tolerance of 0.00001.",
      "Actualise le coefficient après son utilisation. Compare les réels avec une tolérance absolue de 0,00001.",
    ],
    (r) =>
      solve(
        [
          `Read real a,b (whole or half units, 1–5) and integer n (1–7). For k=0…n print each term C(n,k)·a^(n−k)·(${r ? "−b" : "b"})^k, then the sum, then whether it agrees with (a${r ? "−" : "+"}b)^n within 0.00001. One value per line.`,
          `Lis deux réels a,b (entiers ou demi-unités de 1 à 5) et n entier (1 à 7). Pour k=0…n affiche chaque terme C(n,k)·a^(n−k)·(${r ? "−b" : "b"})^k, puis la somme, puis le booléen d’égalité avec (a${r ? "−" : "+"}b)^n à 0,00001 près. Une valeur par ligne.`,
        ],
        main("a,b,s,t : réel\nn,k,c : entier"),
        `Lire(a,b)
Lire(n)
c ← 1
s ← 0
Pour k de 0 à n Faire
 t ← c*a^(n-k)*(${r ? "-" : ""}b)^k
 Écrire(t)
 s ← s+t
 c ← c*(n-k) DIV (k+1)
Fin Pour
Écrire(s)
Écrire(Abs(s-(a${r ? "-" : "+"}b)^n)<=0.00001)`,
        [
          [2, 3, 2],
          [4, 2, 3],
          [1, 4, 3],
          [1.5, 2, 4],
          [3, 3, 1],
          [2, 1, 7],
        ].map((data) => {
          const a = data[0]!,
            b = data[1]! * (r ? -1 : 1),
            n = data[2]!;
          return [
            lines(data),
            lines([
              ...seq(n + 1).map((k) => choose(n, k) * a ** (n - k) * b ** k),
              (a + b) ** n,
              "Vrai",
            ]),
          ];
        }),
        [loop, multiplication],
      ),
  ),
  ex(
    46,
    ["Divisibility by three", "Divisibilité par trois"],
    [
      "Ten leaves remainder one on division by three. Each decimal place therefore contributes just its digit to the remainder.",
      "Dix laisse un reste de un dans la division par trois. Chaque position décimale apporte donc seulement son chiffre au reste.",
    ],
    "321 → 1 + 2 + 3 = 6 → Vrai",
    [
      "Accumulate the units digit before removing it with DIV 10. Test the sum.",
      "Cumule les unités avant de les enlever avec DIV 10. Teste la somme.",
    ],
    (r) =>
      divisibility(
        3,
        [321, 1, 3, 10, 102, 125, 999999],
        `s ← 0
 Tant que x>0 Faire
  s ← s+x MOD 10
  x ← x DIV 10
 Fin Tant que
 Retourner s MOD 3=0`,
        [digits, units, loop],
        r,
      ),
  ),
  ex(
    47,
    ["The last two digits", "Les deux derniers chiffres"],
    [
      "Each complete hundred is divisible by four. Only the last two digits matter, even when one of them is zero.",
      "Chaque centaine complète est divisible par quatre. Seuls les deux derniers chiffres comptent, même si l’un vaut zéro.",
    ],
    "308 → 08 → 8 MOD 4 = 0",
    [
      "Use MOD 100 to isolate the suffix before checking it.",
      "Isole la fin avec MOD 100 avant de la tester.",
    ],
    (r) =>
      divisibility(
        4,
        [1204, 12351, 0, 4, 108, 300, 102, 21],
        `d ← x MOD 100
 Retourner d MOD 4=0`,
        [feature("Use MOD 100", "Utiliser MOD 100", "suffix:100")],
        r,
      ),
  ),
  ex(
    48,
    ["The units digit", "Chiffre des unités"],
    [
      "Each ten is a multiple of five. The valid endings are zero and five.",
      "Chaque dizaine est un multiple de cinq. Les fins valides sont zéro et cinq.",
    ],
    "230 → 0    235 → 5    239 → 9",
    [
      "Extract the last digit with MOD 10. Join the two equality tests with OU.",
      "Extrais le dernier chiffre avec MOD 10. Relie les deux égalités avec OU.",
    ],
    (r) =>
      divisibility(
        5,
        [504, 1235, 0, 5, 50, 11, 75, 24],
        `d ← x MOD 10
 Retourner (d=0) OU (d=5)`,
        [units],
        r,
      ),
  ),
  ex(
    49,
    ["Reduce by double the last digit", "Soustraire le double des unités"],
    [
      "For division by seven replace 10a+b by |a−2b|. This preserves divisibility. Below 14 only 0 and 7 work.",
      "Pour le test par sept remplace 10a+b par |a−2b|. La divisibilité est conservée. Sous 14 seuls 0 et 7 conviennent.",
    ],
    "203 → |20−6| → 14 → |1−8| → 7",
    [
      "Repeat while x ≥ 14. Use Abs even for the final step.",
      "Répète tant que x ≥ 14. Utilise Abs même à la dernière étape.",
    ],
    (r) =>
      divisibility(
        7,
        [17381, 0, 7, 13, 14, 15, 19, 21, 44, 999999, 84931],
        `Tant que x>=14 Faire
  x ← Abs(x DIV 10-2*(x MOD 10))
 Fin Tant que
 Retourner (x=0) OU (x=7)`,
        [
          units,
          loop,
          digits,
          feature(
            "Subtract twice the digit",
            "Soustraire le double du chiffre",
            "MINUS",
          ),
        ],
        r,
      ),
  ),
];
