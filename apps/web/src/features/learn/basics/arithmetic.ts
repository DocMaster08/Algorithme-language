import { mission, sequence, type Move } from "./mission.js";
const pairs = [
  [15, 27],
  [27, 15],
  [15, 12],
  [12, 3],
  [3, 0],
] as const;
const lines = [
  "Retourner a",
  "a ← b",
  "aux ← a",
  "Jusqu’à b = 0",
  "b ← aux mod b",
];
const factors = [60, 30, 15, 5, 1];
const primes = ["2", "3", "5"];
const split = [2, 2, 3, 5];
export const arithmetic = {
  commonDivisor: mission(
    ["Cut equal pieces", "Découpe des morceaux égaux"],
    [
      "Two ribbons measure 15 and 27 units. Tap the largest piece length that divides both ribbons with no leftover.",
      "Deux rubans mesurent 15 et 27 unités. Touche la plus grande longueur qui découpe les deux rubans sans reste.",
    ],
    [
      {
        ruler: [15, 27],
        question: [
          "Which length fits both exactly?",
          "Quelle longueur convient aux deux rubans ?",
        ],
        choices: ["1", "3", "5", "9"],
        answer: 1,
      },
    ],
    { ruler: [15, 27, 3], code: "PGCD(15, 27) = 3" },
    [
      "5 divides 15 and 9 divides 27. Check the other ribbon too.",
      "5 divise 15 et 9 divise 27. Vérifie aussi l’autre ruban.",
    ],
    [
      "The greatest common divisor gives five pieces on one ribbon and nine on the other.",
      "Le plus grand commun diviseur donne cinq morceaux sur un ruban et neuf sur l’autre.",
    ],
  ),
  euclid: mission(
    ["Activity 1 · Follow the remainders", "Activité 1 · Suis les restes"],
    [
      "Find the PGCD of 15 and 27. Choose the remainder a MOD b at each step. The next pair is the old divisor b and that remainder. Stop when the remainder reaches 0.",
      "Cherche le PGCD de 15 et 27. Choisis le reste a MOD b à chaque étape. Le nouveau couple contient l’ancien diviseur b et ce reste. Arrête-toi au reste 0.",
    ],
    pairs.slice(0, -1).map(([a, b], i): Move => {
      const correct = a % b;
      const options = [b, a + b];
      options.splice(i % 3, 0, correct);
      return {
        ruler: [a, b],
        slots: [
          ["a", String(a)],
          ["b", String(b)],
          ["a mod b", "?"],
        ],
        code: `PGCD(${a}, ${b}) → PGCD(${b}, ?)`,
        question: [
          `What remains after dividing ${a} by ${b}?`,
          `Quel est le reste de ${a} divisé par ${b} ?`,
        ],
        choices: options.map(String),
        answer: i % 3,
        miss: [
          `Remove ${Math.floor(a / b)} groups of ${b} from ${a}.`,
          `Retire ${Math.floor(a / b)} groupes de ${b} à ${a}.`,
        ],
      };
    }),
    { code: pairs.map(([a, b]) => `PGCD(${a}, ${b})`).join(" → ") + " = 3" },
    [
      "If a is smaller than b, the remainder is a.",
      "Si a est inférieur à b, le reste vaut a.",
    ],
    [
      "The last nonzero remainder is 3. Replacing (a,b) with (b,a mod b) preserves their common divisors.",
      "Le dernier reste non nul vaut 3. Remplacer (a,b) par (b,a mod b) conserve les diviseurs communs.",
    ],
  ),
  euclidCode: mission(
    ["Activity 1 · Build PGCD", "Activité 1 · Construis PGCD"],
    [
      "For positive inputs, assemble the body of Euclid’s loop, its stop condition and the return. Then run the function on your own pair.",
      "Pour des entrées positives, assemble la boucle d’Euclide, son arrêt et le retour. Essaie ensuite ton propre couple.",
    ],
    sequence(
      lines,
      [2, 1, 4, 3, 0],
      [
        [
          "Which line saves a for the remainder calculation?",
          "Quelle ligne conserve a pour calculer le reste ?",
        ],
        [
          "How does the old divisor become the new dividend?",
          "Comment faire de l’ancien diviseur le nouveau dividende ?",
        ],
        [
          "How do we use the saved value to compute the new divisor?",
          "Comment calculer le nouveau diviseur avec la valeur sauvegardée ?",
        ],
        [
          "When must we stop to avoid dividing by zero?",
          "Quand faut-il s’arrêter pour éviter de diviser par zéro ?",
        ],
        [
          "Which variable holds the last nonzero divisor to return?",
          "Quelle variable contient le dernier diviseur non nul à renvoyer ?",
        ],
      ],
    ).map((m) => ({ ...m, code: "Répéter\n" + m.code })),
    {
      code: "Répéter\n  aux ← a\n  a ← b\n  b ← aux mod b\nJusqu’à b = 0\nRetourner a",
    },
    [
      "Keep the old a in aux. When b reaches zero, return a.",
      "Sauvegarde a dans aux. Quand b atteint zéro, renvoie a.",
    ],
    [
      "A zero remainder ends the loop. The runnable version checks b before dividing, so it also handles a zero second input.",
      "Un reste nul termine la boucle. La version exécutable teste b avant la division et accepte aussi zéro comme second argument.",
    ],
  ),
  multiples: mission(
    ["Meet at the first common multiple", "Trouve le premier multiple commun"],
    [
      "Two bells ring every 6 and 8 minutes. Jump by 8 and test each landing until both bells ring together.",
      "Deux cloches sonnent toutes les 6 et 8 minutes. Avance par sauts de 8 et teste chaque arrivée jusqu’à la première sonnerie commune.",
    ],
    [8, 16, 24].map((x, i) => ({
      ruler: [x, 24, 6],
      code: `${x} mod 6 = ${x % 6}`,
      question: [
        `At minute ${x}, what should we do?`,
        `À la minute ${x}, que faire ?`,
      ],
      choices: [
        ["Add 8", "Ajouter 8"],
        ["Stop", "Arrêter"],
      ],
      answer: i === 2 ? 1 : 0,
    })),
    { ruler: [24, 24, 6], code: "PPCM(6, 8) = 24" },
    [
      "Add the larger number until the smaller one divides the candidate exactly.",
      "Ajoute le plus grand nombre jusqu’à ce que le plus petit divise exactement le candidat.",
    ],
    [
      "24 is the least positive common multiple. It is both 3 × 8 and 4 × 6.",
      "24 est le plus petit commun multiple positif. Il vaut à la fois 3 × 8 et 4 × 6.",
    ],
  ),
  countDivisors: mission(
    ["Mark every divisor", "Marque tous les diviseurs"],
    [
      "Is 7 prime? Select every positive integer that divides 7 without a remainder, from smallest to largest. Include 1 and 7, then count the divisors.",
      "7 est-il premier ? Touche tous les entiers positifs qui divisent 7 sans reste, du plus petit au plus grand. Inclus 1 et 7, puis compte les diviseurs.",
    ],
    [0, 6].map((answer, i) => ({
      tiles: {
        name: "7 mod i = 0",
        hideIndices: true,
        items: ["1", "2", "3", "4", "5", "6", "7"],
        marked: i ? [0] : [],
      },
      question: [
        "Which divisor comes next?",
        "Quel est le prochain diviseur ?",
      ],
      answer,
    })),
    { code: "nb = 2 → Premier(7) = Vrai" },
    [
      "A divisor leaves a remainder of zero. Try dividing by the number itself.",
      "Un diviseur donne un reste nul. Essaie de diviser par le nombre lui-même.",
    ],
    [
      "A prime is greater than 1 and has exactly two positive divisors, 1 and itself.",
      "Un nombre premier est supérieur à 1 et possède exactement deux diviseurs positifs, 1 et lui-même.",
    ],
  ),
  primeStop: mission(
    ["Stop on the first factor", "Arrête-toi au premier facteur"],
    [
      "Try the second method on 21. A single divisor between 2 and 20 proves it is composite.",
      "Essaie la seconde méthode sur 21. Un seul diviseur entre 2 et 20 suffit pour le déclarer composé.",
    ],
    [2, 3].map((i) => ({
      code: `21 mod ${i} = ${21 % i}`,
      question: ["Continue or return Faux?", "Continuer ou renvoyer Faux ?"],
      choices: [["Continue", "Continuer"], "Retourner Faux"],
      answer: i - 2,
    })),
    { code: "21 = 3 × 7" },
    [
      "A nonzero remainder rules out this divisor only. A zero remainder ends the search.",
      "Un reste non nul élimine uniquement ce diviseur. Un reste nul termine la recherche.",
    ],
    [
      "Both methods return Faux for 21. Compare their results on 1, 2 and a larger prime.",
      "Les deux méthodes renvoient Faux pour 21. Compare leurs résultats sur 1, 2 et un nombre premier plus grand.",
    ],
  ),
  product: mission(
    ["Grow a factorial", "Construis une factorielle"],
    [
      "Four students line up. Trace the product 1 × 2 × 3 × 4 to count the possible orders.",
      "Quatre élèves se mettent en rang. Suis le produit 1 × 2 × 3 × 4 pour compter les ordres possibles.",
    ],
    [
      {
        code: "f ← …\nPour i de 1 à 4 Faire\n  f ← f * i\nFin Pour",
        question: [
          "Choose the starting product.",
          "Choisis le produit initial.",
        ],
        choices: ["0", "1", "4"],
        answer: 1,
      },
      ...[1, 1, 2, 6].map((f, k): Move => ({
        slots: [
          ["i", String(k + 1)],
          ["f", String(f)],
        ],
        code: `f ← ${f} * ${k + 1}`,
        question: ["What is the new product?", "Quel est le nouveau produit ?"],
        choices:
          k % 2
            ? [String(f * (k + 1)), String(f + k + 1)]
            : [String(f + k + 1), String(f * (k + 1))],
        answer: k % 2 ? 0 : 1,
      })),
    ],
    { code: "4! = 24" },
    [
      "Multiply the previous product by i. Starting with zero would keep it at zero.",
      "Multiplie le produit précédent par i. Une initialisation à zéro donnerait toujours zéro.",
    ],
    [
      "There are 24 orders. With zero students the loop is empty and 0! stays at 1.",
      "Il existe 24 ordres. Avec zéro élève la boucle est vide et 0! reste égal à 1.",
    ],
  ),
  factorTree: mission(
    ["Split 60 into primes", "Décompose 60 en facteurs premiers"],
    [
      "Keep dividing by the smallest possible prime. Build the factor array one cell at a time, including repeated factors.",
      "Divise toujours par le plus petit nombre premier possible. Construis le tableau des facteurs case par case, répétitions comprises.",
    ],
    split.map((v, i) => ({
      tiles: {
        name: "Fact",
        items: split.map((x, k) => (k < i ? String(x) : "·")),
        cursor: i,
      },
      code: `n = ${factors[i]}   ·   f = ${i}`,
      question: [
        "Which prime divides n next?",
        "Quel nombre premier divise n maintenant ?",
      ],
      choices: primes,
      answer: primes.indexOf(String(v)),
    })),
    {
      tiles: { name: "Fact", items: split.map(String) },
      code: "60 = 2 × 2 × 3 × 5",
    },
    [
      "Try 2 again after a successful division. Increase the trial divisor only when a remainder appears.",
      "Réessaie 2 après une division exacte. Augmente le diviseur uniquement quand le reste est non nul.",
    ],
    [
      "At n = 1 the product is complete. Fact[0] through Fact[3] hold the four prime factors.",
      "À n = 1, le produit est complet. Fact[0] à Fact[3] contiennent les quatre facteurs premiers.",
    ],
  ),
};
