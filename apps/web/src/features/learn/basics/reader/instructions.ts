import {
  lesson,
  section,
  fields,
  code,
  table,
  tdo,
  flow,
  note,
  same,
  write,
} from "./model.js";

export const division = (n: number, d: number) =>
  fields(
    [
      "Pack " +
        n +
        " oranges into boxes of " +
        d +
        ". Enter the two whole numbers.",
      "Range " +
        n +
        " oranges dans des boîtes de " +
        d +
        ". Saisis les deux entiers.",
    ],
    [
      ["Full boxes", "Boîtes pleines"],
      ["Loose oranges", "Oranges restantes"],
    ],
    [String(Math.floor(n / d)), String(n % d)],
    [
      n +
        " = " +
        Math.floor(n / d) +
        " × " +
        d +
        " + " +
        (n % d) +
        ". The remainder is smaller than the box size.",
      n +
        " = " +
        Math.floor(n / d) +
        " × " +
        d +
        " + " +
        (n % d) +
        ". Le reste est inférieur à la taille d’une boîte.",
    ],
  );
const read = (name: string) =>
  write(
    "read",
    [
      "The TDO already declares " +
        name +
        " as Entier. Write one instruction to read its value from the keyboard.",
      "Le TDO déclare déjà " +
        name +
        " de type Entier. Écris une instruction qui lit sa valeur au clavier.",
    ],
    "Lire(" + name + ")",
    [
      "The variable in parentheses receives the next input.",
      "La variable entre parenthèses reçoit la prochaine saisie.",
    ],
    name,
  );
const set = (name: string, n: number) =>
  write(
    "set",
    [
      "The integer " +
        name +
        " is declared. Write one instruction that stores " +
        n +
        " in it.",
      "L’entier " +
        name +
        " est déclaré. Écris une instruction qui lui affecte " +
        n +
        ".",
    ],
    name + " ← " + n,
    [
      "The arrow points to the variable receiving the value.",
      "La flèche pointe vers la variable qui reçoit la valeur.",
    ],
    name,
  );
export const updates = (start: number, add: number, subtract: number) =>
  write(
    "updates",
    [
      "The integer score is declared. Write three assignments. Start at " +
        start +
        ", earn " +
        add +
        " points, then lose " +
        subtract +
        ". Use the previous score for each change.",
      "L’entier score est déclaré. Écris trois affectations. Commence à " +
        start +
        ", gagne " +
        add +
        " points puis perds-en " +
        subtract +
        ". Utilise le score précédent à chaque changement.",
    ],
    "score ← " +
      start +
      "\nscore ← score + " +
      add +
      "\nscore ← score - " +
      subtract,
    [
      "The successive scores are " +
        [start, start + add, start + add - subtract].join(" → ") +
        ". Each update reads the old score before replacing it.",
      "Les scores successifs sont " +
        [start, start + add, start + add - subtract].join(" → ") +
        ". Chaque mise à jour lit l’ancien score avant de le remplacer.",
    ],
    "score",
  );
const output = (name: string, word: string) =>
  write(
    "write",
    [
      "The integer " +
        name +
        " may change. Write one instruction that prints the label " +
        word +
        " and its value. For 8 the line should be " +
        word +
        " 8.",
      "L’entier " +
        name +
        " peut changer. Écris une instruction qui affiche le texte " +
        word +
        " puis sa valeur. Pour 8, la ligne doit être " +
        word +
        " 8.",
    ],
    'Écrire("' + word + '", ' + name + ")",
    [
      "The quotes keep the label fixed. The unquoted name retrieves the variable’s current value.",
      "Les guillemets conservent le texte fixe. Le nom sans guillemets donne la valeur actuelle de la variable.",
    ],
    name,
  );
function trace(a: number, b: number) {
  return {
    ...fields(
      [
        "Enter x after each instruction, working down the table.",
        "Indique la valeur de x après chaque instruction, de haut en bas.",
      ],
      [same("x ← " + a), same("x ← x + " + b), same("x ← x * 2")],
      [String(a), String(a + b), String((a + b) * 2)],
      [
        "The last line doubles the updated value " + (a + b) + ".",
        "La dernière ligne double la valeur mise à jour, soit " + (a + b) + ".",
      ],
    ),
    trace: true,
  };
}
export const instructions = {
  expressions: lesson(
    ["Operators and expressions", "Opérateurs et expressions"],
    [
      "Compute a value, then decide whether a statement is true.",
      "Calcule une valeur puis détermine si une affirmation est vraie.",
    ],
    section(
      ["How many full groups?", "Combien de groupes complets ?"],
      [
        "An expression combines values and operators to produce one result. Multiplication (*) and division (/) come before addition (+) and subtraction (-). So 2 + 3 * 4 gives 14. Parentheses change the order. (2 + 3) * 4 gives 20.",
        "Une expression combine des valeurs et des opérateurs pour produire un résultat. La multiplication (*) et la division (/) sont prioritaires sur l’addition (+) et la soustraction (-). Ainsi 2 + 3 * 4 donne 14. Les parenthèses changent l’ordre. (2 + 3) * 4 donne 20.",
      ],
      [
        note(
          "With 17 oranges and room for 5 per box, you can fill three boxes. Two oranges are left over.",
          "Avec 17 oranges et 5 places par boîte, tu peux remplir trois boîtes. Il reste deux oranges.",
        ),
        flow(same("5"), same("5"), same("5"), ["+ 2 left", "+ 2 restantes"]),
        table(
          [
            same("Expression"),
            ["Result", "Résultat"],
            ["Meaning", "Interprétation"],
          ],
          ["17 / 5", "3.4", ["Ordinary division", "Division réelle"]],
          ["17 DIV 5", "3", ["Whole groups", "Groupes complets"]],
          ["17 MOD 5", "2", ["Remainder", "Reste"]],
        ),
        note(
          "Use DIV and MOD with integers. The divisor must be different from zero.",
          "Utilise DIV et MOD avec des entiers. Le diviseur doit être différent de zéro.",
        ),
      ],
      [
        "Try the largest multiple of the box size that still fits.",
        "Cherche le plus grand multiple de la taille d’une boîte qui convient.",
      ],
      [
        "Subtract the packed oranges from the total to get the remainder.",
        "Soustrais du total les oranges déjà rangées pour obtenir le reste.",
      ],
      division(23, 4),
      division(31, 6),
    ),
    section(
      [
        "Expressions that answer a question",
        "Les expressions qui répondent à une question",
      ],
      [
        "A comparison gives Vrai or Faux. Use = for equal, <> for different, < or > for strict comparisons and <= or >= to include the boundary. Combine comparisons with ET (both), OU (at least one) and NON (reverse the answer).",
        "Une comparaison donne Vrai ou Faux. Utilise = pour l’égalité, <> pour la différence, < ou > pour les comparaisons strictes et <= ou >= pour inclure la borne. ET exige deux conditions vraies, OU au moins une. NON inverse la réponse.",
      ],
      [
        code("(12 >= 10) ET (12 < 15)"),
        note(
          "Both comparisons are true, so the whole expression gives Vrai. With 15 instead of 12, the second test is false. ET then gives Faux.",
          "Les deux comparaisons sont vraies, donc l’expression donne Vrai. En remplaçant 12 par 15, le second test est faux. ET donne alors Faux.",
        ),
      ],
      [
        "Evaluate each comparison separately.",
        "Évalue chaque comparaison séparément.",
      ],
      [
        "For ET, a single Faux is enough to make the result Faux.",
        "Avec ET, un seul Faux suffit pour que le résultat soit Faux.",
      ],
      fields(
        [
          "Enter Vrai or Faux for each expression.",
          "Écris Vrai ou Faux pour chaque expression.",
        ],
        [same("(8 >= 8) ET (8 < 8)"), same("(2 > 3) OU (7 <> 5)")],
        ["Faux", "Vrai"],
        [
          "8 is equal to 8, so 8 < 8 is false. 7 and 5 are different, which is enough for OU.",
          "8 est égal à 8, donc 8 < 8 est faux. 7 et 5 sont différents, ce qui suffit pour OU.",
        ],
      ),
      fields(
        [
          "Enter Vrai or Faux for each expression.",
          "Écris Vrai ou Faux pour chaque expression.",
        ],
        [same("NON (5 = 4)"), same("(3 > 4) OU (2 = 1)")],
        ["Vrai", "Faux"],
        [
          "NON reverses the false comparison. Neither side of OU is true.",
          "NON inverse la comparaison fausse. Aucune des deux conditions de OU n’est vraie.",
        ],
      ),
    ),
  ),
  keyboard: lesson(
    ["Reading input", "La saisie avec Lire"],
    [
      "Store a value supplied by the person running the program.",
      "Mémorise une valeur fournie par la personne qui exécute le programme.",
    ],
    section(
      ["Pause and wait for a value", "Attendre une valeur"],
      [
        "Lire asks for a value and stores it in a declared variable. The program waits at this instruction. When the user enters a value of the right type, execution continues.",
        "Lire demande une valeur et la range dans une variable déclarée. Le programme attend à cette instruction. Lorsque la personne saisit une valeur du bon type, l’exécution continue.",
      ],
      [
        tdo(["quantite", "Entier"]),
        code("Algorithme Billets\nDébut\n    Lire(quantite)\nFin"),
        flow(
          ["Keyboard · 4", "Clavier · 4"],
          same("Lire(quantite)"),
          same("quantite = 4"),
        ),
        note(
          "In the Playground, type 4 in Input. For two Lire instructions, enter one value per line, in order. With no Écrire instruction, the output stays empty.",
          "Dans le bac à sable, saisis 4 dans la zone d’entrée. Pour deux instructions Lire, saisis une valeur par ligne, dans l’ordre. Sans instruction Écrire, la sortie reste vide.",
        ),
      ],
      [
        "The number comes from the keyboard. Which name will receive it?",
        "Le nombre vient du clavier. Quel nom va le recevoir ?",
      ],
      [
        "Put the variable inside the parentheses without quotes.",
        "Place la variable entre les parenthèses sans guillemets.",
      ],
      read("age"),
      read("places"),
    ),
  ),
  assignment: lesson(
    ["Assignment", "L’affectation"],
    [
      "Store a value, then update it using the value already in memory.",
      "Stocke une valeur puis modifie-la à partir de son contenu actuel.",
    ],
    section(
      ["Follow the arrow", "Suis la flèche"],
      [
        "An assignment evaluates the expression on the right and stores the result in the variable on the left. Unlike Lire, the value comes from an expression in the program.",
        "Une affectation évalue l’expression à droite et range le résultat dans la variable à gauche. Avec Lire, la valeur vient du clavier. Ici, elle vient du programme.",
      ],
      [
        code("n ← 24"),
        flow(["n · unset", "n · indéfini"], same("n ← 24"), same("n = 24")),
        note(
          "Write ← or type <- on your keyboard. A single = asks whether two values are equal. Only an assignment changes the contents of the variable here.",
          "Écris ← ou tape <- au clavier. Le signe = teste l’égalité de deux valeurs. Ici, seule l’affectation modifie le contenu de la variable.",
        ),
      ],
      [
        "The arrow points to a place in memory.",
        "La flèche indique une case mémoire.",
      ],
      [
        "Replace n and 24 in the example with the requested name and value.",
        "Remplace n et 24 dans l’exemple par le nom et la valeur demandés.",
      ],
      set("age", 17),
      set("stock", 42),
    ),
    section(
      ["Read the old value first", "Lire d’abord l’ancienne valeur"],
      [
        "When the same name appears on both sides, the right-hand side still sees the old value. Follow each row before moving to the next.",
        "Quand le même nom apparaît des deux côtés, l’expression de droite utilise encore l’ancienne valeur. Suis chaque ligne avant de passer à la suivante.",
      ],
      [
        table(
          [
            same("Instruction"),
            ["Before", "Avant"],
            ["Calculation", "Calcul"],
            ["After", "Après"],
          ],
          ["n ← 5", "—", "5", "5"],
          ["n ← n + 2", "5", "5 + 2", "7"],
          ["n ← n * 2", "7", "7 × 2", "14"],
        ),
        note(
          "If you write b ← n, the value 14 is copied into b. Updating n later leaves b unchanged.",
          "Si tu écris b ← n, la valeur 14 est copiée dans b. Modifier n ensuite laisse b inchangée.",
        ),
      ],
      [
        "Each row begins with the result of the previous one.",
        "Chaque ligne commence avec le résultat de la précédente.",
      ],
      [
        "Add first, then double the entire sum.",
        "Additionne d’abord, puis double la somme entière.",
      ],
      trace(10, 5),
      trace(6, 4),
    ),
    section(
      ["Keep a running score", "Mettre à jour un score"],
      [
        "A game keeps the score in one variable. A player starts with 20 points and earns 3. After the two lines below the score is 23. To take points away, use subtraction in the same pattern.",
        "Un jeu conserve le score dans une seule variable. Le joueur commence avec 20 points et en gagne 3. Après ces deux lignes, le score vaut 23. Pour retirer des points, applique le même principe avec une soustraction.",
      ],
      [code("score ← 20\nscore ← score + 3")],
      [
        "Start by setting the initial score. Each following line changes it once.",
        "Commence par affecter le score initial. Chaque ligne suivante le modifie une fois.",
      ],
      [
        "Use score on both sides of the second and third arrows. Add the gain, then subtract the loss.",
        "Écris score des deux côtés des deuxième et troisième flèches. Ajoute le gain puis soustrais la perte.",
      ],
      updates(100, 25, 10),
      updates(30, 12, 7),
    ),
  ),
  display: lesson(
    ["Displaying results", "L’affichage avec Écrire"],
    [
      "Print text, variables and calculated values in the requested format.",
      "Affiche du texte, des variables et des calculs au format demandé.",
    ],
    section(
      ["What appears on the screen?", "Que verra-t-on à l’écran ?"],
      [
        "Écrire displays a line. Text inside quotes appears literally. A variable without quotes gives its current value. An expression is evaluated before being displayed.",
        "Écrire affiche une ligne. Un texte entre guillemets apparaît tel quel. Une variable sans guillemets donne sa valeur actuelle. Une expression est calculée avant l’affichage.",
      ],
      [
        code('quantite ← 4\nÉcrire("Billets", quantite)\nÉcrire(quantite * 3)'),
        table(
          [
            ["Output line", "Ligne de sortie"],
            ["Explanation", "Explication"],
          ],
          [
            "Billets 4",
            ["Two arguments on one line", "Deux arguments sur une ligne"],
          ],
          ["12", ["The total price", "Le prix total"]],
        ),
        note(
          "Commas separate arguments in the code. The output puts one space between values. Use two Écrire instructions for two lines. Printing quantite * 3 leaves quantite equal to 4.",
          "Dans le code, une virgule sépare les arguments. À l’affichage, une seule espace sépare les valeurs. Utilise deux instructions Écrire pour deux lignes. Afficher quantite * 3 laisse quantite égale à 4.",
        ),
      ],
      [
        "Separate the label and the variable with a comma.",
        "Sépare le texte et la variable par une virgule.",
      ],
      [
        'Follow the pattern Écrire("Billets", quantite). Keep the new label in quotes.',
        'Suis le modèle Écrire("Billets", quantite). Garde le nouveau texte entre guillemets.',
      ],
      output("score", "Points"),
      output("age", "Age"),
    ),
  ),
};
