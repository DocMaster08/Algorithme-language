import {
  lesson,
  section,
  code,
  table,
  tdo,
  fields,
  note,
  same,
  write,
  type Question,
} from "./model.js";

export const numeric = (x: number, root: number) =>
  fields(
    [
      "Evaluate each call. Enter numbers only.",
      "Évalue chaque appel. Saisis uniquement les nombres.",
    ],
    [
      same("Arrondi(" + x + ")"),
      same("Ent(" + x + ")"),
      same("RacineCarré(" + root * root + ")"),
    ],
    [String(Math.round(x)), String(Math.trunc(x)), String(root)],
    [
      "Arrondi chooses the nearest integer. Ent drops the fractional part. " +
        root +
        " × " +
        root +
        " gives " +
        root * root +
        ".",
      "Arrondi donne l’entier le plus proche. Ent enlève la partie décimale. " +
        root +
        " × " +
        root +
        " donne " +
        root * root +
        ".",
    ],
  );
export const letters = (letter: string): Question => ({
  ...fields(
    [
      'Starting from Ord("A") = 65, enter the code of ' +
        letter +
        " and the next uppercase letter without quotes.",
      'À partir de Ord("A") = 65, donne le code de ' +
        letter +
        " et la majuscule suivante sans guillemets.",
    ],
    [same('Ord("' + letter + '")'), same('Chr(Ord("' + letter + '") + 1)')],
    [
      String(letter.charCodeAt(0)),
      String.fromCharCode(letter.charCodeAt(0) + 1),
    ],
    [
      "These uppercase letters have consecutive codes. Adding 1 to the code moves forward by one letter.",
      "Les codes de ces majuscules se suivent. Ajouter 1 au code fait avancer d’une lettre.",
    ],
  ),
  caseSensitive: true,
});
export const slice = (word: string, start: number, end: number): Question => ({
  ...fields(
    [
      "Find the first position of " +
        word[start] +
        " and the extracted text. Enter the text without quotes.",
      "Trouve la première position de " +
        word[start] +
        " et le texte extrait. Saisis le texte sans guillemets.",
    ],
    [
      same('Pos("' + word[start] + '", ch)'),
      same("Sous_chaine(ch, " + start + ", " + end + ")"),
    ],
    [String(word.indexOf(word[start]!)), word.slice(start, end)],
    [
      "Start counting at 0. Keep indices " +
        start +
        " through " +
        (end - 1) +
        ". The end index " +
        end +
        " is excluded.",
      "Compte à partir de 0. Garde les indices de " +
        start +
        " à " +
        (end - 1) +
        ". La borne " +
        end +
        " est exclue.",
    ],
    'ch ← "' + word + '"',
  ),
  caseSensitive: true,
});
const convert = (s: number) =>
  fields(
    [
      "Give the Boolean result, then the number printed on the next line.",
      "Donne le résultat booléen, puis le nombre affiché sur la ligne suivante.",
    ],
    [same("EstNum(ch)"), same("Valeur(ch) + 2")],
    ["Vrai", String(s + 2)],
    [
      "All the characters are digits. Valeur converts the text before the addition.",
      "Tous les caractères sont des chiffres. Valeur convertit le texte avant l’addition.",
    ],
    'ch ← "' + s + '"\nÉcrire(EstNum(ch))\nÉcrire(Valeur(ch) + 2)',
  );
const price = (rate: number, extra: number) =>
  write(
    "body",
    [
      "Write exactly three instructions. Read quantite, calculate total at " +
        rate +
        " dinars per ticket plus a single fee of " +
        extra +
        " dinars, then print total alone. Both variables are declared integers. For 3 tickets the output is " +
        (3 * rate + extra) +
        ".",
      "Écris exactement trois instructions. Lis quantite, calcule total à " +
        rate +
        " dinars par billet avec des frais fixes de " +
        extra +
        " dinars pour toute la commande, puis affiche uniquement total. Les deux entiers sont déclarés. Pour 3 billets, la sortie vaut " +
        (3 * rate + extra) +
        ".",
    ],
    "Lire(quantite)\ntotal ← quantite * " +
      rate +
      " + " +
      extra +
      "\nÉcrire(total)",
    [
      "Only the ticket price is multiplied. The fee is added once for the entire order.",
      "Seul le prix du billet est multiplié. Les frais s’ajoutent une seule fois à la commande.",
    ],
    "quantite",
  );
export const builtins = {
  numericCalls: lesson(
    ["Numeric functions", "Les fonctions numériques"],
    [
      "Choose a function for rounding, truncating, taking a square root or drawing a random integer.",
      "Choisis une fonction pour arrondir, tronquer, calculer une racine carrée ou tirer un entier au hasard.",
    ],
    section(
      ["A calculation with a name", "Un calcul qui porte un nom"],
      [
        "A built-in function takes values called arguments inside parentheses. Its result replaces the call in the expression. For example, Arrondi(3.8) + 2 becomes 4 + 2, which gives 6.",
        "Une fonction prédéfinie reçoit des valeurs appelées arguments entre parenthèses. Son résultat remplace l’appel dans l’expression. Par exemple, Arrondi(3.8) + 2 devient 4 + 2, soit 6.",
      ],
      [
        table(
          [
            ["Call", "Appel"],
            ["Result", "Résultat"],
            ["Reason", "Pourquoi"],
          ],
          ["Arrondi(3.8)", "4", ["Closest integer", "Entier le plus proche"]],
          [
            "Ent(3.8)",
            "3",
            ["Drop the decimal part", "Partie décimale supprimée"],
          ],
          ["Ent(-3.8)", "-3", ["Truncate toward zero", "Troncature vers zéro"]],
          ["RacineCarré(16)", "4", "4 × 4 = 16"],
          [
            "Aléa(1, 6)",
            "1 … 6",
            ["Both ends included", "Deux bornes incluses"],
          ],
        ),
        note(
          "A die roll may repeat. Aléa lets you predict the possible results, even though you cannot predict the next one.",
          "Deux lancers de dé peuvent donner la même valeur. Avec Aléa, tu connais les résultats possibles, sans connaître le prochain.",
        ),
      ],
      [
        "Which function ignores the decimal part?",
        "Quelle fonction ignore la partie décimale ?",
      ],
      [
        "For the square root, look for the nonnegative number that gives the argument when multiplied by itself.",
        "Pour la racine carrée, cherche le nombre positif ou nul dont le carré est l’argument.",
      ],
      numeric(7.8, 5),
      numeric(12.9, 9),
    ),
  ),
  characterCalls: lesson(
    ["Characters and codes", "Caractères et codes"],
    [
      "Move between a character and its numeric code using Ord and Chr.",
      "Passe d’un caractère à son code numérique et inversement avec Ord et Chr.",
    ],
    section(
      ["One symbol, two representations", "Un symbole, deux représentations"],
      [
        'Ord takes a character and returns its numeric code. Chr does the reverse. For the uppercase letters A through Z, each code is one greater than the previous one. The symbol "7" has code 55. Its code and its numeric meaning are different.',
        'Ord prend un caractère et renvoie son code numérique. Chr fait l’inverse. Pour les majuscules de A à Z, chaque code dépasse le précédent de 1. Le symbole "7" a pour code 55. Son code et sa valeur numérique sont différents.',
      ],
      [
        table(
          [same("A"), same("B"), same("C"), same("D"), same("E")],
          ["65", "66", "67", "68", "69"],
        ),
        code('Écrire(Chr(Ord("B") + 1))'),
        note(
          'Work from the inside out. Ord("B") gives 66. Add 1 to get 67. Chr(67) gives C, which appears on the screen.',
          'Commence par l’intérieur. Ord("B") donne 66. Ajoute 1 pour obtenir 67. Chr(67) donne C, qui s’affiche à l’écran.',
        ),
      ],
      [
        "Use the distance from A to find the code.",
        "Utilise la distance depuis A pour trouver le code.",
      ],
      [
        "First find the integer. Then add one and convert it back to a letter.",
        "Trouve d’abord l’entier. Ajoute ensuite un et reconvertis le résultat en lettre.",
      ],
      letters("F"),
      letters("H"),
    ),
  ),
  stringCalls: lesson(
    ["Working with strings", "Manipuler les chaînes"],
    [
      "Locate and extract characters, edit text and convert between numbers and strings.",
      "Repère et extrais des caractères, modifie le texte et convertis des nombres en chaînes et inversement.",
    ],
    section(
      ["Count positions from zero", "Compter les positions à partir de zéro"],
      [
        'In V1, the first character has index 0. Long("banane") gives 6, so the last index is 5. Pos("an", "banane") gives 1, the start of the first match. Pos returns −1 if the text is absent.',
        'En V1, le premier caractère a pour indice 0. Long("banane") donne 6, donc le dernier indice est 5. Pos("an", "banane") donne 1, début de la première occurrence. Pos renvoie −1 si le texte est absent.',
      ],
      [
        code('ch ← "banane"\nÉcrire(Sous_chaine(ch, 2, 5))'),
        { kind: "strip", word: "banane", start: 2, end: 5 },
        note(
          'The highlighted indices 2, 3 and 4 give "nan". The end position 5 is excluded. The original string stays intact. Effacer(ch, 2, 5) instead removes that range from ch, leaving "bae".',
          'Les indices colorés 2, 3 et 4 donnent "nan". La borne 5 est exclue. La chaîne initiale reste intacte. En revanche, Effacer(ch, 2, 5) supprime cette zone dans ch et laisse "bae".',
        ),
      ],
      [
        "Write 0 under the first letter, 1 under the second, and so on.",
        "Écris 0 sous la première lettre, 1 sous la deuxième, et ainsi de suite.",
      ],
      [
        "Start at the first bound. Stop just before the second bound.",
        "Commence à la première borne. Arrête-toi juste avant la deuxième.",
      ],
      slice("carton", 2, 5),
      slice("soleil", 1, 4),
    ),
    section(
      ["When digits are text", "Quand les chiffres sont du texte"],
      [
        "A string can look like a number. To do arithmetic with it, first check that the conversion is possible with EstNum. Then use Valeur to obtain a number. ConvCh takes the opposite direction.",
        "Une chaîne peut ressembler à un nombre. Pour calculer avec elle, vérifie d’abord que la conversion est possible avec EstNum. Utilise ensuite Valeur pour obtenir un nombre. ConvCh fait le chemin inverse.",
      ],
      [
        table(
          [same("Expression"), ["Result", "Résultat"], same("Type")],
          ['EstNum("2A")', "Faux", "Booléen"],
          ['Valeur("24") + 1', "25", ["Number", "Nombre"]],
          ["ConvCh(24)", '"24"', "Chaîne"],
          ['Majus("Tunis")', '"TUNIS"', "Chaîne"],
        ),
        note(
          "Majus returns a copy in uppercase. To keep that result in ch, write ch ← Majus(ch).",
          "Majus renvoie une copie en majuscules. Pour conserver le résultat dans ch, écris ch ← Majus(ch).",
        ),
      ],
      [
        "EstNum answers a yes or no question. Valeur gives a number.",
        "EstNum répond par oui ou non. Valeur donne un nombre.",
      ],
      [
        "After conversion, + 2 performs an addition.",
        "Après conversion, + 2 effectue une addition.",
      ],
      convert(18),
      convert(35),
    ),
  ),
  ticketTotal: lesson(
    ["Putting it all together", "Assembler un programme"],
    [
      "Turn a short problem into a declaration table and a sequence of instructions.",
      "Transforme un énoncé en tableau de déclaration et en suite d’instructions.",
    ],
    section(
      [
        "Plan the data before writing code",
        "Prévoir les données avant de coder",
      ],
      [
        "Return to the ticket counter. For a ticket price of 3 dinars, what do we know, what do we need to read, and what do we display? The price is fixed. Read the quantity and calculate the total.",
        "Retour au guichet. Pour un billet à 3 dinars, que connaît-on, que faut-il lire et que doit-on afficher ? Le prix est fixe. Lis la quantité puis calcule le total.",
      ],
      [
        tdo(["quantite", "Entier"], ["total", "Entier"]),
        code(
          "Algorithme Billets\nDébut\n    Lire(quantite)\n    total ← quantite * 3\n    Écrire(total)\nFin",
        ),
        note(
          "Check by hand. With 4 as input, quantite holds 4. The next line stores 12 in total. The final line displays 12. Change the input to 2 and the result becomes 6.",
          "Vérifie à la main. Avec 4 en entrée, quantite contient 4. La ligne suivante range 12 dans total. La dernière ligne affiche 12. Avec 2 en entrée, le résultat devient 6.",
        ),
      ],
      [
        "The new fee applies once, however many tickets are bought.",
        "Les nouveaux frais s’appliquent une fois, quel que soit le nombre de billets.",
      ],
      [
        "Read the quantity, multiply it by the new price, add the fee and display the result. Leave out the heading and Début…Fin.",
        "Lis la quantité, multiplie-la par le nouveau prix, ajoute les frais et affiche le résultat. Laisse de côté l’en-tête et Début…Fin.",
      ],
      price(4, 2),
      price(5, 3),
    ),
  ),
};
