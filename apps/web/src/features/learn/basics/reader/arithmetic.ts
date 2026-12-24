import {
  skill,
  unit,
  assessment,
  predict,
  practice,
  ints,
} from "./practice.js";
import { code, flow, note, same, table } from "./model.js";
const euclidCode = unit(
  ["Activity 1 · Greatest common divisor", "Activité 1 · Le PGCD"],
  [
    "Trace Euclid’s algorithm and use the final nonzero value.",
    "Déroule l’algorithme d’Euclide et utilise la dernière valeur non nulle.",
  ],
  skill(
    ["Cut equal pieces", "Découper des morceaux égaux"],
    [
      "Two ribbons measure 15 and 27 cm. The longest piece that fits both exactly is their greatest common divisor (PGCD). After cutting 15 from 27, the remaining 12 must also fit those pieces. That is why replacing a pair by the divisor and remainder preserves the answer.",
      "Deux rubans mesurent 15 et 27 cm. La plus grande longueur qui divise les deux sans reste est leur PGCD. Après avoir retiré 15 de 27, les 12 cm restants doivent aussi être divisibles par cette longueur. Remplacer le couple par le diviseur et le reste conserve donc le résultat.",
    ],
    [
      flow(same("(15,27)"), same("(27,15)"), same("(15,12)")),
      note(
        "When a < b, a MOD b equals a. The first step simply exchanges the values.",
        "Si a < b, a MOD b vaut a. La première étape échange simplement les valeurs.",
      ),
    ],
    ["Replace (a,b) by (b,a MOD b).", "Remplace (a,b) par (b,a MOD b)."],
    [
      "Stop when the second value reaches zero.",
      "Arrête-toi quand la deuxième valeur atteint zéro.",
    ],
    (v) => {
      const k = v + 3;
      return predict(
        [
          "Fill the three remaining remainders and give the PGCD.",
          "Complète les trois restes manquants et donne le PGCD.",
        ],
        `(${5 * k}, ${9 * k}) → (${9 * k}, ${5 * k})`,
        [
          `${9 * k} MOD ${5 * k}`,
          `${5 * k} MOD ${4 * k}`,
          `${4 * k} MOD ${k}`,
          "PGCD",
        ],
        [4 * k, k, 0, k],
        [
          "At (a,0), the answer is a. Never evaluate MOD 0.",
          "Au couple (a,0), le résultat est a. Ne calcule jamais MOD 0.",
        ],
      );
    },
  ),
  skill(
    ["Save the dividend", "Sauvegarder le dividende"],
    [
      "Both updates need the old pair. Store the old a in aux before replacing it. Otherwise a MOD b would become b MOD b and give zero immediately.",
      "Les deux mises à jour utilisent l’ancien couple. Sauvegarde a dans aux avant de le remplacer. Sinon a MOD b deviendrait b MOD b et donnerait immédiatement zéro.",
    ],
    [
      table(
        [same("a"), same("b"), same("a MOD b")],
        ["27", "15", "12"],
        ["15", "12", "3"],
        ["12", "3", "0"],
        ["3", "0", "—"],
      ),
    ],
    [
      "Which variable still holds the original dividend?",
      "Quelle variable contient encore le dividende initial ?",
    ],
    [
      "Assign the remainder of the saved value divided by b to b.",
      "Affecte à b le reste de la division de la valeur sauvegardée par b.",
    ],
    (v) => {
      const z = ["aux", "ancien", "memo", "copie"][v]!;
      return practice(
        "←",
        [
          "Write the missing assignment in the PGCD loop. All variables are integers.",
          "Complète la boucle du PGCD par l’affectation manquante. Toutes les variables sont entières.",
        ],
        ints(
          "a,b," + z,
          `Lire(a,b)\nTant que b <> 0 Faire\n    ${z} ← a\n    a ← b\n    □\nFin Tant que\nÉcrire(a)`,
        ),
        `b ← ${z} MOD b`,
        [
          ["15\n27", "3"],
          ["35\n14", "7"],
          ["8\n5", "1"],
          ["9\n9", "9"],
        ],
        [
          "Each positive divisor is replaced by a smaller remainder.",
          "Chaque diviseur positif est remplacé par un reste plus petit.",
        ],
      );
    },
  ),
);
const multiples = unit(
  ["Least common multiple", "Le PPCM"],
  [
    "Find the first positive meeting time of two repeating events.",
    "Trouve le premier instant positif où deux événements périodiques coïncident.",
  ],
  skill(
    ["Two bells", "Deux cloches"],
    [
      "Bells ring every 4 and 6 minutes. Both ring now. Their next meeting is the smallest positive number divisible by both periods, the PPCM.",
      "Deux cloches sonnent toutes les 4 et 6 minutes. Elles sonnent ensemble maintenant. Leur prochaine rencontre est le plus petit multiple commun strictement positif des deux périodes, le PPCM.",
    ],
    [
      table(
        [
          ["Period", "Période"],
          ["Next rings", "Sonneries suivantes"],
        ],
        ["4", "4 · 8 · 12 · 16"],
        ["6", "6 · 12 · 18"],
      ),
    ],
    [
      "List multiples of the larger period.",
      "Énumère les multiples de la plus grande période.",
    ],
    [
      "Take the first also divisible by the smaller period.",
      "Garde le premier divisible aussi par la plus petite période.",
    ],
    (v) => {
      const a = v + 2;
      return predict(
        [
          "Give the first two positive times when both bells ring together.",
          "Donne les deux premiers instants strictement positifs où les cloches sonnent ensemble.",
        ],
        `${2 * a} min · ${3 * a} min`,
        ["1", "2"],
        [6 * a, 12 * a],
        [
          "The second meeting is twice the PPCM.",
          "La deuxième rencontre a lieu au double du PPCM.",
        ],
      );
    },
  ),
  skill(
    ["Keep the step fixed", "Garder un pas fixe"],
    [
      "Start at the larger number and add that same number each time. Test before adding because the first candidate might already work.",
      "Pars du plus grand nombre et ajoute toujours ce même nombre. Teste avant d’ajouter car le premier candidat peut déjà convenir.",
    ],
    [
      code(
        "pasFixe ← Max(a,b)\npetit ← Min(a,b)\ncandidat ← pasFixe\nTant que candidat MOD petit <> 0 Faire\n    candidat ← candidat + pasFixe\nFin Tant que\nRetourner candidat",
      ),
    ],
    [
      "Count the additions, not the tests.",
      "Compte les additions et non les tests.",
    ],
    [
      "For an exact multiple the loop runs zero times.",
      "Pour un multiple exact la boucle ne fait aucun tour.",
    ],
    (v) => {
      const a = [4, 3, 5, 6][v]!,
        b = [8, 5, 10, 8][v]!,
        l = [8, 15, 10, 24][v]!;
      return predict(
        [
          "Start at Max(a,b) and step by that maximum. Count additions and give the PPCM.",
          "Pars de Max(a,b) avec ce même pas. Compte les additions et donne le PPCM.",
        ],
        `a = ${a}   b = ${b}`,
        ["+", "PPCM"],
        [l / b - 1, l],
        [
          "The starting candidate requires no addition.",
          "Le candidat initial ne demande aucune addition.",
        ],
      );
    },
  ),
);
const primeStop = unit(
  ["Two primality tests", "Deux tests de primalité"],
  [
    "Count all divisors, then stop at the first decisive divisor.",
    "Compte les diviseurs puis apprends à t’arrêter au premier diviseur décisif.",
  ],
  skill(
    ["Exactly two divisors", "Exactement deux diviseurs"],
    [
      "A prime is greater than 1 and has exactly two positive divisors, 1 and itself. Count successful MOD tests from 1 through n. For 1 these two names refer to the same divisor.",
      "Un nombre premier est supérieur à 1 et possède exactement deux diviseurs positifs, 1 et lui-même. Compte les restes nuls de 1 à n inclus. Pour 1, ces deux diviseurs se confondent.",
    ],
    [
      table(
        [same("n"), ["Divisors", "Diviseurs"], same("nb = 2")],
        ["1", "1", "Faux"],
        ["2", "1, 2", "Vrai"],
        ["9", "1, 3, 9", "Faux"],
      ),
      code(
        "nb ← 0\nPour i de 1 à n Faire\n    Si n MOD i = 0 Alors\n        nb ← nb + 1\n    Fin Si\nFin Pour\nRetourner nb = 2",
      ),
    ],
    ["Include 1 and n.", "Inclus 1 et n."],
    ["List each divisor once.", "Note chaque diviseur une seule fois."],
    (v) =>
      predict(
        [
          "Count the positive divisors and decide whether n is prime (Vrai/Faux).",
          "Compte les diviseurs positifs et indique si n est premier (Vrai/Faux).",
        ],
        "n = " + [7, 12, 1, 11][v],
        ["nb", "Premier(n)"],
        [[2, 6, 1, 2][v]!, v === 0 || v === 3 ? "Vrai" : "Faux"],
        [
          "Only a count of two establishes primality.",
          "Seul un total de deux établit la primalité.",
        ],
      ),
  ),
  skill(
    ["Stop at a counterexample", "S’arrêter au premier contre-exemple"],
    [
      "For n > 1, a single divisor between 2 and n − 1 is enough to reject n. If i reaches n, none was found. The extra guard rejects 1.",
      "Pour n > 1, un seul diviseur entre 2 et n − 1 suffit à rejeter n. Si i atteint n, aucun n’a été trouvé. La garde supplémentaire exclut 1.",
    ],
    [
      code(
        "i ← 2\nTant que (i < n) ET (n MOD i <> 0) Faire\n    i ← i + 1\nFin Tant que\nRetourner (n > 1) ET (i = n)",
      ),
    ],
    ["Start with i = 2.", "Pars de i = 2."],
    [
      "At the first zero remainder, keep i.",
      "Au premier reste nul, conserve i.",
    ],
    (v) => {
      const n = [15, 2, 25, 13][v]!;
      return predict(
        [
          "Starting at 2, give the first divisor (possibly n) and the Boolean result.",
          "À partir de 2, donne le premier diviseur trouvé (éventuellement n) et le résultat booléen.",
        ],
        "n = " + n,
        ["i", "Premier(n)"],
        [[3, 2, 5, 13][v]!, v % 2 ? "Vrai" : "Faux"],
        [
          "A divisor smaller than n proves it composite.",
          "Un diviseur entre 2 et n − 1 prouve que n est composé.",
        ],
      );
    },
  ),
);
const product = unit(
  ["Factorial as a running product", "La factorielle par produit successif"],
  [
    "Trace the accumulator and handle the empty product.",
    "Suis l’accumulateur et traite le produit vide.",
  ],
  skill(
    ["One new factor per pass", "Un facteur de plus par tour"],
    [
      "After pass i, f holds i!. Multiply the previous result by i instead of recomputing the earlier factors.",
      "Après le tour i, f contient i!. Multiplie le résultat précédent par i sans recalculer les premiers facteurs.",
    ],
    [flow(same("2! = 2"), same("3! = 6"), same("4! = 24"))],
    ["Use f ← f * i.", "Applique f ← f * i."],
    [
      "Increase i before the next product.",
      "Augmente i avant le produit suivant.",
    ],
    (v) => {
      const i = v + 2,
        f = [2, 6, 24, 120][v]!;
      return predict(
        [
          "Give f after the next two passes.",
          "Donne f après les deux prochains tours.",
        ],
        `i = ${i}   f = ${f}\nf ← f * i`,
        ["i = " + (i + 1), "i = " + (i + 2)],
        [f * (i + 1), f * (i + 1) * (i + 2)],
        [
          "Each multiplication extends the preceding factorial.",
          "Chaque multiplication prolonge la factorielle précédente.",
        ],
      );
    },
  ),
  skill(
    ["What happens at zero?", "Que se passe-t-il pour zéro ?"],
    [
      "Set the product to 1 before the loop. When n = 0 there is nothing to multiply, so the accumulator stays at 1.",
      "Initialise le produit à 1 avant la boucle. Pour n = 0, il n’y a rien à multiplier et l’accumulateur garde la valeur 1.",
    ],
    [
      code(
        "Fonction Factorielle(n: entier): entier\nDébut\n    f ← 1\n    Pour i de 1 à n Faire\n        f ← f * i\n    Fin Pour\n    Retourner f\nFin",
      ),
    ],
    ["Make one pass per factor.", "Effectue un tour par facteur."],
    [
      "Multiply the current product by the counter.",
      "Multiplie le produit courant par le compteur.",
    ],
    (v) => {
      const z = ["p", "produit", "acc", "total"][v]!;
      return practice(
        "Pour",
        [
          "Write a Pour loop over i to calculate n! in the given integer accumulator.",
          "Écris une boucle Pour sur i qui calcule n! dans l’accumulateur entier fourni.",
        ],
        ints("i,n," + z, `Lire(n)\n${z} ← 1\n□\nÉcrire(${z})`),
        `Pour i de 1 à n Faire\n    ${z} ← ${z} * i\nFin Pour`,
        [
          ["5", "120"],
          ["0", "1"],
          ["2", "2"],
          ["7", "5040"],
        ],
        [
          "Starting at zero would make every product zero.",
          "Commencer la multiplication à zéro annulerait tous les produits.",
        ],
      );
    },
  ),
);
const factorTree = unit(
  ["Prime factorisation", "Décomposition en facteurs premiers"],
  [
    "Collect all prime factors, including repeated ones, in an array.",
    "Range dans un tableau tous les facteurs premiers, même répétés.",
  ],
  skill(
    ["Try the same divisor again", "Réessayer le même diviseur"],
    [
      "Try i = 2. On exact division record i and divide n by i. Only increase i after a failed test. That way no copy of a factor is lost.",
      "Essaie i = 2. Si la division est exacte, note i et divise n par i. Augmente i seulement après un échec pour garder toutes les répétitions.",
    ],
    [flow(same("12"), same("÷2 → 6"), same("÷2 → 3"), same("÷3 → 1"))],
    [
      "Use the smallest possible divisor.",
      "Utilise le plus petit diviseur possible.",
    ],
    [
      "Check the product of all three factors.",
      "Vérifie le produit des trois facteurs.",
    ],
    (v) => {
      const a = [
        [2, 2, 5],
        [2, 3, 3],
        [3, 3, 5],
        [2, 5, 5],
      ][v]!;
      return predict(
        [
          "Give the three prime factors in ascending order.",
          "Donne les trois facteurs premiers dans l’ordre croissant.",
        ],
        "n = " + a.reduce((x, y) => x * y),
        ["T[0]", "T[1]", "T[2]"],
        a,
        [
          "The product must reconstruct n exactly.",
          "Le produit doit redonner exactement n.",
        ],
      );
    },
  ),
  skill(
    ["Store before advancing", "Ranger avant d’avancer"],
    [
      "f counts the stored factors. It is also the next free index. Return both the array and the count by reference. At n = 1 there is nothing left to factor.",
      "f compte les facteurs rangés. C’est aussi le prochain indice libre. Transmets le tableau et le compteur par référence. À n = 1 il ne reste rien à décomposer.",
    ],
    [
      code(
        "Procédure FactPremier(@T: TAB ; @f: entier ; n: entier)\nDébut\n    i ← 2\n    f ← 0\n    Tant que n > 1 Faire\n        Si n MOD i = 0 Alors\n            T[f] ← i\n            f ← f + 1\n            n ← n DIV i\n        Sinon\n            i ← i + 1\n        Fin Si\n    Fin Tant que\nFin",
      ),
      note(
        "Choose TAB large enough for every repeated factor.",
        "Prévois assez de cases dans TAB pour tous les facteurs répétés.",
      ),
    ],
    [
      "Count every factor, including duplicates.",
      "Compte chaque facteur, doublons compris.",
    ],
    [
      "The last occupied index is f − 1.",
      "Le dernier indice rempli vaut f − 1.",
    ],
    (v) =>
      predict(
        [
          "After storing the prime factors from index 0, give the count, last used index and last factor.",
          "Après rangement des facteurs premiers depuis l’indice 0, donne l’effectif, le dernier indice rempli et le dernier facteur.",
        ],
        "n = " + [16, 21, 72, 11][v],
        ["f", "f − 1", "T[f−1]"],
        [[4, 2, 5, 1][v]!, [3, 1, 4, 0][v]!, [2, 7, 3, 11][v]!],
        [
          "The final factor is the largest prime divisor.",
          "Le dernier facteur est le plus grand diviseur premier.",
        ],
      ),
  ),
);
const topics = { euclidCode, multiples, primeStop, product, factorTree };
export const arithmeticPages = {
  ...topics,
  arithmeticReview: assessment(topics),
};
