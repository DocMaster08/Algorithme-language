import { step } from "./step.js";

export const continuation = {
  groups: step(
    ["Share 17 counters", "Partage 17 jetons"],
    [
      "Divide 17 counters into trays of 5. First choose the number of full trays (17 DIV 5). Then choose how many counters are left over (17 MOD 5).",
      "Répartis 17 jetons dans des plateaux de 5. Choisis d’abord le nombre de plateaux pleins (17 DIV 5), puis le nombre de jetons restants (17 MOD 5).",
    ],
    [2, 1],
    [
      "How many complete groups of five?",
      "Combien de groupes complets de cinq ?",
    ],
    [
      "Count only full trays for DIV. Count the extra dots for MOD.",
      "Pour DIV, compte les plateaux pleins. Pour MOD, compte les jetons en trop.",
    ],
    [
      "A tray must hold exactly five. Can you fill another one?",
      "Un plateau contient exactement cinq jetons. Peux-tu en remplir un autre ?",
    ],
    [
      "17 = 3 × 5 + 2. DIV gives the whole quotient and MOD gives the remainder. Both results have type entier, a whole number that can also be zero or negative.",
      "17 = 3 × 5 + 2. DIV donne le quotient entier et MOD donne le reste. Les deux résultats sont de type entier. Un entier peut aussi être nul ou négatif.",
    ],
  ),
  real: step(
    ["Between two integers", "Entre deux entiers"],
    [
      "Share 17 litres equally among five people. Water can be divided. Move the slider to the value of 17 / 5.",
      "Répartis 17 litres entre cinq personnes à parts égales. On peut fractionner l’eau. Déplace le curseur jusqu’à la valeur de 17 / 5.",
    ],
    [4],
    [
      "Each mark is one tenth of a litre.",
      "Chaque graduation vaut un dixième de litre.",
    ],
    [
      "Five people get 3 litres each. Share the last 2 litres too.",
      "Chacun reçoit 3 litres. Partage aussi les 2 litres restants.",
    ],
    [
      "Multiply your answer by 5. Does it give exactly 17?",
      "Multiplie ta réponse par 5. Obtiens-tu exactement 17 ?",
    ],
    [
      "17 / 5 gives 3.4, a réel. Integers and reals support +, −, * and /. Use DIV and MOD with integers.",
      "17 / 5 donne 3.4, un réel. Les entiers et les réels acceptent +, −, * et /. DIV et MOD s’utilisent avec des entiers.",
    ],
  ),
  logic: step(
    ["Light the right lamps", "Allume les bonnes lampes"],
    [
      "Choose Vrai (lamp on) or Faux (lamp off) for each expression. NON flips a value. ET needs both values to be true. OU needs at least one true value.",
      "Pour chaque expression, choisis Vrai (lampe allumée) ou Faux (lampe éteinte). NON inverse une valeur. ET exige deux valeurs vraies. Pour OU, une seule valeur vraie suffit.",
    ],
    [1, 0, 1],
    [
      "Start with NON. It flips the value.",
      "Commence par NON. Il inverse la valeur.",
    ],
    [
      "NON reverses a value. OU needs at least one Vrai. ET needs both.",
      "NON inverse la valeur. OU demande au moins un Vrai. ET exige les deux.",
    ],
    [
      "Look at the highlighted operator. Which rule applies?",
      "Observe l’opérateur surligné. Quelle règle s’applique ?",
    ],
    [
      "NON Vrai is Faux. OU accepts one true input, while ET requires both inputs to be true.",
      "NON Vrai donne Faux. Pour OU, un seul Vrai suffit. Pour ET, les deux valeurs doivent être vraies.",
    ],
  ),
  symbol: step(
    ["A single character", "Un seul caractère"],
    [
      "A caractère stores one symbol between quotation marks. Choose the notation that stores the digit 7 as a character in c.",
      "Un caractère représente un seul symbole entre guillemets. Choisis l’écriture qui stocke le chiffre 7 comme caractère dans c.",
    ],
    [2],
    [
      "Compare the quotes and the number of symbols.",
      "Observe les guillemets et le nombre de symboles.",
    ],
    [
      "Look for exactly one symbol inside quotes.",
      "Cherche exactement un symbole entre guillemets.",
    ],
    [
      "7 is a number. “17” contains two characters. The cell takes just one character.",
      "7 est un nombre. « 17 » contient deux caractères. La case attend un seul caractère.",
    ],
    [
      "A caractère can hold a letter, a digit or a symbol. Quotes let us treat 7 as text.",
      "Un caractère peut être une lettre, un chiffre ou un symbole. Les guillemets permettent de traiter 7 comme du texte.",
    ],
  ),
  text: step(
    ["Build a string", "Compose une chaîne"],
    [
      "A chaîne stores characters in order. Select the three symbols from left to right to build the label 3SI in classe.",
      "Une chaîne conserve les caractères dans l’ordre. Sélectionne les trois symboles de gauche à droite pour former le nom 3SI dans classe.",
    ],
    [1, 2, 0],
    [
      "Start with the first character on the left.",
      "Commence par le premier caractère à gauche.",
    ],
    [
      "The digit comes first, then S, then I.",
      "D’abord le chiffre, puis S, puis I.",
    ],
    [
      "Compare the filled cells with 3SI. Which character comes next?",
      "Compare les cases remplies avec 3SI. Quel caractère vient ensuite ?",
    ],
    [
      "A chaîne is an ordered sequence of characters. “3SI” has three characters, including the digit.",
      "Une chaîne est une suite ordonnée de caractères. « 3SI » en contient trois, y compris le chiffre.",
    ],
  ),

  read: step(
    ["From the keyboard to memory", "Du clavier à la mémoire"],
    [
      "Choose a whole number from 1 to 20. Send it to Lire(n) and watch the empty cell fill.",
      "Choisis un entier de 1 à 20. Envoie-le à Lire(n) et observe la case vide se remplir.",
    ],
    [],
    [
      "The program is waiting for your input.",
      "Le programme attend ta saisie.",
    ],
    [
      "Try 8. Here n is declared as entier.",
      "Essaie 8. Ici, n est déclaré de type entier.",
    ],
    [
      "Enter a whole number from 1 to 20 for this exercise.",
      "Pour cet exercice, saisis un nombre entier de 1 à 20.",
    ],
    [
      "Lire(n) stores the number you typed in n. Use Lire with the name of the receiving variable.",
      "Lire(n) place le nombre saisi dans n. On écrit Lire avec le nom de la variable qui reçoit la valeur.",
    ],
  ),
  assign: step(
    ["Follow the arrow", "Suis la flèche"],
    [
      "The next instruction is n ← 24. Which value will the cell contain after the instruction?",
      "L’instruction suivante est n ← 24. Quelle valeur la case contiendra-t-elle après cette instruction ?",
    ],
    [1],
    [
      "The variable on the left receives the value on the right.",
      "La variable à gauche reçoit la valeur à droite.",
    ],
    ["Follow the arrow from 24 into n.", "Suis la flèche de 24 vers n."],
    [
      "The arrow replaces the previous value. There is no addition here.",
      "La flèche remplace l’ancienne valeur. Il n’y a pas d’addition ici.",
    ],
    [
      "This is assignment. The program put 24 in n without asking the user for more input.",
      "C’est une affectation. Le programme a placé 24 dans n sans demander une nouvelle saisie.",
    ],
  ),
  write: step(
    ["What reaches the screen?", "Que voit-on à l’écran ?"],
    [
      "With n equal to 24, predict the output. Pay attention to the quoted message, the variable and the calculation.",
      "Avec n égal à 24, prévois l’affichage. Observe le message entre guillemets, la variable et le calcul.",
    ],
    [2],
    [
      "Écrire displays its arguments in order.",
      "Écrire affiche ses arguments dans l’ordre.",
    ],
    [
      "Keep the message, replace n with 24 and calculate n + 1.",
      "Garde le message, remplace n par 24 et calcule n + 1.",
    ],
    [
      "Only the message is literal text. The expression is evaluated before display.",
      "Seul le message est du texte littéral. L’expression est évaluée avant l’affichage.",
    ],
    [
      "Écrire displays the results. Evaluating n + 1 gives 25 and leaves n at 24.",
      "Écrire affiche les résultats. Le calcul de n + 1 donne 25 et laisse n à 24.",
    ],
  ),
  program: step(
    ["One more point", "Un point de plus"],
    [
      "Select the lines in the order they should run. Read the starting score with Lire, add one point to the stored score, then display it with Écrire. Run your program to see the result.",
      "Sélectionne les lignes dans l’ordre d’exécution. Lis le score initial avec Lire, ajoute un point au score mémorisé, puis affiche-le avec Écrire. Exécute ton programme pour voir le résultat.",
    ],
    [2, 0, 1],
    [
      "Which line gets the original score?",
      "Quelle ligne reçoit le score initial ?",
    ],
    [
      "Read the value, update the cell, then display its content.",
      "Lis la valeur, modifie la case puis affiche son contenu.",
    ],
    [
      "The score must be read before it can be increased, and increased before it is displayed.",
      "Il faut lire le score avant de l’augmenter, puis l’augmenter avant de l’afficher.",
    ],
    [
      "The program now runs in Lycée mode. Change the input and run it again to test another score.",
      "Le programme s’exécute en mode Lycée. Change la saisie et relance-le pour tester un autre score.",
    ],
  ),

  numbers: step(
    [
      "Closest integer, then square root",
      "Entier le plus proche et racine carrée",
    ],
    [
      "Choose the result of each call. Arrondi gives the nearest integer to 3.8. RacineCarré(16) asks which positive number multiplied by itself gives 16.",
      "Choisis le résultat de chaque appel. Arrondi donne l’entier le plus proche de 3.8. Pour RacineCarré(16), cherche le nombre positif qui, multiplié par lui-même, donne 16.",
    ],
    [1, 2],
    [
      "Which integer is closest to 3.8?",
      "Quel entier est le plus proche de 3.8 ?",
    ],
    [
      "3.8 is only 0.2 away from 4. A square of side 4 covers 4 × 4 cells.",
      "3.8 est à seulement 0.2 de 4. Un carré de côté 4 couvre 4 × 4 cases.",
    ],
    [
      "Check the distance to each integer, or count the cells along one side of the square.",
      "Vérifie la distance à chaque entier ou compte les cases d’un côté du carré.",
    ],
    [
      "Arrondi(3.8) gives 4. RacineCarré(16) also gives 4 because 4 × 4 = 16.",
      "Arrondi(3.8) donne 4. RacineCarré(16) donne aussi 4 car 4 × 4 = 16.",
    ],
  ),
  dice: step(
    ["Set the bounds of a die", "Quelles bornes pour le dé ?"],
    [
      "Choose the call that can produce every face from 1 to 6 and no other value. Then roll it.",
      "Choisis l’appel qui peut donner toutes les faces de 1 à 6 et aucune autre valeur. Puis lance le dé.",
    ],
    [0],
    [
      "Aléa draws an integer between two bounds.",
      "Aléa tire un entier entre deux bornes.",
    ],
    [
      "Both the first and the last value can appear.",
      "La première et la dernière valeur peuvent toutes deux apparaître.",
    ],
    [
      "Check both ends. A die has a 1 and a 6, but no 0 or 7.",
      "Vérifie les deux extrémités. Un dé a un 1 et un 6, mais ni 0 ni 7.",
    ],
    [
      "Aléa(1, 6) includes both bounds. Each new roll can repeat the previous result.",
      "Aléa(1, 6) inclut les deux bornes. Un nouveau lancer peut redonner le même résultat.",
    ],
  ),
  truncate: step(
    ["Keep the integer part", "Garde la partie entière"],
    [
      "Return to 3.8. This time use Ent. What remains when the fractional part is dropped?",
      "Reprends 3.8. Cette fois, utilise Ent. Que reste-t-il quand on retire la partie décimale ?",
    ],
    [2],
    [
      "Compare Ent with Arrondi on the same number.",
      "Compare Ent et Arrondi sur le même nombre.",
    ],
    [
      "Cover the decimal point and everything after it.",
      "Cache le point et tout ce qui le suit.",
    ],
    [
      "Arrondi gives the nearest integer. Ent simply removes the fractional part.",
      "Arrondi donne l’entier le plus proche. Ent retire simplement la partie décimale.",
    ],
    [
      "Ent(3.8) gives 3. Ent truncates toward zero, so Ent(−3.8) gives −3.",
      "Ent(3.8) donne 3. Ent tronque vers zéro, donc Ent(−3.8) donne −3.",
    ],
  ),
  codes: step(
    ["From letters to codes and back", "Des lettres aux codes et retour"],
    [
      "Ord converts a character to its ASCII code. Chr goes the other way. Use the strip to choose the code for B, then the character with code 67.",
      "Ord donne le code ASCII d’un caractère. Chr fait l’inverse. Utilise la bande pour choisir le code de B, puis le caractère de code 67.",
    ],
    [1, 0],
    [
      "Ord returns the code of a character.",
      "Ord renvoie le code d’un caractère.",
    ],
    [
      "Read down for Ord, up for Chr.",
      "Lis vers le bas pour Ord, vers le haut pour Chr.",
    ],
    [
      "Choose the other cell in the same column as the argument.",
      "Choisis l’autre case dans la même colonne que l’argument.",
    ],
    [
      'Ord("B") gives 66 and Chr(67) gives C. These operations work in opposite directions.',
      'Ord("B") donne 66 et Chr(67) donne C. Ces opérations agissent en sens inverse.',
    ],
  ),
  locate: step(
    ["Count, then locate", "Compte, puis repère"],
    [
      'For ch = "banane", find Long(ch). Then use Pos to find the first occurrence of "an".',
      'Pour ch = "banane", trouve Long(ch). Puis utilise Pos pour trouver la première occurrence de "an".',
    ],
    [2, 0],
    [
      "Long counts every character, including repeated letters.",
      "Long compte chaque caractère, même répété.",
    ],
    [
      "There are six letters. Positions begin at 0 and the first a follows b.",
      "Il y a six lettres. Les positions commencent à 0 et le premier a suit b.",
    ],
    [
      "Count cells for Long. For Pos, read the index under the first matching pair.",
      "Compte les cases pour Long. Pour Pos, lis l’indice sous la première paire qui convient.",
    ],
    [
      'Long returns 6. Pos("an", ch) returns 1 for the first match. An absent pattern gives −1.',
      'Long renvoie 6. Pos("an", ch) renvoie 1 pour la première occurrence. Un motif absent donne −1.',
    ],
  ),
  convert: step(
    ["When is 24 a number?", "Quand 24 est-il un nombre ?"],
    [
      "Turn 24 into text with ConvCh. Check the text with EstNum, then use Valeur to add one.",
      "Transforme 24 en texte avec ConvCh. Vérifie le texte avec EstNum, puis utilise Valeur pour ajouter un.",
    ],
    [0, 1, 2],
    ["Which result is text?", "Quel résultat est du texte ?"],
    [
      "Quotes mark text. EstNum checks whether the text can become a number. Valeur performs the conversion.",
      "Les guillemets indiquent du texte. EstNum vérifie si le texte peut devenir un nombre. Valeur le convertit.",
    ],
    [
      "Check the kind of result you need. ConvCh gives text, EstNum a boolean and Valeur a number.",
      "Vérifie le type attendu. ConvCh donne du texte, EstNum un booléen et Valeur un nombre.",
    ],
    [
      'The text “24” is numeric. Valeur("24") + 1 gives 25. EstNum("2A") would give Faux.',
      'Le texte « 24 » est numérique. Valeur("24") + 1 donne 25. EstNum("2A") donnerait Faux.',
    ],
  ),
  slice: step(
    ["Cut out a word", "Extrais un mot"],
    [
      "Extract “nan” from “banane”. In Sous_chaine(ch, d, f), d is included and f is excluded. Tap the first letter to keep, then the letter just after “nan”.",
      "Extrais « nan » de « banane ». Dans Sous_chaine(ch, d, f), d est inclus et f est exclu. Touche la première lettre à garder, puis celle qui suit immédiatement « nan ».",
    ],
    [2, 5],
    ["Select the start index d.", "Choisis l’indice de début d."],
    [
      "Start at index 2. The e at index 5 is just outside the slice.",
      "Commence à l’indice 2. Le e à l’indice 5 est juste après l’extrait.",
    ],
    [
      "Look for three letters n, a, n. The end index points just past the last n.",
      "Cherche les trois lettres n, a, n. L’indice de fin pointe juste après le dernier n.",
    ],
    [
      "Sous_chaine(ch, 2, 5) returns “nan” using positions 2, 3 and 4. The original string is unchanged.",
      "Sous_chaine(ch, 2, 5) renvoie « nan » aux positions 2, 3 et 4. La chaîne initiale reste intacte.",
    ],
  ),
  erase: step(
    ["What stays after deletion?", "Que reste-t-il après la suppression ?"],
    [
      "Start with ch = “banane”. Effacer(ch, 2, 5) removes characters starting at index 2 and stops before index 5. Select the text that remains.",
      "Au départ, ch vaut « banane ». Effacer(ch, 2, 5) supprime les caractères à partir de l’indice 2 et s’arrête avant l’indice 5. Choisis le texte restant.",
    ],
    [1],
    [
      "The marked letters will be removed.",
      "Les lettres indiquées seront supprimées.",
    ],
    [
      "Keep b and a before the selection and e after it.",
      "Garde b et a avant la sélection et e après.",
    ],
    [
      "Effacer removes positions 2, 3 and 4. The letter at position 5 survives.",
      "Effacer supprime les positions 2, 3 et 4. La lettre à la position 5 reste en place.",
    ],
    [
      "The procedure Effacer changes ch itself. It now contains “bae”.",
      "La procédure Effacer modifie directement ch. Elle contient maintenant « bae ».",
    ],
  ),
  upper: step(
    ["A label in capitals", "Une étiquette en majuscules"],
    [
      "The variable classe contains “3si”. Choose the expression that displays “3SI” by converting the letters to uppercase and keeping the digit unchanged.",
      "La variable classe contient « 3si ». Choisis l’expression qui affiche « 3SI » en mettant les lettres en majuscules sans changer le chiffre.",
    ],
    [2],
    ["The digit stays in place.", "Le chiffre reste en place."],
    [
      "Look for the function that converts letters to uppercase.",
      "Cherche la fonction qui transforme les lettres en majuscules.",
    ],
    [
      "Long counts characters and Pos finds a position. Which function changes the letters?",
      "Long compte les caractères et Pos trouve une position. Quelle fonction transforme les lettres ?",
    ],
    [
      "Majus returns “3SI”. The digit stays the same. To store the result, use classe ← Majus(classe).",
      "Majus renvoie « 3SI ». Le chiffre reste identique. Pour conserver le résultat, écris classe ← Majus(classe).",
    ],
  ),
};
