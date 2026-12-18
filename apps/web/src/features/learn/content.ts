import type { RunRequest } from "../../execution/protocol.js";

export type Bilingual = readonly [english: string, french: string];

export interface Activity {
  readonly id: string;
  readonly title: Bilingual;
  readonly explanation: Bilingual;
  readonly task: Bilingual;
  readonly expected: string;
  readonly starter: RunRequest;
  readonly carryDraft?: true;
  readonly prediction?: {
    readonly choices: readonly [string, string];
    readonly answer: 0 | 1;
    readonly explanation: Bilingual;
  };
  readonly hint?: Bilingual;
}

export interface Lesson {
  readonly id: string;
  readonly title: Bilingual;
  readonly summary: Bilingual;
  readonly topic: Bilingual;
  readonly activities: readonly Activity[];
}

function code(...lines: string[]): string {
  return lines.join("\n") + "\n";
}

const hello = code(
  "Algorithme Bonjour",
  "debut",
  '    ecrire("Bonjour !")',
  "fin",
);
const quantity = code(
  "Algorithme Quantite",
  "var",
  "    quantite: entier",
  "debut",
  "    quantite <- 3",
  "    quantite <- 5",
  "    ecrire(quantite)",
  "fin",
);

function order(...body: string[]): string {
  return code(
    "Algorithme Commande",
    "var",
    "    quantite, prix: entier",
    "debut",
    ...body.map((line) => "    " + line),
    "fin",
  );
}

const calculate = order(
  "quantite <- 3",
  "prix <- 120",
  "ecrire(quantite * prix)",
);
const oneInput = order(
  "lire(quantite)",
  "prix <- 120",
  "ecrire(quantite * prix)",
);
const labeledInputs = order(
  "lire(quantite)",
  "prix <- 120",
  'ecrire("Quantité", quantite)',
  'ecrire("Prix", prix)',
);

export const lessons: readonly Lesson[] = [
  {
    id: "output",
    title: ["Print a message", "Afficher un message"],
    topic: ["Output", "Affichage"],
    summary: [
      "Run a program, read its output, and change what it prints.",
      "Exécutez un programme, lisez son résultat et changez le message affiché.",
    ],
    activities: [
      {
        id: "run",
        title: ["Run your first program", "Exécutez votre premier programme"],
        explanation: [
          "Algorithme gives the program a name. The instructions go between debut and fin. Here, ecrire displays the text between quotation marks.",
          "Algorithme donne un nom au programme. Les instructions se placent entre debut et fin. Ici, ecrire affiche le texte entre guillemets.",
        ],
        task: [
          "Click Run code and find « Bonjour ! » in the output.",
          "Cliquez sur Exécuter et repérez « Bonjour ! » dans le résultat.",
        ],
        expected: "Bonjour !",
        starter: { source: hello, input: "" },
      },
      {
        id: "edit",
        title: ["Change the message", "Changez le message"],
        explanation: [
          "The words between the quotation marks are the text your program displays.",
          "Les mots entre les guillemets forment le texte que votre programme affiche.",
        ],
        task: [
          "Change Bonjour ! to Salut ! and run the program again.",
          "Remplacez Bonjour ! par Salut !, puis exécutez à nouveau le programme.",
        ],
        expected: "Salut !",
        starter: { source: hello, input: "" },
        hint: [
          "Check that there is a quotation mark on each side of Salut !.",
          "Vérifiez qu’il y a un guillemet de chaque côté de Salut !.",
        ],
      },
      {
        id: "predict",
        title: ["Predict the order", "Prévoyez l’ordre"],
        explanation: [
          "This program has two ecrire instructions. Look at where each instruction appears.",
          "Ce programme contient deux instructions ecrire. Observez la position de chacune.",
        ],
        task: [
          "Which message will appear first? Pick an answer, then run the program.",
          "Quel message s’affichera en premier ? Choisissez une réponse, puis exécutez le programme.",
        ],
        expected: "Salut !\nBienvenue !",
        starter: {
          source: code(
            "Algorithme DeuxMessages",
            "debut",
            '    ecrire("Salut !")',
            '    ecrire("Bienvenue !")',
            "fin",
          ),
          input: "",
        },
        prediction: {
          choices: ["Salut !", "Bienvenue !"],
          answer: 0,
          explanation: [
            "Instructions run from top to bottom. Salut ! is on the first ecrire line.",
            "Les instructions s’exécutent de haut en bas. Salut ! est sur la première ligne ecrire.",
          ],
        },
      },
    ],
  },
  {
    id: "variables",
    title: ["Store and calculate", "Stocker et calculer"],
    topic: ["Variables", "Variables"],
    summary: [
      "Give numbers names and use them in a calculation.",
      "Donnez des noms aux nombres et utilisez-les dans un calcul.",
    ],
    activities: [
      {
        id: "predict",
        title: ["Follow the value", "Suivez la valeur"],
        explanation: [
          "In var, quantite is declared as an entier, a whole number. Read quantite <- 3 as “put 3 into quantite.” A later assignment updates that value.",
          "Dans var, quantite est déclarée comme un entier, un nombre sans partie décimale. Lisez quantite <- 3 comme « mettre 3 dans quantite ». Une affectation suivante met cette valeur à jour.",
        ],
        task: [
          "What number will ecrire(quantite) display? Pick an answer, then run.",
          "Quel nombre ecrire(quantite) affichera-t-il ? Choisissez une réponse, puis exécutez le code.",
        ],
        expected: "5",
        starter: { source: quantity, input: "" },
        prediction: {
          choices: ["3", "5"],
          answer: 1,
          explanation: [
            "The second assignment stores 5 before ecrire reads the value.",
            "La deuxième affectation stocke 5 avant que ecrire lise la valeur.",
          ],
        },
      },
      {
        id: "multiply",
        title: ["Calculate a total", "Calculez un total"],
        explanation: [
          "The program stores a quantity and a price. The operator * multiplies two values.",
          "Le programme stocke une quantité et un prix. L’opérateur * multiplie deux valeurs.",
        ],
        task: [
          "Change the ecrire line to display quantite * prix. The result should be 360.",
          "Modifiez la ligne ecrire pour afficher quantite * prix. Le résultat doit être 360.",
        ],
        expected: "360",
        starter: {
          source: order("quantite <- 3", "prix <- 120", "ecrire(prix)"),
          input: "",
        },
        hint: [
          "Put quantite * prix between the parentheses of ecrire.",
          "Placez quantite * prix entre les parenthèses de ecrire.",
        ],
      },
      {
        id: "update",
        title: [
          "Use the same calculation with a new quantity",
          "Réutilisez le calcul avec une nouvelle quantité",
        ],
        explanation: [
          "A calculation that uses variables uses whatever values are stored when the calculation runs.",
          "Un calcul qui utilise des variables prend les valeurs stockées au moment où il s’exécute.",
        ],
        task: [
          "Change the quantity to 4, keep the multiplication, and run. Look for 480.",
          "Passez la quantité à 4, gardez la multiplication et exécutez le programme. Cherchez 480.",
        ],
        expected: "480",
        starter: { source: calculate, input: "" },
        carryDraft: true,
      },
    ],
  },
  {
    id: "input",
    title: ["Read an input", "Lire une entrée"],
    topic: ["Input", "Saisie"],
    summary: [
      "Use lire to make a program respond to the person running it.",
      "Utilisez lire pour que le programme réagisse aux valeurs saisies.",
    ],
    activities: [
      {
        id: "first-value",
        title: [
          "Give the program a quantity",
          "Donnez une quantité au programme",
        ],
        explanation: [
          "lire(quantite) takes the next input line and stores its value in quantite. The price is still set to 120 in the code.",
          "lire(quantite) prend la prochaine ligne d’entrée et stocke sa valeur dans quantite. Le prix est toujours fixé à 120 dans le code.",
        ],
        task: [
          "Type 4 in Input and run. The total should be 480.",
          "Saisissez 4 dans Entrée, puis exécutez le programme. Le total doit être 480.",
        ],
        expected: "480",
        starter: { source: oneInput, input: "" },
      },
      {
        id: "repeat",
        title: ["Run with a different value", "Exécutez avec une autre valeur"],
        explanation: [
          "When the program starts again, lire reads the input you have entered for this run.",
          "Au prochain lancement du programme, lire lit l’entrée que vous avez saisie pour cette exécution.",
        ],
        task: [
          "Replace 4 with 2 in Input. Keep the same code and run it to get 240.",
          "Remplacez 4 par 2 dans Entrée. Gardez le même code et exécutez-le pour obtenir 240.",
        ],
        expected: "240",
        starter: { source: oneInput, input: "4" },
        carryDraft: true,
      },
      {
        id: "two-values",
        title: ["Read the price too", "Lisez aussi le prix"],
        explanation: [
          "Each lire reads one line. The first line is the quantity and the second is the price. The two ecrire lines help you see which value went where.",
          "Chaque lire lit une ligne. La première ligne contient la quantité et la deuxième le prix. Les deux lignes ecrire montrent où chaque valeur a été stockée.",
        ],
        task: [
          "Put 5 and 20 on separate input lines. Replace prix <- 120 with lire(prix), then check both labeled values.",
          "Saisissez 5 et 20 sur deux lignes d’entrée. Remplacez prix <- 120 par lire(prix), puis vérifiez les deux valeurs affichées.",
        ],
        expected: "Quantité, 5\nPrix, 20",
        starter: { source: labeledInputs, input: "5\n20" },
        hint: [
          "Keep lire(quantite) above lire(prix).",
          "Gardez lire(quantite) au-dessus de lire(prix).",
        ],
      },
      {
        id: "total",
        title: ["Put the two inputs together", "Combinez les deux entrées"],
        explanation: [
          "Your variables now hold the two input values. The same multiplication works with these values.",
          "Vos variables contiennent maintenant les deux valeurs saisies. Vous pouvez les utiliser dans la même multiplication.",
        ],
        task: [
          "Keep 5 and 20 in Input. Replace both ecrire lines with one that prints the total. Run to get 100.",
          "Gardez 5 et 20 dans Entrée. Remplacez les deux lignes ecrire par une seule qui affiche le total. Exécutez pour obtenir 100.",
        ],
        expected: "100",
        starter: {
          source: order(
            "lire(quantite)",
            "lire(prix)",
            'ecrire("Quantité", quantite)',
            'ecrire("Prix", prix)',
          ),
          input: "5\n20",
        },
        carryDraft: true,
      },
    ],
  },
  {
    id: "debug",
    title: ["Fix a broken program", "Corriger un programme"],
    topic: ["Debugging", "Débogage"],
    summary: [
      "Use an error location to find a mistake, fix it, and run again.",
      "Repérez une erreur dans le code, corrigez-la, puis relancez le programme.",
    ],
    activities: [
      {
        id: "name",
        title: ["Find the misspelled name", "Repérez le nom mal orthographié"],
        explanation: [
          "This program stores 7 in points, then tries to print point. Run it once to see where Algo detected the problem.",
          "Ce programme stocke 7 dans points, puis tente d’afficher point. Exécutez-le pour repérer le problème indiqué par Algo.",
        ],
        task: [
          "Use Go to error. Make the name inside ecrire match the declaration, then run again to display 7.",
          "Cliquez sur Aller à l’erreur. Corrigez le nom dans ecrire pour qu’il corresponde à la déclaration, puis relancez pour afficher 7.",
        ],
        expected: "7",
        starter: {
          source: code(
            "Algorithme Score",
            "var",
            "    points: entier",
            "debut",
            "    points <- 7",
            "    ecrire(point)",
            "fin",
          ),
          input: "",
        },
      },
      {
        id: "close",
        title: ["Close the message", "Fermez le message"],
        explanation: [
          "A missing symbol can stop a whole program. Here the text is complete, but the call to ecrire is still open.",
          "Un seul symbole manquant peut arrêter un programme. Ici, le texte est complet, mais l’appel à ecrire reste ouvert.",
        ],
        task: [
          "Run the code, find the highlighted position, and add the closing parenthesis. Your program should print Bravo !",
          "Exécutez le code, repérez la position surlignée et ajoutez la parenthèse fermante. Votre programme doit afficher Bravo !",
        ],
        expected: "Bravo !",
        starter: {
          source: code(
            "Algorithme Message",
            "debut",
            '    ecrire("Bravo !"',
            "fin",
          ),
          input: "",
        },
      },
    ],
  },
];

export const challenge = {
  title: ["Order total", "Total d’une commande"] as Bilingual,
  task: [
    "Read two non-negative whole numbers, one per line. The first is the quantity and the second is the price per item. Print one line containing only the total.",
    "Lisez deux entiers positifs ou nuls, un par ligne. Le premier est la quantité et le deuxième le prix unitaire. Affichez une seule ligne contenant uniquement le total.",
  ] as Bilingual,
  starter: { source: order("// …"), input: "3\n120" },
  cases: [
    { input: "3\n120", expected: "360" },
    { input: "4\n25", expected: "100" },
    { input: "1\n75", expected: "75" },
    { input: "0\n90", expected: "0" },
  ],
  hints: [
    [
      "Think of the program in three parts. Read the values, calculate, then print.",
      "Pensez au programme en trois parties. Lisez les valeurs, calculez le total, puis affichez-le.",
    ],
    [
      "Use lire(quantite) for the first line and lire(prix) for the second.",
      "Utilisez lire(quantite) pour la première ligne et lire(prix) pour la deuxième.",
    ],
    [
      "Put quantite * prix between the parentheses of ecrire.",
      "Placez quantite * prix entre les parenthèses de ecrire.",
    ],
  ] satisfies readonly Bilingual[],
};
