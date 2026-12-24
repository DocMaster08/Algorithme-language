import { code, table, note, flow, same, tdo } from "./model.js";
import {
  assessment,
  unit,
  skill,
  seq,
  predict,
  practice,
  ints,
  body,
} from "./practice.js";
const decompose = unit(
  ["Break a problem into parts", "Décomposer un problème"],
  [
    "Separate input, calculation and output into named jobs.",
    "Sépare la saisie, le calcul et l’affichage en tâches nommées.",
  ],
  skill(
    ["Name one job", "Nommer une tâche"],
    [
      "Imagine printing two receipts. The tax rule should live in one place. A subprogram groups instructions under a name. Its definition explains how to do the job. A call asks it to run.",
      "Imagine deux reçus à imprimer. La règle de calcul de la taxe doit rester à un seul endroit. Un sous-programme regroupe des instructions sous un nom. Sa définition décrit le travail. Un appel lance son exécution.",
    ],
    [
      flow(
        same("Lire(prix)"),
        same("total ← Taxer(prix)"),
        same("Écrire(total)"),
      ),
      note(
        "If the tax rule changes, edit Taxer once. Both receipts use the new rule.",
        "Si la règle change, modifie Taxer une seule fois. Les deux reçus utilisent la nouvelle règle.",
      ),
    ],
    [
      "Count calls, not definitions.",
      "Compte les appels et non les définitions.",
    ],
    [
      "Each loop pass repeats every call inside.",
      "Chaque tour répète tous les appels internes.",
    ],
    (v) => {
      const n = v + 2;
      return predict(
        [
          "Count the calls to each module.",
          "Compte les appels de chaque module.",
        ],
        `Saisir(prix)\nPour i de 1 à ${n} Faire\n    total ← Taxer(prix)\n    Afficher(total)\nFin Pour`,
        ["Saisir", "Taxer", "Afficher"],
        [1, n, n],
        [
          "Only the calls between Pour and Fin Pour repeat.",
          "Seuls les appels entre Pour et Fin Pour se répètent.",
        ],
      );
    },
  ),
  skill(
    ["Follow the data", "Suivre les données"],
    [
      "A function produces a value that fits inside an expression. A procedure is called as an instruction. It can display a result or update an object provided by the caller.",
      "Une fonction fournit une valeur utilisable dans une expression. Une procédure s’appelle comme une instruction. Elle peut afficher un résultat ou modifier un objet fourni par le programme appelant.",
    ],
    [
      table(
        [
          ["Call", "Appel"],
          ["Job", "Rôle"],
        ],
        ["Saisir(n)", ["Read into n", "Remplir n"]],
        ["r ← Double(n)", ["Return twice n", "Renvoyer le double de n"]],
        ["Afficher(r)", ["Print r", "Afficher r"]],
      ),
    ],
    ["Start with the number read.", "Pars du nombre saisi."],
    [
      "Store the function result before passing it on.",
      "Mémorise le résultat avant de le transmettre.",
    ],
    (v) => {
      const n = v + 3;
      return predict(
        [
          `Saisir reads ${n}. Double returns twice its argument. Give the values passed to Double and Afficher.`,
          `Saisir lit ${n}. Double renvoie le double de son argument. Donne les valeurs transmises à Double puis à Afficher.`,
        ],
        `Saisir(n)\nr ← Double(n) + ${v + 1}\nAfficher(r)`,
        ["Double", "Afficher"],
        [n, 2 * n + v + 1],
        [
          "The addition takes place after the function returns.",
          "L’addition a lieu après le retour de la fonction.",
        ],
      );
    },
  ),
);
const functionValue = unit(
  ["Functions and results", "Fonctions et résultats"],
  [
    "Read a signature and return a value of the promised type.",
    "Lis un en-tête et renvoie une valeur du type annoncé.",
  ],
  skill(
    ["Replace a call by its value", "Remplacer un appel par sa valeur"],
    [
      "In the header, x is a formal parameter. In Double(4), 4 is the actual argument. The type after the closing parenthesis describes the result. Retourner sends the result to the caller. It prints nothing.",
      "Dans l’en-tête, x est un paramètre formel. Dans Double(4), 4 est le paramètre effectif. Le type après la parenthèse indique celui du résultat. Retourner renvoie ce résultat au programme appelant sans rien afficher.",
    ],
    [
      code(
        "Fonction Double(x: entier): entier\nDébut\n    Retourner 2 * x\nFin",
      ),
      flow(same("Double(4) + 1"), same("8 + 1"), same("9")),
    ],
    ["Evaluate each call separately.", "Évalue chaque appel séparément."],
    [
      "Substitute each argument for x, then add the results.",
      "Remplace x par chaque argument puis additionne les résultats.",
    ],
    (v) => {
      const n = v + 2,
        m = v + 5;
      return predict(
        [
          "Give the two returned values, then the output.",
          "Donne les deux valeurs renvoyées puis la sortie.",
        ],
        `Fonction Carre(x: entier): entier\nDébut\n    Retourner x * x\nFin\n\nÉcrire(Carre(${n}) + Carre(${m}))`,
        [`Carre(${n})`, `Carre(${m})`, "Écrire"],
        [n * n, m * m, n * n + m * m],
        ["Each call receives its own x.", "Chaque appel reçoit son propre x."],
      );
    },
  ),
  skill(
    ["A value parameter is a copy", "Un paramètre par valeur est une copie"],
    [
      "A function works with its own parameters. Local variables belong to one call. Put each local in the TDO of its function. Leave the parameters in the header.",
      "Une fonction travaille avec ses propres paramètres. Ses variables locales appartiennent à un appel. Place chaque variable locale dans le TDO de sa fonction. Laisse les paramètres dans l’en-tête.",
    ],
    [
      code(
        "Fonction Suivant(x: entier): entier\nDébut\n    Retourner x + 1\nFin",
      ),
      note(
        "With a = 5, b ← Suivant(a) sets b to 6 and leaves a at 5.",
        "Avec a = 5, b ← Suivant(a) donne 6 à b et laisse a à 5.",
      ),
    ],
    ["Use the formal parameter x.", "Utilise le paramètre formel x."],
    [
      "Begin the missing line with Retourner.",
      "Commence la ligne manquante par Retourner.",
    ],
    (v) => {
      const k = v + 3;
      return practice(
        "Retourner",
        [
          `Write the missing instruction to return x multiplied by ${k}.`,
          `Écris l’instruction manquante pour renvoyer x multiplié par ${k}.`,
        ],
        `Fonction Calcul(x: entier): entier\nDébut\n    □\nFin\n\n` +
          ints("a", "Lire(a)\nÉcrire(Calcul(a))"),
        "Retourner x * " + k,
        [4, 0, -2].map((a) => [String(a), String(a * k)]),
        [
          "Retourner supplies the value used by Écrire.",
          "Retourner fournit la valeur utilisée par Écrire.",
        ],
      );
    },
  ),
);
const outputParameter = unit(
  ["Procedures and @", "Procédures et passage par référence"],
  [
    "Distinguish a copy from a reference to the caller’s variable.",
    "Distingue une copie d’une référence à la variable de l’appelant.",
  ],
  skill(
    ["Which variable changes?", "Quelle variable change ?"],
    [
      "In a procedure header, @ makes the parameter another name for an existing variable. An assignment through it changes the caller’s variable. Without @ the procedure receives a copy. Put @ in the definition only.",
      "Dans l’en-tête d’une procédure, @ donne au paramètre un autre nom pour une variable existante. Une affectation via ce paramètre modifie la variable de l’appelant. Sans @, la procédure reçoit une copie. Place @ seulement dans la définition.",
    ],
    [
      code("Procédure Avancer(@x: entier)\nDébut\n    x ← x + 1\nFin"),
      flow(same("a ← 4"), same("Avancer(a)"), same("a = 5")),
      note(
        "Avancer(4) cannot work. There is no variable in which to store 5.",
        "Avancer(4) est impossible. Il n’y a pas de variable où ranger 5.",
      ),
    ],
    ["Locate the @ in the header.", "Repère @ dans l’en-tête."],
    [
      "Only the referenced argument changes outside the procedure.",
      "Seul le paramètre passé par référence change à l’extérieur.",
    ],
    (v) => {
      const n = 4 + v;
      return predict(
        [
          "What are a and b after the call?",
          "Que valent a et b après l’appel ?",
        ],
        `Procédure Ajouter(@x: entier ; y: entier)\nDébut\n    x ← x + y\nFin\n\na ← ${n}\nb ← 3\nAjouter(${v % 2 ? "b, a" : "a, b"})`,
        ["a", "b"],
        v % 2 ? [n, n + 3] : [n + 3, 3],
        [
          "The first argument supplies the variable modified through x.",
          "Le premier argument fournit la variable modifiée via x.",
        ],
      );
    },
  ),
  skill(
    ["Match the arguments", "Faire correspondre les paramètres"],
    [
      "Match the number, order and types of the formal parameters. A procedure can return several results through several @ parameters, or simply perform an action such as printing.",
      "Respecte le nombre, l’ordre et le type des paramètres formels. Une procédure peut fournir plusieurs résultats par plusieurs paramètres @ ou simplement effectuer une action comme afficher.",
    ],
    [
      code(
        "Procédure Partager(n: entier ; @q: entier ; @r: entier)\nDébut\n    q ← n DIV 3\n    r ← n MOD 3\nFin",
      ),
      note(
        "Partager(8, groupes, reste) writes 2 into groupes and 2 into reste.",
        "Partager(8, groupes, reste) place 2 dans groupes et 2 dans reste.",
      ),
    ],
    ["Put the input first.", "Place la donnée d’entrée en premier."],
    [
      "Pass the quotient variable before the remainder variable.",
      "Passe la variable du quotient avant celle du reste.",
    ],
    (v) => {
      const k = v + 2,
        a = v % 2 ? "lots" : "groupes",
        b = v % 2 ? "surplus" : "reste";
      return practice(
        "Partager",
        [
          `Call Partager at … with n, storing the quotient in ${a} and the remainder in ${b}. All are integers.`,
          `Appelle Partager à la place de … avec n, en rangeant le quotient dans ${a} et le reste dans ${b}. Tous sont entiers.`,
        ],
        `Procédure Partager(n: entier ; @q: entier ; @r: entier)\nDébut\n    q ← n DIV ${k}\n    r ← n MOD ${k}\nFin\n` +
          ints(`n,${a},${b}`, `Lire(n)\n□\nÉcrire(${a}, ${b})`),
        `Partager(n, ${a}, ${b})`,
        [11, 0, 17].map((n) => [String(n), Math.floor(n / k) + " " + (n % k)]),
        [
          "The positions of q and r determine which variables receive each result.",
          "Les positions de q et r déterminent les variables qui reçoivent chaque résultat.",
        ],
      );
    },
  ),
);
export const fact = `Fonction Fact(n: entier): entier
var
    f, i: entier
Début
    f ← 1
    Pour i de 1 à n Faire
        f ← f * i
    Fin Pour
    Retourner f
Fin`;
const factorial = (n: number) => seq(n, 1).reduce((p, i) => p * i, 1);
const factorialCall = unit(
  ["A reusable factorial", "Une factorielle réutilisable"],
  [
    "Build Fact once and call it with different arguments, including zero.",
    "Construis Fact une fois et appelle-la avec plusieurs arguments, dont zéro.",
  ],
  skill(
    ["Start the product at one", "Initialiser le produit à un"],
    [
      "The factorial n! multiplies the integers from 1 through n. The accumulator starts at 1 because multiplying by 1 changes nothing. At n = 0 the loop has no passes and returns 1.",
      "La factorielle n! multiplie les entiers de 1 à n. On initialise le produit à 1 car multiplier par 1 ne change rien. Pour n = 0 la boucle ne fait aucun tour et la fonction renvoie 1.",
    ],
    [
      tdo(["i, f", "Entier"]),
      code(fact.replace("var\n    f, i: entier\n", "")),
      flow(same("1"), same("1 × 2"), same("2 × 3"), same("6 × 4 = 24")),
    ],
    ["Work upwards from 1.", "Pars de 1 et monte progressivement."],
    [
      "At each pass multiply the previous product by i.",
      "À chaque tour multiplie le produit précédent par i.",
    ],
    (v) => {
      const n = v + 3;
      return predict(
        [
          "Give each factorial using the product from 1 to n.",
          "Calcule chaque factorielle avec le produit de 1 à n.",
        ],
        "Fact(n) = n!",
        [0, n - 1, n].map((i) => "Fact(" + i + ")"),
        [1, factorial(n - 1), factorial(n)],
        [
          "The last product is the previous factorial times n.",
          "Le dernier produit vaut la factorielle précédente multipliée par n.",
        ],
      );
    },
  ),
  skill(
    ["Use the result twice", "Réutiliser le résultat"],
    [
      "A second call starts again with f = 1. Evaluate the argument before entering Fact. Fact(4 − 2) means Fact(2), not Fact(4) − 2.",
      "Un deuxième appel repart de f = 1. Évalue l’argument avant d’entrer dans Fact. Fact(4 − 2) signifie Fact(2) et non Fact(4) − 2.",
    ],
    [flow(same("Fact(4) / Fact(4 − 2)"), same("24 / 2"), same("12"))],
    ["Evaluate n − p first.", "Calcule d’abord n − p."],
    [
      "Use the factorial of that difference as the divisor.",
      "Utilise la factorielle de cette différence comme diviseur.",
    ],
    (v) => {
      const n = v + 4,
        p = [1, 3, 6, 3][v]!,
        d = factorial(n - p);
      return predict(
        [
          "Give the denominator and then the quotient. Fact computes factorials.",
          "Donne le dénominateur puis le quotient. Fact calcule la factorielle.",
        ],
        `n ← ${n}\np ← ${p}\nÉcrire(Fact(n) / Fact(n-p))`,
        ["Fact(n-p)", "Écrire"],
        [d, factorial(n) / d],
        [
          "Compute the difference first. Here Fact(" +
            (n - p) +
            ") returns " +
            d +
            ".",
          "Calcule la différence en premier. Ici Fact(" +
            (n - p) +
            ") renvoie " +
            d +
            ".",
        ],
      );
    },
  ),
);
const teams = unit(
  ["Activity · Choose a team", "Activité · Choisir une équipe"],
  [
    "Coordinate Saisir, Fact, Calculer and Afficher to compute C(n,p).",
    "Coordonne Saisir, Fact, Calculer et Afficher pour calculer C(n,p).",
  ],
  skill(
    ["Validate the team size", "Contrôler la taille du groupe"],
    [
      "Choosing p people from n requires p ≤ n. In this exercise both numbers must also be positive. Let Saisir enforce positivity. The main program repeats only the second call when p is too large.",
      "Pour choisir p personnes parmi n, il faut p ≤ n. Ici les deux nombres doivent aussi être strictement positifs. Saisir vérifie la positivité. Le programme principal répète seulement le second appel si p est trop grand.",
    ],
    [
      code(
        "Procédure Saisir(@a: entier)\nDébut\n    Répéter\n        Lire(a)\n    Jusqu'à a > 0\nFin",
      ),
      tdo(["n, p", "Entier"], ["c", "Réel"]),
      code(
        "Algorithme Combinaison\nDébut\n    Saisir(n)\n    Répéter\n        Saisir(p)\n    Jusqu'à p <= n\n    c ← Calculer(n,p)\n    Afficher(n,p,c)\nFin",
      ),
    ],
    ["Find the first positive n.", "Repère le premier n positif."],
    [
      "Discard p until 1 ≤ p ≤ n.",
      "Écarte les valeurs de p jusqu’à obtenir 1 ≤ p ≤ n.",
    ],
    (v) => {
      const n = v + 4,
        p = v % 2 ? n : 2;
      return predict(
        [
          "Read a positive n then a positive p ≤ n. Give the accepted pair and the number of reads.",
          "Lis n positif puis p positif avec p ≤ n. Donne le couple accepté et le nombre de lectures.",
        ],
        (v % 2 ? [] : [0]).concat([n, n + 1, -1, p, 1]).join(" → "),
        ["n", "p", "Lire"],
        [n, p, v % 2 ? 4 : 5],
        [
          "Rejecting a team size leaves n unchanged.",
          "Le refus d’une taille de groupe ne modifie pas n.",
        ],
      );
    },
  ),
  skill(
    ["Count groups, not orders", "Compter les groupes sans ordre"],
    [
      "Picking two people from five gives 5 × 4 ordered choices. Each pair appears twice. Divide by 2! to get 10 teams. In general C(n,p) = n! / (p! × (n − p)!). Pass the stored result to Afficher.",
      "Choisir deux personnes parmi cinq donne 5 × 4 choix ordonnés. Chaque paire apparaît deux fois. Divise par 2! pour obtenir 10 équipes. En général C(n,p) = n! / (p! × (n − p)!). Transmets le résultat mémorisé à Afficher.",
    ],
    [
      flow(same("C(5,2)"), same("120 / (2 × 6)"), same("10")),
      code(
        "Procédure Afficher(n,p: entier ; c: réel)\nDébut\n    Écrire(n,p,c)\nFin",
      ),
      note(
        "When p = n, the denominator includes Fact(0). There is exactly one team.",
        "Si p = n, le dénominateur contient Fact(0). Une seule équipe est possible.",
      ),
    ],
    [
      "Write the return instruction using three calls to Fact.",
      "Écris le retour avec trois appels à Fact.",
    ],
    [
      "Put the entire denominator inside parentheses.",
      "Mets tout le dénominateur entre parenthèses.",
    ],
    (v) => {
      const [n, p] = [
        ["n", "p"],
        ["a", "b"],
        ["total", "taille"],
        ["x", "y"],
      ][v]!;
      return practice(
        "Fact",
        [
          `Complete Calculer with one Retourner instruction for C(${n},${p}) using Fact. Inputs satisfy 1 ≤ ${p} ≤ ${n}.`,
          `Complète Calculer par une instruction Retourner pour C(${n},${p}) avec Fact. Les entrées vérifient 1 ≤ ${p} ≤ ${n}.`,
        ],
        fact +
          `\nFonction Calculer(${n},${p}: entier): réel\nDébut\n    □\nFin\n` +
          ints("a,b", "Lire(a)\nLire(b)\nÉcrire(Calculer(a,b))"),
        `Retourner Fact(${n}) / (Fact(${p}) * Fact(${n} - ${p}))`,
        [
          ["5\n2", "10"],
          ["4\n4", "1"],
          ["7\n3", "35"],
          ["6\n1", "6"],
        ],
        [
          "Both factorials belong in the denominator. The caller receives the quotient.",
          "Les deux factorielles sont au dénominateur. L’appelant reçoit le quotient.",
        ],
      );
    },
  ),
);
const topics = {
  decompose,
  functionValue,
  outputParameter,
  factorialCall,
  teams,
};
export const modulePages = { ...topics, moduleReview: assessment(topics) };
