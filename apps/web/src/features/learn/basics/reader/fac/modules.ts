import { topic, trace } from "../topic.js";
import { skill, assessment } from "../practice.js";
import { code, flow, same } from "../model.js";
import { v2, frame } from "./v2.js";
import { modules as a } from "../../fac/foundations.js";
import { facPrograms } from "../../fac/programs.js";
const facDecompose = topic(
  a.facDecompose,
  [
    code(
      "Fonction Absolu(x : Entier) : Entier\nDébut\n    Si x < 0 Alors\n        Absolu ← -x\n    Sinon\n        Absolu ← x\n    FinSi\nFin",
    ),
    code("m ← (Absolu(a)+Absolu(b)+Absolu(c))/3\nÉcrire(m)"),
  ],
  [
    "Apply the function before adding.",
    "Applique la fonction avant d’additionner.",
  ],
  ["Divide the entire sum by three.", "Divise la somme entière par trois."],
  trace(
    [
      "For three numbers give the sum of their absolute values and the mean of those absolute values.",
      "Pour trois nombres donne la somme de leurs valeurs absolues puis la moyenne de ces valeurs absolues.",
    ],
    ["s", "m"],
    [
      ["-6 2 -4", 12, 4],
      ["0 -7 8", 15, 5],
      ["-3 -5 1", 9, 3],
      ["-9 2 7", 18, 6],
    ],
    [
      "Each call produces a nonnegative result.",
      "Chaque appel donne un résultat positif ou nul.",
    ],
  ),
  skill(
    ["Separate a call from a declaration", "Séparer appel et déclaration"],
    [
      "A header alone executes nothing. A function call supplies a value inside an expression. A procedure call stands on its own and control resumes after it.",
      "L’en-tête seul ne déclenche rien. Un appel de fonction fournit une valeur dans une expression. Un appel de procédure est une instruction et l’exécution continue ensuite.",
    ],
    [
      code("Procédure Afficher(x : Réel)\nDébut\n    Écrire(x)\nFin"),
      flow(same("Afficher(Absolu(-7))"), same("Afficher(7)"), same("7")),
    ],
    ["Evaluate the inner call first.", "Évalue d’abord l’appel intérieur."],
    ["Only Afficher prints a line.", "Seule Afficher produit une ligne."],
    trace(
      [
        "Absolu returns an absolute value. Afficher prints its argument. Give the number of Absolu calls and lines printed.",
        "Absolu renvoie une valeur absolue. Afficher écrit son argument. Donne le nombre d’appels à Absolu et de lignes affichées.",
      ],
      ["Absolu", ["Lines", "Lignes"]],
      [
        ["Afficher(Absolu(-2)+Absolu(3))", 2, 1],
        ["a ← Absolu(-4)\nAfficher(a)\nAfficher(a)", 1, 2],
        ["Afficher(3)\nAfficher(5)", 0, 2],
        ["x ← Absolu(Absolu(-5))", 2, 0],
      ],
      [
        "A returned value is displayed only if the caller asks for output.",
        "Une valeur renvoyée est affichée seulement si l’appelant demande une sortie.",
      ],
    ),
  ),
);
const facScope = topic(
  a.facScope,
  [code("Fonction F(x : Entier) : Entier\nDébut\n    F ← x\n    F ← F+2\nFin")],
  [
    "The parameter x hides the outside x.",
    "Le paramètre x masque le x externe.",
  ],
  [
    "Assignment to F lets execution continue.",
    "L’affectation à F laisse le calcul continuer.",
  ],
  trace(
    [
      "F(x) executes F ← x then F ← F+2. Give the return value and the global x after the call.",
      "F(x) exécute F ← x puis F ← F+2. Donne le résultat et le x global après l’appel.",
    ],
    ["F", "x"],
    [
      ["x ← 8\ny ← F(3)", 5, 8],
      ["x ← 4\ny ← F(7)", 9, 4],
      ["x ← 6\ny ← F(x)", 8, 6],
      ["x ← 9\ny ← F(0)", 2, 9],
    ],
    ["The caller keeps its own x.", "L’appelant garde son propre x."],
  ),
  skill(
    ["Return immediately", "Renvoyer immédiatement"],
    [
      "Retourner exits the function even if later instructions remain. Use it for an exceptional case, then compute the usual result by assigning to the function name.",
      "Retourner quitte la fonction même s’il reste des instructions. Utilise-le pour un cas particulier puis affecte le résultat habituel au nom de la fonction.",
    ],
    [code("Si x = 0 Alors\n    Retourner 0\nFinSi\nF ← x+1")],
    ["Only fill the last line.", "Complète seulement la dernière ligne."],
    ["Assign the expression to F.", "Affecte l’expression à F."],
    (v) => {
      const k = v + 2;
      return v2(
        "←",
        [
          `Assign ${k} times the positive parameter x to the result F.`,
          `Affecte au résultat F le paramètre positif x multiplié par ${k}.`,
        ],
        frame(
          "Var n : Entier\nFonction F(x : Entier) : Entier\nDébut\n    Si x <= 0 Alors\n        Retourner 0\n    FinSi\n    □\nFin",
          "Lire(n)\nÉcrire(F(n))",
        ),
        `F ← ${k}*x`,
        [
          ["4", String(k * 4)],
          ["1", String(k)],
          ["-3", "0"],
        ],
        [
          "The guard handles nonpositive inputs before the assignment.",
          "Le test traite les entrées négatives ou nulles avant l’affectation.",
        ],
      );
    },
  ),
);
const facSwap = topic(
  a.facSwap,
  [code(facPrograms.facSwap)],
  ["A Var parameter shares storage.", "Un paramètre Var partage une case."],
  [
    "A value parameter changes only locally.",
    "Un paramètre par valeur ne change que localement.",
  ],
  trace(
    [
      "After P(a,b), give the caller’s a and b. P adds 1 to x and 2 to y. Only Var parameters affect the caller.",
      "Après P(a,b), donne a et b chez l’appelant. P ajoute 1 à x et 2 à y. Seuls les paramètres Var modifient l’appelant.",
    ],
    ["a", "b"],
    [
      ["a=2 b=7\nP(Var x:Entier ; y:Entier)", 3, 7],
      ["a=3 b=4\nP(x:Entier ; Var y:Entier)", 3, 6],
      ["a=5 b=0\nP(Var x,y:Entier)", 6, 2],
      ["a=8 b=6\nP(x,y:Entier)", 8, 6],
    ],
    [
      "The header controls which actual arguments change.",
      "L’en-tête détermine les arguments effectifs modifiés.",
    ],
  ),
  skill(
    ["Keep the larger value first", "Placer le maximum en premier"],
    [
      "Maximum changes both arguments by reference only if the first is smaller. Store the first value before overwriting it.",
      "Maximum modifie les deux arguments par adresse seulement si le premier est inférieur. Conserve sa valeur avant de l’écraser.",
    ],
    [
      code(
        "Procédure Maximum(Var a,b : Entier)\nVar tmp : Entier\nDébut\n    Si a < b Alors\n        tmp ← a\n        a ← b\n        b ← tmp\n    FinSi\nFin",
      ),
    ],
    [
      "Check whether a swap is needed.",
      "Vérifie si une permutation est nécessaire.",
    ],
    ["Track the order of the arguments.", "Suis l’ordre des arguments."],
    trace(
      [
        "Maximum puts the larger value in its first argument. Give the final x and y.",
        "Maximum place la plus grande valeur dans son premier argument. Donne les valeurs finales de x et y.",
      ],
      ["x", "y"],
      [
        ["x=2 y=6\nMaximum(x,y)", 6, 2],
        ["x=7 y=1\nMaximum(y,x)", 1, 7],
        ["x=4 y=4\nMaximum(x,y)", 4, 4],
        ["x=9 y=3\nMaximum(x,y)", 9, 3],
      ],
      [
        "Names in the caller follow the actual argument order.",
        "Les noms chez l’appelant suivent l’ordre des arguments effectifs.",
      ],
    ),
  ),
);

const facRows = topic(
  a.facRows,
  [
    code(
      "s ← 0\nPour j de 1 à 20 Faire\n    s ← s+M[i,j]\nFinPour\nSommeLigne ← s",
    ),
  ],
  ["Keep i fixed.", "Garde i fixe."],
  ["Reset s for row 2.", "Remets s à zéro pour la ligne 2."],
  trace(
    [
      "Apply SommeLigne to each row of this smaller matrix, using all three columns.",
      "Applique SommeLigne à chaque ligne de cette petite matrice sur les trois colonnes.",
    ],
    ["i=1", "i=2"],
    [
      ["4 3 2\n1 1 2", 9, 4],
      ["7 2 1\n1 3 5", 10, 9],
      ["8 1 3\n2 4 6", 12, 12],
      ["3 5 7\n6 6 1", 15, 13],
    ],
    [
      "The second call starts with a fresh accumulator.",
      "Le second appel utilise un nouvel accumulateur.",
    ],
  ),
  skill(
    ["Filter rows in the caller", "Filtrer les lignes chez l’appelant"],
    [
      "The caller knows the rule. Changing it to select odd rows leaves both modules reusable.",
      "L’appelant connaît le critère. Pour sélectionner les lignes impaires, les deux modules restent utilisables.",
    ],
    [
      code(
        "Pour i de 1 à 20 Faire\n    Si SommeLigne(M,i) MOD 2 = 0 Alors\n        AfficherLigne(M,i)\n    FinSi\nFinPour",
      ),
    ],
    [
      "Test each sum against the condition.",
      "Teste chaque somme selon la condition.",
    ],
    [
      "Count one display per accepted row.",
      "Compte un affichage par ligne retenue.",
    ],
    trace(
      [
        "Given three row sums, how many calls to SommeLigne and AfficherLigne does the even-sum filter make?",
        "Pour ces trois sommes de lignes, combien d’appels à SommeLigne et à AfficherLigne le filtre des sommes paires effectue-t-il ?",
      ],
      ["SommeLigne", "AfficherLigne"],
      [
        ["12 15 8", 3, 2],
        ["1 5 9", 3, 0],
        ["6 4 10", 3, 3],
        ["7 8 9", 3, 1],
      ],
      [
        "Every row is tested once. Only even sums trigger output.",
        "Chaque ligne est testée une fois. Seules les sommes paires déclenchent l’affichage.",
      ],
    ),
  ),
);
const facEuclid = topic(
  a.facEuclid,
  [
    code(
      "Tant que b # 0 Faire\n    r ← a MOD b\n    a ← b\n    b ← r\nFinTantQue\nPGCD ← a",
    ),
  ],
  [
    "Save the remainder before changing a.",
    "Mémorise le reste avant de modifier a.",
  ],
  ["Follow the pair to (d,0).", "Suis le couple jusqu’à (d,0)."],
  trace(
    [
      "For positive a and b give the first remainder a MOD b and the final PGCD.",
      "Pour a et b strictement positifs, donne le premier reste a MOD b et le PGCD final.",
    ],
    ["r", "PGCD"],
    [
      ["27 15", 12, 3],
      ["8 12", 8, 4],
      ["20 5", 0, 5],
      ["21 13", 8, 1],
    ],
    [
      "Common divisors are unchanged when a is replaced by its remainder modulo b.",
      "Les diviseurs communs restent les mêmes quand on remplace a par son reste modulo b.",
    ],
  ),
  skill(
    [
      "Stop at the first common multiple",
      "S’arrêter au premier multiple commun",
    ],
    [
      "Start at the larger input. Each addition keeps the candidate divisible by that input. The other divisor decides when to stop.",
      "Pars du plus grand entier. Chaque addition conserve la divisibilité par cet entier. L’autre diviseur détermine l’arrêt.",
    ],
    [flow(same("a=10, b=6"), same("10 → 20 → 30"), same("30 MOD 6 = 0"))],
    ["Put the larger input first.", "Place le plus grand en tête."],
    ["Include the successful test.", "Inclus le test réussi."],
    trace(
      [
        "Test positive multiples of the larger input in order. Give the number tested and the PPCM.",
        "Teste dans l’ordre les multiples positifs du plus grand entier. Donne le nombre de candidats testés et le PPCM.",
      ],
      [["Tests", "Essais"], "PPCM"],
      [
        ["4 6", 2, 12],
        ["9 6", 2, 18],
        ["5 15", 1, 15],
        ["8 3", 3, 24],
      ],
      [
        "The first successful candidate is the least positive common multiple.",
        "Le premier candidat accepté est le plus petit multiple commun strictement positif.",
      ],
    ),
  ),
);
const topics = { facDecompose, facScope, facSwap, facRows, facEuclid };
export const book = { ...topics, facModulesReview: assessment(topics) };
