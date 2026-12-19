import { mission, sequence, type Move } from "./mission.js";

const calls = [
  "Afficher(n, p, c)",
  "Saisir(p)",
  "c ← Calculer(n, p)",
  "Saisir(n)",
];
const factorial: Move[] = [1, 1, 2, 6, 24].map((f, k) => {
  const i = k + 1;
  const choices = [f + i, f * i, i === 1 ? 0 : f - 1];
  // Rotate the correct answer as the accumulator changes.
  const offset = (k + 1) % 3;
  return {
    slots: [
      ["i", String(i)],
      ["f", String(f)],
      ["f × i", "?"],
    ],
    code: "Pour i de 1 à 5 Faire\n  f ← f * i\nFin Pour",
    question: [
      `What will f hold after multiplying by ${i}?`,
      `Que vaudra f après la multiplication par ${i} ?`,
    ],
    choices: [...choices.slice(offset), ...choices.slice(0, offset)].map(
      String,
    ),
    answer: (4 - offset) % 3,
  };
});

export const modules = {
  splitTask: mission(
    ["Name a repeated task", "Nomme une tâche répétée"],
    [
      "Two inputs need the same positive-number check. Turn those repeated instructions into one reusable module.",
      "Deux saisies demandent le même contrôle de positivité. Regroupe les instructions répétées dans un module réutilisable.",
    ],
    [
      {
        code: "Répéter\n  Lire(n)\nJusqu’à n > 0\nRépéter\n  Lire(p)\nJusqu’à p > 0",
        question: [
          "Which part should Saisir handle?",
          "Que doit faire Saisir ?",
        ],
        choices: [
          ["Read once", "Lire une fois"],
          ["Read and validate", "Lire et contrôler"],
          ["Display the result", "Afficher le résultat"],
        ],
        answer: 1,
      },
      {
        code: "Saisir(n)\n…",
        question: [
          "Reuse the same module for p.",
          "Réutilise le même module pour p.",
        ],
        choices: ["Saisir(p)", "Saisir(n)", "Écrire(p)"],
        answer: 0,
      },
    ],
    {
      code: "Saisir(n)\nSaisir(p)",
      slots: [
        ["n", "5"],
        ["p", "2"],
      ],
    },
    [
      "Each call needs to keep asking until its own input is positive.",
      "Chaque appel doit répéter la saisie jusqu’à obtenir une valeur positive.",
    ],
    [
      "One change to Saisir now updates both calls. A module gives a group of instructions a name.",
      "Une modification de Saisir suffit pour les deux appels. Un module donne un nom à un groupe d’instructions.",
    ],
  ),
  returnValue: mission(
    ["Follow a return value", "Suis la valeur de retour"],
    [
      "A function supplies one typed value. Follow the argument into Double and bring the result back to the caller.",
      "Une fonction fournit une valeur typée. Suis l’argument dans Double et ramène le résultat au programme appelant.",
    ],
    [
      {
        code: "Fonction Double(a: entier): …\nDébut\n  Retourner 2 * a\nFin",
        question: [
          "Which type describes the returned product?",
          "Quel est le type du produit renvoyé ?",
        ],
        choices: ["chaîne", "booléen", "entier"],
        answer: 2,
      },
      {
        slots: [
          ["n", "4"],
          ["a", "4"],
          ["Double(4)", "?"],
        ],
        code: "s ← 1 + Double(n)",
        question: ["What does Retourner send back?", "Que renvoie Retourner ?"],
        choices: ["8", "4", "9"],
        answer: 0,
      },
      {
        slots: [
          ["n", "4"],
          ["Double(4)", "8"],
          ["s", "?"],
        ],
        code: "s ← 1 + 8",
        question: ["Finish the assignment.", "Termine l’affectation."],
        choices: ["8", "9", "4"],
        answer: 1,
      },
    ],
    {
      slots: [
        ["n", "4"],
        ["Double(4)", "8"],
        ["s", "9"],
      ],
      code: "s ← 1 + Double(n)",
    },
    [
      "Evaluate the function first. The surrounding expression adds 1 afterwards.",
      "Évalue la fonction en premier. L’expression ajoute ensuite 1.",
    ],
    [
      "The function returned 8. The caller used it in an expression and stored 9.",
      "La fonction a renvoyé 8. Le programme appelant l’a utilisé dans une expression et a stocké 9.",
    ],
  ),
  reference: mission(
    ["A copy or a shared variable?", "Copie ou variable partagée ?"],
    [
      "A procedure can update its caller’s variables. Run the same assignment twice, first with a copy and then with @.",
      "Une procédure peut modifier les variables du programme appelant. Suis la même affectation avec une copie puis avec @.",
    ],
    ...referenceMoves(),
    [
      "Without @, a is a local copy. With @, a and n name the same storage.",
      "Sans @, a est une copie locale. Avec @, a et n désignent la même case mémoire.",
    ],
    [
      "A procedure can display something, change one variable or change several. Mark each output parameter with @.",
      "Une procédure peut afficher un résultat ou modifier une ou plusieurs variables. Marque chaque paramètre résultat avec @.",
    ],
  ),
  callTree: mission(
    ["Activity · Choose a team", "Activité · Former une équipe"],
    [
      "How many groups of p people can we choose from n? Build Combinaison. Read n first, then p, store the result and display it.",
      "Combien de groupes de p personnes peut-on former parmi n ? Construis Combinaison. Lis n puis p, conserve le résultat et affiche-le.",
    ],
    sequence(
      calls,
      [3, 1, 2, 0],
      ["Choose the next call.", "Choisis le prochain appel."],
    ),
    {
      code: "Saisir(n)\nSaisir(p)\nc ← Calculer(n, p)\nAfficher(n, p, c)",
      slots: [
        ["Saisir", "n, p"],
        ["Calculer", "c"],
        ["Afficher", "C(n,p)"],
      ],
    },
    [
      "Calculer is a function. Store its result in c before calling Afficher.",
      "Calculer est une fonction. Stocke son résultat dans c avant d’appeler Afficher.",
    ],
    [
      "Saisir and Afficher are procedures. Calculer uses another function, Fact, to count the groups.",
      "Saisir et Afficher sont des procédures. Calculer utilise une autre fonction, Fact, pour compter les groupes.",
    ],
  ),
  validGroup: mission(
    ["Which inputs can we use?", "Quelles saisies accepter ?"],
    [
      "For this activity n and p must be positive. A group cannot contain more than n people. Accept or retry each input.",
      "Dans cette activité, n et p doivent être positifs. Un groupe ne peut pas dépasser n personnes. Accepte ou refuse chaque saisie.",
    ],
    [-1, 5, 7, 2].map((v, i) => ({
      slots: [
        ["n", i < 2 ? "?" : "5"],
        ["p", "?"],
      ],
      code: `Saisir(${i < 2 ? "n" : "p"})  →  ${v}`,
      question: [`Can we keep ${v}?`, `Peut-on garder ${v} ?`],
      choices: [
        ["Retry", "Ressaisir"],
        ["Accept", "Accepter"],
      ],
      answer: i % 2,
    })),
    {
      slots: [
        ["n", "5"],
        ["p", "2"],
        ["n − p", "3"],
      ],
      code: "C(n,p) = Fact(n) / (Fact(p) * Fact(n - p))",
    },
    [
      "Check 1 ≤ p ≤ n. Saisir passes the value back with @.",
      "Vérifie 1 ≤ p ≤ n. Saisir transmet la valeur grâce à @.",
    ],
    [
      "Now Calculer needs three factorials. The group of 2 leaves 3 people outside it.",
      "Calculer a besoin de trois factorielles. Le groupe de 2 laisse 3 personnes de côté.",
    ],
  ),
  factorial: mission(
    ["Build Fact(5)", "Construis Fact(5)"],
    [
      "Fact multiplies the integers from 1 to its argument. Start the local variable f at 1 and update it at each turn.",
      "Fact multiplie les entiers de 1 à son argument. Initialise la variable locale f à 1 puis mets-la à jour à chaque tour.",
    ],
    [
      ...factorial,
      {
        slots: [
          ["Fact(5)", "120"],
          ["Fact(0)", "?"],
        ],
        code: "f ← 1\nPour i de 1 à 0 Faire\n  f ← f * i\nFin Pour\nRetourner f",
        question: [
          "What if the loop runs zero times?",
          "Et si la boucle ne fait aucun tour ?",
        ],
        choices: ["0", "1", "120"],
        answer: 1,
      },
    ],
    {
      slots: [
        ["Fact(5)", "120"],
        ["Fact(2)", "2"],
        ["Fact(3)", "6"],
      ],
      code: "Retourner f",
    },
    [
      "Each call starts with f = 1. Multiply the previous f by the new i.",
      "Chaque appel démarre avec f = 1. Multiplie l’ancien f par le nouvel i.",
    ],
    [
      "Fact(5) returns 120. Fact(0) returns 1, so the formula also works when p = n.",
      "Fact(5) renvoie 120. Fact(0) renvoie 1, donc la formule fonctionne aussi lorsque p = n.",
    ],
  ),
  combine: mission(
    ["From factorials to teams", "Des factorielles aux équipes"],
    [
      "Finish Calculer(5, 2), then run the complete program with different group sizes.",
      "Termine Calculer(5, 2), puis exécute le programme complet avec différentes tailles de groupe.",
    ],
    [
      {
        code: "C(5,2) = 120 / (2 * …)",
        question: [
          "Which call supplies the last factor?",
          "Quel appel fournit le dernier facteur ?",
        ],
        choices: ["Fact(5)", "Fact(2)", "Fact(3)"],
        answer: 2,
      },
      {
        code: "c ← 120 / (2 * 6)\nAfficher(5, 2, c)",
        question: [
          "Predict the number of teams.",
          "Prévois le nombre d’équipes.",
        ],
        choices: ["10", "60", "12"],
        answer: 0,
      },
    ],
    {
      slots: [
        ["n", "5"],
        ["p", "2"],
        ["C(5,2)", "10"],
      ],
    },
    [
      "Divide 120 by the whole product of the two smaller factorials.",
      "Divise 120 par le produit des deux plus petites factorielles.",
    ],
    [
      "The 10 pairs count each team once. Try p = n or compare p = 2 with p = 3.",
      "Les 10 paires comptent chaque équipe une seule fois. Essaie p = n ou compare p = 2 et p = 3.",
    ],
  ),
  arguments: mission(
    ["Match the parameters", "Associe les paramètres"],
    [
      "A formal parameter is a name in a declaration. An actual argument is what a call supplies. Match their number, order and types.",
      "Un paramètre formel figure dans la déclaration. Un paramètre effectif est fourni à l’appel. Vérifie leur nombre, leur ordre et leurs types.",
    ],
    [
      {
        code: "Fonction Calculer(n, p: entier): réel\n…\nc ← Calculer(total, taille)",
        question: [
          "Which argument supplies p?",
          "Quel paramètre effectif correspond à p ?",
        ],
        choices: ["total", "taille", "c"],
        answer: 1,
      },
      {
        code: "Procédure Saisir(@a: entier)",
        question: [
          "Which call supplies a writable integer variable?",
          "Quel appel fournit une variable entière modifiable ?",
        ],
        choices: ["Saisir(5)", "Saisir(n, p)", "Saisir(n)"],
        answer: 2,
      },
    ],
    {
      slots: [
        ["total", "→ n"],
        ["taille", "→ p"],
        ["n", "↔ @a"],
      ],
    },
    [
      "Match positions from left to right. A literal has no storage for an output.",
      "Associe les positions de gauche à droite. Une constante ne peut pas recevoir un résultat.",
    ],
    [
      "In this course, functions take values. Procedures can take values and references.",
      "Dans ce cours, les fonctions reçoivent des valeurs. Les procédures acceptent le passage par valeur et par variable.",
    ],
  ),
};
function referenceMoves(): [Move[], Move] {
  const moves: Move[] = ["", "@"].map((mark, i) => ({
    code: `Procédure PlusUn(${mark}a: entier)\nDébut\n  a ← a + 1\nFin\n\nn ← 4\nPlusUn(n)`,
    slots: [
      ["n", "4"],
      [mark ? "↔ @a" : "→ a", "4 → 5"],
    ],
    question: ["What is n after the call?", "Que vaut n après l’appel ?"],
    choices: ["4", "5"],
    answer: i,
  }));
  return [
    moves,
    {
      ...moves[1]!,
      slots: [
        ["n", "5"],
        ["↔ @a", "5"],
      ],
    },
  ];
}
