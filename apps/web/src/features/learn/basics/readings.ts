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
