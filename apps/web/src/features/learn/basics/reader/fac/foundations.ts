import { topic, trace } from "../topic.js";
import { skill, assessment } from "../practice.js";
import { code, flow, same, table, note } from "../model.js";
import { v2, frame } from "./v2.js";
import { foundations as a } from "../../fac/foundations.js";
import { facPrograms } from "../../fac/programs.js";
const facDeclare = topic(
  a.facDeclare,
  [code(facPrograms.facDeclare)],
  ["A constant keeps its value.", "Une constante garde sa valeur."],
  ["Evaluate the right side first.", "Évalue d’abord la partie droite."],
  trace(
    [
      "After the assignment give nb and the value displayed.",
      "Après l’affectation donne nb puis la valeur affichée.",
    ],
    ["nb", "Écrire"],
    [
      ["prix = 2   nb ← 3+1\nÉcrire(nb*prix)", 4, 8],
      ["prix = 5   nb ← 2*3\nÉcrire(nb*prix)", 6, 30],
      ["prix = 3   nb ← 9-2\nÉcrire(nb*prix)", 7, 21],
      ["prix = 4   nb ← 8 DIV 2\nÉcrire(nb*prix)", 4, 16],
    ],
    ["The calculation uses the new nb.", "Le calcul utilise le nouveau nb."],
  ),
  skill(
    ["Keep the running value", "Conserver la valeur courante"],
    [
      "A variable can appear on both sides of an arrow. Reading a change separately lets you keep the previous amount until the expression has been evaluated.",
      "Une variable peut figurer des deux côtés d’une flèche. Lire la variation à part conserve le montant précédent jusqu’au calcul de l’expression.",
    ],
    [
      code(
        "Var stock, livraison : Entier\nDébut\n    Lire(stock,livraison)\n    stock ← stock + livraison\n    Écrire(stock)\nFin",
      ),
    ],
    ["Update the existing variable.", "Modifie la variable existante."],
    ["An expense reduces the balance.", "Une dépense réduit le solde."],
    (v) => {
      const x = v < 2 ? "solde" : "caisse",
        y = v % 2 ? "depense" : "recette";
      return v2(
        "←",
        v % 2
          ? [
              `Subtract depense from ${x} in one assignment.`,
              `Retire depense de ${x} en une affectation.`,
            ]
          : [
              `Add recette to ${x} in one assignment.`,
              `Ajoute recette à ${x} en une affectation.`,
            ],
        frame(`Var ${x},${y} : Entier`, `Lire(${x},${y})\n□\nÉcrire(${x})`),
        `${x} ← ${x} ${v % 2 ? "-" : "+"} ${y}`,
        [
          ["12\n4", v % 2 ? "8" : "16"],
          ["0\n3", v % 2 ? "-3" : "3"],
          ["7\n0", "7"],
        ],
        [
          "The amount changes by the signed transaction.",
          "Le montant évolue selon le sens de l’opération.",
        ],
      );
    },
  ),
);
const facArithmetic = topic(
  a.facArithmetic,
  [flow(same("17 = 5 × 3 + 2"), same("17 DIV 5 = 3"), same("17 MOD 5 = 2"))],
  ["Count whole groups.", "Compte les groupes complets."],
  [
    "The remainder is less than the divisor.",
    "Le reste est inférieur au diviseur.",
  ],
  trace(
    [
      "Give the integer quotient and remainder.",
      "Donne le quotient entier puis le reste.",
    ],
    ["n DIV d", "n MOD d"],
    [
      ["n=23   d=4", 5, 3],
      ["n=12   d=3", 4, 0],
      ["n=7   d=9", 0, 7],
      ["n=51   d=10", 5, 1],
    ],
    [
      "Multiplying the quotient by d and adding the remainder gives n.",
      "Le quotient multiplié par d puis augmenté du reste redonne n.",
    ],
  ),
  skill(
    ["Choose real division", "Choisir la division réelle"],
    [
      "For a mean, divide the entire sum. Parentheses group the values. The / operator keeps a fractional part.",
      "Pour une moyenne divise la somme entière. Les parenthèses regroupent les valeurs. L’opérateur / conserve la partie décimale.",
    ],
    [code("Var m : Réel\nDébut\n    m ← (7+8)/2\n    Écrire(m)\nFin")],
    [
      "Addition comes after division unless grouped.",
      "La division précède l’addition sauf avec des parenthèses.",
    ],
    [
      "Evaluate b/2 first in the second expression.",
      "Évalue b/2 en premier dans la seconde expression.",
    ],
    trace(
      ["Evaluate both expressions.", "Évalue les deux expressions."],
      ["(a+b)/2", "a+b/2"],
      [
        ["a=8   b=5", 6.5, 10.5],
        ["a=3   b=10", 6.5, 8],
        ["a=6   b=7", 6.5, 9.5],
        ["a=2   b=12", 7, 8],
      ],
      [
        "Only the grouped expression divides both contributions.",
        "Seule la forme avec parenthèses divise les deux contributions.",
      ],
    ),
  ),
);
const facCalendar = topic(
  a.facCalendar,
  [code("b ← (an MOD 400 = 0) OU ((an MOD 4 = 0) ET (an MOD 100 # 0))")],
  [
    "Check divisibility by 400 first.",
    "Teste d’abord la divisibilité par 400.",
  ],
  [
    "Ordinary centuries have 28 days in February.",
    "Les siècles non divisibles par 400 ont 28 jours en février.",
  ],
  trace(
    [
      "Give Vrai or Faux for a leap year and the number of days in February.",
      "Indique Vrai ou Faux pour une année bissextile puis le nombre de jours en février.",
    ],
    ["b", ["Days", "Jours"]],
    [
      ["1900", "Faux", 28],
      ["2024", "Vrai", 29],
      ["2100", "Faux", 28],
      ["2400", "Vrai", 29],
    ],
    [
      "A century needs the stricter test by 400.",
      "Une année séculaire exige le test par 400.",
    ],
  ),
  skill(
    ["Dispatch by month", "Choisir selon le mois"],
    [
      "With a valid month from 1 through 12, group months with the same duration. Only February uses the leap flag b.",
      "Pour un mois valide de 1 à 12 regroupe ceux de même durée. Seul février utilise le booléen b.",
    ],
    [
      code(
        "Selon mois Faire\n    4,6,9,11 : jours ← 30\n    2 : Si b Alors\n            jours ← 29\n        Sinon\n            jours ← 28\n        FinSi\n    Sinon : jours ← 31\nFinSelon",
      ),
    ],
    [
      "Check the explicit cases before Sinon.",
      "Teste les cas explicites avant Sinon.",
    ],
    ["Ignore b outside February.", "Ignore b hors février."],
    trace(
      ["Give the selected number of days.", "Donne le nombre de jours retenu."],
      ["jours"],
      [
        ["mois=9   b=Vrai", 30],
        ["mois=2   b=Faux", 28],
        ["mois=12   b=Vrai", 31],
        ["mois=2   b=Vrai", 29],
      ],
      ["Only one branch runs.", "Une seule branche s’exécute."],
    ),
  ),
);
const facPerfect = topic(
  a.facPerfect,
  [code(facPrograms.facPerfect)],
  ["Exclude the number itself.", "Exclus le nombre lui-même."],
  [
    "Add every smaller positive divisor once.",
    "Ajoute chaque diviseur positif inférieur une seule fois.",
  ],
  trace(
    [
      "Give the sum of proper divisors and Vrai or Faux for perfection.",
      "Donne la somme des diviseurs propres puis Vrai ou Faux pour la perfection.",
    ],
    ["s", "s = n"],
    [
      ["n=8", 7, "Faux"],
      ["n=28", 28, "Vrai"],
      ["n=1", 0, "Faux"],
      ["n=12", 16, "Faux"],
    ],
    [
      "No proper divisor exceeds half the number.",
      "Aucun diviseur propre ne dépasse la moitié du nombre.",
    ],
  ),
  skill(
    ["Choose when to test", "Choisir le moment du test"],
    [
      "Répéter reads at least once. A TantQue loop can skip its body completely. Both need a way to reach the stopping condition.",
      "Répéter lit au moins une fois. Une boucle TantQue peut ne jamais entrer dans son corps. Chacune doit pouvoir atteindre son arrêt.",
    ],
    [
      code(
        "Répéter\n    Lire(n)\nJusqu'à n > 0\nTantQue n > 1 Faire\n    n ← n-1\nFinTantQue",
      ),
    ],
    ["Count the positive input too.", "Compte aussi la saisie positive."],
    ["The countdown stops at one.", "Le décompte s’arrête à un."],
    trace(
      [
        "Read up to the first strictly positive n, then subtract one while n > 1. Count reads and subtractions.",
        "Lis jusqu’au premier n strictement positif puis retire un tant que n > 1. Compte les lectures et les soustractions.",
      ],
      ["Lire", ["Subtractions", "Soustractions"]],
      [
        ["0 -1 3", 3, 2],
        ["1 5", 1, 0],
        ["-3 0 4 6", 3, 3],
        ["2 0", 1, 1],
      ],
      [
        "Later inputs remain unread.",
        "Les saisies suivantes restent disponibles.",
      ],
    ),
  ),
);
const facSubtract = topic(
  a.facSubtract,
  [
    code(
      "TantQue a # b Faire\n    Si a > b Alors\n        a ← a-b\n    Sinon\n        b ← b-a\n    FinSi\nFinTantQue",
    ),
  ],
  ["Change only the larger number.", "Modifie uniquement le plus grand."],
  [
    "Stop if the pair is already equal.",
    "Arrête si les valeurs sont déjà égales.",
  ],
  trace(
    [
      "Give the pair after at most one subtraction in this PGCD method.",
      "Donne le couple après au plus une soustraction dans cette méthode du PGCD.",
    ],
    ["a", "b"],
    [
      ["15 9", 6, 9],
      ["5 12", 5, 7],
      ["8 8", 8, 8],
      ["21 6", 15, 6],
    ],
    [
      "Subtracting the smaller number preserves every common divisor.",
      "La soustraction conserve les diviseurs communs.",
    ],
  ),
  skill(
    ["Justify termination", "Justifier la terminaison"],
    [
      "Starting with positive integers, a subtraction strictly reduces a+b without making either value zero. Equal values give the PGCD. An input of zero would prevent progress.",
      "Avec deux entiers strictement positifs, une soustraction diminue a+b sans annuler de valeur. À égalité on obtient le PGCD. Une entrée nulle empêcherait le progrès.",
    ],
    [flow(same("12,8"), same("4,8"), same("4,4"))],
    ["Count each subtraction once.", "Compte chaque soustraction une fois."],
    [
      "The equal pair needs no further operation.",
      "Le couple égal ne demande plus d’opération.",
    ],
    trace(
      [
        "Give the PGCD and number of subtractions until equality.",
        "Donne le PGCD et le nombre de soustractions jusqu’à égalité.",
      ],
      ["PGCD", ["Steps", "Étapes"]],
      [
        ["9 3", 3, 2],
        ["5 5", 5, 0],
        ["6 4", 2, 2],
        ["10 4", 2, 3],
      ],
      [
        "The final common value divides both original inputs.",
        "La valeur finale divise les deux entrées initiales.",
      ],
    ),
  ),
);

const facAbove = topic(
  a.facAbove,
  [
    code(
      "Const capacite = 20\nTypes Notes = Tableau[1..capacite] de Entier\nVar T : Notes",
    ),
  ],
  [
    "Add all marks before comparing.",
    "Additionne toutes les notes avant de comparer.",
  ],
  [
    "A mark equal to the mean does not count.",
    "Une note égale à la moyenne ne compte pas.",
  ],
  trace(
    [
      "Give the sum and count strictly above the mean.",
      "Donne la somme et le nombre de notes strictement au-dessus de la moyenne.",
    ],
    ["s", "nb"],
    [
      ["8 12 10", 30, 1],
      ["9 9", 18, 0],
      ["1 4 4", 9, 2],
      ["5 6 8 9", 28, 2],
    ],
    [
      "Multiplying a mark by n lets you compare with s directly.",
      "En multipliant une note par n tu peux comparer directement à s.",
    ],
  ),
  skill(
    ["Read the active cells", "Lire les cases utiles"],
    [
      "Capacity and occupancy can differ. For a one-based array with n occupied cells, the inclusive upper bound is n. Reset the sum before the loop.",
      "Capacité et effectif peuvent différer. Dans un tableau indicé à partir de 1 avec n cases occupées, la dernière est n. Initialise la somme avant la boucle.",
    ],
    [flow(same("n = 3"), same("T[1]"), same("T[2]"), same("T[3]"))],
    ["Start i at one.", "Commence i à un."],
    [
      "Add the current T[i] to the previous sum.",
      "Ajoute T[i] à la somme précédente.",
    ],
    (v) => {
      const k = v < 2 ? "s" : "total",
        x = v % 2 ? "2*T[i]" : "T[i]";
      return v2(
        "Pour",
        v % 2
          ? [
              `Use a Pour loop to add twice each of the n marks to ${k}.`,
              `Avec Pour ajoute le double de chaque note à ${k} pour les n notes.`,
            ]
          : [
              `Use a Pour loop to add all n marks to ${k}.`,
              `Avec Pour ajoute les n notes à ${k}.`,
            ],
        frame(
          `Var T : Tableau[1..20] de Entier\ni,n,${k} : Entier`,
          `Lire(n)\nPour i de 1 à n Faire\n    Lire(T[i])\nFinPour\n${k} ← 0\n□\nÉcrire(${k})`,
        ),
        `Pour i de 1 à n Faire\n    ${k} ← ${k}+${x}\nFinPour`,
        [
          ["3\n7\n9\n8", v % 2 ? "48" : "24"],
          ["1\n13", v % 2 ? "26" : "13"],
          ["2\n0\n0", "0"],
        ],
        [
          "The first and last occupied cells each contribute once.",
          "Les cases extrêmes occupées contribuent chacune une fois.",
        ],
      );
    },
  ),
);
const facBank = topic(
  a.facBank,
  [
    table(
      [same("i"), same("NUMERO[i]"), same("SOLDE[i]")],
      ["1", "73", "20"],
      ["2", "42", "80"],
      ["3", "85", "30"],
    ),
  ],
  ["Find the account in NUMERO.", "Cherche le compte dans NUMERO."],
  ["Use its index in SOLDE.", "Utilise son indice dans SOLDE."],
  trace(
    [
      "For the target give the one-based index and balance.",
      "Donne l’indice à partir de 1 et le solde du compte demandé.",
    ],
    ["i", "SOLDE[i]"],
    [
      ["NUMERO 73 42 85\nSOLDE 20 80 30\n→ 42", 2, 80],
      ["NUMERO 12 48 75\nSOLDE 15 30 70\n→ 75", 3, 70],
      ["NUMERO 25 63 91\nSOLDE 18 40 17\n→ 25", 1, 18],
      ["NUMERO 20 14 80\nSOLDE 35 16 20\n→ 14", 2, 16],
    ],
    [
      "Both arrays use the same index for the same account.",
      "Les deux tableaux partagent l’indice du même compte.",
    ],
  ),
  skill(
    ["Protect a missing account", "Protéger un compte absent"],
    [
      "Reserve index zero for absence. Update only a found account. A command F stops the operation stream immediately.",
      "Réserve zéro pour l’absence. Mets à jour seulement un compte trouvé. La commande F arrête immédiatement le traitement.",
    ],
    [
      code(
        'Si i # 0 Alors\n    Si op = "D" Alors\n        SOLDE[i] ← SOLDE[i]+montant\n    Sinon Si op = "E" Alors\n        SOLDE[i] ← SOLDE[i]-montant\n    FinSi\nFinSi',
      ),
    ],
    ["D adds and E subtracts.", "D ajoute et E retranche."],
    ["Ignore operations after F.", "Ignore les opérations après F."],
    trace(
      [
        "Only account 42 exists, with 50 initially. Give its final balance. Each command lists operation, account and amount.",
        "Seul le compte 42 existe, avec 50 au départ. Donne son solde final. Chaque commande indique opération, compte et montant.",
      ],
      ["SOLDE"],
      [
        ["D 42 8 | E 42 5 | F", 53],
        ["E 13 6 | D 42 4 | F", 54],
        ["E 42 12 | F | D 42 6", 38],
        ["D 17 3 | F", 50],
      ],
      [
        "Neither an absent account nor a later command alters the balance.",
        "Un compte absent ou une commande après F laisse le solde intact.",
      ],
    ),
  ),
);
const facGrid = topic(
  a.facGrid,
  [
    note(
      "Before clearing the cells, add up the two diagonals of the original square. Both totals are 15. The centre, 5, belongs to each sum.",
      "Avant la mise à zéro, additionne les valeurs de chaque diagonale du carré initial. Chaque somme vaut 15. Le centre, 5, intervient dans chacune.",
    ),
    code(
      "p ← 0\ns ← 0\nPour i de 1 à n Faire\n    p ← p+M[i,i]\n    s ← s+M[i,n+1-i]\nFinPour",
    ),
  ],
  ["Count columns from one.", "Compte les colonnes à partir de un."],
  ["On the second diagonal i+j = n+1.", "Sur la seconde diagonale i+j = n+1."],
  trace(
    [
      "Give both column indices on row i, main diagonal first.",
      "Donne les deux indices de colonne à la ligne i, diagonale principale en premier.",
    ],
    ["j₁", "j₂"],
    [
      ["n=5   i=1", 1, 5],
      ["n=4   i=3", 3, 2],
      ["n=7   i=4", 4, 4],
      ["n=6   i=5", 5, 2],
    ],
    [
      "The secondary column decreases as the row increases.",
      "La colonne secondaire diminue quand la ligne augmente.",
    ],
  ),
  skill(
    ["Restart the inner loop", "Relancer la boucle intérieure"],
    [
      "Reading a rectangular matrix by row takes L × C reads. Each new row starts at column one.",
      "La lecture par lignes d’une matrice rectangulaire demande L × C lectures. Chaque ligne commence à la colonne un.",
    ],
    [
      code(
        "Pour i de 1 à L Faire\n    Pour j de 1 à C Faire\n        Lire(M[i,j])\n    FinPour\nFinPour",
      ),
    ],
    ["Skip i−1 complete rows.", "Passe les i−1 lignes complètes."],
    ["Add j to the skipped count.", "Ajoute j au nombre de cases passées."],
    trace(
      [
        "Number reads from one. Give the read number of M[i,j] and the total reads.",
        "Numérote les lectures à partir de un. Donne le numéro de lecture de M[i,j] et le nombre total.",
      ],
      ["M[i,j]", "Total"],
      [
        ["L=2 C=3 i=2 j=1", 4, 6],
        ["L=3 C=2 i=3 j=2", 6, 6],
        ["L=4 C=5 i=3 j=2", 12, 20],
        ["L=5 C=3 i=1 j=3", 3, 15],
      ],
      [
        "The read number is (i−1)×C+j.",
        "La lecture porte le numéro (i−1)×C+j.",
      ],
    ),
  ),
);
const facBishop = topic(
  a.facBishop,
  [code("marque ← Abs(i-r) = Abs(j-c)")],
  ["Take the absolute differences.", "Calcule les différences absolues."],
  [
    "Include the origin in the marked pattern.",
    "Inclus le départ dans le motif.",
  ],
  trace(
    [
      "From (3,4) give Vrai or Faux for marking each square, including the origin.",
      "Depuis (3,4) indique Vrai ou Faux pour le marquage de chaque case, départ inclus.",
    ],
    ["A", "B"],
    [
      ["A(1,2) B(4,7)", "Vrai", "Faux"],
      ["A(3,4) B(7,8)", "Vrai", "Vrai"],
      ["A(1,6) B(3,2)", "Vrai", "Faux"],
      ["A(6,6) B(5,2)", "Faux", "Vrai"],
    ],
    [
      "Both distances must be equal.",
      "Les deux distances doivent être égales.",
    ],
  ),
  skill(
    ["Distinguish a move from a mark", "Distinguer déplacement et marquage"],
    [
      "An actual move must leave the starting square and stay on the board. Walk one diagonal by adding one to both coordinates until either would exceed eight.",
      "Un vrai déplacement quitte la case de départ et reste dans l’échiquier. Parcours une diagonale en augmentant les deux coordonnées de un sans dépasser huit.",
    ],
    [flow(same("(6,5)"), same("(7,6)"), same("(8,7)"))],
    [
      "Count available rows and columns.",
      "Compte les lignes et colonnes disponibles.",
    ],
    [
      "Take the smaller remaining distance.",
      "Prends la plus petite distance restante.",
    ],
    trace(
      [
        "How many destination squares lie strictly down and right on the same diagonal of an empty 8 × 8 board?",
        "Combien de destinations sont strictement en bas à droite sur la même diagonale d’un échiquier vide 8 × 8 ?",
      ],
      [["Squares", "Cases"]],
      [
        ["(4,6)", 2],
        ["(8,3)", 0],
        ["(1,1)", 7],
        ["(5,2)", 3],
      ],
      [
        "The first edge reached ends this diagonal.",
        "Le premier bord atteint termine cette diagonale.",
      ],
    ),
  ),
);
const topics = {
  facDeclare,
  facArithmetic,
  facCalendar,
  facPerfect,
  facSubtract,
  facAbove,
  facBank,
  facGrid,
  facBishop,
};
export const book = {
  ...topics,
  facBasicsReview: assessment(
    topics,
    (id, i) =>
      id === "facAbove" ||
      i === (id === "facDeclare" || id === "facBank" ? 1 : 0),
  ),
};
