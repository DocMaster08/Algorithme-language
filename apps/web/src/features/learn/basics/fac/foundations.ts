import { lesson, choose, enter, cells, pick } from "./activity.js";
import { gcd, accounts, bishop, multiples } from "./exercises.js";
const marks = [9, 12, 7, 16];
const mat = [4, 0, 9, 0, 8, 7, 1, 6, 0];
export const foundations = {
  facDeclare: lesson(
    ["Inline declarations", "Déclarations dans le code"],
    ["Where does each value belong?", "Où placer chaque valeur ?"],
    [
      "Give the algorithm a name. Before Début, Const names fixed values, Types describes new shapes and Var reserves named storage. Start a name with a letter and use letters, digits or underscores after it. Lire fills a variable from input. The arrow replaces its value. Écrire displays an expression.",
      "Donne un nom à l’algorithme. Avant Début, Const nomme les valeurs fixes, Types décrit de nouveaux types et Var réserve les variables. Commence un nom par une lettre, puis utilise des lettres, chiffres ou tirets bas. Lire remplit une variable, la flèche remplace sa valeur et Écrire affiche une expression.",
    ],
    [
      "With Const tarif : Entier = 3 and Var nb : Entier, reading 4 into nb makes Écrire(nb * tarif) display 12.",
      "Avec Const tarif : Entier = 3 et Var nb : Entier, si Lire(nb) lit 4, Écrire(nb * tarif) affiche 12.",
    ],
    ["Price a bus ride", "Calcule le prix du trajet"],
    [
      "Keep the ticket price fixed at 2. Declare a passenger count, read it and predict the total for five people.",
      "Fixe le billet à 2. Déclare le nombre de passagers, lis-le puis prévois le total pour cinq personnes.",
    ],
    [
      choose(
        { code: "Algorithme Bus\n…\nVar nb : Entier\nDébut" },
        ["Which line fixes the price?", "Quelle ligne fixe le prix ?"],
        ["Var prix : Entier", "Const prix : Entier = 2", "prix ← 2"],
        1,
      ),
      choose(
        { code: "Début\n  …\n  Écrire(nb * prix)\nFin" },
        ["Which line gets the count?", "Quelle ligne lit l’effectif ?"],
        ["Lire(nb)", "Lire(prix)", "Écrire(nb)"],
        0,
      ),
      enter(
        {
          slots: [
            ["prix", "2"],
            ["nb", "5"],
          ],
        },
        ["What number is printed?", "Quel nombre est affiché ?"],
        10,
        ["Multiply the two values.", "Multiplie les deux valeurs."],
      ),
    ],
    {
      code: "Algorithme Bus\nConst prix : Entier = 2\nVar nb : Entier\nDébut\n  Lire(nb)\n  Écrire(nb * prix)\nFin",
    },
    [
      "Lire needs a variable. Only the number of riders changes.",
      "Lire attend une variable. Seul le nombre de passagers change.",
    ],
    [
      "Changing the input leaves prix fixed at 2.",
      "Changer l’entrée laisse prix fixé à 2.",
    ],
  ),
  facArithmetic: lesson(
    ["Three inputs, three results", "Trois entrées, trois résultats"],
    [
      "When does division lose information?",
      "Quand la division perd-elle de l’information ?",
    ],
    [
      "Multiplication and division come before addition. Use parentheses to divide an entire sum. DIV keeps the integer quotient and MOD gives the remainder. A mean can have a fractional part, so store it in a Réel.",
      "Multiplication et division passent avant l’addition. Les parenthèses permettent de diviser une somme entière. DIV donne le quotient entier et MOD le reste. Une moyenne peut avoir une partie décimale, donc utilise un Réel.",
    ],
    [
      "For 2, 5 and 7 the sum is 14, the product is 70 and the mean is 14 / 3. Using DIV would give only 4.",
      "Pour 2, 5 et 7, la somme vaut 14, le produit 70 et la moyenne 14 / 3. DIV donnerait seulement 4.",
    ],
    ["Keep the fraction", "Garde la partie décimale"],
    [
      "Use a = 2, b = 3 and c = 6. Calculate the product, choose the mean and check the remainder.",
      "Avec a = 2, b = 3 et c = 6, calcule le produit, choisis la moyenne puis vérifie le reste.",
    ],
    [
      enter(
        { code: "Lire(a, b, c)\np ← a * b * c" },
        ["What is p?", "Combien vaut p ?"],
        36,
        ["Multiply 2 by 3, then by 6.", "Multiplie 2 par 3, puis par 6."],
      ),
      choose(
        { code: "s ← a + b + c" },
        [
          "Which expression gives the exact mean before rounding?",
          "Quelle expression donne la moyenne avant arrondi ?",
        ],
        ["a + b + c / 3", "s DIV 3", "s / 3"],
        2,
      ),
      enter(
        { code: "11 = 3 × 3 + ?" },
        ["What is 11 MOD 3?", "Que vaut 11 MOD 3 ?"],
        2,
        ["Subtract 9 from 11.", "Retire 9 de 11."],
      ),
    ],
    {
      slots: [
        ["s", "11"],
        ["p", "36"],
        ["m", "11 / 3"],
      ],
    },
    [
      "The sum is 11. Keep all three inputs in the numerator.",
      "La somme vaut 11. Garde les trois entrées au numérateur.",
    ],
    [
      "The remainder explains why an integer quotient would change the mean.",
      "Le reste explique pourquoi le quotient entier changerait la moyenne.",
    ],
  ),
  facCalendar: lesson(
    ["Conditions and cases", "Conditions et choix multiples"],
    ["How many days does February have?", "Combien de jours compte février ?"],
    [
      "Selon selects a branch by value. Inside a branch, Si can test a more precise rule. A year divisible by 400 is leap. Otherwise it must be divisible by 4 without being divisible by 100. ET requires both tests, OU accepts either and XOR accepts exactly one.",
      "Selon sélectionne une branche par valeur. Dans une branche, Si affine la décision. Une année divisible par 400 est bissextile. Sinon, elle doit être divisible par 4 sans être divisible par 100. ET exige les deux tests, OU en accepte au moins un et XOR exactement un.",
    ],
    [
      "April is always 30 days. February 2000 has 29 days because 2000 MOD 400 = 0.",
      "Avril a toujours 30 jours. Février 2000 en a 29 car 2000 MOD 400 = 0.",
    ],
    ["Test two centuries", "Teste deux siècles"],
    [
      "Choose the branch for February, then apply the leap rule to 1900 and 2400.",
      "Choisis la branche de février puis applique la règle à 1900 et 2400.",
    ],
    [
      choose(
        {
          code: "Selon mois Faire\n  4, 6, 9, 11 : …\n  2 : …\n  Sinon : …\nFinSelon",
        },
        [
          "Which label needs a year test?",
          "Quelle étiquette demande de tester l’année ?",
        ],
        ["4, 6, 9, 11", "2", "Sinon"],
        1,
      ),
      choose(
        { code: "1900 MOD 400 = 300\n1900 MOD 100 = 0" },
        ["Days in February 1900?", "Jours en février 1900 ?"],
        ["28", "29"],
        0,
      ),
      choose(
        { code: "2400 MOD 400 = 0" },
        ["Days in February 2400?", "Jours en février 2400 ?"],
        ["28", "29"],
        1,
      ),
    ],
    { code: "b ← (an MOD 400 = 0) OU ((an MOD 4 = 0) ET (an MOD 100 # 0))" },
    [
      "A century needs the 400-year test. # means different.",
      "Pour un siècle, teste la divisibilité par 400. # signifie différent.",
    ],
    [
      "1900 fails the century exception. 2400 passes it.",
      "1900 échoue au test des siècles. 2400 le réussit.",
    ],
  ),
  facPerfect: lesson(
    ["Choosing a loop", "Choisir une boucle"],
    [
      "How do you find a perfect number?",
      "Comment reconnaître un nombre parfait ?",
    ],
    [
      "Pour visits known bounds, including the last one if reached. TantQue tests before each turn. Répéter tests after the body, useful for reading until n is positive. A positive integer is perfect if its smaller positive divisors add up to it.",
      "Pour parcourt des bornes connues, dernière borne incluse si elle est atteinte. TantQue teste avant chaque tour. Répéter teste après le corps, pratique pour lire jusqu’à obtenir n positif. Un entier positif est parfait si la somme de ses diviseurs positifs strictement inférieurs lui est égale.",
    ],
    [
      "For 6, try d from 1 to 6 DIV 2. Each of 1, 2 and 3 divides 6, and their sum is 6.",
      "Pour 6, essaie d de 1 à 6 DIV 2. Les nombres 1, 2 et 3 divisent 6 et leur somme vaut 6.",
    ],
    ["Test 28", "Teste 28"],
    [
      "Set the loop bound, keep only divisors and prepare to test a second number.",
      "Fixe la borne, garde les diviseurs puis prépare le test d’un deuxième nombre.",
    ],
    [
      enter(
        { code: "Pour d De 1 à n DIV 2 Faire" },
        ["Last candidate for n = 28?", "Dernier candidat pour n = 28 ?"],
        14,
        ["Halve 28.", "Divise 28 par deux."],
      ),
      choose(
        { code: "Si … Alors\n  s ← s + d\nFinSi" },
        [
          "Which condition keeps divisors?",
          "Quelle condition garde les diviseurs ?",
        ],
        ["d MOD n = 0", "n MOD d = 0", "n DIV d = 0"],
        1,
      ),
      enter(
        cells("d", [1, 2, 4, 7, 14]),
        [
          "Add the five divisors. What is s?",
          "Additionne les cinq diviseurs. Que vaut s ?",
        ],
        28,
        [
          "Pair 14 with 7, then add 4, 2 and 1.",
          "Ajoute 7 à 14 puis 4, 2 et 1.",
        ],
      ),
      choose(
        { code: "Pour n De 2 à 30 Faire\n  …\n  Pour d De 1 à n DIV 2 Faire" },
        [
          "Which line starts a fresh sum for each n?",
          "Quelle ligne repart de zéro pour chaque n ?",
        ],
        ["s ← n", "d ← 0", "s ← 0"],
        2,
      ),
    ],
    { code: "1 + 2 + 4 + 7 + 14 = 28" },
    [
      "A divisor leaves no remainder. Reset the sum inside the outer loop.",
      "Un diviseur ne laisse aucun reste. Réinitialise la somme dans la boucle externe.",
    ],
    [
      "28 is perfect. Resetting s prevents one number from changing the next test.",
      "28 est parfait. Remettre s à zéro isole chaque test.",
    ],
  ),
  ...gcd,
  facAbove: lesson(
    ["Two passes over an array", "Deux parcours d’un tableau"],
    ["Why keep every mark?", "Pourquoi garder toutes les notes ?"],
    [
      "A Tableau [1..n] has n cells. The first pass reads and adds all marks. Only then is the class mean known. A second pass counts marks strictly above it. The declared lower bound determines the first valid index.",
      "Un Tableau [1..n] contient n cases. Le premier parcours lit et additionne les notes. On connaît alors la moyenne de la classe. Un second parcours compte les notes strictement supérieures. La borne inférieure déclarée fixe le premier indice valide.",
    ],
    [
      "With 8, 10 and 12 the mean is 10. Only 12 passes the strict comparison.",
      "Pour 8, 10 et 12, la moyenne est 10. Seule la note 12 passe le test strict.",
    ],
    [
      "Find the marks above the mean",
      "Repère les notes au-dessus de la moyenne",
    ],
    [
      "Compute the mean, then select each qualifying cell from left to right.",
      "Calcule la moyenne puis sélectionne les notes qui la dépassent, de gauche à droite.",
    ],
    [
      enter(
        cells("T", marks),
        [
          "The sum is 44. What is the mean?",
          "La somme vaut 44. Quelle est la moyenne ?",
        ],
        11,
        ["Divide by the number of marks.", "Divise par le nombre de notes."],
      ),
      pick(
        cells("T", marks),
        ["First mark above 11?", "Première note supérieure à 11 ?"],
        1,
        [
          "Start at index 1 and move right.",
          "Pars de l’indice 1 et avance vers la droite.",
        ],
      ),
      pick(
        cells("T", marks, [1]),
        ["Which later mark also passes?", "Quelle note suivante passe aussi ?"],
        3,
        ["Skip 7.", "Ignore 7."],
      ),
    ],
    cells("T", marks, [1, 3]),
    ["Compare each value with 44 / 4.", "Compare chaque valeur à 44 / 4."],
    [
      "12 and 16 qualify. The counter ends at 2.",
      "12 et 16 dépassent la moyenne. Le compteur vaut 2.",
    ],
  ),
  ...accounts,
  facGrid: lesson(
    ["Nested loops and matrices", "Boucles imbriquées et matrices"],
    [
      "How do row and column indices move?",
      "Comment évoluent les indices de ligne et de colonne ?",
    ],
    [
      "In M[i,j], i names the row and j the column. Scan each row by restarting j at 1. In a square of side n the main diagonal has j = i and the other has j = n + 1 − i.",
      "Dans M[i,j], i désigne la ligne et j la colonne. Parcours chaque ligne en repartant de j = 1. Pour un carré de côté n, la diagonale principale vérifie j = i et l’autre j = n + 1 − i.",
    ],
    [
      "In a 4 × 4 matrix the second row meets the diagonals at M[2,2] and M[2,3].",
      "Dans une matrice 4 × 4, la deuxième ligne coupe les diagonales en M[2,2] et M[2,3].",
    ],
    ["Clear the diagonals", "Annule les diagonales"],
    [
      "Count existing zeros, locate both diagonals on row 1, then predict the new zero count.",
      "Compte les zéros existants, repère les deux diagonales sur la ligne 1 puis prévois le nouveau total de zéros.",
    ],
    [
      enter(
        cells("M", mat, [], 3),
        [
          "How many zeros are already present?",
          "Combien de zéros vois-tu au départ ?",
        ],
        3,
        ["There is one per row.", "Il y en a un par ligne."],
      ),
      pick(
        cells("M", mat, [], 3),
        ["Select M[1,1].", "Sélectionne M[1,1]."],
        0,
        ["Both indices start at 1.", "Les deux indices commencent à 1."],
      ),
      pick(
        cells("M", mat, [0], 3),
        [
          "Select the other diagonal on row 1.",
          "Sélectionne l’autre diagonale sur la ligne 1.",
        ],
        2,
        ["Use column 4 − 1.", "Utilise la colonne 4 − 1."],
      ),
      enter(
        cells("M", mat, [0, 2, 4, 6, 8], 3),
        [
          "After clearing all highlighted cells, how many zeros in total?",
          "Après mise à zéro des cases colorées, combien de zéros au total ?",
        ],
        7,
        [
          "Five cells are marked. One is already zero.",
          "Cinq cases sont marquées. L’une vaut déjà zéro.",
        ],
      ),
    ],
    cells("M", [0, 0, 0, 0, 0, 7, 0, 6, 0], [0, 2, 4, 6, 8], 3),
    [
      "Count the center once and check the bottom right.",
      "Compte le centre une fois et vérifie le coin inférieur droit.",
    ],
    [
      "Four new zeros join the three original ones.",
      "Quatre nouveaux zéros s’ajoutent aux trois existants.",
    ],
  ),
  ...bishop,
};

export const modules = {
  facDecompose: lesson(
    ["One calculation per function", "Un calcul par fonction"],
    [
      "What is the contract of a function?",
      "Quel est le contrat d’une fonction ?",
    ],
    [
      "The header specifies inputs and a result type. Pass a value at the call site and use the result in an expression. A procedure performs an action such as printing a line. Split a large formula into operations you can test separately.",
      "L’en-tête précise les entrées et le type du résultat. Fournis une valeur à l’appel et utilise le résultat dans une expression. Une procédure réalise une action comme afficher une ligne. Découpe une formule en opérations faciles à tester.",
    ],
    [
      "For −5 and 3, the mean of the absolute values is (5 + 3) / 2 = 4. Taking the absolute value after averaging gives 1.",
      "Pour −5 et 3, la moyenne des valeurs absolues vaut (5 + 3) / 2 = 4. Prendre la valeur absolue après la moyenne donnerait 1.",
    ],
    ["Measure distance from zero", "Mesure la distance à zéro"],
    [
      "Find the mean distance for −7 and 2. Choose the order of calls and the type of the result.",
      "Calcule la distance moyenne pour −7 et 2. Choisis l’ordre des appels et le type du résultat.",
    ],
    [
      choose(
        { code: "x ← -7\ny ← 2" },
        [
          "Which expression measures both distances first?",
          "Quelle expression calcule d’abord les deux distances ?",
        ],
        ["Abs((x+y)/2)", "(Abs(x)+Abs(y))/2"],
        1,
      ),
      choose(
        { code: "Fonction Distance(x,y : Entier) : …" },
        ["Which type can hold 4.5?", "Quel type peut contenir 4,5 ?"],
        ["Réel", "Entier", "Booléen"],
        0,
      ),
    ],
    { code: "Distance ← (Abs(x) + Abs(y)) / 2" },
    [
      "Each call to Abs removes one sign. Division can produce a fraction.",
      "Chaque appel à Abs enlève un signe. La division peut donner une fraction.",
    ],
    [
      "Distance returns 4.5. A caller can print it or reuse it.",
      "Distance renvoie 4,5. L’appelant peut l’afficher ou la réutiliser.",
    ],
  ),
  facScope: lesson(
    ["Scope and results", "Portée et résultat"],
    [
      "Which variable does a name refer to?",
      "Quelle variable désigne un nom ?",
    ],
    [
      "A module inside the algorithm can read global declarations. A local declaration with the same name hides the global for that call. In V2 the function name holds its current result. Assigning it lets the calculation continue. Retourner exits immediately.",
      "Un module interne peut lire les déclarations globales. Une déclaration locale du même nom masque la globale pendant l’appel. En V2 le nom de la fonction contient son résultat courant. Une affectation laisse le calcul continuer. Retourner termine immédiatement l’appel.",
    ],
    [
      "With x = 8 outside and a local x = 2, F ← x then F ← F + 1 returns 3. The outside x stays 8.",
      "Avec x = 8 à l’extérieur et un x local égal à 2, F ← x puis F ← F + 1 renvoie 3. Le x extérieur reste à 8.",
    ],
    ["Track two namesakes", "Distingue les deux x"],
    [
      "The main program sets x to 10. Follow F(4), then read the original x.",
      "Le programme principal fixe x à 10. Suis F(4) puis retrouve le x initial.",
    ],
    [
      enter(
        {
          code: "Fonction F(x : Entier) : Entier\nDébut\n  F ← x\n  F ← F + 2\nFin",
        },
        ["What does F(4) return?", "Que renvoie F(4) ?"],
        6,
        [
          "Start at 4 and apply both assignments.",
          "Pars de 4 et applique les deux affectations.",
        ],
      ),
      enter(
        { code: "x ← 10\nÉcrire(F(4))\nÉcrire(x)" },
        [
          "Which number is printed last?",
          "Quel nombre est affiché en dernier ?",
        ],
        10,
        [
          "The parameter exists only inside F.",
          "Le paramètre n’existe que dans F.",
        ],
      ),
    ],
    {
      slots: [
        ["F(4)", "6"],
        ["x", "10"],
      ],
    },
    [
      "The parameter x receives the actual argument 4.",
      "Le paramètre x reçoit l’argument effectif 4.",
    ],
    [
      "F changes its own result. The global x is untouched.",
      "F modifie son résultat. Le x global reste intact.",
    ],
  ),
  facSwap: lesson(
    ["Value and address", "Valeur et adresse"],
    [
      "When does a procedure change its caller?",
      "Quand une procédure modifie-t-elle les données de l’appelant ?",
    ],
    [
      "A formal parameter names an input inside a module. The actual argument is supplied by the caller. By value, the parameter holds a copy. Var links the parameter to the caller’s storage and requires a writable argument.",
      "Un paramètre formel nomme une entrée du module. L’argument effectif vient de l’appelant. Par valeur, le paramètre contient une copie. Var relie le paramètre à la case de l’appelant et exige une variable modifiable.",
    ],
    [
      "Doubler(x) with x ← 2 * x doubles a local copy. With Var x, Doubler(a) changes a itself.",
      "Doubler(x) avec x ← 2 * x double une copie locale. Avec Var x, Doubler(a) modifie a lui-même.",
    ],
    ["Swap without losing a value", "Échange sans perte"],
    [
      "Swap a = 3 and b = 8 in the caller. Choose the header and protect the old a before overwriting it.",
      "Échange a = 3 et b = 8 chez l’appelant. Choisis l’en-tête et protège l’ancien a avant de le remplacer.",
    ],
    [
      choose(
        { code: "Echanger(a,b)" },
        [
          "Which parameters change both originals?",
          "Quels paramètres modifient les deux originaux ?",
        ],
        ["x,y : Entier", "Var x : Entier, y : Entier", "Var x,y : Entier"],
        2,
      ),
      choose(
        { code: "…\nx ← y\ny ← tmp" },
        ["What must tmp remember?", "Que doit mémoriser tmp ?"],
        ["tmp ← x", "tmp ← y"],
        0,
      ),
      enter(
        {
          slots: [
            ["x", "8"],
            ["tmp", "3"],
          ],
        },
        [
          "What is b after the last assignment?",
          "Que vaut b après la dernière affectation ?",
        ],
        3,
        ["y refers to b.", "y désigne b."],
      ),
    ],
    {
      slots: [
        ["a", "8"],
        ["b", "3"],
      ],
    },
    [
      "Both parameters need Var. Save the value that will disappear first.",
      "Les deux paramètres exigent Var. Sauve la valeur qui va disparaître en premier.",
    ],
    [
      "The temporary variable preserves 3 while x takes 8.",
      "La variable temporaire garde 3 pendant que x reçoit 8.",
    ],
  ),
  facRows: lesson(
    ["Modules on a matrix", "Modules sur une matrice"],
    [
      "Which module decides whether a row is printed?",
      "Quel module décide d’afficher une ligne ?",
    ],
    [
      "SommeLigne(M,i) visits columns while i stays fixed. Its local sum starts at zero for each call. The caller checks parity and calls AfficherLigne only when the sum is even. Keeping output separate makes the sum reusable.",
      "SommeLigne(M,i) parcourt les colonnes en gardant i fixe. Sa somme locale repart de zéro à chaque appel. L’appelant teste la parité et appelle AfficherLigne seulement si la somme est paire. Séparer l’affichage permet de réutiliser la somme.",
    ],
    [
      "A row containing 1, 3 and 6 is printed because 10 MOD 2 = 0.",
      "Une ligne contenant 1, 3 et 6 est affichée car 10 MOD 2 = 0.",
    ],
    ["Filter whole rows", "Filtre les lignes"],
    [
      "Add each row separately. Select the call that displays only the even-sum row.",
      "Additionne chaque ligne séparément. Choisis l’appel qui affiche uniquement la ligne de somme paire.",
    ],
    [
      enter(
        cells("M", [2, 5, 2, 7, 3, 4], [0, 1, 2], 3),
        ["SommeLigne(M,1) = ?", "Somme de la ligne 1 ?"],
        9,
        ["Add 2, 5 and 2.", "Additionne 2, 5 et 2."],
      ),
      enter(
        cells("M", [2, 5, 2, 7, 3, 4], [3, 4, 5], 3),
        ["SommeLigne(M,2) = ?", "Somme de la ligne 2 ?"],
        14,
        ["Restart at zero.", "Repars de zéro."],
      ),
      choose(
        { code: "Si SommeLigne(M,i) MOD 2 = 0 Alors" },
        ["Which call runs?", "Quel appel est exécuté ?"],
        ["AfficherLigne(M,1)", "AfficherLigne(M,2)"],
        1,
      ),
    ],
    { code: "7  3  4" },
    [
      "An even sum leaves remainder zero after division by two.",
      "Une somme paire donne un reste nul dans la division par deux.",
    ],
    [
      "Only row 2 passes. Its elements are printed in column order.",
      "Seule la ligne 2 convient. Ses éléments sont affichés dans l’ordre des colonnes.",
    ],
  ),
  ...multiples,
};
