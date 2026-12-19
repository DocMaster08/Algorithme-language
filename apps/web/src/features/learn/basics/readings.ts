import { unitReadings } from "./syllabus.js";
import type { Text } from "../course.js";

// Give each lesson a self-contained explanation and a worked example.
// These also appear together in the chapter reader, without the exercises.
function reading(question: Text, explanation: Text, example: Text) {
  return { question, explanation, example };
}

export const readings = {
  ...unitReadings,
  introduction: reading(
    [
      "What makes a set of instructions an algorithm?",
      "Qu’est-ce qu’un algorithme ?",
    ],
    [
      "An algorithm is a finite sequence of precise instructions that achieves a goal. Each instruction must be possible when its turn comes. In Algorithme, the instructions go between Début and Fin.",
      "Un algorithme est une suite finie d’instructions précises qui permet d’atteindre un objectif. Chaque instruction doit être réalisable au moment où elle arrive. On place les instructions entre Début et Fin.",
    ],
    [
      "To draw a line segment, mark two points, join them and stop. Joining them first would leave the tool guessing where to draw.",
      "Pour tracer un segment, marque deux points, relie-les puis arrête-toi. Si tu commences par les relier, l’outil ignore où tracer le segment.",
    ],
  ),
  constants: reading(
    ["Why give a fixed value a name?", "Pourquoi nommer une valeur fixe ?"],
    [
      "A constant gives a value a name you can reuse. Its value stays fixed throughout a run. The object declaration table (TDO) lists each name and what it represents.",
      "Une constante donne à une valeur un nom réutilisable. Sa valeur reste fixe pendant toute l’exécution. Le tableau de déclaration des objets (TDO) précise chaque nom et ce qu’il désigne.",
    ],
    [
      "In a clock program, the TDO row MinutesParHeure · Constante de valeur 60 lets every calculation use the same conversion.",
      "Dans un programme d’horloge, la ligne MinutesParHeure · Constante de valeur 60 du TDO permet à tous les calculs d’utiliser la même conversion.",
    ],
  ),
  variables: reading(
    [
      "What changes when you update a variable?",
      "Que change une affectation ?",
    ],
    [
      "A variable is a named place in memory. Its type determines which values fit. Declaring it reserves the name and type. An assignment puts a value there.",
      "Une variable est une case mémoire nommée. Son type détermine les valeurs possibles. La déclaration fixe son nom et son type. Une affectation y place une valeur.",
    ],
    [
      "If places is an entier, places ← 12 followed by places ← 9 leaves 9 in the same integer cell.",
      "Si places est de type entier, après places ← 12 puis places ← 9, la même case contient l’entier 9.",
    ],
  ),
  types: reading(
    ["How do you choose a type?", "Comment choisir un type ?"],
    [
      "Think about what the value represents. An entier counts whole things. A réel can include a fraction. A booléen answers a yes-or-no question. A caractère holds one symbol and a chaîne holds text.",
      "Demande-toi ce que la valeur représente. Un entier compte des unités entières. Un réel peut avoir une partie décimale. Un booléen répond par vrai ou faux. Un caractère contient un symbole et une chaîne contient du texte.",
    ],
    [
      "A bus can have 12 passengers, travel 4.5 km and display “B12”. The test 12 > 0 gives Vrai.",
      "Un bus peut transporter 12 passagers, parcourir 4.5 km et afficher « B12 ». Le test 12 > 0 donne Vrai.",
    ],
  ),
  io: reading(
    [
      "How does a value get to the screen?",
      "Comment une valeur arrive-t-elle à l’écran ?",
    ],
    [
      "Lire waits for input and stores it. The arrow ← means evaluate the expression on the right, then store its result on the left. Écrire displays a value without changing it.",
      "Lire attend une saisie et la mémorise. La flèche ← demande de calculer l’expression à droite puis de ranger le résultat à gauche. Écrire affiche une valeur sans la modifier.",
    ],
    [
      'If Lire(n) receives 6, then n ← n * 2 stores 12. Écrire(n) displays 12. Écrire("n") displays the letter n.',
      'Si Lire(n) reçoit 6, n ← n * 2 enregistre 12. Écrire(n) affiche 12. Écrire("n") affiche la lettre n.',
    ],
  ),
  functions: reading(
    ["How do you read a function call?", "Comment lire un appel de fonction ?"],
    [
      "A built-in function takes inputs between parentheses and returns a value. Read nested calls from the inside out. Check whether you need a number, text or a boolean result.",
      "Une fonction prédéfinie reçoit des arguments entre parenthèses et renvoie une valeur. Lis les appels imbriqués de l’intérieur vers l’extérieur. Vérifie si tu attends un nombre, du texte ou un booléen.",
    ],
    [
      "In Long(ConvCh(502)), ConvCh first produces the text “502”. Long counts its three characters and returns 3.",
      "Dans Long(ConvCh(502)), ConvCh produit d’abord la chaîne « 502 ». Long compte ses trois caractères et renvoie 3.",
    ],
  ),
  conditions: reading(
    [
      "How does a program choose a path?",
      "Comment le programme choisit-il un chemin ?",
    ],
    [
      "A comparison gives Vrai or Faux. Si runs the instructions after Alors when the comparison is true. Sinon gives an alternative. Without it, a false test skips straight past Fin Si.",
      "Une comparaison donne Vrai ou Faux. Si le test est vrai, le programme exécute les instructions après Alors. Sinon propose une autre possibilité. Sans cette partie, un test faux mène directement après Fin Si.",
    ],
    [
      "For age ≥ 16, a 16-year-old qualifies. For age > 16, the same person has to wait. Test the boundary whenever a rule changes.",
      "Avec age ≥ 16, une personne de 16 ans est admise. Avec age > 16, elle doit attendre. Teste la valeur limite quand une règle change.",
    ],
  ),
  parity: reading(
    [
      "What does an even number leave over?",
      "Quel reste donne un nombre pair ?",
    ],
    [
      "An even number splits into pairs with nothing left over. The operator div counts complete groups. The operator mod gives the remainder.",
      "Un nombre pair se répartit en paires sans reste. L’opérateur div compte les groupes complets. L’opérateur mod donne le reste.",
    ],
    [
      "11 div 2 gives 5 pairs. 11 mod 2 gives 1 unpaired item, so 11 is odd.",
      "11 div 2 donne 5 paires. 11 mod 2 donne 1 élément isolé, donc 11 est impair.",
    ],
  ),
  sign: reading(
    [
      "What if several conditions could match?",
      "Et si plusieurs conditions sont vraies ?",
    ],
    [
      "A Si … Sinon Si chain checks conditions from top to bottom. The first true condition wins. Only if every test fails does the final Sinon run.",
      "Une suite Si … Sinon Si vérifie les conditions de haut en bas. La première condition vraie détermine la branche exécutée. Le dernier Sinon ne s’exécute que si tous les tests échouent.",
    ],
    [
      "If the first test is n < 5 and the second is n < 10, the value 2 takes the first branch and skips the second.",
      "Si le premier test est n < 5 et le second n < 10, la valeur 2 suit la première branche et ignore la seconde.",
    ],
  ),
  for: reading(
    [
      "How can you follow a loop by hand?",
      "Comment suivre une boucle à la main ?",
    ],
    [
      "Pour visits a known sequence of counter values. The step (Pas) tells you how far to move. On paper, give each turn its own row and carry the previous result into the next row.",
      "Pour parcourt une suite connue de valeurs du compteur. Le pas indique de combien avancer. Sur papier, consacre une ligne à chaque tour et reprends le résultat précédent à la ligne suivante.",
    ],
    [
      "Starting from s = 0, add i for i from 1 to 3. The successive totals are 1, 3 and 6. Resetting s inside the loop would lose earlier additions.",
      "Avec s = 0, ajoute i pour i allant de 1 à 3. Les sommes successives sont 1, 3 et 6. Remettre s à zéro dans la boucle effacerait les additions précédentes.",
    ],
  ),
  repeat: reading(
    ["Why read before testing?", "Pourquoi lire avant de tester ?"],
    [
      "Répéter executes the instructions once before it checks the condition after Jusqu’à. A true result ends the loop. A false result sends execution back to Répéter.",
      "Répéter exécute les instructions une première fois avant de tester la condition après Jusqu’à. Un résultat vrai termine la boucle. Un résultat faux ramène à Répéter.",
    ],
    [
      "With Jusqu’à n ≥ 5 and inputs 2, 5, 8, the loop reads 2 and 5. It leaves 8 unread.",
      "Avec Jusqu’à n ≥ 5 et les entrées 2, 5, 8, la boucle lit 2 puis 5. Elle ne lit pas 8.",
    ],
  ),
  while: reading(
    ["Can a loop run zero times?", "Une boucle peut-elle faire zéro tour ?"],
    [
      "Tant que checks its condition before each turn. It continues while the condition is true. Its instructions must change something that can eventually make the condition false.",
      "Tant que teste sa condition avant chaque tour. La boucle continue tant que la condition est vraie. Ses instructions doivent faire évoluer la situation pour que le test puisse devenir faux.",
    ],
    [
      "A loop that removes the first comma from “A,B,C” runs twice. With “ABC”, there is no comma to remove and it never starts.",
      "Une boucle qui supprime la première virgule de « A,B,C » fait deux tours. Avec « ABC », elle ne démarre pas car il n’y a aucune virgule.",
    ],
  ),
  arrays: reading(
    [
      "What is the difference between a value and an index?",
      "Quelle différence entre valeur et indice ?",
    ],
    [
      "An array stores values of one type in numbered cells. The index in brackets identifies a cell. In Lycée mode the first cell has index 0, so an array of n cells ends at n − 1.",
      "Un tableau range des valeurs de même type dans des cases numérotées. L’indice entre crochets désigne une case. En mode Lycée, la première case est à l’indice 0 et la dernière à n − 1 pour n cases.",
    ],
    [
      "In T = [8, 3, 5], T[1] holds 3. The index is 1, the position is second and the value is 3.",
      "Dans T = [8, 3, 5], T[1] contient 3. L’indice est 1, la case est la deuxième et la valeur est 3.",
    ],
  ),
  week: reading(
    [
      "How do you add all the prices once?",
      "Comment additionner chaque prix une seule fois ?",
    ],
    [
      "Use one loop to read the values into the array. A second loop visits the same indices and adds each price to a running total. Set the total to zero before the second loop.",
      "Une première boucle lit les valeurs dans le tableau. Une seconde parcourt les mêmes indices et ajoute chaque prix à la somme. Initialise la somme à zéro avant cette seconde boucle.",
    ],
    [
      "For prices 4, 7 and 2, the total goes from 0 to 4, then 11, then 13. The three prices remain in their cells.",
      "Pour les prix 4, 7 et 2, la somme passe de 0 à 4, puis à 11 et à 13. Les trois prix restent dans leurs cases.",
    ],
  ),
  matrices: reading(
    ["How do you read two indices?", "Comment lire deux indices ?"],
    [
      "A matrix is a rectangular array. In M[i,j], i selects the row from top to bottom and j selects the column from left to right. Both start at zero.",
      "Une matrice est un tableau rectangulaire. Dans M[i,j], i désigne la ligne de haut en bas et j la colonne de gauche à droite. Les deux indices commencent à zéro.",
    ],
    [
      "M[1,2] is in the second row and third column. A matrix with two rows and three columns has six cells.",
      "M[1,2] se trouve à la deuxième ligne et à la troisième colonne. Une matrice de deux lignes et trois colonnes contient six cases.",
    ],
  ),
  products: reading(
    [
      "How do two loops visit one grid?",
      "Comment deux boucles parcourent-elles une grille ?",
    ],
    [
      "The outer loop chooses a row. The inner loop visits every column in that row before the outer loop moves on. The column counter starts over for each new row.",
      "La boucle externe choisit une ligne. La boucle interne parcourt toutes ses colonnes avant de passer à la ligne suivante. Le compteur de colonne repart de zéro à chaque ligne.",
    ],
    [
      "For two products over two days, the cells are visited in this order. T[0,0] → T[0,1] → T[1,0] → T[1,1].",
      "Pour deux produits sur deux jours, on visite successivement T[0,0] → T[0,1] → T[1,0] → T[1,1].",
    ],
  ),
  modules: reading(
    [
      "When is it useful to name a task?",
      "Quand faut-il donner un nom à une tâche ?",
    ],
    [
      "A subprogram groups instructions under one name. Calling that name runs the instructions. You can solve one part of a problem once and reuse it with different data.",
      "Un sous-programme regroupe des instructions sous un nom. Un appel à ce nom les exécute. Tu peux ainsi résoudre une partie du problème une fois et la réutiliser avec différentes données.",
    ],
    [
      "A game can call AfficherScore after each round. Changing how the score looks then requires editing just one procedure.",
      "Un jeu peut appeler AfficherScore après chaque manche. Pour changer la présentation du score, il suffit alors de modifier une seule procédure.",
    ],
  ),
  returns: reading(
    [
      "Where does a function’s result go?",
      "Où va le résultat d’une fonction ?",
    ],
    [
      "A function computes a value. Retourner sends that value back to the place where the function was called. The type after the parameter list tells you what kind of result to expect.",
      "Une fonction calcule une valeur. Retourner la renvoie à l’endroit de l’appel. Le type qui suit la liste des paramètres indique la nature du résultat attendu.",
    ],
    [
      "If Carre(3) returns 9, then 2 + Carre(3) becomes 2 + 9 and gives 11.",
      "Si Carre(3) renvoie 9, alors 2 + Carre(3) devient 2 + 9 et donne 11.",
    ],
  ),
  procedures: reading(
    ["What can a procedure change?", "Que peut modifier une procédure ?"],
    [
      "A procedure performs an action. A parameter passed by value receives a copy. With @, the parameter refers to the caller’s own variable, so an assignment changes that variable.",
      "Une procédure réalise une action. Un paramètre passé par valeur reçoit une copie. Avec @, le paramètre désigne la variable du programme appelant. Une affectation modifie donc cette variable.",
    ],
    [
      "If EffacerScore(@s) assigns 0 to s, calling EffacerScore(points) resets points to 0.",
      "Si EffacerScore(@s) affecte 0 à s, l’appel EffacerScore(points) remet points à zéro.",
    ],
  ),
  combination: reading(
    [
      "Why divide when counting teams?",
      "Pourquoi diviser pour compter des équipes ?",
    ],
    [
      "A team is a group where order does not matter. C(n,p) counts teams of p people chosen from n. The factorial n! multiplies the integers from 1 to n. The formula n! / (p! × (n − p)!) removes repeated orders.",
      "Dans une équipe, l’ordre des personnes ne compte pas. C(n,p) compte les équipes de p personnes parmi n. La factorielle n! multiplie les entiers de 1 à n. La formule n! / (p! × (n − p)!) élimine les ordres répétés.",
    ],
    [
      "From A, B and C we can form AB, AC and BC. BA is already counted as AB. This gives C(3,2) = 3.",
      "Avec A, B et C, on peut former AB, AC et BC. BA désigne déjà l’équipe AB. On obtient C(3,2) = 3.",
    ],
  ),
  ordering: reading(
    ["What counts as sorted?", "Quand un tableau est-il trié ?"],
    [
      "In ascending order, each value is at least as large as its left neighbor. Equal values can sit side by side. Sorting moves values without adding or losing any.",
      "Dans l’ordre croissant, chaque valeur est supérieure ou égale à sa voisine de gauche. Deux valeurs égales peuvent se suivre. Le tri déplace les valeurs sans en ajouter ni en perdre.",
    ],
    [
      "Sorting [4, 2, 4, 1] gives [1, 2, 4, 4]. Both copies of 4 are still there.",
      "En triant [4, 2, 4, 1], on obtient [1, 2, 4, 4]. On retrouve bien les deux 4.",
    ],
  ),
  bubbles: reading(
    [
      "How far can one value travel in a pass?",
      "Jusqu’où une valeur peut-elle aller en un passage ?",
    ],
    [
      "Bubble sort compares neighbors from left to right. When the left value is larger, swap them. The largest value reaches the right end in one pass. A full pass with no swaps proves the row is sorted.",
      "Le tri à bulles compare les voisins de gauche à droite. Si la valeur de gauche est plus grande, on les permute. En un passage, le maximum arrive à droite. Un passage complet sans permutation prouve que le tableau est trié.",
    ],
    [
      "[3, 1, 2] → [1, 3, 2] → [1, 2, 3]. The 3 moves twice. The next pass confirms the order.",
      "[3, 1, 2] → [1, 3, 2] → [1, 2, 3]. Le 3 avance deux fois. Le passage suivant confirme l’ordre.",
    ],
  ),
  selection: reading(
    ["Why remember an index?", "Pourquoi retenir un indice ?"],
    [
      "Selection sort fills one position per pass. Scan the unsorted part, keeping the index of its smallest value in posmin. Once the scan ends, swap that value into the first free position if needed.",
      "Le tri par sélection fixe une position par passage. On parcourt la partie non triée et on garde dans posmin l’indice du minimum rencontré. À la fin du parcours, une permutation suffit pour le placer au début de cette partie si nécessaire.",
    ],
    [
      "In [8, 5, 7], posmin changes from 0 to 1. The minimum is T[1] = 5. After the swap we have [5, 8, 7].",
      "Dans [8, 5, 7], posmin passe de 0 à 1. Le minimum vaut T[1] = 5. Après la permutation, on a [5, 8, 7].",
    ],
  ),
  sequential: reading(
    ["When can a search stop?", "Quand arrêter la recherche ?"],
    [
      "A sequential search compares the target with each cell in order. It works even if the array is unsorted. Stop on the first match. If all n cells from 0 to n − 1 fail, the target is absent.",
      "La recherche séquentielle compare la valeur cherchée à chaque case dans l’ordre, même si le tableau n’est pas trié. On s’arrête dès la première égalité. Si les n cases de 0 à n − 1 ont été examinées sans succès, la valeur est absente.",
    ],
    [
      "Looking for 6 in [9, 6, 6] takes two comparisons. The first match is at index 1.",
      "Pour chercher 6 dans [9, 6, 6], deux comparaisons suffisent. La première occurrence est à l’indice 1.",
    ],
  ),
  binary: reading(
    [
      "When is it safe to discard half the array?",
      "Quand peut-on écarter la moitié du tableau ?",
    ],
    [
      "In an ascending array, d and f are the first and last possible indices. Compare the target to T[mil], where mil = (d + f) div 2. On a mismatch, the order rules out the middle and one entire side. When d > f, no cell remains.",
      "Dans un tableau trié par ordre croissant, d et f délimitent les indices encore possibles, bornes incluses. On compare la cible à T[mil], avec mil = (d + f) div 2. En cas d’inégalité, l’ordre permet d’éliminer le milieu et tout un côté. Dès que d > f, il ne reste aucune case.",
    ],
    [
      "Find 8 in [2, 5, 8, 9]. With d = 0 and f = 3, mil = 1. Since 5 < 8, the next range starts at index 2.",
      "Cherchons 8 dans [2, 5, 8, 9]. Avec d = 0 et f = 3, mil = 1. Comme 5 < 8, le nouvel intervalle commence à l’indice 2.",
    ],
  ),
  pgcd: reading(
    [
      "How can we cut equal pieces without waste?",
      "Comment découper des morceaux égaux sans chute ?",
    ],
    [
      "The greatest common divisor (PGCD) is the largest integer that divides both lengths exactly. Euclid’s algorithm replaces (a, b) with (b, a mod b). The common divisors stay the same because a is a multiple of b plus the remainder.",
      "Le plus grand commun diviseur (PGCD) est le plus grand entier qui divise exactement les deux longueurs. L’algorithme d’Euclide remplace (a, b) par (b, a mod b). Les diviseurs communs restent les mêmes car a est un multiple de b augmenté du reste.",
    ],
    [
      "For ribbons of 15 and 9 cm, (15, 9) → (9, 6) → (6, 3) → (3, 0). The longest equal pieces measure 3 cm.",
      "Pour deux rubans de 15 et 9 cm, (15, 9) → (9, 6) → (6, 3) → (3, 0). Les plus longs morceaux identiques mesurent 3 cm.",
    ],
  ),
  ppcm: reading(
    [
      "When do two cycles meet again?",
      "Quand deux cycles coïncident-ils à nouveau ?",
    ],
    [
      "The least common multiple (PPCM) is the smallest positive multiple shared by two positive integers. List multiples of the larger one until the smaller divides one exactly.",
      "Le plus petit commun multiple (PPCM) est le premier multiple strictement positif commun à deux entiers positifs. On peut parcourir les multiples du plus grand jusqu’à en trouver un divisible par le plus petit.",
    ],
    [
      "Two lights flash together, then every 4 and 6 seconds respectively. Of 6, 12, 18, … the first multiple of 4 is 12. They meet again after 12 seconds.",
      "Deux lampes clignotent ensemble, puis toutes les 4 et 6 secondes respectivement. Parmi 6, 12, 18, … le premier multiple de 4 est 12. Elles se retrouvent après 12 secondes.",
    ],
  ),
  primes: reading(
    ["What makes an integer prime?", "Qu’est-ce qu’un nombre premier ?"],
    [
      "A prime has exactly two positive divisors, 1 and itself. The number 1 has only one. For n > 1, finding just one divisor strictly between 1 and n is enough to rule out primality.",
      "Un nombre premier possède exactement deux diviseurs positifs, 1 et lui-même. Le nombre 1 n’en possède qu’un. Pour n > 1, un seul diviseur strictement compris entre 1 et n suffit pour conclure que n n’est pas premier.",
    ],
    [
      "11 has divisors 1 and 11. For 25, the test 25 mod 5 = 0 already settles the question.",
      "11 a pour diviseurs 1 et 11. Pour 25, le test 25 mod 5 = 0 suffit déjà pour conclure.",
    ],
  ),
  factorials: reading(
    ["Why start a product at 1?", "Pourquoi commencer un produit à 1 ?"],
    [
      "The factorial n! counts arrangements of n distinct objects. Multiply the integers from 1 through n into a running product. Starting at 1 preserves the first factor and gives 0! = 1 when the loop is empty.",
      "La factorielle n! compte les façons d’ordonner n objets distincts. On multiplie un produit initialisé à 1 par les entiers de 1 à n. Le premier facteur reste intact et, si la boucle est vide, on obtient 0! = 1.",
    ],
    [
      "Three books give 3 choices for the first place, 2 for the next and 1 for the last. So 3! = 6.",
      "Avec trois livres, on a 3 choix pour la première place, 2 pour la suivante et 1 pour la dernière. Ainsi 3! = 6.",
    ],
  ),
  factors: reading(
    [
      "Why try the same divisor twice?",
      "Pourquoi réessayer le même diviseur ?",
    ],
    [
      "To decompose an integer greater than 1 into prime factors, start at 2. After each exact division, record the divisor and try it again on the quotient. Advance only when a remainder appears. Stop at quotient 1.",
      "Pour décomposer un entier supérieur à 1 en facteurs premiers, on commence à 2. Après chaque division exacte, on note le diviseur et on le réessaie sur le quotient. On avance seulement si le reste est non nul. On s’arrête au quotient 1.",
    ],
    [
      "28 → 14 → 7 → 1 gives 28 = 2 × 2 × 7. Skipping the second 2 would leave a factor missing.",
      "28 → 14 → 7 → 1 donne 28 = 2 × 2 × 7. En sautant le deuxième 2, on perdrait un facteur.",
    ],
  ),
  note: reading(
    [
      "How do we keep related values together?",
      "Comment regrouper des valeurs liées ?",
    ],
    [
      "A record (Enregistrement) groups named fields, each with its own type. Define the record type once in the TDNT. Declare each variable of that type in the TDO. Each variable holds its own set of values.",
      "Un enregistrement regroupe des champs nommés, chacun avec son propre type. On définit le type une fois dans le TDNT, puis on déclare les variables de ce type dans le TDO. Chaque variable possède ses propres valeurs.",
    ],
    [
      "A Livre has a titre of type chaîne and a pages field of type entier. Two variables of type Livre can hold different titles and page counts.",
      "Un Livre contient un titre de type chaîne et un champ pages de type entier. Deux variables de type Livre peuvent contenir des titres et des nombres de pages différents.",
    ],
  ),
  student: reading(
    ["How do we change just one field?", "Comment modifier un seul champ ?"],
    [
      "Write the record name, a dot, then the field name. The result has the type of that field. You can read, assign or display it like any variable of the same type.",
      "On écrit le nom de la variable, un point, puis le nom du champ. Le résultat a le type du champ. On peut le lire, lui affecter une valeur ou l’afficher comme toute variable de ce type.",
    ],
    [
      "livreA.pages ← 96 changes the page count of livreA. Its title and all the fields of livreB stay unchanged.",
      "livreA.pages ← 96 modifie le nombre de pages de livreA. Son titre et tous les champs de livreB restent inchangés.",
    ],
  ),
  class: reading(
    [
      "How do we reach a field inside another record?",
      "Comment atteindre un champ imbriqué ?",
    ],
    [
      "A field can itself be a record. In an array of records, select the row by index first, then follow the field names from the outside in.",
      "Un champ peut lui-même être un enregistrement. Dans un tableau d’enregistrements, on choisit d’abord la fiche par son indice, puis on suit les noms des champs de l’extérieur vers l’intérieur.",
    ],
    [
      "In livres[2].auteur.nom, livres[2] selects the third book, auteur selects its author and nom gives the author’s name.",
      "Dans livres[2].auteur.nom, livres[2] désigne le troisième livre, auteur son auteur et nom le nom de celui-ci.",
    ],
  ),
  staff: reading(
    [
      "How do we count a group in a table?",
      "Comment compter un groupe dans un tableau ?",
    ],
    [
      "Validate inputs before storing each record. Start a counter at zero. Visit every record once, adding 1 only when its field matches the requested value. Divide the count by the total and multiply by 100 for a percentage.",
      "On valide les données avant de stocker chaque fiche. On initialise un compteur à zéro. On parcourt chaque fiche une seule fois et on ajoute 1 si le champ correspond à la valeur cherchée. Pour obtenir le pourcentage, on divise cet effectif par le total et on multiplie par 100.",
    ],
    [
      "If two of eight employees have the requested grade, the percentage is 2 / 8 × 100 = 25%.",
      "Si deux employés sur huit ont le grade demandé, le pourcentage vaut 2 / 8 × 100 = 25 %.",
    ],
  ),
  access: reading(
    [
      "Which value will the next read return?",
      "Quelle valeur sera lue ensuite ?",
    ],
    [
      "A file holds a sequence of items. The cursor marks the next item to read. Sequential access advances one item per read. With direct access, Pointer places the cursor at a chosen index, starting at 0.",
      "Un fichier contient une suite d’éléments. Le pointeur indique le prochain élément à lire. En accès séquentiel, chaque lecture le fait avancer d’une position. En accès direct, Pointer le place à un indice choisi à partir de 0.",
    ],
    [
      "In [A, B, C], reading A leaves the cursor on B. Pointer(f, 0) makes the next read return A again.",
      "Dans [A, B, C], après la lecture de A, le pointeur indique B. Avec Pointer(f, 0), on relira A.",
    ],
  ),
  textFile: reading(
    [
      "What connects the program to a text file?",
      "Comment relier le programme à un fichier texte ?",
    ],
    [
      "Ouvrir connects the physical name on disk to a logical name used by the program. Mode r opens an existing file for reading. Check Fin_fichier before reading, then close the file with Fermer.",
      "Ouvrir associe le nom physique sur le disque à un nom logique utilisé dans le programme. Le mode r ouvre un fichier existant en lecture. On teste Fin_fichier avant de lire et on ferme le fichier avec Fermer.",
    ],
    [
      'Ouvrir("liste.txt", f, "r") connects f to liste.txt. If the file is empty, Fin_fichier(f) is already true.',
      'Ouvrir("liste.txt", f, "r") associe f à liste.txt. Si le fichier est vide, Fin_fichier(f) vaut déjà Vrai.',
    ],
  ),
  average: reading(
    [
      "How do we save a computed result?",
      "Comment enregistrer un résultat calculé ?",
    ],
    [
      "Keep a sum and a count as you read the marks. Divide only if the count is positive. Open the output in mode w to replace its contents or a to append. Write the result, then close the file.",
      "Pendant la lecture des notes, on conserve la somme et le nombre de notes. On divise seulement si ce nombre est positif. On ouvre la sortie en mode w pour remplacer le contenu ou a pour ajouter à la fin. On écrit le résultat puis on ferme le fichier.",
    ],
    [
      "For 12 and 16, the sum is 28 and the count is 2. Writing 14 in mode w leaves just the new average.",
      "Pour 12 et 16, la somme vaut 28 et l’effectif vaut 2. En écrivant 14 en mode w, on conserve uniquement la nouvelle moyenne.",
    ],
  ),
  carnet: reading(
    [
      "What is one item in a typed file?",
      "Que représente un élément d’un fichier typé ?",
    ],
    [
      "In a file of records, each read or write transfers a whole record. Use a variable of the same record type. The binary modes rb, wb and ab mean read, replace and append respectively.",
      "Dans un fichier d’enregistrements, chaque lecture ou écriture transfère une fiche entière. On utilise une variable du même type que les fiches. Les modes binaires rb, wb et ab permettent respectivement de lire, de remplacer et d’ajouter à la fin.",
    ],
    [
      "In a file of books, Lire(f, livreA) loads both the title and the page count. The cursor now points to the next book.",
      "Dans un fichier de livres, Lire(f, livreA) charge le titre et le nombre de pages. Le pointeur désigne alors le livre suivant.",
    ],
  ),
  numbers: reading(
    [
      "How many numbers were actually stored?",
      "Combien de nombres a-t-on réellement enregistrés ?",
    ],
    [
      "A sentinel is an input reserved for stopping. Test it before writing. Taille_fichier gives the number of items stored. If that count is n > 0, the last item is at index n − 1.",
      "Une sentinelle est une valeur réservée à l’arrêt de la saisie. On la teste avant d’écrire. Taille_fichier donne le nombre d’éléments enregistrés. Si ce nombre vaut n > 0, le dernier élément se trouve à l’indice n − 1.",
    ],
    [
      "With a negative sentinel, inputs 8, 0, −2 store [8, 0]. The size is 2 and Pointer(f, 1) positions the cursor on 0.",
      "Si une valeur négative arrête la saisie, les entrées 8, 0, −2 donnent [8, 0]. La taille vaut 2 et Pointer(f, 1) place le pointeur sur 0.",
    ],
  ),
};
export type ReadingId = keyof typeof readings;
