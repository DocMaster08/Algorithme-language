import { choose, enter, tape, unit } from "./activities.js";
const sub = [
  "Subtract the smaller value once from the larger. Leave the smaller unchanged.",
  "Retire une fois la plus petite valeur de la plus grande. Garde la plus petite.",
] as const;
const weight = [
  "Start at weight 0 on the right. Multiply each digit by the base raised to its weight.",
  "Commence au poids 0 à droite. Multiplie chaque chiffre par la base élevée à son poids.",
] as const;
const binary = [
  "Keep the leading zeros inside each group.",
  "Conserve les zéros initiaux dans chaque groupe.",
] as const;
const digits = "0123456789ABCDEF";

export const numberMethods = {
  differences: unit(
    ["Subtraction and remainders", "Différences et restes"],
    [
      "Why do two PGCD methods agree?",
      "Pourquoi deux méthodes donnent-elles le même PGCD ?",
    ],
    [
      "For positive x and y, subtracting the smaller from the larger preserves every common divisor. Stop on equality. A remainder performs several subtractions at once. In that version stop when y is zero.",
      "Pour x et y positifs, soustraire le plus petit du plus grand conserve les diviseurs communs. Arrête-toi à l’égalité. Le reste regroupe plusieurs soustractions. Dans cette version, arrête-toi quand y vaut zéro.",
    ],
    [
      "(18, 6) → (12, 6) → (6, 6). With remainders, (18, 6) → (6, 0). Both return 6.",
      "(18, 6) → (12, 6) → (6, 6). Avec les restes, (18, 6) → (6, 0). Les deux renvoient 6.",
    ],
    {
      title: ["Two paths from 120 and 50", "Deux chemins depuis 120 et 50"],
      prompt: [
        "Tap the larger number to reduce it. At equality, switch to recursive calls and trace the remainder method.",
        "Touche le plus grand nombre pour le réduire. À l’égalité, passe aux appels récursifs et suis la méthode des restes.",
      ],
      moves: [
        ...[
          [120, 50],
          [70, 50],
          [20, 50],
          [20, 30],
          [20, 10],
        ].map((a) => ({
          ...tape("x, y", a),
          question: ["Which number changes?", "Quel nombre change ?"] as const,
          answer: Number(a[1]! > a[0]!),
        })),
        enter(
          { code: "(10, 10)\nQuoi(x,y) → Quoi(y,x MOD y)" },
          [
            "Back at (120,50), what is the next y?",
            "De retour à (120,50), quel est le prochain y ?",
          ],
          20,
          ["Remove two groups of 50.", "Retire deux groupes de 50."],
        ),
        enter(
          {
            stack: ["Quoi(120,50)", "Quoi(50,20)", "Quoi(20,10)", "Quoi(10,0)"],
            code: "Si y = 0 Alors Retourner x",
          },
          ["What value travels back up?", "Quelle valeur remonte ?"],
          10,
          ["Read x in the last call.", "Lis x dans le dernier appel."],
        ),
      ],
      result: { code: "PGCD(120,50) = 10" },
      hint: sub,
      success: [
        "Quoi is a recursive version of Euclid’s algorithm.",
        "Quoi est une version récursive de l’algorithme d’Euclide.",
      ],
    },
  ),
  factorFile: unit(
    ["A file of factorizations", "Un fichier de décompositions"],
    [
      "How do you keep the original number?",
      "Comment conserver le nombre initial ?",
    ],
    [
      "Choose 10 < p < q < 100000. Write the range on the first line of decomp.txt and display each factorization as you save it. Factor a copy of each integer from p through q, separating prime factors with dots. Try the same divisor again after an exact division.",
      "Choisis 10 < p < q < 100000. Inscris les bornes en première ligne de decomp.txt et affiche chaque décomposition en l’enregistrant. Décompose une copie de chaque entier de p à q inclus. Sépare les facteurs premiers par des points et réessaie le même diviseur après une division exacte.",
    ],
    [
      "For 18 the successive quotients are 9, 3, 1. Write 18=2.3.3.",
      "Pour 18 les quotients successifs sont 9, 3, 1. Écris 18=2.3.3.",
    ],
    {
      title: ["Bac 2009 · decomp.txt", "Bac 2009 · decomp.txt"],
      prompt: [
        "Build the file for 34 through 36. Type only the factors after the equals sign, smallest first, separated by dots.",
        "Construis le fichier de 34 à 36. Saisis uniquement les facteurs après le signe égal, dans l’ordre croissant, séparés par des points.",
      ],
      moves: ["2.17", "5.7", "2.2.3.3"].map((v, i, a) =>
        enter(
          {
            code: [
              "34 36",
              ...a.slice(0, i).map((s, j) => `${34 + j}=${s}`),
              `${34 + i}=?`,
            ].join("\n"),
          },
          ["Type the prime factors.", "Saisis les facteurs premiers."],
          v,
          [
            "Multiply your factors to check. Keep repeated factors.",
            "Multiplie les facteurs pour vérifier. Conserve les répétitions.",
          ],
        ),
      ),
      result: { code: "34 36\n34=2.17\n35=5.7\n36=2.2.3.3" },
      hint: [
        "Try 2, then 3, then 5. Stop when the quotient is 1.",
        "Essaie 2, puis 3, puis 5. Arrête-toi au quotient 1.",
      ],
      success: [
        "Each line links the original integer to all its prime factors.",
        "Chaque ligne relie l’entier initial à tous ses facteurs premiers.",
      ],
    },
  ),
  series: unit(
    ["A sum of powers", "Une somme de puissances"],
    ["How can we reuse a term?", "Comment réutiliser un terme ?"],
    [
      "For S = 1 + x/1! + … + xⁿ/n!, start with term = 1 and S = 1. Multiply the previous term by x/i at step i, then add the new term to S.",
      "Pour S = 1 + x/1! + … + xⁿ/n!, pars de terme = 1 et S = 1. À l’étape i, multiplie le terme précédent par x/i puis ajoute le nouveau terme à S.",
    ],
    [
      "For x = 3, the first two updates give 3 then 4.5. The sum is 8.5.",
      "Pour x = 3, les deux premiers termes calculés valent 3 puis 4.5. La somme vaut 8.5.",
    ],
    {
      title: ["One multiplication per term", "Une multiplication par terme"],
      prompt: [
        "Take x = 2 and n = 3. Distinguish the current term from the accumulated sum.",
        "Prends x = 2 et n = 3. Distingue le terme courant de la somme accumulée.",
      ],
      moves: [
        choose(
          { code: "t ← 1\ns ← 1\nPour i de 1 à n Faire" },
          ["Which update produces xⁱ/i! ?", "Quelle mise à jour donne xⁱ/i! ?"],
          ["t ← t*x", "t ← t*x/i", "t ← s*x/i"],
          1,
        ),
        enter(
          { code: "t₀ = 1    t₁ = 2    t₂ = 2" },
          [
            "What is S after two updates?",
            "Que vaut S après deux mises à jour ?",
          ],
          5,
          ["Include the initial 1.", "Inclus le 1 initial."],
        ),
        choose(
          { code: "t₃ = 2 × 2/3" },
          [
            "Which is the sum through i = 3?",
            "Quelle est la somme jusqu’à i = 3 ?",
          ],
          ["4/3", "19/3", "15/3"],
          1,
        ),
      ],
      result: { code: "S₃ = 1 + 2 + 2 + 4/3 = 19/3" },
      hint: [
        "Add each term exactly once, including the initial 1.",
        "Ajoute chaque terme une fois, y compris le 1 initial.",
      ],
      success: [
        "The factor x/i accounts for both the extra power and the next factorial factor.",
        "Le facteur x/i tient compte de la puissance et de la factorielle.",
      ],
    },
  ),
  arrangements: unit(
    ["Arrangements and binomials", "Arrangements et binôme"],
    [
      "How much does order change a count?",
      "Que change l’ordre dans un dénombrement ?",
    ],
    [
      "An arrangement chooses p distinct items in order from n. Multiply p decreasing factors starting at n. Divide by p! to ignore order and get C(n,p). In (a+b)ⁿ, the coefficient of aⁿ⁻ᵖbᵖ is C(n,p).",
      "Un arrangement choisit p éléments distincts et ordonnés parmi n. Multiplie p facteurs décroissants depuis n. Divise par p! pour oublier l’ordre et obtenir C(n,p). Dans (a+b)ⁿ, le coefficient de aⁿ⁻ᵖbᵖ vaut C(n,p).",
    ],
    [
      "Four runners give 4 × 3 = 12 podiums of two people but only 6 pairs.",
      "Quatre coureurs donnent 4 × 3 = 12 podiums de deux personnes mais seulement 6 paires.",
    ],
    {
      title: ["From AB to (a+b)²", "De AB à (a+b)²"],
      prompt: [
        "Count the ordered and unordered pairs of A, B and C. Then use combinations to complete the binomial expansion.",
        "Compte les paires ordonnées puis non ordonnées de A, B et C. Utilise ensuite les combinaisons pour compléter le développement.",
      ],
      moves: [
        enter(
          tape("S", ["A", "B", "C"]),
          [
            "How many ordered pairs without repetition?",
            "Combien de paires ordonnées sans répétition ?",
          ],
          6,
          ["Three choices, then two.", "Trois choix puis deux."],
        ),
        enter(
          tape("S", ["AB", "AC", "BA", "BC", "CA", "CB"]),
          [
            "If AB and BA count once, how many pairs?",
            "Si AB et BA comptent une fois, combien de paires ?",
          ],
          3,
          ["Divide by 2!.", "Divise par 2!."],
        ),
        enter(
          { code: "C(5,2) = C(5,3)" },
          ["What is their common value?", "Quelle est leur valeur commune ?"],
          10,
          ["Calculate 5 × 4 / 2.", "Calcule 5 × 4 / 2."],
        ),
        enter(
          { code: "(2+3)² = 2² + ? × 2 × 3 + 3²" },
          ["Missing coefficient?", "Coefficient manquant ?"],
          2,
          ["Find C(2,1).", "Cherche C(2,1)."],
        ),
      ],
      result: { code: "4 + 12 + 9 = 25" },
      hint: [
        "The p chosen positions for b determine each term.",
        "Les p positions choisies pour b déterminent chaque terme.",
      ],
      success: [
        "The same coefficients appear in Pascal’s triangle. C(n,0) and C(n,n) are 1.",
        "On retrouve les coefficients du triangle de Pascal. C(n,0) et C(n,n) valent 1.",
      ],
    },
  ),
  divisibility: unit(
    ["Divisibility rules", "Règles de divisibilité"],
    ["Which digits matter?", "Quels chiffres comptent ?"],
    [
      "For 2 test the units, for 3 the digit sum, for 4 the last two digits, for 5 a final 0 or 5. For 6 require both 2 and 3. For 7 repeat |N DIV 10 − 2 × (N MOD 10)| until below 14, then accept 0 or 7.",
      "Pour 2 teste les unités, pour 3 la somme des chiffres, pour 4 les deux derniers chiffres, pour 5 une fin en 0 ou 5. Pour 6 exige 2 et 3. Pour 7 répète |N DIV 10 − 2 × (N MOD 10)| jusqu’à passer sous 14, puis accepte 0 ou 7.",
    ],
    [
      "203 gives |20 − 2×3| = 14, then |1 − 2×4| = 7. So 203 is divisible by 7.",
      "203 donne |20 − 2×3| = 14 puis |1 − 2×4| = 7. Donc 203 est divisible par 7.",
    ],
    {
      title: ["Reduce 17 381", "Réduire 17 381"],
      prompt: [
        "Test each number by the indicated rule. For 7, type each reduced value until it is below 14.",
        "Teste chaque nombre avec la règle indiquée. Pour 7, saisis chaque valeur réduite jusqu’à passer sous 14.",
      ],
      moves: [
        ...[
          [123, 3],
          [1204, 4],
          [12351, 4],
          [504, 5],
          [1235, 5],
          [123, 6],
        ].map(([n, d]) =>
          choose(
            tape("N", [...String(n)]),
            [`Is ${n} divisible by ${d}?`, `${n} est-il divisible par ${d} ?`],
            ["Vrai", "Faux"],
            Number(n! % d! !== 0),
          ),
        ),
        ...[17381, 1736, 161, 14].map((n) =>
          enter(
            {
              code: `N = ${n}    →    |${Math.floor(n / 10)} − 2 × ${n % 10}|`,
            },
            ["Next value?", "Valeur suivante ?"],
            Math.abs(Math.floor(n / 10) - 2 * (n % 10)),
            ["Use the absolute value.", "Prends la valeur absolue."],
          ),
        ),
      ],
      result: { code: "17381 → 1736 → 161 → 14 → 7" },
      hint: [
        "Use the last two digits for 4. A multiple of 6 must also be even.",
        "Prends les deux derniers chiffres pour 4. Un multiple de 6 doit aussi être pair.",
      ],
      success: [
        "The final 7 confirms that 17 381 is a multiple of 7.",
        "Le 7 final confirme que 17 381 est un multiple de 7.",
      ],
    },
  ),
  encodeBase: unit(
    ["From decimal to another base", "Du décimal vers une autre base"],
    ["Why reverse the remainders?", "Pourquoi inverser les restes ?"],
    [
      "In base b the digits run from 0 to b−1. Divide by b until the quotient is 0. Each remainder gives the next digit from right to left. In base 16, A through F represent 10 through 15.",
      "En base b, les chiffres vont de 0 à b−1. Divise par b jusqu’au quotient 0. Chaque reste donne un chiffre de droite à gauche. En base 16, A à F représentent 10 à 15.",
    ],
    [
      "26 = 1 × 16 + 10, so 26 is 1A in hexadecimal, 32 in octal and 11010 in binary.",
      "26 = 1 × 16 + 10, donc 26 s’écrit 1A en hexadécimal, 32 en octal et 11010 en binaire.",
    ],
    {
      title: ["Collect the remainders", "Collecter les restes"],
      prompt: [
        "Convert 10 to binary, then 5347 to hexadecimal. Enter each hexadecimal remainder as one symbol, then type the full result.",
        "Convertis 10 en binaire puis 5347 en hexadécimal. Saisis chaque reste hexadécimal avec un symbole, puis écris le résultat complet.",
      ],
      moves: [
        enter(
          { code: "10 → 5 → 2 → 1 → 0\nMOD 2 → 0, 1, 0, 1" },
          ["Binary for 10?", "Écriture binaire de 10 ?"],
          "1010",
          ["Read from the last remainder back.", "Pars du dernier reste."],
        ),
        ...[5347, 334, 20, 1].map((n) =>
          enter(
            {
              code: `${n} = 16 × ${Math.floor(n / 16)} + ?\n10 11 12 13 14 15\n A  B  C  D  E  F`,
            },
            ["Which hexadecimal digit?", "Quel chiffre hexadécimal ?"],
            digits[n % 16]!,
            [
              "Subtract 16 times the quotient.",
              "Soustrais 16 fois le quotient.",
            ],
          ),
        ),
        enter(
          { code: "MOD 16 → 3, E, 4, 1" },
          ["Type the hexadecimal number.", "Écris le nombre hexadécimal."],
          "14E3",
          ["Start with 1.", "Commence par 1."],
        ),
      ],
      result: { code: "5347₁₀ = 14E3₁₆" },
      hint: [
        "The first remainder is the rightmost digit.",
        "Le premier reste est le chiffre de droite.",
      ],
      success: [
        "Only the divisor and digit alphabet change between bases.",
        "Seuls le diviseur et les symboles changent selon la base.",
      ],
    },
  ),
  decodeBase: unit(
    ["Place values and groups", "Poids et regroupements"],
    ["When can we skip decimal?", "Quand éviter le passage par le décimal ?"],
    [
      "In base b a digit at position k from the right weighs bᵏ, starting at k = 0. Since 16 = 2⁴ and 8 = 2³, one hexadecimal digit maps to four bits and one octal digit to three. Group from the right.",
      "En base b, le chiffre de rang k depuis la droite a pour poids bᵏ, avec k = 0 au départ. Comme 16 = 2⁴ et 8 = 2³, un chiffre hexadécimal correspond à quatre bits et un chiffre octal à trois. Regroupe depuis la droite.",
    ],
    [
      "C5₁₆ = 1100 0101₂. For octal, pad on the left to get 011 000 101₂ = 305₈.",
      "C5₁₆ = 1100 0101₂. Pour l’octal, complète à gauche pour obtenir 011 000 101₂ = 305₈.",
    ],
    {
      title: ["Read 1E5A", "Décoder 1E5A"],
      prompt: [
        "Convert two values to decimal. Then enter four bits per hexadecimal digit and finish by reading groups of three as octal.",
        "Convertis deux valeurs en décimal. Saisis ensuite quatre bits par chiffre hexadécimal et termine en lisant des groupes de trois en octal.",
      ],
      moves: [
        enter(
          { code: "1001101₂ = 64 + 8 + 4 + 1" },
          ["Decimal value?", "Valeur décimale ?"],
          77,
          weight,
        ),
        enter(
          { code: "1E5A₁₆ = 4096 + 14×256 + 5×16 + 10" },
          ["Decimal value?", "Valeur décimale ?"],
          7770,
          weight,
        ),
        ...[..."1E5A"].map((d, i) =>
          enter(
            tape("16", [..."1E5A"], [i]),
            [`Four bits for ${d}?`, `Quatre bits pour ${d} ?`],
            digits.indexOf(d).toString(2).padStart(4, "0"),
            binary,
          ),
        ),
        enter(
          { code: "101 111 011" },
          [
            "Enter the three octal digits.",
            "Saisis les trois chiffres octaux.",
          ],
          "573",
          [
            "Each group has weights 4, 2, 1.",
            "Chaque groupe a les poids 4, 2, 1.",
          ],
        ),
      ],
      result: { code: "1E5A₁₆ = 0001 1110 0101 1010₂\n101111011₂ = 573₈" },
      hint: weight,
      success: [
        "Powers of two let us change the grouping without changing the value.",
        "Les puissances de deux permettent de regrouper les bits sans changer la valeur.",
      ],
    },
  ),
};
