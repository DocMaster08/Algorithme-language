import { choose, enter, unit } from "./activities.js";
import { functions, iterate, euler } from "./numerics.js";
const close = [
  "Compare the absolute difference with 0.00001.",
  "Compare la différence absolue à 0.00001.",
] as const;
const fixed = iterate(functions.quadratic, 1.5, 1e-5);
const sine = iterate(functions.sine, 0, 1e-5);
const width = [
  "Divide the interval length by the number of strips.",
  "Divise la longueur de l’intervalle par le nombre de bandes.",
] as const;
const area = { curve: "area" } as const;
export const approximation = {
  fixedPoint: unit(
    ["Fixed points", "Points fixes"],
    ["What does the diagonal tell us?", "Que montre la diagonale ?"],
    [
      "A fixed point satisfies f(x) = x. Look where the curve meets y = x. Start at a chosen x and replace x by f(x). If the sequence converges, a small change is a useful stopping rule. It is not a bound on the actual error.",
      "Un point fixe vérifie f(x) = x. Cherche l’intersection de la courbe avec y = x. Pars de x et remplace-le par f(x). Si la suite converge, une petite variation sert de critère d’arrêt sans garantir la même précision sur le résultat.",
    ],
    [
      "For f(x) = (x+4)/2, the iterates 0, 2, 3, 3.5 approach 4. For x + 1 there is no intersection.",
      "Pour f(x) = (x+4)/2, les valeurs 0, 2, 3, 3.5 approchent 4. Pour x + 1, il n’y a aucune intersection.",
    ],
    {
      title: ["Touching the diagonal", "Au contact de la diagonale"],
      prompt: [
        "Use f(x) = x² − 3x + 4. Locate the fixed point and start at 1.5. Stop when the absolute change is at most 0.00001.",
        "Utilise f(x) = x² − 3x + 4. Repère le point fixe et pars de 1.5. Arrête-toi quand la variation absolue vaut au plus 0.00001.",
      ],
      moves: [
        choose(
          { chart: { curve: "quadratic" }, code: "f(x) − x = (x − 2)²" },
          ["Where does f(x) equal x?", "Où f(x) vaut-elle x ?"],
          ["1", "1.5", "2"],
          2,
        ),
        choose(
          { chart: { curve: "quadratic", x: 1.5 }, code: "1.5² − 3 × 1.5 + 4" },
          ["What is the next x?", "Quel est le prochain x ?"],
          ["1.75", "2.25", "1.5"],
          0,
        ),
        choose(
          {
            code: `i = ${fixed.i}\nx = ${fixed.previous.toFixed(8)}\nf(x) = ${fixed.value.toFixed(8)}\nΔ = ${(fixed.value - fixed.previous).toFixed(8)}`,
          },
          [
            "Has the stopping rule been met?",
            "Le critère d’arrêt est-il atteint ?",
          ],
          ["Faux", "Vrai"],
          1,
        ),
      ],
      result: {
        chart: { curve: "quadratic", x: fixed.value },
        code: `Δ ≤ 0.00001    |2 − x| ≈ ${(2 - fixed.value).toFixed(6)}`,
      },
      hint: close,
      success: [
        "The step is tiny but the distance to 2 is still about 0.00315.",
        "Le pas est très petit mais la distance à 2 vaut encore environ 0.00315.",
      ],
    },
  ),
  trigPoint: unit(
    ["Counting iterations", "Compter les itérations"],
    ["How many updates did we need?", "Combien de mises à jour faut-il ?"],
    [
      "Start the counter at zero. Each evaluation of the next estimate counts once, including the one that meets the tolerance. Keep the previous value until you have measured the change. Angles are in radians.",
      "Initialise le compteur à zéro. Chaque calcul de l’estimation suivante compte, même le dernier. Conserve la valeur précédente jusqu’au calcul de la variation. Les angles sont en radians.",
    ],
    [
      "From x = 0, one update of 1 − sin(x) gives 1. The next gives about 0.15853.",
      "Depuis x = 0, une mise à jour de 1 − sin(x) donne 1. La suivante donne environ 0.15853.",
    ],
    {
      title: ["Two intersections", "Deux intersections"],
      prompt: [
        "Read each intersection to two decimals. Then count the last update for 1 − sin(x), starting from zero with ε = 0.00001.",
        "Lis chaque intersection à deux décimales. Compte ensuite la dernière mise à jour de 1 − sin(x), depuis zéro avec ε = 0.00001.",
      ],
      moves: [
        choose(
          { chart: { curve: "sine" }, code: "f(x) = 1 − sin(x)" },
          ["Which estimate fits?", "Quelle estimation convient ?"],
          ["0.16", "0.51", "0.74"],
          1,
        ),
        choose(
          { chart: { curve: "cosine" }, code: "f(x) = cos(x)" },
          ["Where is this intersection?", "Où se situe cette intersection ?"],
          ["0.74", "0.51", "1.00"],
          0,
        ),
        enter(
          {
            code: `1 − sin(x)\ni = ${sine.i - 1}    x = ${sine.previous.toFixed(8)}\nf(x) = ${sine.value.toFixed(8)}\nΔ = ${Math.abs(sine.previous - sine.value).toFixed(8)}`,
          },
          [
            "Count this final update. What is i now?",
            "Compte cette dernière mise à jour. Que vaut i ?",
          ],
          sine.i,
          ["Increment once before stopping.", "Ajoute un avant de t’arrêter."],
        ),
      ],
      result: {
        chart: { curve: "sine", x: sine.value },
        code: `i = ${sine.i}    x ≈ ${sine.value.toFixed(6)}`,
      },
      hint: [
        "Find where the solid and dashed lines meet.",
        "Repère la rencontre entre le trait plein et les pointillés.",
      ],
      success: [
        "The iterates alternate around the intersection. Absolute differences work in both directions.",
        "Les valeurs alternent autour de l’intersection. La valeur absolue fonctionne dans les deux sens.",
      ],
    },
  ),
  constantsSeries: unit(
    ["Approximating e and π", "Approcher e et π"],
    [
      "When is a decimal only an estimate?",
      "Quand un décimal est-il une approximation ?",
    ],
    [
      "3.14 is a rounded value of π. To estimate e, add 1/k! starting at k = 0. For Euler’s approximation to π, sum 1/k² from k = 1 to n, multiply by 6 and take the square root.",
      "3.14 est un arrondi de π. Pour estimer e, additionne les 1/k! depuis k = 0. Pour approcher π par la formule d’Euler, additionne les 1/k² de 1 à n, multiplie par 6 et prends la racine carrée.",
    ],
    [
      "For n = 2, π₂ = √(6 × 1.25) ≈ 2.739. More terms improve this estimate slowly.",
      "Pour n = 2, π₂ = √(6 × 1.25) ≈ 2.739. Les termes suivants améliorent lentement l’estimation.",
    ],
    {
      title: ["Choose the stopping term", "Choisir le terme d’arrêt"],
      prompt: [
        "Compare successive estimates of e at tolerance 0.0001. Then inspect Euler’s estimates and find the first change at most 0.0000001.",
        "Compare les estimations successives de e au seuil 0.0001. Observe ensuite les estimations d’Euler et repère la première variation au plus égale à 0.0000001.",
      ],
      moves: [
        choose(
          { code: "1/7! ≈ 0.00019841\n1/8! ≈ 0.00002480" },
          [
            "At which k does the new term first meet the tolerance?",
            "À quel k le nouveau terme atteint-il le seuil ?",
          ],
          ["7", "8", "9"],
          1,
        ),
        choose(
          {
            code: [2, 10, 100, 698, 699, 700, 948, 949, 950]
              .map((n) => n + " → " + euler(n).toFixed(8))
              .join("\n"),
          },
          [
            "How do the estimates change?",
            "Comment évoluent les estimations ?",
          ],
          [
            ["Increase", "Elles augmentent"],
            ["Decrease", "Elles diminuent"],
          ],
          0,
        ),
        choose(
          {
            code: [3089, 3090, 3091]
              .map(
                (n) =>
                  `n = ${n}   Δ = ${(euler(n) - euler(n - 1)).toFixed(12)}`,
              )
              .join("\n"),
          },
          ["First n with Δ ≤ 0.0000001?", "Premier n avec Δ ≤ 0.0000001 ?"],
          ["3089", "3090", "3091"],
          [3089, 3090, 3091].findIndex((n) => euler(n) - euler(n - 1) <= 1e-7),
        ),
      ],
      result: { code: "e ≈ 2.71828\nπ ≈ 3.14159" },
      hint: [
        "Compare unrounded estimates before displaying them.",
        "Compare les estimations avant de les arrondir.",
      ],
      success: [
        "The two series converge at very different speeds.",
        "Les deux séries convergent à des vitesses très différentes.",
      ],
    },
  ),
  expSeries: unit(
    ["Approximating eˣ", "Approcher eˣ"],
    [
      "What changes when n is unknown?",
      "Que change un nombre de termes inconnu ?",
    ],
    [
      "Use the same sum of powers but keep updating t ← t × x / i and s ← s + t until consecutive sums differ by at most ε. Their difference is the new term.",
      "Reprends la somme de puissances. Répète t ← t × x / i puis s ← s + t jusqu’à ce que deux sommes consécutives diffèrent d’au plus ε. Leur différence est le nouveau terme.",
    ],
    [
      "With x = 1, this gives the series for e. For x = 2, the first sums are 1, 3, 5 and 6.333…",
      "Avec x = 1, on retrouve la série de e. Pour x = 2, les premières sommes valent 1, 3, 5 puis 6.333…",
    ],
    {
      title: ["A moving cutoff", "Un seuil variable"],
      prompt: [
        "For x = 2 and ε = 0.01, decide after each new term whether the loop should continue.",
        "Pour x = 2 et ε = 0.01, décide après chaque terme si la boucle doit continuer.",
      ],
      moves: [6, 7, 8].map((n, i) =>
        choose(
          { code: `i = ${n}\n2ⁱ / i! ≈ ${[0.088889, 0.025397, 0.006349][i]}` },
          ["Is another term needed?", "Faut-il un autre terme ?"],
          ["Vrai", "Faux"],
          Number(i === 2),
        ),
      ),
      result: { code: "S₈ ≈ 7.387302" },
      hint: [
        "Include the first term at or below the threshold.",
        "Inclus le premier terme inférieur ou égal au seuil.",
      ],
      success: [
        "Return the updated sum, including the last small term.",
        "Renvoie la somme mise à jour avec le dernier petit terme.",
      ],
    },
  ),
  rectangles: unit(
    ["Left rectangles", "Rectangles à gauche"],
    ["What does each strip measure?", "Que mesure chaque bande ?"],
    [
      "Divide [a,b] into n equal strips of width h = (b−a)/n. A left rectangle uses the height f(a+i×h) for i from 0 to n−1. Add height times width for every strip.",
      "Divise [a,b] en n bandes de largeur h = (b−a)/n. La hauteur d’un rectangle à gauche est f(a+i×h) pour i de 0 à n−1. Additionne hauteur fois largeur pour chaque bande.",
    ],
    [
      "A constant height 3 over [0,2] gives area 6 regardless of the number of strips.",
      "Une hauteur constante de 3 sur [0,2] donne une aire de 6 quel que soit le découpage.",
    ],
    {
      title: ["Above the curve", "Au-dessus de la courbe"],
      prompt: [
        "Use two left rectangles for f(x) = 1/(1+x²) on [0,2]. Determine their width, area and bias, then vary n.",
        "Utilise deux rectangles à gauche pour f(x) = 1/(1+x²) sur [0,2]. Trouve leur largeur, leur aire totale et le sens de l’erreur puis fais varier n.",
      ],
      moves: [
        enter(
          { chart: { ...area, strips: 2 } },
          ["Width h?", "Largeur h ?"],
          1,
          width,
        ),
        choose(
          { chart: { ...area, strips: 2 }, code: "f(0) = 1    f(1) = 0.5" },
          ["Total area of the rectangles?", "Aire totale des rectangles ?"],
          ["0.75", "1.5", "1.2"],
          1,
        ),
        choose(
          { chart: { ...area, strips: 4 } },
          [
            "On this decreasing curve, left rectangles give…",
            "Sur cette courbe décroissante, les rectangles à gauche donnent…",
          ],
          [
            ["Too much", "Un excès"],
            ["Too little", "Un défaut"],
          ],
          0,
        ),
      ],
      result: { chart: { ...area, strips: 4 } },
      hint: [
        "Each rectangle touches the curve on the left.",
        "Chaque rectangle touche la courbe à gauche.",
      ],
      success: [
        "Increase n to see the excess shrink toward zero.",
        "Augmente n pour voir l’excès diminuer vers zéro.",
      ],
    },
  ),
  trapezoids: unit(
    ["Trapezoids", "Trapèzes"],
    ["Why sample both ends?", "Pourquoi calculer les deux hauteurs ?"],
    [
      "Replace each horizontal top by a line joining the curve at both ends. Each area is the width times the average of those two heights. Start at i = 0 so the first strip begins at a.",
      "Remplace chaque sommet horizontal par le segment qui rejoint les deux extrémités sur la courbe. Chaque aire vaut la largeur multipliée par la moyenne des hauteurs. Commence à i = 0 pour partir de a.",
    ],
    [
      "For width 2 and heights 3 and 5, the area is 2 × (3 + 5) / 2 = 8.",
      "Pour une largeur 2 et des hauteurs 3 et 5, l’aire vaut 2 × (3 + 5) / 2 = 8.",
    ],
    {
      title: ["Join the endpoints", "Relier les extrémités"],
      prompt: [
        "For f(x) = 1/(1+x²) on [0,2], choose each trapezoid’s area and the combined estimate, then compare both methods.",
        "Pour f(x) = 1/(1+x²) sur [0,2], choisis l’aire de chaque trapèze puis le total et compare les deux méthodes.",
      ],
      moves: [
        [1, 0.5],
        [0.5, 0.2],
      ]
        .map(([a, b], i) =>
          choose(
            {
              chart: { ...area, strips: 2, trapezoids: true },
              code: `[${i}, ${i + 1}]    h = 1    →    (${a} + ${b})/2`,
            },
            ["Area of this strip?", "Aire de cette bande ?"],
            ["0.35", "0.75", "1.5"],
            1 - i,
          ),
        )
        .concat(
          choose(
            { code: "0.75 + 0.35" },
            ["Total area estimate?", "Aire totale approchée ?"],
            ["1.5", "0.55", "1.1"],
            2,
          ),
        ),
      result: { chart: { ...area, strips: 2, trapezoids: true } },
      hint: [
        "Multiply h by the mean of the endpoint values.",
        "Multiplie h par la moyenne des hauteurs.",
      ],
      success: [
        "At n = 2 the trapezoids give 1.1. The actual area is about 1.10715.",
        "Avec n = 2, les trapèzes donnent 1.1. L’aire réelle vaut environ 1.10715.",
      ],
    },
  ),
  optimize: unit(
    ["Optimizing an area", "Optimiser une aire"],
    [
      "How can a search find the best dimension?",
      "Comment chercher la meilleure dimension ?",
    ],
    [
      "For a metal plate with a rectangle and two equilateral ends, the perimeter is 2 m. The triangle side x leaves a rectangle of length y = 1 − 2x. Test x from 0.01 to 0.49 and keep the x giving the greatest area.",
      "Pour une plaque rectangulaire avec deux extrémités triangulaires équilatérales, le périmètre vaut 2 m. Le côté x laisse une longueur y = 1 − 2x. Teste x de 0.01 à 0.49 et conserve le x donnant la plus grande aire.",
    ],
    [
      "At x = 0.20, y = 0.60. Scanning integer hundredths avoids repeated rounding when stepping by 0.01.",
      "Pour x = 0.20, y = 0.60. Parcourir des centièmes entiers évite les arrondis cumulés du pas 0.01.",
    ],
    {
      title: ["Bac 2009 · Metal plate", "Bac 2009 · Pièce métallique"],
      prompt: [
        "Use S(x) = x + (√3 − 4)x²/2. Check the bounds, then select the best tested side from the values near the peak.",
        "Utilise S(x) = x + (√3 − 4)x²/2. Vérifie les bornes puis choisis le meilleur côté testé près du sommet.",
      ],
      moves: [
        choose(
          { chart: { curve: "metal" }, code: "y = 1 − 2x" },
          ["Why exclude x = 0.50?", "Pourquoi exclure x = 0.50 ?"],
          ["y = 1", "y = 0", "y = 0.5"],
          1,
        ),
        choose(
          {
            code: [0.42, 0.43, 0.44, 0.45]
              .map((x) => x + " → " + functions.metal(x).toFixed(7))
              .join("\n"),
          },
          ["Which x gives the largest area?", "Quel x maximise l’aire ?"],
          ["0.43", "0.44", "0.45"],
          1,
        ),
      ],
      result: {
        chart: { curve: "metal", x: 0.44 },
        code: "x = 0.44 m    y = 0.12 m",
      },
      hint: [
        "Compare the unrounded areas and retain the corresponding x.",
        "Compare les aires avant arrondi et retiens le x correspondant.",
      ],
      success: [
        "The best tested side is 44 cm. Rounding the areas too soon would hide the difference.",
        "Le meilleur côté testé vaut 44 cm. Arrondir les aires trop tôt masquerait la différence.",
      ],
    },
  ),
};
