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
  same,
  loop,
  feature,
  procedure,
  multiplication,
  branch,
  some,
  type Text,
  type Entry,
} from "./kit.js";

import { functions, iterate, euler } from "../numerics.js";
const absChange = feature(
  "Use an absolute change",
  "Utiliser la variation absolue",
  "abs",
);
const display = [
  " Round each estimate after multiplying by 100000. Print one value per line.",
  " Multiplie chaque estimation par 100000 puis arrondis à l’entier. Affiche une valeur par ligne.",
];
function estimates(en: string, fr: string): Text {
  return [en + display[0], fr + display[1]];
}
function exponential(x: number, e: number) {
  let k = 0,
    s = 1,
    d = 1;
  do {
    d *= x / ++k;
    s += d;
  } while (d > e);
  return lines([rounded(s), k]);
}
function area(trap: boolean, r: boolean) {
  const rule = trap
    ? [
        "the average of the endpoint heights",
        "la moyenne des hauteurs aux deux bords",
      ]
    : ["the left height", "la hauteur à gauche"];
  return solve(
    estimates(
      `Read real a,b (0 ≤ a < b ≤ 5) and integer n (1–500). Estimate the integral of 1/(1+x²) using ${r ? "2n" : "n"} equal strips with ${rule[0]}.`,
      `Lis deux réels a,b (0 ≤ a < b ≤ 5) et n entier (1 à 500). Estime l’intégrale de 1/(1+x²) avec ${r ? "2n" : "n"} bandes égales et ${rule[1]}.`,
    ),
    main("a,b,h,x,y,s : réel\ni,n : entier"),
    `Lire(a,b)
Lire(n)
${r ? "n ← 2*n\n" : ""}h ← (b-a)/n
s ← 0
Pour i de 0 à n-1 Faire
 x ← a+i*h
 ${trap ? "y ← x+h\n s ← s+h*(1/(1+x*x)+1/(1+y*y))/2" : "s ← s+h/(1+x*x)"}
Fin Pour
Écrire(Arrondi(100000*s))`,
    [
      [0, 2, 4],
      [0, 2, 500],
      [1, 3, 1],
      [0.5, 2, 7],
      [2, 4, 20],
    ].map((data) => {
      const a = data[0]!,
        n = data[2]! * (r ? 2 : 1),
        h = (data[1]! - a) / n,
        f = (i: number) => functions.area(a + i * h);
      return [
        lines(data),
        String(
          rounded(
            h *
              seq(n).reduce(
                (s, i) => s + (trap ? (f(i) + f(i + 1)) / 2 : f(i)),
                0,
              ),
          ),
        ),
      ];
    }),
    [loop, multiplication],
  );
}
export const items: Entry[] = [
  ex(
    57,
    ["Where the curve meets y = x", "Intersection avec y = x"],
    [
      "A fixed point satisfies f(x)=x. Here f(x)−x=(x−2)². A tiny step does not imply the same accuracy in x. Locate the contact on the graph before iterating.",
      "Un point fixe vérifie f(x)=x. Ici f(x)−x=(x−2)². Un petit pas ne garantit pas la même précision sur x. Repère le contact sur le graphique avant d’itérer.",
    ],
    { kind: "plot", chart: { curve: "quadratic", x: 1.5 } },
    [
      "Keep the previous x. Count every update including the one that satisfies the tolerance.",
      "Conserve le x précédent. Compte chaque mise à jour y compris celle qui atteint le seuil.",
    ],
    (r) => {
      const e = r ? 0.0001 : 0.00001;
      return solve(
        estimates(
          `Read x (1 ≤ x < 2). Iterate x ← x²−3x+4 until |new−old| ≤ ${e}. Print the new x then the update count.`,
          `Lis x (1 ≤ x < 2). Répète x ← x²−3x+4 jusqu’à |nouveau−ancien| ≤ ${e}. Affiche le nouveau x puis le nombre de mises à jour.`,
        ),
        main("x,p : réel\nk : entier"),
        `Lire(x)
k ← 0
Répéter
 p ← x
 x ← p*p-3*p+4
 k ← k+1
Jusqu'à Abs(x-p)<=${e}
Écrire(Arrondi(100000*x))
Écrire(k)`,
        cases([1.5, 1, 1.2, 1.98, 1.999], (x) => {
          const v = iterate(functions.quadratic, x, e);
          return lines([rounded(v.value), v.i]);
        }),
        [loop, absChange],
      );
    },
  ),
  ex(
    58,
    ["Two trigonometric fixed points", "Deux points fixes trigonométriques"],
    [
      "Read each crossing with y=x. Both iterations alternate around the crossing. Measure absolute changes in radians and restart from the original seed for the second curve.",
      "Repère chaque intersection avec y=x. Les deux suites oscillent autour de l’intersection. Mesure les écarts absolus en radians et repars de la graine pour la seconde courbe.",
    ],
    { kind: "plot", chart: { curve: "sine" } },
    [
      "Start the counter at zero inside the procedure. Store the previous value before choosing the formula.",
      "Initialise le compteur à zéro dans la procédure. Garde la valeur précédente avant de choisir la formule.",
    ],
    (r) => {
      const e = r ? 0.0001 : 0.00001;
      return solve(
        estimates(
          `Write Point(x : réel, choix : entier), a procedure for 1−Sin(x) when choix=1 and Cos(x) otherwise. From x in [0,1], stop at |new−old| ≤ ${e}. For each call print the estimate then the number of updates.`,
          `Écris la procédure Point(x : réel, choix : entier) pour 1−Sin(x) si choix=1 et Cos(x) sinon. À partir de x dans [0,1], arrête dès que |nouveau−ancien| ≤ ${e}. À chaque appel affiche l’estimation puis le nombre de mises à jour.`,
        ),
        moduleFrame("x : réel", "Lire(x)\nPoint(x,1)\nPoint(x,2)"),
        `Procédure Point(x : réel, choix : entier)
Var k : entier
 p : réel
Début
 k ← 0
 Répéter
  p ← x
  Si choix=1 Alors
   x ← 1-Sin(p)
  Sinon
   x ← Cos(p)
  Fin Si
  k ← k+1
 Jusqu'à Abs(x-p)<=${e}
 Écrire(Arrondi(100000*x))
 Écrire(k)
Fin`,
        cases([0, 0.5, 1, 0.7], (x) =>
          lines(
            [functions.sine, functions.cosine].flatMap((f) => {
              const v = iterate(f, x, e);
              return [rounded(v.value), v.i];
            }),
          ),
        ),
        [
          procedure,
          loop,
          absChange,
          feature(
            "Use both functions",
            "Utiliser les deux fonctions",
            "sin",
            "cos",
          ),
        ],
      );
    },
  ),
  ex(
    59,
    ["Exact or rounded?", "Exact ou arrondi ?"],
    [
      "π is the exact ratio of a circle’s circumference to its diameter. Its decimal expansion never terminates or repeats periodically. A rounded decimal retains a chosen number of places.",
      "π est le rapport exact de la circonférence au diamètre. Son écriture décimale est infinie et non périodique. Un arrondi conserve un nombre choisi de décimales.",
    ],
    "√2 = 1.414213…\n√2 ≈ 1.41",
    [
      "Inspect the first omitted digit to round. The symbol ≈ signals an approximation.",
      "Observe le premier chiffre supprimé pour arrondir. Le symbole ≈ signale une approximation.",
    ],
    (r) =>
      fill(
        [
          `For π and ${r ? "3.142" : "3.14"}, choose = or ≈. Is the decimal expansion of π finite or infinite (F or I)? Give the ratio using C and D, and round π to ${r ? 5 : 4} decimal places.`,
          `Pour π et ${r ? "3,142" : "3,14"}, choisis = ou ≈. Le développement décimal de π est-il fini ou infini (F ou I) ? Donne le rapport avec C et D puis arrondis π à ${r ? 5 : 4} décimales.`,
        ],
        "π = 3.1415926535…",
        [
          [["Relation (= / ≈)", "Relation (= / ≈)"], "≈"],
          [["Expansion (F / I)", "Développement (F / I)"], "I"],
          [["Exact (C, D)", "Exact (C, D)"], "C/D"],
          [["Rounded", "Arrondi"], r ? 3.14159 : 3.1416],
        ],
      ),
  ),
  ex(
    60,
    ["Approximate e", "Approcher e"],
    [
      "The successive sums of 1/k! approach e. Starting at k=0 includes 1. Each new term divides its predecessor by the new rank.",
      "Les sommes successives des 1/k! tendent vers e. Partir de k=0 inclut 1. Chaque nouveau terme divise le précédent par le nouveau rang.",
    ],
    "1 → 2 → 2.5 → 2.666667…",
    [
      "Include the first term small enough to meet the tolerance. Count its rank from zero.",
      "Inclus le premier terme assez petit pour respecter le seuil. Compte son rang à partir de zéro.",
    ],
    (r) =>
      solve(
        estimates(
          `Write procedure Neper(eps : réel). Sum 1/k! from zero until the change in successive sums is ≤ ${r ? "eps/10" : "eps"} (0.00001 ≤ eps ≤ 0.01). Print the sum then the last rank.`,
          `Écris la procédure Neper(eps : réel). Cumule les 1/k! depuis zéro jusqu’à un écart entre sommes ≤ ${r ? "eps/10" : "eps"} (0,00001 ≤ eps ≤ 0,01). Affiche la somme puis le dernier rang.`,
        ),
        moduleFrame("eps : réel", "Lire(eps)\nNeper(eps)"),
        `Procédure Neper(eps : réel)
Var t,s : réel
 k : entier
Début
 t ← 1
 s ← 1
 k ← 0
 Répéter
  k ← k+1
  t ← t/k
  s ← s+t
 Jusqu'à t<=eps${r ? "/10" : ""}
 Écrire(Arrondi(100000*s))
 Écrire(k)
Fin`,
        cases([0.0001, 0.01, 0.001, 0.00001], (e) =>
          exponential(1, r ? e / 10 : e),
        ),
        [procedure, loop],
      ),
  ),
  ex(
    61,
    ["Euler’s estimate of π", "Approximation de π par Euler"],
    [
      "Add 1/k², then take √(6 × sum). Compare successive square roots for the stopping test. The change measures stability, not the remaining error in π.",
      "Cumule les 1/k² puis prends √(6 × somme). Compare deux racines successives pour l’arrêt. La variation mesure la stabilité du calcul sans garantir l’erreur sur π.",
    ],
    "n=1 → √6\nn=2 → √(6 × 1.25)",
    [
      "Keep a single running sum. Use RacineCarré and compare before rounding. Record the requested rank even if it is reached first.",
      "Garde un seul cumul. Utilise RacineCarré et compare avant l’arrondi. Garde le résultat du rang demandé même s’il vient en premier.",
    ],
    (r) => {
      const eps = r ? 0.000001 : 0.0000001;
      let k = 1,
        s = 1,
        v = Math.sqrt(6),
        p;
      do {
        p = v;
        k++;
        s += 1 / (k * k);
        v = Math.sqrt(6 * s);
      } while (Math.abs(v - p) > eps);
      return solve(
        estimates(
          `Read n (2–950). Print the Euler estimate at n, then the estimate at the first rank k ≥ 2 with absolute change ≤ ${eps.toFixed(7)}, then k.`,
          `Lis n (2 à 950). Affiche l’estimation d’Euler au rang n, puis celle du premier rang k ≥ 2 de variation absolue ≤ ${eps.toFixed(7)}, puis k.`,
        ),
        main("n,k : entier\ns,p,v,a : réel"),
        `Lire(n)
k ← 1
s ← 1
v ← RacineCarré(6)
Répéter
 p ← v
 k ← k+1
 s ← s+1/(k*k)
 v ← RacineCarré(6*s)
 Si k=n Alors
  a ← v
 Fin Si
Jusqu'à Abs(v-p)<=${eps.toFixed(7)}
Écrire(Arrondi(100000*a))
Écrire(Arrondi(100000*v))
Écrire(k)`,
        cases([2, 10, 100, 698, 699, 700, 948, 949, 950], (n) =>
          lines([rounded(euler(n)), rounded(v), k]),
        ),
        [loop, absChange],
      );
    },
  ),
  ex(
    62,
    ["Stop the exponential series", "Arrêter la série exponentielle"],
    [
      "The partial sum changes by the term just added. Two successive terms can be equal early on, so comparing their difference can stop the series far too soon.",
      "La somme partielle varie du terme ajouté. Deux termes consécutifs peuvent être égaux au début. Comparer leur différence peut donc arrêter la série beaucoup trop tôt.",
    ],
    "x=2 → 1 + 2 + 2 + 4/3 + …",
    [
      "Update t with t*x/k, then add it to the total. Compare |t| to the threshold.",
      "Actualise t par t*x/k puis ajoute-le au total. Compare |t| au seuil.",
    ],
    (r) =>
      solve(
        estimates(
          `Write procedure Expo(x : entier, eps : réel) for x from 1 to 5 and 0.00001 ≤ eps ≤ 0.01. Start at rank zero. Add xᵏ/k! until the sum changes by at most ${r ? "eps/2" : "eps"}. Print the last sum and rank.`,
          `Écris la procédure Expo(x : entier, eps : réel) pour x de 1 à 5 et 0,00001 ≤ eps ≤ 0,01. Pars du rang zéro. Ajoute xᵏ/k! jusqu’à une variation du cumul au plus égale à ${r ? "eps/2" : "eps"}. Affiche la dernière somme puis son rang.`,
        ),
        moduleFrame(
          "x : entier\neps : réel",
          "Lire(x)\nLire(eps)\nExpo(x,eps)",
        ),
        `Procédure Expo(x : entier, eps : réel)
Var t,s : réel
 k : entier
Début
 t ← 1
 s ← 1
 k ← 0
 Répéter
  k ← k+1
  t ← t*x/k
  s ← s+t
 Jusqu'à Abs(t)<=eps${r ? "/2" : ""}
 Écrire(Arrondi(100000*s))
 Écrire(k)
Fin`,
        [
          [2, 0.001],
          [1, 0.01],
          [4, 0.00001],
          [5, 0.0001],
          [3, 0.01],
        ].map((a) => [lines(a), exponential(a[0]!, a[1]! / (r ? 2 : 1))]),
        [loop, procedure, multiplication],
      ),
  ),
  ex(
    63,
    ["Left rectangles", "Rectangles à gauche"],
    [
      "With width h=(b−a)/n the first rectangle starts at a and the last at b−h. On this decreasing curve the left heights overestimate the area. The area on [0,2] is about 1.10715.",
      "Pour h=(b−a)/n le premier rectangle commence en a et le dernier en b−h. Ici la fonction décroît, les hauteurs à gauche surestiment l’aire. Sur [0,2] l’aire vaut environ 1,10715.",
    ],
    { kind: "plot", chart: { curve: "area", strips: 4 } },
    [
      "Use x=a+i*h for i from 0 through n−1. Multiply each height by the width.",
      "Utilise x=a+i*h pour i de 0 à n−1. Multiplie chaque hauteur par la largeur.",
    ],
    (r) => area(false, r),
  ),
  ex(
    64,
    ["Trapezoidal rule", "Méthode des trapèzes"],
    [
      "A trapezoid connects the heights at both ends of a strip. Its area equals their average times its width. Adjacent strips share one endpoint.",
      "Un trapèze relie les hauteurs aux deux extrémités d’une bande. Son aire est leur moyenne multipliée par sa largeur. Deux bandes voisines partagent une extrémité.",
    ],
    { kind: "plot", chart: { curve: "area", strips: 4, trapezoids: true } },
    [
      "Use x=a+i*h and y=x+h with h=(b−a)/n. The final y must be b.",
      "Utilise x=a+i*h et y=x+h avec h=(b−a)/n. Le dernier y doit être b.",
    ],
    (r) => area(true, r),
  ),
  ex(
    65,
    ["The metal plate", "La plaque métallique"],
    [
      "For a width L, a rectangle of sides x and y=L−2x sits between two equilateral triangles of side x. Their combined area is √3·x²/2. Maximize the total on the centimetre grid.",
      "Pour une largeur L, un rectangle de côtés x et y=L−2x est placé entre deux triangles équilatéraux de côté x. Leur aire cumulée vaut √3·x²/2. Maximise l’aire totale au centimètre près.",
    ],
    { kind: "picture", name: "plate" },
    [
      "Scan integer centimetres with 2x<L. Keep both the largest area and the x that produced it. Compare areas before rounding.",
      "Parcours les centimètres entiers avec 2x<L. Garde la meilleure aire et le x associé. Compare les aires avant tout arrondi.",
    ],
    (r) =>
      solve(
        [
          `Read L in cm (integer 20–150, original plate 100). Test every positive integer x with 2x<L. Print the maximizing x${r ? " then y on a separate line" : ""} in cm.`,
          `Lis L en cm (entier de 20 à 150, plaque initiale de 100). Essaie tout entier x positif tel que 2x<L. Affiche le x optimal${r ? " puis y sur une autre ligne" : ""} en cm.`,
        ],
        main("L,x,y,b : entier\ns,m : réel"),
        `Lire(L)
m ← 0
Pour x de 1 à (L-1) DIV 2 Faire
 y ← L-2*x
 s ← x*y+RacineCarré(3)*x*x/2
 Si s>m Alors
  m ← s
  b ← x
 Fin Si
Fin Pour
Écrire(b)${r ? "\nÉcrire(L-2*b)" : ""}`,
        cases([100, 20, 45, 79, 150], (L) => {
          const x = seq(Math.floor((L - 1) / 2), 1).reduce((x, y) =>
            functions.metal(x / L) > functions.metal(y / L) ? x : y,
          );
          return r ? lines([x, L - 2 * x]) : x;
        }),
        [
          multiplication,
          branch,
          some(
            "Scan the complete centimetre grid",
            "Parcourir tous les centimètres",
            (x) => x.iterations >= 74,
          ),
        ],
      ),
  ),
];
items[1]!.concept.blocks.push({ kind: "plot", chart: { curve: "cosine" } });
items.at(-1)!.concept.blocks.push({ kind: "plot", chart: { curve: "metal" } });
