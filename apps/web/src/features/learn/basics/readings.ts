import { pageReadings } from "./reader/curriculum.js";
import { unitReadings } from "./syllabus.js";
import type { Text } from "../course.js";

// Give each lesson a self-contained explanation and a worked example.
// These also appear together in the chapter reader, without the exercises.
function reading(question: Text, explanation: Text, example: Text) {
  return { question, explanation, example };
}

export const readings = {
  ...unitReadings,
  ...pageReadings,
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
