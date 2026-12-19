import { unit, choose, enter, tape } from "./activities.js";
const prev = [
  "Use the preceding result only.",
  "Utilise uniquement le résultat précédent.",
] as const;
const add = [
  "Add the two marked values.",
  "Additionne les deux valeurs surlignées.",
] as const;
const fib = [1, 1, 2, 3, 5, 8, 13];
export const recurrences = {
  orderOf: unit(
    ["Order of a recurrence", "Ordre de récurrence"],
    [
      "What needs to survive each turn?",
      "Que faut-il conserver entre deux tours ?",
    ],
    [
      "A recurrence uses earlier results. Its order counts the previous results needed for one update. It can be implemented by a loop or by recursive calls.",
      "Un traitement récurrent utilise des résultats antérieurs. Son ordre compte les résultats précédents nécessaires à une mise à jour. On peut utiliser une boucle ou des appels récursifs.",
    ],
    [
      "A running maximum uses the previous maximum and a new input. Only one previous result is needed, so its order is 1.",
      "Un maximum courant dépend du maximum précédent et d’une nouvelle entrée. Un seul résultat antérieur suffit, donc son ordre vaut 1.",
    ],
    {
      title: ["Carry across rows", "Passer à la ligne suivante"],
      prompt: [
        "Sum the matrix row by row. Type the running sum after the highlighted cell, then identify how many old results are needed.",
        "Additionne la matrice ligne par ligne. Saisis le cumul après la case marquée puis indique combien de résultats antérieurs sont nécessaires.",
      ],
      moves: [
        ...[3, 2, 4, 1].map((x, i) =>
          enter(
            {
              tiles: {
                name: "M",
                items: ["3", "2", "4", "1"],
                columns: 2,
                marked: [i],
              },
              code: `s ← ${[0, 3, 5, 9][i]} + ${x}`,
            },
            ["New s?", "Nouvelle valeur de s ?"],
            [3, 5, 9, 10][i]!,
            prev,
          ),
        ),
        choose(
          { code: "s ← s + M[i,j]" },
          ["What is the recurrence order?", "Quel est l’ordre de récurrence ?"],
          ["2", "4", "1"],
          2,
        ),
      ],
      result: { code: "0 → 3 → 5 → 9 → 10" },
      hint: prev,
      success: [
        "The matrix has two dimensions but the sum needs just one previous result.",
        "La matrice a deux dimensions mais la somme utilise un seul résultat antérieur.",
      ],
    },
  ),
  thue: unit(
    ["Thue–Morse", "Suite de Thue-Morse"],
    [
      "Can a whole string be one term?",
      "Une chaîne peut-elle former un terme ?",
    ],
    [
      "Read the old word once. Append 01 for every 0 and 10 for every 1 to a new word. Never process the new bits in the same pass.",
      "Parcours une fois l’ancien mot. Dans un nouveau mot, ajoute 01 pour chaque 0 et 10 pour chaque 1. Ne traite jamais les nouveaux bits pendant le même passage.",
    ],
    [
      "Starting at 1 gives 10, then 1001. The length doubles at each step.",
      "En partant de 1, on obtient 10 puis 1001. La longueur double à chaque étape.",
    ],
    {
      title: ["Grow U₄", "Construire U₄"],
      prompt: [
        "Start with U₀ = 0. Type each new word without spaces. For the last word, work in four pairs at a time.",
        "Pars de U₀ = 0. Saisis chaque nouveau mot sans espaces. Pour le dernier mot, avance par groupes de quatre paires.",
      ],
      moves: ["0", "01", "0110", "01101001"].map((s, i) =>
        enter(
          { ...tape("U" + i, [...s]), code: "0 → 01     1 → 10" },
          [
            `Type U${i + 1} (${s.length * 2} bits).`,
            `Saisis U${i + 1} (${s.length * 2} bits).`,
          ],
          [...s].map((v) => (v === "0" ? "01" : "10")).join(""),
          [
            "Copy the whole previous word followed by its complement. Keep leading zeros.",
            "Recopie le mot précédent puis son complément. Conserve les zéros initiaux.",
          ],
        ),
      ),
      result: { code: "01101001 10010110" },
      hint: [
        "Keep each pair in the order of the input bits.",
        "Garde les paires dans l’ordre des bits de départ.",
      ],
      success: [
        "One previous word determines the next. This is order 1.",
        "Un seul mot détermine le suivant. L’ordre vaut 1.",
      ],
    },
  ),
  pascal: unit(
    ["Pascal’s triangle", "Triangle de Pascal"],
    [
      "Where do the inside coefficients come from?",
      "D’où viennent les coefficients intérieurs ?",
    ],
    [
      "Number rows from 0. Each row starts and ends with 1. Each inner cell is the sum of the two parents above it, at columns j−1 and j. These are the coefficients of (a+b) raised to the row number.",
      "Numérote les lignes à partir de 0. Chaque ligne commence et finit par 1. Une case intérieure additionne les deux parents de la ligne précédente aux colonnes j−1 et j. Ces valeurs sont les coefficients de (a+b) élevé au numéro de ligne.",
    ],
    [
      "Row 2 is 1, 2, 1. Adding 1 + 2 and 2 + 1 gives the interior of row 3.",
      "La ligne 2 vaut 1, 2, 1. Les sommes 1 + 2 et 2 + 1 donnent l’intérieur de la ligne 3.",
    ],
    {
      title: ["Build row five", "Construire la ligne cinq"],
      prompt: [
        "Fill the four missing coefficients of (a+b)⁵ from left to right. Use the highlighted parents in row 4.",
        "Complète les quatre coefficients manquants de (a+b)⁵ de gauche à droite. Aide-toi des parents marqués à la ligne 4.",
      ],
      moves: [5, 10, 10, 5].map((v, i, a) =>
        enter(
          {
            triangle: {
              row: [1, ...a.map((n, j) => (j < i ? n : "?")), 1],
              active: i + 1,
            },
          },
          [`M[5,${i + 1}] = ?`, `M[5,${i + 1}] = ?`],
          v,
          add,
        ),
      ),
      result: { triangle: { row: [1, 5, 10, 10, 5, 1], active: 0 } },
      hint: add,
      success: [
        "The row is symmetric. Its six numbers sum to 2⁵ = 32.",
        "La ligne est symétrique. La somme de ses six nombres vaut 2⁵ = 32.",
      ],
    },
  ),
  fibWindow: unit(
    ["Iterative Fibonacci", "Fibonacci itératif"],
    [
      "How can a loop replace the call tree?",
      "Comment remplacer l’arbre des appels par une boucle ?",
    ],
    [
      "Keep a = Uₙ₋₁ and b = Uₙ. Compute c = a + b before moving b to a and c to b. This recurrence has order 2.",
      "Garde a = Uₙ₋₁ et b = Uₙ. Calcule c = a + b avant de copier b dans a puis c dans b. Cette récurrence est d’ordre 2.",
    ],
    [
      "If the last two terms are 13 and 21, the next pair is 21 and 34.",
      "Si les deux derniers termes sont 13 et 21, le prochain couple vaut 21 et 34.",
    ],
    {
      title: ["Two moving cells", "Deux cases mobiles"],
      prompt: [
        "Start with U₁ = U₂ = 1. Enter each new term through U₇. Watch the pair move to the right.",
        "Pars de U₁ = U₂ = 1. Saisis chaque terme jusqu’à U₇. Observe le couple se déplacer vers la droite.",
      ],
      moves: fib.slice(2).map((v, i) =>
        enter(
          {
            ...tape("U", fib.slice(0, i + 2), [i, i + 1]),
            code: "c ← a + b\na ← b\nb ← c",
          },
          [`U${i + 3} = ?`, `U${i + 3} = ?`],
          v,
          add,
        ),
      ),
      result: tape("U", fib, [5, 6]),
      hint: add,
      success: [
        "The loop computes each term once and needs only the last pair.",
        "La boucle calcule chaque terme une fois et ne conserve que le dernier couple.",
      ],
    },
  ),
  golden: unit(
    ["The golden ratio", "Le nombre d’or"],
    [
      "When do two ratios agree closely enough?",
      "Quand deux rapports sont-ils assez proches ?",
    ],
    [
      "Let Vₙ = Uₙ / Uₙ₋₁ for successive Fibonacci numbers. Compare the absolute difference of consecutive ratios to a tolerance ε. Start comparing from n = 3 to avoid an artificial tie at 1.",
      "Pose Vₙ = Uₙ / Uₙ₋₁ pour deux termes consécutifs de Fibonacci. Compare la différence absolue des rapports successifs à la tolérance ε. Commence à n = 3 pour éviter une égalité artificielle à 1.",
    ],
    [
      "For ε = 0.1, the change from 1.5 to 1.6667 is still too large.",
      "Pour ε = 0.1, le passage de 1.5 à 1.6667 est encore trop grand.",
    ],
    {
      title: ["First stable ratio", "Premier rapport stable"],
      prompt: [
        "At each rank, compare the absolute change with 0.0001. Choose whether to continue or stop at the first acceptable change.",
        "À chaque rang, compare la variation absolue à 0.0001. Choisis de poursuivre ou de t’arrêter dès la première variation acceptable.",
      ],
      moves: [
        [34, 55, 89],
        [55, 89, 144],
        [89, 144, 233],
      ].map(([a, b, c], i) =>
        choose(
          {
            code: `n = ${11 + i}\n${b}/${a} → ${c}/${b}\nΔ = ${Math.abs(c! / b! - b! / a!).toFixed(7)}`,
          },
          ["Is Δ ≤ ε?", "A-t-on Δ ≤ ε ?"],
          [
            ["Continue", "Continuer"],
            ["Stop", "Arrêter"],
          ],
          Number(i === 2),
        ),
      ),
      result: { code: "n = 13    V₁₃ = 233/144 ≈ 1.618056" },
      hint: [
        "Use the absolute change even when the ratio decreases.",
        "Prends la variation absolue même quand le rapport diminue.",
      ],
      success: [
        "The stopping rule compares successive ratios. It does not measure the exact error.",
        "Le critère compare deux rapports successifs. Il ne mesure pas l’erreur exacte.",
      ],
    },
  ),
};
