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
import { recurrences as a } from "../../bac/recurrences.js";
const orderOf = topic(
  a.orderOf,
  [
    table(
      [
        ["Update", "Mise à jour"],
        ["Previous results", "Résultats précédents"],
        ["Order", "Ordre"],
      ],
      ["s ← s + x", "s", "1"],
      ["c ← a + b", "a, b", "2"],
    ),
  ],
  [
    "Distinguish a fresh input from a previous result.",
    "Distingue une nouvelle donnée d’un résultat précédent.",
  ],
  [
    "Count the prior terms in the update.",
    "Compte les termes précédents dans la mise à jour.",
  ],
  trace(
    [
      "Give the order. x is a fresh input and k is a fixed constant.",
      "Donne l’ordre. x est une nouvelle donnée et k une constante.",
    ],
    [["Order", "Ordre"]],
    [
      ["s ← s*x", 1],
      ["U(n) = U(n-1) + k*U(n-2)", 2],
      ["m ← Max(m,x)", 1],
      ["U(n) = U(n-1) + U(n-2) + U(n-3)", 3],
    ],
    [
      "Only previous results determine this dependency.",
      "Seuls les résultats précédents déterminent cette dépendance.",
    ],
  ),
  skill(
    ["Carry the total across rows", "Conserver le total entre les lignes"],
    [
      "A matrix sum has two loops but uses only one previous sum. Initialize s once before both loops. Resetting it on every row loses all previous rows.",
      "La somme d’une matrice utilise deux boucles mais une seule somme précédente. Initialise s avant les deux boucles. Une remise à zéro à chaque ligne efface les lignes déjà traitées.",
    ],
    [
      code(
        "s ← 0\nPour i de 0 à L-1 Faire\n    Pour j de 0 à C-1 Faire\n        s ← s + M[i,j]\n    Fin Pour\nFin Pour",
      ),
    ],
    [
      "Start the second row with the first subtotal.",
      "Commence la deuxième ligne avec le premier sous-total.",
    ],
    [
      "Keep negative entries in the sum.",
      "Garde les valeurs négatives dans la somme.",
    ],
    trace(
      [
        "Give the running sum at the end of each row, starting at zero.",
        "Donne la somme cumulée à la fin de chaque ligne en partant de zéro.",
      ],
      ["i=0", "i=1"],
      [
        ["2 3\n1 4", 5, 10],
        ["5 -2\n0 7", 3, 10],
        ["0 6 4\n3 1 2", 10, 16],
        ["5 5\n-3 2", 10, 9],
      ],
      [
        "Crossing a row boundary leaves s intact.",
        "Le changement de ligne conserve s.",
      ],
    ),
  ),
);
const thue = topic(
  a.thue,
  [flow(same("0"), same("01"), same("0110"), same("01101001"))],
  ["Replace one original bit at a time.", "Remplace un bit initial à la fois."],
  ["Keep leading zeros.", "Conserve les zéros en tête."],
  trace(
    [
      "Write the next Thue–Morse word without spaces. Use 0 → 01 and 1 → 10.",
      "Écris le mot suivant de Thue–Morse sans espaces. Utilise 0 → 01 et 1 → 10.",
    ],
    ["U(n+1)"],
    [
      ["01", "0110"],
      ["10", "1001"],
      ["1001", "10010110"],
      ["0110", "01101001"],
    ],
    [
      "Each old bit produces a pair in the same order.",
      "Chaque ancien bit produit une paire dans le même ordre.",
    ],
  ),
  skill(
    ["Count terms from zero", "Compter les termes depuis zéro"],
    [
      "Start with U₀ equal to 0 or 1. For N > 2 requested terms, print the seed and do N − 1 expansions. Use a fresh empty string each time so you only scan the old word.",
      "Pars de U₀ égal à 0 ou 1. Pour N > 2 termes demandés, affiche le départ puis effectue N − 1 développements. Utilise une nouvelle chaîne vide à chaque tour pour parcourir seulement l’ancien mot.",
    ],
    [
      code(
        'v ← ""\nPour i de 0 à Long(u)-1 Faire\n    Si u[i] = \'0\' Alors\n        v ← v + "01"\n    Sinon\n        v ← v + "10"\n    Fin Si\nFin Pour\nu ← v',
      ),
    ],
    ["Start with length 1.", "Commence à la longueur 1."],
    ["Double once per expansion.", "Double à chaque développement."],
    trace(
      [
        "Give the last index printed and the length of its word for N terms starting at U₀.",
        "Donne le dernier indice affiché et la longueur de son mot pour N termes à partir de U₀.",
      ],
      [
        ["Index", "Indice"],
        ["Length", "Longueur"],
      ],
      [
        ["N=3", 2, 4],
        ["N=5", 4, 16],
        ["N=6", 5, 32],
        ["N=4", 3, 8],
      ],
      [
        "The last length is 2 raised to N − 1.",
        "La dernière longueur vaut 2 puissance N − 1.",
      ],
    ),
  ),
);
const pascal = topic(
  a.pascal,
  [code("1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1")],
  [
    "Use columns j−1 and j of the row above.",
    "Utilise les colonnes j−1 et j de la ligne précédente.",
  ],
  ["Add the two parents.", "Additionne les deux parents."],
  trace(
    [
      "Given the previous row, enter both parents from left to right and the new coefficient at column j, counting from zero.",
      "Avec la ligne précédente, donne les parents de gauche à droite puis le coefficient en colonne j, à partir de zéro.",
    ],
    ["j-1", "j", "M[i,j]"],
    [
      ["1 3 3 1   j=2", 3, 3, 6],
      ["1 4 6 4 1   j=3", 6, 4, 10],
      ["1 5 10 10 5 1   j=2", 5, 10, 15],
      ["1 3 3 1   j=1", 1, 3, 4],
    ],
    [
      "The inner cells need two values from the previous row.",
      "Les cases intérieures dépendent de deux valeurs de la ligne précédente.",
    ],
  ),
  skill(
    ["Build the triangle", "Construire le triangle"],
    [
      "For N rows, allocate an N × N matrix. Set the first and last cell of each row to one. Fill only the interior from left to right. Row i gives the coefficients of (a+b)ⁱ.",
      "Pour N lignes, réserve une matrice N × N. Mets un aux deux extrémités de chaque ligne. Remplis uniquement l’intérieur de gauche à droite. La ligne i donne les coefficients de (a+b)ⁱ.",
    ],
    [
      code(
        "Pour i de 0 à N-1 Faire\n    M[i,0] ← 1\n    M[i,i] ← 1\n    Pour j de 1 à i-1 Faire\n        M[i,j] ← M[i-1,j-1] + M[i-1,j]\n    Fin Pour\nFin Pour",
      ),
    ],
    ["Include column zero.", "Compte la colonne zéro."],
    [
      "Remove both edges for the inner count.",
      "Retire les deux bords pour le compte intérieur.",
    ],
    trace(
      [
        "Give the total coefficients and interior additions for just row i.",
        "Donne le nombre de coefficients et d’additions intérieures de la seule ligne i.",
      ],
      ["Total", ["Additions", "Sommes"]],
      [
        ["i=5", 6, 4],
        ["i=1", 2, 0],
        ["i=7", 8, 6],
        ["i=3", 4, 2],
      ],
      [
        "The edges are constants. Only the interior requires addition.",
        "Les bords sont constants. Seul l’intérieur exige des additions.",
      ],
    ),
  ),
);

const fibWindow = topic(
  a.fibWindow,
  [flow(same("1, 1"), same("1, 2"), same("2, 3"), same("3, 5"))],
  [
    "Compute the sum from the old pair.",
    "Calcule la somme avec l’ancien couple.",
  ],
  ["The old b becomes the new a.", "L’ancien b devient le nouveau a."],
  trace(
    [
      "Give the new a and b after one Fibonacci update.",
      "Donne les nouveaux a et b après une étape de Fibonacci.",
    ],
    ["a", "b"],
    [
      ["2 3", 3, 5],
      ["5 8", 8, 13],
      ["13 21", 21, 34],
      ["34 55", 55, 89],
    ],
    [
      "Save the sum before replacing either term.",
      "Sauvegarde la somme avant de remplacer un terme.",
    ],
  ),
  skill(
    ["Choose the first iteration", "Choisir le premier tour"],
    [
      "With U₁ = U₂ = 1 the loop begins at rank 3. The recursive form has two base cases. The loop avoids recalculating earlier terms and needs only the current pair and temporary sum.",
      "Avec U₁ = U₂ = 1 la boucle débute au rang 3. La version récursive a deux cas de base. La boucle évite de recalculer les termes et utilise seulement le couple courant et une somme temporaire.",
    ],
    [
      code(
        "a ← 1\nb ← 1\nPour i de 3 à n Faire\n    c ← a+b\n    a ← b\n    b ← c\nFin Pour",
      ),
    ],
    ["Use the pair before the shift.", "Utilise le couple avant le décalage."],
    [
      "The temporary value is their sum.",
      "La valeur temporaire est leur somme.",
    ],
    (v) => {
      const k = ["c", "temp", "suivant", "terme"][v]!;
      return practice(
        "←",
        [
          `Assign the next Fibonacci term to ${k} inside the loop.`,
          `Affecte le terme suivant de Fibonacci à ${k} dans la boucle.`,
        ],
        ints(
          `a,b,i,n,${k}`,
          `Lire(n)\na ← 1\nb ← 1\nPour i de 3 à n Faire\n    □\n    a ← b\n    b ← ${k}\nFin Pour\nÉcrire(b)`,
        ),
        `${k} ← a + b`,
        [
          ["1", "1"],
          ["3", "2"],
          ["7", "13"],
          ["10", "55"],
        ],
        [
          "For n = 1 or 2 the initial b already gives the answer.",
          "Pour n = 1 ou 2 le b initial donne déjà la réponse.",
        ],
      );
    },
  ),
);
const golden = topic(
  a.golden,
  [flow(same("U₃ / U₂ = 2"), same("U₄ / U₃ = 1.5"), same("U₅ / U₄ ≈ 1.667"))],
  [
    "Subtract before taking the absolute value.",
    "Soustrais avant de prendre la valeur absolue.",
  ],
  ["Equality meets the tolerance.", "L’égalité respecte la tolérance."],
  trace(
    [
      "Using the given exact values, enter the absolute change and Vrai or Faux for stopping at Δ ≤ ε.",
      "Avec ces valeurs exactes donne la variation absolue et Vrai ou Faux pour l’arrêt à Δ ≤ ε.",
    ],
    ["Δ", "Δ ≤ ε"],
    [
      ["2 → 1.5   ε=0.2", 0.5, "Faux"],
      ["1.5 → 1.6   ε=0.1", 0.1, "Vrai"],
      ["1.62 → 1.61   ε=0.02", 0.01, "Vrai"],
      ["1.6 → 1.625   ε=0.01", 0.025, "Faux"],
    ],
    [
      "Both upward and downward changes count.",
      "Les variations positives et négatives comptent.",
    ],
  ),
  skill(
    ["Find the first qualifying rank", "Trouver le premier rang admissible"],
    [
      "Initialize at rank 2. Keep the previous ratio before moving the pair and compare unrounded ratios. Stop at the first accepted change. This criterion measures successive changes.",
      "Initialise au rang 2. Conserve le rapport précédent avant de décaler le couple et compare les rapports non arrondis. Arrête à la première variation admise. Ce critère mesure les variations successives.",
    ],
    [
      code(
        "a ← 1\nb ← 1\nv ← 1\nn ← 2\nRépéter\n    ancien ← v\n    c ← a+b\n    a ← b\n    b ← c\n    n ← n+1\n    v ← b/a\nJusqu'à Abs(v-ancien) <= 0.0001",
      ),
      note(
        "At rank 13 the change is about 0.000078 and the ratio is 233/144.",
        "Au rang 13 la variation vaut environ 0.000078 et le rapport vaut 233/144.",
      ),
    ],
    [
      "Read the changes in rank order.",
      "Lis les variations par rang croissant.",
    ],
    [
      "Choose the first value at most ε.",
      "Choisis la première valeur au plus égale à ε.",
    ],
    trace(
      [
        "Give the first rank satisfying Δ ≤ ε in the displayed sequence.",
        "Donne le premier rang vérifiant Δ ≤ ε dans la suite affichée.",
      ],
      ["n"],
      [
        ["ε=0.1\n4 → 0.5\n5 → 0.1667\n6 → 0.0667", 6],
        ["ε=0.2\n4 → 0.5\n5 → 0.1667\n6 → 0.0667", 5],
        ["ε=0.001\n11 → 0.000535\n12 → 0.000204", 11],
        ["ε=0.0003\n11 → 0.000535\n12 → 0.000204", 12],
      ],
      [
        "The first qualifying change determines the rank.",
        "La première variation admissible détermine le rang.",
      ],
    ),
  ),
);
const topics = { orderOf, thue, pascal, fibWindow, golden };
export const book = { ...topics, sequenceReview: assessment(topics) };
