import {
  lesson,
  section,
  choose,
  code,
  flow,
  tdo,
  table,
  note,
  fields,
  same,
  write,
  type Question,
} from "./model.js";
import type { Text } from "../../course.js";

export function declaration(
  name: string,
  value: string,
  constant: boolean,
  task: Text,
): Question {
  return {
    ...fields(
      task,
      [same("Objet"), same("Type / Nature")],
      [name, constant ? "Constante de valeur " + value : value],
      constant
        ? [
            "The name stands for the same value throughout the run. The second column records that value.",
            "Le nom représente la même valeur pendant toute l’exécution. La deuxième colonne précise cette valeur.",
          ]
        : [
            "The second column describes the values this variable can hold. Its contents can change.",
            "La deuxième colonne décrit les valeurs possibles de cette variable. Son contenu peut changer.",
          ],
    ),
    tdo: true,
  };
}
const skeleton = (name: string) =>
  write(
    "skeleton",
    [
      "Write an empty algorithm named " +
        name +
        ". Use three lines. Leave the instruction block empty.",
      "Écris un algorithme vide nommé " +
        name +
        ". Utilise trois lignes. Laisse le bloc d’instructions vide.",
    ],
    "Algorithme " + name + "\nDébut\nFin",
    [
      "The name identifies the algorithm. We will add instructions between Début and Fin.",
      "Le nom identifie l’algorithme. On ajoutera les instructions entre Début et Fin.",
    ],
  );

export const firstProgram = {
  algorithm: lesson(
    ["What is an algorithm?", "Qu’est-ce qu’un algorithme ?"],
    [
      "Turn a goal into precise instructions that come to an end.",
      "Transforme un objectif en instructions précises qui se terminent.",
    ],
    section(
      ["From a problem to a method", "Du problème à la méthode"],
      [
        "Suppose a ticket costs 3 dinars. You want to know the cost of several tickets. What information is missing? First get the number of tickets. Only then can you calculate and display the total.",
        "Un billet coûte 3 dinars. Tu veux connaître le prix de plusieurs billets. Quelle information manque-t-il ? Demande d’abord le nombre de billets. Tu peux ensuite calculer et afficher le total.",
      ],
      [
        flow(
          ["Read the quantity", "Lire la quantité"],
          ["Multiply it by 3", "La multiplier par 3"],
          ["Display the cost", "Afficher le prix"],
        ),
        note(
          "For 4 tickets, the input is 4, the calculation is 4 × 3 and the output is 12. Try replacing 4 with 5. The method stays the same.",
          "Pour 4 billets, l’entrée vaut 4, le calcul est 4 × 3 et la sortie vaut 12. Remplace 4 par 5. La méthode reste la même.",
        ),
        note(
          "An algorithm is a finite sequence of precise instructions for solving a problem. Every step must have the information it needs when it runs.",
          "Un algorithme est une suite finie d’instructions précises qui résout un problème. Chaque étape doit disposer des informations nécessaires au moment de son exécution.",
        ),
      ],
      [
        "What must you know before you can calculate a price?",
        "Que dois-tu connaître avant de calculer le prix ?",
      ],
      [
        "Follow the steps with 2 items. Can you finish with exactly one total?",
        "Suis les étapes pour 2 articles. Peux-tu finir avec un seul total ?",
      ],
      choose(
        [
          "A notebook costs 5 dinars. Which method displays the total once for any quantity?",
          "Un cahier coûte 5 dinars. Quelle méthode affiche une seule fois le total pour toute quantité ?",
        ],
        1,
        [
          [
            "Multiply the quantity by 5, then read it and display the total.",
            "Multiplier la quantité par 5, puis la lire et afficher le total.",
          ],
          [
            "The quantity is still unknown when you multiply.",
            "La quantité est encore inconnue lors de la multiplication.",
          ],
        ],
        [
          [
            "Read the quantity, multiply it by 5 and display the result.",
            "Lire la quantité, la multiplier par 5 et afficher le résultat.",
          ],
          [
            "Each step has what it needs. After displaying the result, the work is finished.",
            "Chaque étape dispose des données nécessaires. Après l’affichage, le travail est terminé.",
          ],
        ],
        [
          [
            "Read the quantity and display a reasonable price.",
            "Lire la quantité et afficher un prix raisonnable.",
          ],
          [
            "“Reasonable” gives no exact rule for the calculation.",
            "« Raisonnable » ne précise aucune règle de calcul.",
          ],
        ],
      ),
      choose(
        [
          "A box holds 6 eggs. Which method gives the number of eggs in any number of full boxes?",
          "Une boîte contient 6 œufs. Quelle méthode donne le nombre d’œufs pour un nombre quelconque de boîtes pleines ?",
        ],
        2,
        [
          ["Always display 12.", "Toujours afficher 12."],
          [
            "That only works for two boxes.",
            "Cela fonctionne seulement pour deux boîtes.",
          ],
        ],
        [
          [
            "Read the box count and keep adding 6 forever.",
            "Lire le nombre de boîtes et ajouter 6 indéfiniment.",
          ],
          ["There must be a stopping point.", "Il faut une condition d’arrêt."],
        ],
        [
          [
            "Read the box count, multiply by 6 and display the product.",
            "Lire le nombre de boîtes, multiplier par 6 et afficher le produit.",
          ],
          [
            "Two boxes give 12 eggs. Three give 18. The same finite method handles both.",
            "Deux boîtes donnent 12 œufs et trois en donnent 18. La même méthode finie convient aux deux cas.",
          ],
        ],
      ),
    ),
  ),
  structure: lesson(
    ["The shape of a program", "La structure d’un algorithme"],
    [
      "Write the three lines that surround every main program.",
      "Écris les trois lignes qui encadrent tout programme principal.",
    ],
    section(
      ["Name, beginning, end", "Nom, début, fin"],
      [
        "Algorithme gives our instructions a written form. The first line names the problem. Début opens the block of instructions. Fin closes it. Here is the smallest possible example.",
        "Le langage Algorithme donne une forme écrite à nos instructions. La première ligne nomme le problème. Début ouvre le bloc d’instructions et Fin le ferme. Voici un exemple minimal.",
      ],
      [
        code("Algorithme Billets\nDébut\nFin"),
        note(
          "This program runs and stops without displaying anything. Later we will place our calculation inside the block. Choose a clear name that starts with a letter and contains no spaces, such as PrixTotal.",
          "Ce programme s’exécute et s’arrête sans rien afficher. Plus tard, on placera le calcul dans le bloc. Choisis un nom clair qui commence par une lettre et ne contient pas d’espace, comme PrixTotal.",
        ),
      ],
      [
        "Write the name on the same line as Algorithme.",
        "Écris le nom sur la même ligne que le mot Algorithme.",
      ],
      [
        "Copy the structure above. Replace Billets with the requested name.",
        "Reprends la structure ci-dessus. Remplace Billets par le nom demandé.",
      ],
      skeleton("Caisse"),
      skeleton("Trajet"),
    ),
  ),
  constant: lesson(
    ["Constants and the TDO", "Les constantes et le TDO"],
    [
      "Give a fixed value a meaningful name in the declaration table.",
      "Donne un nom explicite à une valeur fixe dans le tableau de déclaration.",
    ],
    section(
      ["A value that stays fixed", "Une valeur qui reste fixe"],
      [
        "A minute always contains 60 seconds. Naming this value makes a calculation easier to read. A constant is a name associated with a value that stays fixed throughout the execution of an algorithm.",
        "Une minute contient toujours 60 secondes. Donner un nom à cette valeur rend le calcul plus lisible. Une constante est un nom associé à une valeur qui reste fixe pendant toute l’exécution d’un algorithme.",
      ],
      [
        note(
          "In the lycée edition (V1), the TDO or Tableau de déclaration des objets lists the names your algorithm uses. Each row declares one object. Here are two independent examples.",
          "Dans la version lycée (V1), le TDO ou tableau de déclaration des objets réunit les noms utilisés par ton algorithme. Chaque ligne déclare un objet. Voici deux exemples indépendants.",
        ),
        tdo(
          ["SecondesParMinute", "Constante de valeur 60"],
          ["Pi", "Constante de valeur 3.14"],
        ),
        note(
          "Write the name on the left and the nature of the object on the right. The decimal point in 3.14 is part of the number. The table stays outside Début and Fin.",
          "Écris le nom à gauche et la nature de l’objet à droite. Le point de 3.14 sépare la partie entière de la partie décimale. Le tableau reste en dehors du bloc Début…Fin.",
        ),
      ],
      [
        "Which entry names the object? Which entry tells us its value?",
        "Quelle entrée nomme l’objet ? Laquelle donne sa valeur ?",
      ],
      [
        "Use the wording Constante de valeur followed by the number in the second column.",
        "Dans la deuxième colonne, écris Constante de valeur puis le nombre.",
      ],
      declaration("Jours", "7", true, [
        "Complete one TDO row for a constant called Jours. A week has 7 days.",
        "Complète une ligne du TDO pour la constante Jours. Une semaine compte 7 jours.",
      ]),
      declaration("Heures", "24", true, [
        "A day has 24 hours. Declare this constant as Heures in the TDO.",
        "Une journée compte 24 heures. Déclare cette constante sous le nom Heures dans le TDO.",
      ]),
    ),
  ),
  variable: lesson(
    ["Variables in memory", "Les variables en mémoire"],
    [
      "Distinguish a variable’s name, type and current contents.",
      "Distingue le nom, le type et le contenu actuel d’une variable.",
    ],
    section(
      ["A place for a changing value", "Une case pour une valeur qui change"],
      [
        "Imagine a scoreboard. The label score stays in place while the number changes after each goal. A variable works the same way. It names a place in memory. Its type says which values can go there.",
        "Imagine un tableau de score. L’étiquette score reste en place alors que le nombre change après chaque but. Une variable fonctionne de la même façon. Elle nomme une case mémoire. Son type indique quelles valeurs elle peut contenir.",
      ],
      [
        tdo(["score", "Entier"]),
        table(
          [
            ["Moment", "Moment"],
            ["Name", "Nom"],
            ["Type", "Type"],
            ["Contents", "Contenu"],
          ],
          [
            ["After declaration", "Après la déclaration"],
            "score",
            "Entier",
            ["Unset", "Indéfini"],
          ],
          [["At kick-off", "Au début du match"], "score", "Entier", "0"],
          [["After a goal", "Après un but"], "score", "Entier", "1"],
        ),
        note(
          "Entier means a whole number. Declaring score reserves space for an integer. Give it a value before using it in a calculation. An unset score and a score of zero mean different things.",
          "Entier désigne un nombre sans partie fractionnaire. Déclarer score réserve une case pour un entier. Donne-lui une valeur avant tout calcul. Un score indéfini et un score de zéro sont différents.",
        ),
      ],
      [
        "The number may change. Declare the kind of number you need.",
        "Le nombre peut changer. Déclare le type de nombre voulu.",
      ],
      [
        "Look at the score row. Only the object name needs to change.",
        "Observe la ligne de score. Seul le nom de l’objet doit changer.",
      ],
      declaration("places", "Entier", false, [
        "Declare places for the number of free seats. It starts at 20 and can change. Fill the TDO row.",
        "Déclare places pour le nombre de places libres. Il vaut 20 au départ et peut changer. Remplis la ligne du TDO.",
      ]),
      declaration("stock", "Entier", false, [
        "Declare stock for the number of books left. There are currently 12.",
        "Déclare stock pour le nombre de livres restants. Il y en a actuellement 12.",
      ]),
    ),
  ),
  dataTypes: lesson(
    ["Simple data types", "Les types simples"],
    [
      "Choose a type from the values you need to represent.",
      "Choisis un type en fonction des valeurs à représenter.",
    ],
    section(
      ["What will the value mean?", "Que représente la valeur ?"],
      [
        "For a train ticket you might store a seat count, a price, a payment status, a carriage letter and a destination. These need different operations. You can add two prices, but it makes no sense to add two destinations.",
        "Pour un billet de train, tu peux mémoriser un nombre de places, un prix, un état de paiement, une lettre de voiture et une destination. On peut additionner deux prix. Additionner deux destinations n’a aucun sens.",
      ],
      [
        table(
          [
            same("Type"),
            ["What it stores", "Valeurs possibles"],
            ["Example", "Exemple"],
          ],
          ["Entier", ["Whole numbers", "Nombres entiers"], "−2, 0, 18"],
          [
            "Réel",
            [
              "Numbers that may have a fractional part",
              "Nombres avec une partie décimale possible",
            ],
            "7.5",
          ],
          ["Booléen", ["A truth value", "Une valeur logique"], "Vrai, Faux"],
          ["Caractère", ["One symbol", "Un seul symbole"], '"B"'],
          [
            "Chaîne",
            ["A sequence of characters", "Une suite de caractères"],
            '"Tunis"',
          ],
        ),
        note(
          'The code "007" is text. Turning it into the integer 7 would lose the two leading zeroes. Choose a type from the job the value does.',
          'Le code "007" est du texte. Le convertir en entier 7 ferait perdre les deux zéros du début. Choisis le type selon le rôle de la valeur.',
        ),
      ],
      [
        "Which value can have a fraction? Which answers yes or no?",
        "Quelle valeur peut avoir une partie décimale ? Laquelle répond à une question par oui ou non ?",
      ],
      [
        "Use the French names in the table. Caractère holds exactly one symbol.",
        "Utilise les noms du tableau. Caractère contient exactement un symbole.",
      ],
      fields(
        [
          "Write the most specific Algorithme type for each item.",
          "Écris le type Algorithme le plus précis pour chaque donnée.",
        ],
        [
          ["Weight in kg, e.g. 4.25", "Masse en kg, par exemple 4.25"],
          ["Already paid?", "Paiement effectué ?"],
          ['Postal code "0123"', 'Code postal "0123"'],
        ],
        ["Réel", "Booléen", "Chaîne"],
        [
          "A weight can have a fraction, payment has two states and the code must preserve its zero.",
          "Une masse peut être décimale, le paiement a deux états et le code doit conserver son zéro.",
        ],
      ),
      fields(
        [
          "Write the most specific Algorithme type for each item.",
          "Écris le type Algorithme le plus précis pour chaque donnée.",
        ],
        [
          ["Number of students", "Nombre d’élèves"],
          ["One initial", "Une seule initiale"],
          ["Door open?", "Porte ouverte ?"],
        ],
        ["Entier", "Caractère", "Booléen"],
        [
          "A count is whole, an initial occupies one character and a condition has two possible values.",
          "Un effectif est entier, une initiale occupe un caractère et une condition a deux valeurs possibles.",
        ],
      ),
    ),
  ),
};
