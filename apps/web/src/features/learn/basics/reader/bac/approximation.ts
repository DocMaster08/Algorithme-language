import { topic, bool, range, trace } from "./topic.js";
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
import { approximation as a } from "../../bac/approximation.js";
import { functions } from "../../bac/numerics.js";
const fixedPoint = topic(
  a.fixedPoint,
  [
    code("f(x) = x² − 3x + 4\nf(x) − x = (x − 2)²"),
    flow(same("1.5"), same("1.75"), same("1.8125")),
  ],
  ["Evaluate the square first.", "Calcule le carré en premier."],
  [
    "Compare the result with the starting x.",
    "Compare le résultat avec x initial.",
  ],
  trace(
    [
      "Compute f(x) = x² − 3x + 4 and give Vrai or Faux for a fixed point.",
      "Calcule f(x) = x² − 3x + 4 et indique Vrai ou Faux pour un point fixe.",
    ],
    ["f(x)", "f(x) = x"],
    [
      ["x=2", 2, "Vrai"],
      ["x=3", 4, "Faux"],
      ["x=1", 2, "Faux"],
      ["x=0", 4, "Faux"],
    ],
    [
      "A fixed point makes the difference zero.",
      "Un point fixe annule la différence.",
    ],
  ),
  skill(
    ["Test for convergence", "Tester la convergence"],
    [
      "Save the old value before evaluating f. Compare the absolute change with ε. A fixed point may exist even if a particular starting value leads away from it. Limit the number of iterations and report if the tolerance was missed.",
      "Garde l’ancienne valeur avant de calculer f. Compare la variation absolue à ε. Même avec un point fixe, certains départs peuvent éloigner la suite. Limite les itérations et signale si la tolérance reste dépassée.",
    ],
    [
      code(
        "i ← 0\nRépéter\n    ancien ← x\n    x ← f(ancien)\n    i ← i+1\nJusqu'à (Abs(x-ancien) <= eps) OU (i >= limite)",
      ),
    ],
    ["Use the absolute difference.", "Utilise la différence absolue."],
    ["Accept equality with ε.", "Accepte l’égalité avec ε."],
    trace(
      [
        "For ε = 0.01, give the absolute change and Vrai or Faux for reaching tolerance.",
        "Pour ε = 0.01 donne la variation absolue et Vrai ou Faux pour la tolérance atteinte.",
      ],
      ["Δ", "Δ ≤ ε"],
      [
        ["1.2 → 1.18", 0.02, "Faux"],
        ["1.5 → 1.51", 0.01, "Vrai"],
        ["0.52 → 0.515", 0.005, "Vrai"],
        ["2.8 → 3", 0.2, "Faux"],
      ],
      [
        "A decreasing estimate can still change by too much.",
        "Une estimation décroissante peut encore varier excessivement.",
      ],
    ),
  ),
);
const trigPoint = topic(
  a.trigPoint,
  [
    table(
      [same("x"), same("1 − sin(x)"), same("cos(x)")],
      ["0", "1", "1"],
      ["1", "0.15853", "0.54030"],
    ),
    note(
      "The intersections with y = x are near 0.51 and 0.74 respectively.",
      "Les intersections avec y = x sont respectivement proches de 0.51 et 0.74.",
    ),
  ],
  ["Use the displayed function values.", "Utilise les valeurs affichées."],
  [
    "Subtract the sine from one only for the first function.",
    "Soustrais le sinus de un uniquement pour la première fonction.",
  ],
  trace(
    [
      "Give the next estimates for 1 − sin(x) and cos(x) using the supplied rounded data.",
      "Donne les estimations suivantes pour 1 − sin(x) et cos(x) avec les données arrondies fournies.",
    ],
    ["1 − sin(x)", "cos(x)"],
    [
      ["sin(x)=0.84   cos(x)=0.54", 0.16, 0.54],
      ["sin(x)=0.48   cos(x)=0.88", 0.52, 0.88],
      ["sin(x)=0.64   cos(x)=0.76", 0.36, 0.76],
      ["sin(x)=0.2   cos(x)=0.98", 0.8, 0.98],
    ],
    [
      "The cosine is already the second estimate.",
      "Le cosinus donne directement la seconde estimation.",
    ],
  ),
  skill(
    ["Count the accepted step", "Compter le dernier calcul"],
    [
      "For 1 − sin(x) in radians, start at zero. Count one update even if it immediately meets ε = 0.00001. Keep full precision until printing.",
      "Pour 1 − sin(x) en radians pars de zéro. Compte une mise à jour même si elle atteint aussitôt ε = 0.00001. Garde la précision complète jusqu’à l’affichage.",
    ],
    [
      code(
        "x ← 0\ni ← 0\nRépéter\n    ancien ← x\n    x ← 1-Sin(ancien)\n    i ← i+1\nJusqu'à Abs(x-ancien) <= 0.00001",
      ),
    ],
    ["The initial estimate is free.", "L’estimation initiale ne compte pas."],
    [
      "Count the first change that satisfies the test.",
      "Compte la première variation qui respecte le test.",
    ],
    trace(
      [
        "For these successive changes, how many evaluations are needed at ε = 0.00001?",
        "Pour ces variations successives combien d’évaluations faut-il à ε = 0.00001 ?",
      ],
      ["i"],
      [
        ["0.04   0.00001   0.000008", 2],
        ["0.000009   0.000004", 1],
        ["0.01   0.00003   0.000006", 3],
        ["0.1   0.03   0.00002   0.00001", 4],
      ],
      [
        "The first accepted change ends the loop.",
        "La première variation acceptée termine la boucle.",
      ],
    ),
  ),
);
const constantsSeries = topic(
  a.constantsSeries,
  [
    code(
      "s ← 0\nPour i de 1 à n Faire\n    s ← s+1/(i*i)\nFin Pour\np ← RacineCarré(6*s)",
    ),
  ],
  ["Square k before dividing.", "Calcule le carré de k avant de diviser."],
  [
    "Use the running sum before the square root.",
    "Utilise la somme avant la racine carrée.",
  ],
  trace(
    [
      "For Euler’s π estimate give the new term 1/k² and the radicand 6s after adding it to the supplied partial sum. Use a decimal for the term and a reduced fraction for 6s when it is nonintegral.",
      "Pour l’estimation de π par Euler donne le terme 1/k² en décimal puis le radicande 6s après ajout à la somme fournie. Écris 6s en fraction irréductible si nécessaire.",
    ],
    ["1/k²", "6s"],
    [
      ["k=1   s=0", 1, 6],
      ["k=2   s=1", 0.25, "15/2"],
      ["k=4   s=49/36", 0.0625, "205/24"],
      ["k=5   s=205/144", 0.04, "5269/600"],
    ],
    [
      "The square root is applied after the sum is scaled by six.",
      "La racine carrée intervient après multiplication de la somme par six.",
    ],
  ),
  skill(
    ["Compare successive estimates", "Comparer les estimations"],
    [
      "For e start with 1/0! and divide the last term by k to get 1/k!. For π compare successive square roots. Both tests use absolute changes, with ε = 0.0001 for e and 0.0000001 for π.",
      "Pour e pars de 1/0! et divise le dernier terme par k pour obtenir 1/k!. Pour π compare les racines carrées successives. Les deux tests utilisent les variations absolues avec ε = 0.0001 pour e et 0.0000001 pour π.",
    ],
    [
      code(
        "s ← 1\nt ← 1\nk ← 0\nRépéter\n    k ← k+1\n    t ← t/k\n    s ← s+t\nJusqu'à t <= 0.0001",
      ),
    ],
    [
      "Choose the tolerance for the named constant.",
      "Choisis la tolérance de la constante indiquée.",
    ],
    ["The π tolerance is smaller.", "La tolérance de π est plus petite."],
    trace(
      [
        "Enter Vrai or Faux for stopping under each tolerance using this same change.",
        "Indique Vrai ou Faux pour l’arrêt avec chaque tolérance en utilisant la même variation.",
      ],
      ["e · 0.0001", "π · 0.0000001"],
      [
        ["Δ=0.00005", "Vrai", "Faux"],
        ["Δ=0.001", "Faux", "Faux"],
        ["Δ=0.0000001", "Vrai", "Vrai"],
        ["Δ=0.0001", "Vrai", "Faux"],
      ],
      [
        "An estimate may pass one test and still need refinement under another.",
        "Une estimation peut satisfaire un test et exiger encore des calculs avec l’autre.",
      ],
    ),
  ),
);

const expSeries = topic(
  a.expSeries,
  [flow(same("x = 2"), same("1 + 2"), same("3 + 2"), same("5 + 8/6"))],
  ["Start from the preceding term t.", "Pars du terme précédent t."],
  ["Multiply by x and divide by i.", "Multiplie par x puis divise par i."],
  trace(
    [
      "Compute the new term t × x / i and the new sum s + new term.",
      "Calcule le nouveau terme t × x / i puis la somme s augmentée de ce terme.",
    ],
    ["t", "s"],
    [
      ["x=1   i=2   t=1   s=2", 0.5, 2.5],
      ["x=3   i=2   t=3   s=4", 4.5, 8.5],
      ["x=3   i=3   t=4.5   s=8.5", 4.5, 13],
      ["x=4   i=2   t=4   s=5", 8, 13],
    ],
    ["Always add the updated term.", "Additionne toujours le terme actualisé."],
  ),
  skill(
    ["Stop when sums stabilize", "Arrêter quand les sommes se stabilisent"],
    [
      "For positive x the change in the sum equals the latest term. Two terms can be equal even while the sum still grows quickly. For x = 2 the first two new terms are both 2.",
      "Pour x positif la variation de la somme égale le dernier terme. Deux termes peuvent être égaux alors que la somme augmente encore vite. Pour x = 2 les deux premiers termes ajoutés valent 2.",
    ],
    [
      code(
        "s ← 1\nt ← 1\ni ← 0\nRépéter\n    i ← i+1\n    t ← t*x/i\n    s ← s+t\nJusqu'à t <= eps",
      ),
    ],
    ["Compare the sums, not the terms.", "Compare les sommes successives."],
    [
      "Keep the latest term in the result.",
      "Inclus le dernier terme dans le résultat.",
    ],
    trace(
      [
        "Give the change of the sum and Vrai or Faux for stopping with ε = 0.1.",
        "Donne la variation de la somme et Vrai ou Faux pour l’arrêt avec ε = 0.1.",
      ],
      ["Δ", "Δ ≤ ε"],
      [
        ["s: 3 → 5", 2, "Faux"],
        ["s: 2.66 → 2.71", 0.05, "Vrai"],
        ["s: 7.2 → 7.3", 0.1, "Vrai"],
        ["s: 5 → 6.33", 1.33, "Faux"],
      ],
      [
        "The test uses the difference between successive sums.",
        "Le test utilise la différence entre deux sommes successives.",
      ],
    ),
  ),
);
const rectangles = topic(
  a.rectangles,
  [
    code(
      "h ← (b-a)/n\ns ← 0\nPour i de 0 à n-1 Faire\n    x ← a+i*h\n    s ← s+h/(1+x*x)\nFin Pour",
    ),
  ],
  ["Use the length b − a.", "Utilise la longueur b − a."],
  ["The last left endpoint is b − h.", "Le dernier bord gauche vaut b − h."],
  trace(
    [
      "Give the strip width and the last left endpoint.",
      "Donne la largeur d’une bande et le dernier bord gauche.",
    ],
    ["h", "x"],
    [
      ["[0,2]  n=4", 0.5, 1.5],
      ["[1,5]  n=2", 2, 3],
      ["[2,5]  n=6", 0.5, 4.5],
      ["[0,1]  n=4", 0.25, 0.75],
    ],
    [
      "The endpoint b is outside the left sample list.",
      "La liste des bords gauches exclut b.",
    ],
  ),
  skill(
    ["Add rectangle areas", "Additionner les aires des rectangles"],
    [
      "For f(x)=1/(1+x²) on a nonnegative interval the curve decreases. Left rectangles overestimate the area. With two strips on [0,2] each has width one.",
      "Pour f(x)=1/(1+x²) sur un intervalle positif ou nul, la courbe décroît. Les rectangles à gauche surestiment l’aire. Avec deux bandes sur [0,2] chacune a une largeur de un.",
    ],
    [flow(same("f(0) = 1"), same("f(1) = 0.5"), same("1 × (1+0.5) = 1.5"))],
    ["Use one height per rectangle.", "Utilise une hauteur par rectangle."],
    [
      "Multiply the sum of heights by h.",
      "Multiplie la somme des hauteurs par h.",
    ],
    trace(
      [
        "Find the total area of these rectangles with the given left heights.",
        "Trouve l’aire totale de ces rectangles avec les hauteurs à gauche données.",
      ],
      [["Area", "Aire"]],
      [
        ["h=0.5   [1, 0.8]", 0.9],
        ["h=2   [1, 0.2]", 2.4],
        ["h=1   [1, 0.5, 0.2]", 1.7],
        ["h=0.25   [0.8, 0.4]", 0.3],
      ],
      [
        "Constant width factors out of the sum.",
        "La largeur constante peut sortir de la somme.",
      ],
    ),
  ),
);
const trapezoids = topic(
  a.trapezoids,
  [flow(same("f(0)=1, f(1)=0.5, f(2)=0.2"), same("0.75 + 0.35"), same("1.1"))],
  ["Add both endpoint heights.", "Additionne les deux hauteurs."],
  [
    "Halve the sum before multiplying by h.",
    "Divise la somme par deux avant de multiplier par h.",
  ],
  trace(
    [
      "Give the mean height and area of one trapezoid.",
      "Donne la hauteur moyenne et l’aire d’un trapèze.",
    ],
    [
      ["Mean", "Moyenne"],
      ["Area", "Aire"],
    ],
    [
      ["h=2   1, 0.2", 0.6, 1.2],
      ["h=0.5   1, 0.8", 0.9, 0.45],
      ["h=1   0.5, 0.2", 0.35, 0.35],
      ["h=0.25   0.8, 0.4", 0.6, 0.15],
    ],
    [
      "Each endpoint contributes half its height times the width.",
      "Chaque extrémité apporte sa hauteur multipliée par la demi-largeur.",
    ],
  ),
  skill(
    ["Round only after summing", "Arrondir après le cumul"],
    [
      "Adjacent trapezoids share a height. Each uses half of it. Accumulate the areas as real numbers, then scale and round once if an integer result is required.",
      "Deux trapèzes voisins partagent une hauteur. Chacun en utilise la moitié. Cumule les aires en réel puis applique le facteur d’échelle et l’arrondi une seule fois si un entier est demandé.",
    ],
    [code("x ← a+i*h\ny ← x+h\nu ← 1/(1+x*x)\nv ← 1/(1+y*y)\ns ← s+h*(u+v)/2")],
    [
      "Keep the previous total on the right.",
      "Garde le cumul précédent à droite.",
    ],
    ["Multiply the mean by h.", "Multiplie la moyenne par h."],
    (v) => {
      const k = ["s", "total", "aire", "somme"][v]!;
      return practice(
        "←",
        [
          `Add one trapezoid to ${k}. The width h and endpoint heights u and v are real.`,
          `Ajoute un trapèze à ${k}. La largeur h et les hauteurs u et v sont réelles.`,
        ],
        body(`h,u,v,${k}: réel`, `Lire(${k},h,u,v)\n□\nÉcrire(${k})`),
        `${k} ← ${k}+h*(u+v)/2`,
        [
          ["0\n2\n1\n0.2", "1.2"],
          ["1\n0.5\n2\n3", "2.25"],
          ["0.75\n1\n0.5\n0.2", "1.1"],
        ],
        [
          "The previous area stays in the accumulator.",
          "L’aire précédente reste dans l’accumulateur.",
        ],
      );
    },
  ),
);

const optimize = topic(
  a.optimize,
  [code("2y + 4x = 2\ny = 1 − 2x\n0 < x < 0.5\nS(x) = x + (√3 − 4)x²/2")],
  [
    "Use metres for both lengths.",
    "Utilise des mètres pour les deux longueurs.",
  ],
  [
    "Both lengths must be positive.",
    "Les deux longueurs doivent être positives.",
  ],
  trace(
    [
      "Calculate y = 1 − 2x and give Vrai or Faux for a valid plate.",
      "Calcule y = 1 − 2x puis indique Vrai ou Faux pour une pièce valide.",
    ],
    ["y", "0 < x < 0.5"],
    [
      ["x=0.5", 0, "Faux"],
      ["x=0.35", 0.3, "Vrai"],
      ["x=0", 1, "Faux"],
      ["x=0.49", 0.02, "Vrai"],
    ],
    [
      "A zero length collapses part of the shape.",
      "Une longueur nulle fait disparaître une partie de la pièce.",
    ],
  ),
  skill(
    ["Remember the best side", "Retenir le meilleur côté"],
    [
      "Enumerate integer centimetres, convert each to metres and compute the area. Store the dimension together with every new maximum. The result is the best candidate on this grid.",
      "Parcours les centimètres entiers, convertis chacun en mètres et calcule l’aire. Garde la dimension avec chaque nouveau maximum. Le résultat est le meilleur candidat sur cette grille.",
    ],
    [
      code(
        "maxi ← 0\nPour i de 1 à 49 Faire\n    x ← i/100\n    s ← x+(RacineCarré(3)-4)*x*x/2\n    Si s > maxi Alors\n        maxi ← s\n        meilleur ← x\n    Fin Si\nFin Pour",
      ),
    ],
    ["Compare every displayed area.", "Compare toutes les aires affichées."],
    [
      "Use the x beside the largest area.",
      "Choisis le x associé à l’aire maximale.",
    ],
    (v) => {
      const first = [43, 40, 45, 42][v]!,
        xs = range(3).map((i) => (first + i) / 100);
      const best = xs.reduce((x, y) =>
        functions.metal(y) > functions.metal(x) ? y : x,
      );
      return predict(
        [
          "Among these three candidates, give the best x and the corresponding y = 1 − 2x, both in metres.",
          "Parmi ces trois candidats donne le meilleur x et le y correspondant avec y = 1 − 2x, en mètres.",
        ],
        xs
          .map((x) => `x = ${x}   S = ${functions.metal(x).toFixed(7)}`)
          .join("\n"),
        ["x", "y"],
        [best, Number((1 - 2 * best).toFixed(2))],
        [
          "Keep the dimension producing the maximum area. Early rounding can hide the winner.",
          "Garde la dimension qui donne l’aire maximale. Un arrondi prématuré peut masquer le meilleur choix.",
        ],
      );
    },
  ),
);
const topics = {
  fixedPoint,
  trigPoint,
  constantsSeries,
  expSeries,
  rectangles,
  trapezoids,
  optimize,
};
export const book = {
  ...topics,
  approximationReview: assessment(
    topics,
    (id, i) => i === 0 || ["fixedPoint", "trapezoids", "optimize"].includes(id),
  ),
};
