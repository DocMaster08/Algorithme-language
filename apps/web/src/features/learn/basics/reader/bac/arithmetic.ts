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
import { numberMethods as a } from "../../bac/arithmetic.js";
const differences = topic(
  a.differences,
  [
    code(
      "Tant que x ≠ y Faire\n    Si x > y Alors\n        x ← x-y\n    Sinon\n        y ← y-x\n    Fin Si\nFin Tant que",
    ),
    code(
      "Tant que y ≠ 0 Faire\n    r ← x MOD y\n    x ← y\n    y ← r\nFin Tant que",
    ),
  ],
  [
    "In the subtraction method change only the larger value.",
    "Dans la méthode des différences modifie seulement la plus grande valeur.",
  ],
  [
    "For the remainder method start the new pair with y.",
    "Dans la méthode des restes commence le nouveau couple par y.",
  ],
  trace(
    [
      "Give the next x and y after one subtraction, then the next x and y after one Euclidean remainder step from the same original pair.",
      "Donne les nouveaux x et y après une soustraction puis les nouveaux x et y après une étape des restes depuis le même couple de départ.",
    ],
    ["x (−)", "y (−)", "x (MOD)", "y (MOD)"],
    [
      ["21, 6", 15, 6, 6, 3],
      ["8, 12", 8, 4, 12, 8],
      ["27, 9", 18, 9, 9, 0],
      ["17, 5", 12, 5, 5, 2],
    ],
    [
      "Euclid replaces the pair with the divisor and the remainder.",
      "Euclide remplace le couple par le diviseur et le reste.",
    ],
  ),
  skill(
    ["Find the first common multiple", "Chercher le premier multiple commun"],
    [
      "For positive x and y, try successive multiples of x until one is divisible by y. Check the result with PGCD × PPCM = x × y.",
      "Pour x et y positifs teste les multiples successifs de x jusqu’au premier divisible par y. Vérifie le résultat avec PGCD × PPCM = x × y.",
    ],
    [
      code("m ← x\nTant que m MOD y ≠ 0 Faire\n    m ← m+x\nFin Tant que"),
      flow(same("x=6, y=4"), same("6"), same("12")),
    ],
    ["Start at x.", "Pars de x."],
    [
      "Use the original x as the fixed step.",
      "Utilise x initial comme pas fixe.",
    ],
    trace(
      [
        "Find the greatest common divisor and least positive common multiple.",
        "Trouve le plus grand diviseur commun et le plus petit multiple commun positif.",
      ],
      ["PGCD", "PPCM"],
      [
        ["8, 12", 4, 24],
        ["7, 5", 1, 35],
        ["9, 9", 9, 9],
        ["12, 18", 6, 36],
      ],
      [
        "The product of both answers equals the original product.",
        "Le produit des deux réponses égale le produit initial.",
      ],
    ),
  ),
);
const factorFile = topic(
  a.factorFile,
  [
    code(
      'Ouvrir("decomp.txt", F, "w")\nÉcrire_nl(F,ConvCh(p)+" "+ConvCh(q))\nPour i de p à q Faire\n    ligne ← ConvCh(i)+"="+Facteurs(i)\n    Écrire_nl(F,ligne)\n    Écrire(ligne)\nFin Pour\nFermer(F)',
    ),
  ],
  ["Start with divisor 2.", "Commence avec le diviseur 2."],
  [
    "After dividing, test the same divisor again.",
    "Après la division réessaie le même diviseur.",
  ],
  trace(
    [
      "Write only the prime factors in ascending order separated by dots.",
      "Écris seulement les facteurs premiers en ordre croissant séparés par des points.",
    ],
    ["Facteurs(n)"],
    [
      ["24", "2.2.2.3"],
      ["49", "7.7"],
      ["45", "3.3.5"],
      ["31", "31"],
    ],
    [
      "The product of all the factors reconstructs n.",
      "Le produit des facteurs redonne n.",
    ],
  ),
  skill(
    [
      "Test primes and perfect numbers",
      "Tester les nombres premiers et parfaits",
    ],
    [
      "A prime exceeds one and has no divisor from 2 through its square root. A perfect number equals the sum of all its smaller positive divisors. For 28 the sum is 1+2+4+7+14.",
      "Un nombre premier dépasse un et n’a aucun diviseur de 2 à sa racine carrée incluse. Un nombre parfait égale la somme de ses diviseurs positifs strictement inférieurs. Pour 28 la somme vaut 1+2+4+7+14.",
    ],
    [
      code(
        "d ← 2\nTant que (d*d <= n) ET (n MOD d ≠ 0) Faire\n    d ← d+1\nFin Tant que\nRetourner (n > 1) ET (d*d > n)",
      ),
    ],
    ["Count proper divisors only.", "Compte seulement les diviseurs propres."],
    [
      "One has no smaller positive divisors.",
      "Un n’a aucun diviseur positif plus petit.",
    ],
    trace(
      [
        "Give Vrai or Faux for primality, then the sum of proper divisors and Vrai or Faux for perfection.",
        "Donne Vrai ou Faux pour la primalité, la somme des diviseurs propres et Vrai ou Faux pour la perfection.",
      ],
      ["Premier(n)", "s", "Parfait(n)"],
      [
        ["6", "Faux", 6, "Vrai"],
        ["13", "Vrai", 1, "Faux"],
        ["1", "Faux", 0, "Faux"],
        ["10", "Faux", 8, "Faux"],
      ],
      [
        "Check the divisor count separately from the sum.",
        "Vérifie séparément le nombre et la somme des diviseurs.",
      ],
    ),
  ),
);
const series = topic(
  a.series,
  [
    code(
      "terme ← 1\ns ← 1\nPour i de 1 à n Faire\n    terme ← terme*x/i\n    s ← s+terme\nFin Pour",
    ),
  ],
  ["The term of rank zero is one.", "Le terme de rang zéro vaut un."],
  ["At i = 2 divide the square by two.", "À i = 2 divise le carré par deux."],
  trace(
    [
      "For 1 + x + x²/2, give the final term and the total.",
      "Pour 1 + x + x²/2 donne le dernier terme et le total.",
    ],
    ["x²/2", "s"],
    [
      ["x=2", 2, 5],
      ["x=1", 0.5, 2.5],
      ["x=4", 8, 13],
      ["x=5", 12.5, 18.5],
    ],
    [
      "The new term is added after its update.",
      "Le terme s’ajoute après sa mise à jour.",
    ],
  ),
  skill(
    ["Reuse powers and factorials", "Réutiliser puissances et factorielles"],
    [
      "Both x⁰ and 0! equal one for positive x. From rank i−1 multiply the numerator by x and denominator by i. Updating the quotient directly avoids recomputing both products.",
      "Pour x positif, x⁰ et 0! valent un. Depuis le rang i−1 multiplie le numérateur par x et le dénominateur par i. La mise à jour directe du quotient évite de recalculer les deux produits.",
    ],
    [flow(same("x²/2!"), same("× x/3"), same("x³/3!"))],
    ["Keep the old term on the right.", "Garde le terme précédent à droite."],
    ["Use real division by i.", "Divise par i avec la division réelle."],
    (v) => {
      const k = ["terme", "t", "u", "valeur"][v]!;
      return practice(
        "←",
        [
          `Update ${k} to xⁱ/i! from the previous term.`,
          `Mets à jour ${k} pour obtenir xⁱ/i! à partir du terme précédent.`,
        ],
        body(
          `x,s,${k}: réel\ni,n: entier`,
          `Lire(x)\nLire(n)\n${k} ← 1\ns ← 1\nPour i de 1 à n Faire\n    □\n    s ← s+${k}\nFin Pour\nÉcrire(s)`,
        ),
        `${k} ← ${k}*x/i`,
        [
          ["1\n2", "2.5"],
          ["3\n3", "13"],
          ["2\n1", "3"],
        ],
        [
          "Each update accounts for one more factor in both products.",
          "Chaque mise à jour ajoute un facteur aux deux produits.",
        ],
      );
    },
  ),
);
const arrangements = topic(
  a.arrangements,
  [
    code(
      "a ← 1\nPour i de 0 à p-1 Faire\n    a ← a*(n-i)\nFin Pour\nc ← a DIV Fact(p)",
    ),
  ],
  ["Choose without replacement.", "Choisis sans remise."],
  [
    "Each unordered group has p! orders.",
    "Chaque groupe possède p! ordres possibles.",
  ],
  trace(
    [
      "Give the number of ordered choices then unordered groups without replacement.",
      "Donne le nombre de choix ordonnés puis de groupes sans remise.",
    ],
    ["A(n,p)", "C(n,p)"],
    [
      ["n=5  p=2", 20, 10],
      ["n=5  p=3", 60, 10],
      ["n=6  p=2", 30, 15],
      ["n=4  p=4", 24, 1],
    ],
    [
      "Dividing by p! removes order.",
      "Diviser par p! élimine l’effet de l’ordre.",
    ],
  ),
  skill(
    ["Check the binomial expansion", "Vérifier la formule du binôme"],
    [
      "Sum C(n,p) × aⁿ⁻ᵖ × bᵖ for p from 0 to n. Include both endpoints with coefficient one. Compare with the direct power (a+b)ⁿ.",
      "Additionne C(n,p) × aⁿ⁻ᵖ × bᵖ pour p de 0 à n. Inclus les extrémités de coefficient un. Compare avec la puissance directe (a+b)ⁿ.",
    ],
    [
      code(
        "s ← 0\nPour p de 0 à n Faire\n    s ← s + Comb(n,p)*Puis(a,n-p)*Puis(b,p)\nFin Pour",
      ),
      note(
        "For n = 2 the three terms are a², 2ab and b².",
        "Pour n = 2 les trois termes sont a², 2ab et b².",
      ),
    ],
    ["Begin at p = 0.", "Commence à p = 0."],
    [
      "Raise the sum to n for a check.",
      "Élève la somme à la puissance n pour vérifier.",
    ],
    trace(
      [
        "Give the number of terms and the sum of the expansion.",
        "Indique le nombre de termes et la somme du développement.",
      ],
      [["Terms", "Termes"], "s"],
      [
        ["(2+3)²", 3, 25],
        ["(4+2)³", 4, 216],
        ["(1+4)³", 4, 125],
        ["(1+1)⁴", 5, 16],
      ],
      [
        "There are n+1 terms including p = 0.",
        "Il y a n+1 termes en comptant p = 0.",
      ],
    ),
  ),
);

const divisibility = topic(
  a.divisibility,
  [
    table(
      [same("n"), same("2"), same("3"), same("4"), same("5"), same("6")],
      ["120", "✓", "✓", "✓", "✓", "✓"],
      ["18", "✓", "✓", "×", "×", "✓"],
    ),
  ],
  [
    "For 4 inspect the last two digits.",
    "Pour 4 regarde les deux derniers chiffres.",
  ],
  [
    "For 6 require both parity and a digit sum divisible by 3.",
    "Pour 6 vérifie la parité et une somme de chiffres divisible par 3.",
  ],
  trace(
    [
      "Enter Vrai or Faux for divisibility by each divisor.",
      "Écris Vrai ou Faux pour la divisibilité par chaque diviseur.",
    ],
    ["4", "5", "6"],
    [
      ["504", "Vrai", "Faux", "Vrai"],
      ["1235", "Faux", "Vrai", "Faux"],
      ["130", "Faux", "Vrai", "Faux"],
      ["132", "Vrai", "Faux", "Vrai"],
    ],
    [
      "Each divisor must leave remainder zero.",
      "Chaque diviseur retenu doit laisser un reste nul.",
    ],
  ),
  skill(
    ["Reduce the test for seven", "Réduire le test de sept"],
    [
      "Separate the last digit and double it. Subtract this double from the remaining prefix and take the absolute value. Repeat while the result is at least 14.",
      "Isole le dernier chiffre et double-le. Soustrais ce double du préfixe restant et prends la valeur absolue. Recommence tant que la valeur atteint au moins 14.",
    ],
    [
      code(
        "Tant que n >= 14 Faire\n    n ← Abs(n DIV 10 - 2*(n MOD 10))\nFin Tant que\nRetourner (n = 0) OU (n = 7)",
      ),
    ],
    ["14 still requires a step.", "14 exige encore une étape."],
    ["Both 0 and 7 qualify.", "0 et 7 conviennent."],
    trace(
      [
        "Give the final reduced number below 14 and Vrai or Faux for divisibility by 7.",
        "Donne la valeur finale réduite sous 14 et Vrai ou Faux pour la divisibilité par 7.",
      ],
      ["n", "n MOD 7 = 0"],
      [
        ["21", 0, "Vrai"],
        ["52", 1, "Faux"],
        ["49", 7, "Vrai"],
        ["64", 2, "Faux"],
      ],
      [
        "The transformation preserves divisibility by seven.",
        "La transformation conserve la divisibilité par sept.",
      ],
    ),
  ),
);
const encodeBase = topic(
  a.encodeBase,
  [flow(same("26 DIV 16 = 1"), same("26 MOD 16 = 10 → A"), same("1A"))],
  [
    "Use the remainder for the rightmost digit.",
    "Utilise le reste pour le chiffre de droite.",
  ],
  ["10 through 15 correspond to A through F.", "De 10 à 15 on utilise A à F."],
  trace(
    [
      "Give the first decimal remainder and the complete hexadecimal word without a prefix.",
      "Donne le premier reste en décimal et le mot hexadécimal complet sans préfixe.",
    ],
    ["n MOD 16", ["Hexadecimal", "Hexadécimal"]],
    [
      ["31", 15, "1F"],
      ["42", 10, "2A"],
      ["192", 0, "C0"],
      ["255", 15, "FF"],
    ],
    [
      "Read the remainders in reverse order.",
      "Lis les restes en ordre inverse.",
    ],
  ),
  skill(
    ["Keep a single zero", "Conserver un seul zéro"],
    [
      "Use Répéter so zero also produces a digit. For bases up to 10 prepend ConvCh of each remainder. For larger bases use the digit at the remainder index in 0123456789ABCDEF.",
      "Utilise Répéter pour que zéro produise aussi un chiffre. Jusqu\'à la base 10 ajoute ConvCh du reste en tête. Au-delà prends le symbole à l’indice du reste dans 0123456789ABCDEF.",
    ],
    [
      code(
        'ch ← ""\nRépéter\n    ch ← ConvCh(n MOD b)+ch\n    n ← n DIV b\nJusqu’à n = 0',
      ),
    ],
    ["Start with the units bit.", "Commence par le bit des unités."],
    ["Keep any zero between two ones.", "Garde les zéros entre deux uns."],
    trace(
      [
        "Convert the nonnegative decimal integer to binary without leading zeros. Represent zero by 0.",
        "Convertis l’entier décimal positif ou nul en binaire sans zéros en tête. Représente zéro par 0.",
      ],
      ["Base 2"],
      [
        ["10", "1010"],
        ["0", "0"],
        ["17", "10001"],
        ["13", "1101"],
      ],
      [
        "The final remainder becomes the leading digit.",
        "Le dernier reste devient le premier chiffre.",
      ],
    ),
  ),
);
const decodeBase = topic(
  a.decodeBase,
  [
    code(
      "s ← 0\nPour i de 0 à Long(ch)-1 Faire\n    s ← s*b + Chiffre(ch[i])\nFin Pour",
    ),
    note(
      "Chiffre maps a valid character to its value. In base 16, B gives 11.",
      "Chiffre associe un caractère valide à sa valeur. En base 16 B donne 11.",
    ),
  ],
  ["Start at the left with zero.", "Pars de zéro à gauche."],
  [
    "Multiply by the base before adding the digit.",
    "Multiplie par la base avant d’ajouter le chiffre.",
  ],
  trace(
    ["Convert to decimal.", "Convertis en décimal."],
    ["Base 10"],
    [
      ["1011₂", 11],
      ["2A₁₆", 42],
      ["11001₂", 25],
      ["1F₁₆", 31],
    ],
    [
      "Each digit shifts the previous result by one place.",
      "Chaque chiffre décale le résultat précédent d’un rang.",
    ],
  ),
  skill(
    ["Reorganize the bits", "Regrouper les bits"],
    [
      "Expand each hexadecimal digit into four bits, keeping leading zeros. To convert to octal, group the resulting bits in threes from the right. Pad the leftmost group only.",
      "Développe chaque chiffre hexadécimal en quatre bits avec les zéros initiaux. Pour passer à l’octal regroupe les bits par trois depuis la droite. Complète seulement le groupe de gauche.",
    ],
    [
      flow(same("1E5A"), same("0001 1110 0101 1010")),
      flow(same("101 111 011"), same("573₈")),
    ],
    [
      "Use exactly eight bits for two hex digits.",
      "Utilise exactement huit bits pour deux chiffres hexadécimaux.",
    ],
    [
      "For octal, add one zero on the left before grouping.",
      "Pour l’octal ajoute un zéro à gauche avant de regrouper.",
    ],
    trace(
      [
        "Give eight binary digits without spaces, then the octal value without leading zeros.",
        "Donne huit chiffres binaires sans espaces puis la valeur octale sans zéros en tête.",
      ],
      ["Base 2", "Base 8"],
      [
        ["1A₁₆", "00011010", "32"],
        ["FF₁₆", "11111111", "377"],
        ["81₁₆", "10000001", "201"],
        ["2F₁₆", "00101111", "57"],
      ],
      [
        "The same bits can be grouped into fours or threes.",
        "Les mêmes bits peuvent être groupés par quatre ou par trois.",
      ],
    ),
  ),
);
const topics = {
  differences,
  factorFile,
  series,
  arrangements,
  divisibility,
  encodeBase,
  decodeBase,
};
export const book = {
  ...topics,
  numberReview: assessment(
    topics,
    (id, i) => i === 0 || ["series", "divisibility", "decodeBase"].includes(id),
  ),
};
