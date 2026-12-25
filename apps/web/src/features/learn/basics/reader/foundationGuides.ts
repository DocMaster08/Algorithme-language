import { same, table } from "./model.js";
import type { Guides } from "./teaching.js";
export const foundationGuides = {
  facDeclare: {
    intro: [
      "A bus ride costs 3 dinars. The fare is fixed, but the number of passengers changes. Before calculating anything, decide which names the program needs.",
      "Un trajet coûte 3 dinars. Le tarif est fixe, mais le nombre de voyageurs varie. Avant tout calcul, choisis les noms dont le programme aura besoin.",
    ],
    example: table(
      [
        ["Declaration", "Déclaration"],
        ["Purpose", "Rôle"],
        ["Example", "Exemple"],
      ],
      ["Const tarif : Entier = 3", ["Fixed price", "Tarif fixe"], "3"],
      ["Var nb : Entier", ["Count read at run time", "Effectif saisi"], "4"],
      ["Var total : Entier", ["Calculated amount", "Montant calculé"], "12"],
    ),
    conclusion: [
      "In V2, write declarations before Début. Start each identifier with a letter, then use letters, digits or underscores. nb_places and bus2 are useful names. A space would split the name.",
      "En V2, écris les déclarations avant Début. Commence chaque identificateur par une lettre, puis utilise des lettres, des chiffres ou le tiret bas. nb_places et bus2 conviennent. Une espace couperait le nom.",
    ],
  },
  facArithmetic: {
    intro: [
      "Share 17 dinars equally among five people. The operation you choose depends on whether you want a share in dinars, a number of whole coins or the coins left over.",
      "Partage 17 dinars entre cinq personnes. L’opération dépend de ce que tu cherches, la part de chacun, le nombre de pièces entières ou le reste.",
    ],
    example: table(
      [same("Expression"), ["Result", "Résultat"], same("Type")],
      ["17 / 5", "3.4", "Réel"],
      ["17 DIV 5", "3", "Entier"],
      ["17 MOD 5", "2", "Entier"],
      ["(12 + 15) / 2", "13.5", "Réel"],
    ),
    conclusion: [
      "Multiplication and division take priority over addition. Enclose the whole sum in parentheses for a mean. A divisor must be different from zero.",
      "La multiplication et la division précèdent l’addition. Pour une moyenne, mets la somme entière entre parenthèses. Un diviseur doit être différent de zéro.",
    ],
  },
  facCalendar: {
    intro: [
      "A calendar first needs the month. Most months have a fixed length. Only February needs a second decision about the year.",
      "Un calendrier a d’abord besoin du mois. La plupart des mois ont une durée fixe. Seul février exige une deuxième décision sur l’année.",
    ],
    example: table(
      [
        ["Year", "Année"],
        same("MOD 4"),
        same("MOD 100"),
        same("MOD 400"),
        ["February", "Février"],
      ],
      ["2023", "3", "23", "23", "28"],
      ["2024", "0", "24", "24", "29"],
      ["1900", "0", "0", "300", "28"],
      ["2000", "0", "0", "0", "29"],
    ),
    conclusion: [
      "A multiple of 400 is always leap. For the remaining years, require divisibility by 4 and exclude multiples of 100. Both conditions joined by ET must hold.",
      "Un multiple de 400 est toujours bissextile. Pour les autres années, exige la divisibilité par 4 et exclus les multiples de 100. Les deux conditions liées par ET doivent être vraies.",
    ],
  },
  facPerfect: {
    intro: [
      "To test 28, first make sure the input is positive. Then visit the possible divisors. The first task has an unknown duration, while the second has known bounds.",
      "Pour tester 28, assure-toi d’abord que la saisie est positive. Parcours ensuite les diviseurs possibles. La durée de la saisie est inconnue, tandis que le parcours a des bornes connues.",
    ],
    example: table(
      [
        ["Loop", "Boucle"],
        ["When is the decision made?", "Quand décide-t-on ?"],
        ["Minimum passes", "Tours minimum"],
      ],
      [
        "Pour i de 1 à n−1 Faire",
        ["Bounds set on entry", "Bornes fixées au départ"],
        "0",
      ],
      ["TantQue n > 0 Faire", ["Before each pass", "Avant chaque tour"], "0"],
      [
        "Répéter … Jusqu’à n > 0",
        ["After each pass", "Après chaque tour"],
        "1",
      ],
    ),
    conclusion: [
      "Keep a divisor i when 28 MOD i = 0. Exclude 28 itself. The sum 1 + 2 + 4 + 7 + 14 gives 28, so this number is perfect.",
      "Retiens i si 28 MOD i = 0. Exclus 28 lui-même. La somme 1 + 2 + 4 + 7 + 14 donne 28, donc ce nombre est parfait.",
    ],
  },
  facSubtract: {
    intro: [
      "Cut two ribbons of lengths 18 and 12 into equal pieces without waste. Any size that fits both ribbons also fits the difference 18−12.",
      "Découpe deux rubans de longueurs 18 et 12 en morceaux identiques sans chute. Toute longueur qui convient aux deux rubans convient aussi à la différence 18−12.",
    ],
    example: table(
      [same("a"), same("b"), ["Next action", "Action suivante"], same("a + b")],
      ["18", "12", "a ← 18 − 12", "30"],
      ["6", "12", "b ← 12 − 6", "18"],
      ["6", "6", ["Stop", "Arrêt"], "12"],
    ),
    conclusion: [
      "The equal value 6 is the PGCD. Both entries must be positive. With a zero, subtracting it would leave the other value unchanged.",
      "La valeur commune 6 est le PGCD. Les deux entrées doivent être positives. Soustraire zéro laisserait l’autre valeur inchangée.",
    ],
  },
  facAbove: {
    intro: [
      "A mark of 12 might be above the mean in one class and below it in another. Store all the marks while adding them. You can classify them only once the mean is known.",
      "Une note de 12 peut dépasser la moyenne dans une classe et se trouver en dessous dans une autre. Conserve les notes pendant le cumul. Attends la moyenne pour les classer.",
    ],
    example: table(
      [same("i"), same("T[i]"), ["Running sum", "Cumul"], same("T[i] > 11")],
      ["1", "9", "9", "Faux"],
      ["2", "12", "21", "Vrai"],
      ["3", "7", "28", "Faux"],
      ["4", "16", "44", "Vrai"],
    ),
    conclusion: [
      "Here Tableau[1..4] starts at 1 and ends at 4. After the first pass, 44/4 gives 11. The second pass counts 12 and 16. Equality would not count.",
      "Ici Tableau[1..4] commence à 1 et se termine à 4. Après le premier parcours, 44/4 donne 11. Le deuxième compte 12 et 16. Une note égale à 11 serait exclue.",
    ],
  },
  facBank: {
    intro: [
      "Think of each column as one customer. Search NUMERO for the account code. Its index is also the address of the matching balance in SOLDE.",
      "Imagine un client par colonne. Cherche le code du compte dans NUMERO. Son indice donne aussi la position du solde correspondant dans SOLDE.",
    ],
    example: table(
      [same("i"), same("1"), same("2"), same("3")],
      ["NUMERO[i]", "A10", "C56", "B21"],
      ["SOLDE[i]", "80", "150", "90"],
      ["D · C56 · 23", "80", "173", "90"],
      ["E · C56 · 40", "80", "133", "90"],
    ),
    conclusion: [
      "D adds a deposit and E subtracts a withdrawal. Both use index 2 here. F ends processing immediately. If no account matches, leave the balances unchanged.",
      "D ajoute un dépôt et E soustrait un retrait. Ici les deux opérations utilisent l’indice 2. F termine le traitement immédiatement. Si le compte est absent, les soldes restent inchangés.",
    ],
  },
  facGrid: {
    intro: [
      "In M[i,j], the first index selects a row. Keep i fixed and move j across that row. Restart j when the row changes.",
      "Dans M[i,j], le premier indice choisit une ligne. Garde i fixe et fais avancer j dans cette ligne. Repars au début des colonnes à chaque nouvelle ligne.",
    ],
    example: table(
      [same("i"), same("j = 1"), same("j = 2"), same("j = 3")],
      ["1", "0", "2", "0"],
      ["2", "4", "0", "6"],
      ["3", "0", "8", "0"],
    ),
    conclusion: [
      "This is the square 1 through 9 after clearing both diagonals. In row i, clear column i and column n+1−i. In the middle row these are the same cell.",
      "Voici le carré de 1 à 9 après mise à zéro des diagonales. À la ligne i, annule les colonnes i et n+1−i. Sur la ligne centrale, elles désignent la même case.",
    ],
  },
  facBishop: {
    intro: [
      "Imagine a bishop on an empty board at row 4, column 3. Each diagonal step changes both coordinates by one. Direction changes the signs, so compare absolute distances.",
      "Imagine un fou sur un échiquier vide, ligne 4, colonne 3. Chaque pas diagonal modifie les deux coordonnées d’une unité. Le sens change les signes, donc compare les distances absolues.",
    ],
    example: table(
      [same("(i,j)"), same("Abs(i−4)"), same("Abs(j−3)"), ["Mark", "Marque"]],
      ["(2,5)", "2", "2", "1"],
      ["(5,6)", "1", "3", "0"],
      ["(4,3)", "0", "0", "1"],
    ),
    conclusion: [
      "The exercise marks the starting square too. When counting actual moves, exclude that one square.",
      "L’exercice marque aussi la case de départ. Pour compter les déplacements possibles, retire cette seule case.",
    ],
  },
  facDecompose: {
    intro: [
      "How far are −4, 2 and 1 from zero on average? First solve the smaller problem of measuring one distance. Give it the name Absolu.",
      "Quelle est la distance moyenne de −4, 2 et 1 à zéro ? Commence par le petit problème qui consiste à mesurer une distance. Nomme la fonction Absolu.",
    ],
    example: table(
      [
        ["Call", "Appel"],
        ["Input", "Entrée"],
        ["Returned integer", "Entier renvoyé"],
      ],
      ["Absolu(-4)", "−4", "4"],
      ["Absolu(2)", "2", "2"],
      ["Absolu(1)", "1", "1"],
    ),
    conclusion: [
      "Each result is an integer. Their mean is 7/3, so its result type must allow a fraction. A function can feed an expression. Use a procedure to carry out an action such as display.",
      "Chaque résultat est entier. Leur moyenne vaut 7/3, donc son type doit accepter une fraction. Une fonction fournit une valeur à une expression. Utilise une procédure pour une action comme l’affichage.",
    ],
  },
  facScope: {
    intro: [
      "The main program and a function can each have a variable named x. During the call the local name hides the outer one. Track them in separate columns.",
      "Le programme principal et une fonction peuvent chacun posséder une variable x. Pendant l’appel, le nom local masque le nom extérieur. Suis-les dans deux colonnes distinctes.",
    ],
    example: table(
      [
        ["Step", "Étape"],
        ["Global x", "x global"],
        ["Local x", "x local"],
        same("F"),
      ],
      ["F(3)", "9", "3", "—"],
      ["F ← x", "9", "3", "3"],
      ["F ← F+2", "9", "3", "5"],
      ["Fin", "9", "—", "5"],
    ),
    conclusion: [
      "In V2, assigning to F stores the pending result. Execution continues until Fin or Retourner. A global array is visible unless a local name hides it. Passing it as a parameter makes the dependency explicit.",
      "En V2, affecter une valeur à F enregistre le résultat provisoire. L’exécution continue jusqu’à Fin ou Retourner. Un tableau global est visible sauf si un nom local le masque. Le passer en paramètre rend cette dépendance explicite.",
    ],
  },
  facSwap: {
    intro: [
      "Start with a = 3 and b = 8. A call P(a,b) connects them to the formal parameters x and y. The header decides whether an update reaches the caller.",
      "Pars de a = 3 et b = 8. L’appel P(a,b) les associe aux paramètres formels x et y. L’en-tête détermine si une modification parvient à l’appelant.",
    ],
    example: table(
      [
        ["Parameter", "Paramètre"],
        ["Inside P", "Dans P"],
        ["After the call", "Après l’appel"],
      ],
      ["x : Entier", "x ← x+1", "a = 3"],
      ["Var y : Entier", "y ← y+2", "b = 10"],
    ),
    conclusion: [
      "A value parameter receives a copy. Var gives access to the original variable. A swap needs two Var parameters and a temporary value for the first one.",
      "Un paramètre par valeur reçoit une copie. Var donne accès à la variable d’origine. Pour permuter deux valeurs, utilise deux paramètres Var et sauvegarde la première dans une variable temporaire.",
    ],
  },
  facRows: {
    intro: [
      "A function can answer a question about one row. Keep i fixed, start a fresh sum at zero and vary only the column j.",
      "Une fonction peut répondre à une question sur une seule ligne. Fixe i, initialise une nouvelle somme à zéro et fais varier uniquement la colonne j.",
    ],
    example: table(
      [
        same("i"),
        same("M[i,1..3]"),
        same("SommeLigne(M,i)"),
        same("AfficherLigne(M,i)"),
      ],
      ["1", "3  2  1", "6", ["Yes", "Oui"]],
      ["2", "4  0  3", "7", ["No", "Non"]],
      ["3", "5  1  2", "8", ["Yes", "Oui"]],
    ),
    conclusion: [
      "The caller tests sum MOD 2 = 0. Three calls calculate sums and only two calls display rows. Keeping those jobs separate lets you reuse the function.",
      "L’appelant teste somme MOD 2 = 0. Trois appels calculent les sommes et deux seulement affichent une ligne. Cette séparation permet de réutiliser la fonction.",
    ],
  },
  facEuclid: {
    intro: [
      "For 36 and 16, one division replaces two subtractions. Keep the divisor as the next dividend and the remainder as the next divisor.",
      "Pour 36 et 16, une division remplace deux soustractions. Le diviseur devient le prochain dividende et le reste devient le prochain diviseur.",
    ],
    example: table(
      [
        same("a"),
        same("b"),
        same("r ← a MOD b"),
        ["Next pair", "Couple suivant"],
      ],
      ["36", "16", "4", "(16,4)"],
      ["16", "4", "0", "(4,0)"],
      ["4", "0", "—", "PGCD = 4"],
    ),
    conclusion: [
      "Save r before replacing a. Stop before dividing by zero. For positive inputs, the product of the PGCD and PPCM equals the product of the inputs, so the PPCM here is 144.",
      "Conserve r avant de remplacer a. Arrête-toi avant une division par zéro. Pour des entrées positives, le produit du PGCD par le PPCM vaut le produit des entrées. Ici le PPCM est donc 144.",
    ],
  },
} satisfies Guides;
