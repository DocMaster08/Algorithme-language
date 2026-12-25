import type { DeclarationRow } from "@algo/core";
import type { Text } from "../course.js";
import type { StepId } from "./course.js";
import { step } from "./step.js";

function project(title: Text, prompt: Text, hint: Text) {
  return step(
    title,
    prompt,
    [],
    [
      "Write the entire algorithm, including its name, body and declarations. Check all cases to finish.",
      "Écris tout l’algorithme, y compris son nom, son corps et ses déclarations. Vérifie tous les cas pour terminer.",
    ],
    hint,
    [
      "Compare your output with the example.",
      "Compare ton résultat à l’exemple.",
    ],
    [
      "All tests passed. Your program is saved in this browser.",
      "Tous les tests ont réussi. Ton programme est enregistré dans ce navigateur.",
    ],
  );
}
export const projectSteps = {
  facMarks: project(
    ["Above the class mean", "Au-dessus de la moyenne"],
    [
      "Read n (1–20), then n integer marks, one per line. Store them in a one-based array. Print only the count of marks strictly above their mean.",
      "Lis n (1–20), puis n notes entières, une par ligne. Stocke-les dans un tableau à partir de 1. Affiche uniquement le nombre de notes strictement supérieures à la moyenne.",
    ],
    [
      "Sum the marks first. In a second loop test T[i] * n > total.",
      "Calcule d’abord la somme. Dans une seconde boucle teste T[i] * n > total.",
    ],
  ),
  facPpcm: project(
    ["Common multiples", "Multiples communs"],
    [
      "Read two positive integers, one per line. Write a function PGCD using Euclid’s algorithm. Write a second function PPCM to find the least common multiple. Print the greatest common divisor, then the least common multiple on the next line.",
      "Lis deux entiers positifs, un par ligne. Écris une fonction PGCD avec l’algorithme d’Euclide. Écris une seconde fonction PPCM pour trouver le plus petit commun multiple. Affiche le PGCD puis le PPCM sur la ligne suivante.",
    ],
    [
      "While b differs from 0, replace (a,b) with (b,a MOD b) using a temporary variable. Return a. For PPCM, test positive multiples of Max(x,y) until one is divisible by Min(x,y).",
      "Tant que b diffère de 0, remplace (a,b) par (b,a MOD b) avec une variable temporaire. Renvoie a. Pour PPCM, teste les multiples positifs de Max(x,y) jusqu’à en trouver un divisible par Min(x,y).",
    ],
  ),
  facMirror: project(
    ["Mirror word", "Mot miroir"],
    [
      "Read a word of 1–255 uppercase letters or digits. Compare symmetric characters using V2 indices. Print 1 for a palindrome, otherwise 0.",
      "Lis un mot de 1 à 255 lettres majuscules ou chiffres. Compare les caractères symétriques avec les indices V2. Affiche 1 pour un palindrome, sinon 0.",
    ],
    [
      "Compare ch[i] and ch[n+1−i] from 1 through n DIV 2. For even lengths, include the middle pair.",
      "Compare ch[i] et ch[n+1−i] de 1 à n DIV 2 inclus. Pour une longueur paire, inclus la paire centrale.",
    ],
  ),
  facPay: project(
    ["Salary band", "Tranche de salaires"],
    [
      "Read n (1–50), then n employees. Each has a name on one line and a real salary on the next. Store records in an array. Write Compter to return the count with 500 ≤ salary < 700 and print that count alone.",
      "Lis n (1–50) puis n employés. Pour chacun, lis le nom sur une ligne et le salaire réel sur la suivante. Stocke les structures dans un tableau. Écris Compter pour renvoyer l’effectif vérifiant 500 ≤ salaire < 700 et affiche ce seul nombre.",
    ],
    [
      "Set Compter to 0 before the loop. For each qualifying T[i].sal, increment the function result by one.",
      "Initialise Compter à 0 avant la boucle. Pour chaque T[i].sal retenu, augmente le résultat de la fonction de un.",
    ],
  ),
  facFib: project(
    ["Two starting ones", "Deux uns au départ"],
    [
      "Read n from 0 to 12. Write a recursive function F with F(0) = F(1) = 1. For n ≥ 2 use F(n−1) + F(n−2). Print only F(n).",
      "Lis n de 0 à 12. Écris une fonction récursive F avec F(0) = F(1) = 1. Pour n ≥ 2 utilise F(n−1) + F(n−2). Affiche uniquement F(n).",
    ],
    [
      "Handle n ≤ 1 first. Both recursive branches must use a smaller argument.",
      "Traite d’abord n ≤ 1. Les deux appels récursifs doivent utiliser un argument plus petit.",
    ],
  ),
  facLength: project(
    ["Measure a chain", "Mesure une chaîne"],
    [
      "Read n (0–20) and then n integers, one per line. Prepend each integer to a linked list. Remove the head if present, release that cell, then print the recursive length of the remaining list. Release the remaining cells.",
      "Lis n (0–20) puis n entiers, un par ligne. Insère chaque entier en tête d’une liste chaînée. Retire la tête si elle existe, libère cette cellule puis affiche la longueur récursive du reste. Libère les cellules restantes.",
    ],
    [
      "Save the head in q. Move the head to q^.Suiv before Libérer(q). Longueur(Nil) is 0.",
      "Garde la tête dans q. Avance la tête à q^.Suiv avant Libérer(q). Longueur(Nil) vaut 0.",
    ],
  ),
  facPrint: project(
    ["Printer spooler", "File d’impression"],
    [
      "Read n (1–20), then n integer commands, one per line. A positive number adds that job to a linked queue. For each 0 remove and print the oldest job on its own line, or print −1 if empty. Free every cell, including any pending jobs, without printing those jobs.",
      "Lis n (1–20) puis n commandes entières, une par ligne. Un entier positif ajoute cette tâche à une file chaînée. Pour chaque 0 retire et affiche la tâche la plus ancienne sur sa propre ligne, ou affiche −1 si la file est vide. Libère toutes les cellules, y compris celles des tâches restantes, sans afficher ces tâches.",
    ],
    [
      "Insert at Queue and remove at Tete. When the last job leaves, reset both pointers to Nil.",
      "Insère en Queue et retire en Tete. Quand la dernière tâche sort, remets les deux pointeurs à Nil.",
    ],
  ),
  diagonalSums: project(
    ["Crossed diagonals", "Diagonales croisées"],
    [
      "Read nine integers, one per line, into a 3 × 3 matrix in row order. Print the main diagonal sum, then the other diagonal sum on the next line. Count the center in both.",
      "Lis neuf entiers, un par ligne, dans une matrice 3 × 3 ligne par ligne. Affiche la somme de la diagonale principale puis celle de l’autre diagonale sur la ligne suivante. Compte le centre dans les deux.",
    ],
    [
      "For each i from 0 to 2, use columns i and 2 − i.",
      "Pour chaque i de 0 à 2, utilise les colonnes i et 2 − i.",
    ],
  ),
  honours: project(
    ["The honours file", "Le fichier des mentions"],
    [
      "Read four integer marks from 0 to 20, one per line. Save them in a binary file. Close it, reopen for reading and count the marks of 15 or higher. Print just that count.",
      "Lis quatre notes entières de 0 à 20, une par ligne. Enregistre-les dans un fichier binaire. Ferme-le, rouvre-le en lecture et compte les notes supérieures ou égales à 15. Affiche uniquement cet effectif.",
    ],
    [
      "Declare a fichier de entier. Write in wb, reopen in rb and read until Fin_fichier.",
      "Déclare un fichier de entier. Écris en wb, rouvre en rb et lis jusqu’à Fin_fichier.",
    ],
  ),
  insertMark: project(
    ["Insert a new score", "Insérer un score"],
    [
      "Read four integers in ascending order, then one extra integer, one per line. Insert the last value by shifting larger values right. Print all five in ascending order, one per line, keeping duplicates.",
      "Lis quatre entiers triés par ordre croissant puis un entier supplémentaire, un par ligne. Insère la dernière valeur en décalant les plus grandes à droite. Affiche les cinq entiers triés, un par ligne, en gardant les doublons.",
    ],
    [
      "Reserve five cells. Save the new score and test j > 0 before comparing T[j−1].",
      "Réserve cinq cases. Garde le score en mémoire et teste j > 0 avant de comparer T[j−1].",
    ],
  ),
  recursiveSum: project(
    ["Recursive digit sum", "Somme récursive des chiffres"],
    [
      "Read a nonnegative integer up to 999999. Write a recursive function that returns its digit sum and print the result once. For 0 print 0.",
      "Lis un entier entre 0 et 999999. Écris une fonction récursive qui renvoie la somme de ses chiffres et affiche le résultat une fois. Pour 0 affiche 0.",
    ],
    [
      "One digit needs no recursive call. Separate the last digit with MOD 10 and shorten with DIV 10.",
      "Un chiffre seul suffit comme cas de base. Isole le dernier chiffre par MOD 10 et réduis par DIV 10.",
    ],
  ),
  fiboTerm: project(
    ["Fibonacci with two cells", "Fibonacci en deux cases"],
    [
      "Read n from 1 to 30. Use a loop and the previous two terms to print only Uₙ, where U₁ = U₂ = 1 and each later term is their sum.",
      "Lis n entre 1 et 30. Utilise une boucle et les deux termes précédents pour afficher seulement Uₙ, avec U₁ = U₂ = 1 et chaque terme suivant égal à la somme des deux précédents.",
    ],
    [
      "Start the loop at 3. Compute the sum before moving the pair.",
      "Commence la boucle à 3. Calcule la somme avant de déplacer le couple.",
    ],
  ),
  toBinary: project(
    ["A binary display", "Un afficheur binaire"],
    [
      "Read one decimal integer from 0 to 65535. Print its binary representation without leading zeros. For zero print a single 0.",
      "Lis un entier décimal de 0 à 65535. Affiche son écriture binaire sans zéros initiaux. Pour zéro affiche un seul 0.",
    ],
    [
      "Use Répéter to process zero too. Put ConvCh(n MOD 2) before the existing text.",
      "Utilise Répéter pour traiter aussi zéro. Place ConvCh(n MOD 2) devant le texte déjà construit.",
    ],
  ),
  areaEstimate: project(
    ["Area in thousandths", "Aire en millièmes"],
    [
      "Read n from 1 to 100. Use n equal trapezoids to approximate the area under f(x) = 1/(1+x²) from 0 to 2. Print one integer, the total area multiplied by 1000 and rounded with Arrondi.",
      "Lis n entre 1 et 100. Utilise n trapèzes de même largeur pour approcher l’aire sous f(x) = 1/(1+x²) entre 0 et 2. Affiche un entier, l’aire totale multipliée par 1000 puis arrondie avec Arrondi.",
    ],
    [
      "Use h = 2/n. Accumulate h times the mean of both endpoint heights. Round only the final result.",
      "Utilise h = 2/n. Cumule h fois la moyenne des hauteurs aux deux extrémités. Arrondis uniquement le résultat final.",
    ],
  ),
  duration: project(
    ["A timer in hours and minutes", "Un minuteur en heures et minutes"],
    [
      "Read a nonnegative number of minutes. Display the number of whole hours on one line and the remaining minutes on the next, without labels.",
      "Lis un nombre entier de minutes positif ou nul. Affiche le nombre d’heures entières sur une ligne, puis les minutes restantes sur la suivante, sans texte.",
    ],
    [
      "How many full groups of 60 fit? What is left over?",
      "Combien de groupes complets de 60 peux-tu former ? Que reste-t-il ?",
    ],
  ),
  ticket: project(
    ["The ticket office", "La billetterie"],
    [
      "Read a nonnegative age in whole years. The ticket costs 4 dinars for ages under 12, 8 dinars from 12 through 59, and 5 dinars from 60 onwards. Display only the price.",
      "Lis un âge en années entières, positif ou nul. Le billet coûte 4 dinars avant 12 ans, 8 dinars de 12 à 59 ans et 5 dinars à partir de 60 ans. Affiche uniquement le prix.",
    ],
    [
      "Test the ages just below and just above each price change.",
      "Teste les âges juste avant et après chaque changement de tarif.",
    ],
  ),
  tally: project(
    ["Count the positive readings", "Compte les mesures positives"],
    [
      "Read n (1–100), then n integer temperatures, one per line. Use a loop and display only how many temperatures are strictly above zero.",
      "Lis n (1 à 100), puis n températures entières, une par ligne. Utilise une boucle et affiche uniquement le nombre de températures strictement positives.",
    ],
    [
      "Keep a separate count of readings above zero. What should the count be before reading the first temperature?",
      "Compte séparément les mesures supérieures à zéro. Que vaut le compteur avant de lire la première température ?",
    ],
  ),
  reverseWeek: project(
    ["A week in reverse", "La semaine à l’envers"],
    [
      "Store seven daily prices in an integer array, one input per line. Display them from the last day to the first, one price per line, without labels.",
      "Stocke sept prix journaliers dans un tableau d’entiers, à raison d’un prix par ligne. Affiche-les du dernier jour au premier, un prix par ligne, sans texte.",
    ],
    [
      "Read all seven prices before printing. Which index holds the last day? Use Pas -1 before Faire to count down.",
      "Lis les sept prix avant l’affichage. Quel indice correspond au dernier jour ? Place Pas -1 avant Faire pour décompter.",
    ],
  ),

  factorialSum: project(
    ["Two calls, one function", "Deux appels, une fonction"],
    [
      "Read two integers from 0 through 8, one per line. Write a function that returns a factorial. Call it for each number and print only the sum of the two results.",
      "Lis deux entiers de 0 à 8, un par ligne. Écris une fonction qui renvoie une factorielle. Appelle-la pour chaque nombre puis affiche uniquement la somme des deux résultats.",
    ],
    [
      "Define the function before the algorithm. Set its local TDO scope to the function name. Start the product at 1.",
      "Définis la fonction avant l’algorithme. Choisis son nom comme portée de ses variables locales dans le TDO. Initialise le produit à 1.",
    ],
  ),
  orderFive: project(
    ["Five scores in order", "Cinq scores dans l’ordre"],
    [
      "Read five integer scores, one per line. Sort them using bubble or selection sort. Print all five in ascending order, one per line. Keep duplicates.",
      "Lis cinq scores entiers, un par ligne. Trie-les par bulles ou par sélection. Affiche les cinq scores dans l’ordre croissant, un par ligne. Garde les doublons.",
    ],
    [
      "The array runs from 0 to 4. If you compare neighbors, start the last pair at 3.",
      "Le tableau va de 0 à 4. Si tu compares des voisins, la dernière paire commence à 3.",
    ],
  ),
  firstMatch: project(
    ["First occurrence", "Première occurrence"],
    [
      "Read five unsorted integers into an array, then read the target as a sixth input. Print its first index starting at 0, or −1 if it is absent. Use one value per line.",
      "Lis cinq entiers non triés dans un tableau puis la cible en sixième entrée. Affiche son premier indice à partir de 0 ou −1 si elle est absente. Utilise une valeur par ligne.",
    ],
    [
      "Keep the original order. Start with −1 and stop updating the result after the first match.",
      "Garde l’ordre initial. Pars de −1 et cesse de modifier le résultat après la première égalité.",
    ],
  ),
  reduceFraction: project(
    ["Reduce a fraction", "Simplifie une fraction"],
    [
      "Read two positive integers, numerator then denominator, one per line. Reduce the fraction to lowest terms and print the two resulting integers on separate lines.",
      "Lis deux entiers positifs, numérateur puis dénominateur, un par ligne. Rends la fraction irréductible puis affiche les deux entiers obtenus sur deux lignes.",
    ],
    [
      "Keep the original numbers. Use div to divide each by their PGCD.",
      "Conserve les valeurs initiales. Utilise div pour diviser chaque nombre par leur PGCD.",
    ],
  ),
  weightedMark: project(
    ["A weighted mark", "Une note pondérée"],
    [
      "Declare a Note record with a subject, integer mark and integer coefficient. Read those three fields in that order, one per line. Print the subject, then the mark times its coefficient on the next line.",
      "Déclare un enregistrement Note avec une matière, une note entière et un coefficient entier. Lis ces trois champs dans cet ordre, un par ligne. Affiche la matière puis le produit de la note par le coefficient à la ligne suivante.",
    ],
    [
      "Define Note in the TDNT and a variable in the TDO. Use a separate Lire when the field type changes.",
      "Définis Note dans le TDNT et une variable dans le TDO. Utilise un autre Lire quand le type change.",
    ],
  ),
  lastEntry: project(
    ["Read the last record", "Lis le dernier élément"],
    [
      "Read nonnegative integers, one per line, until a negative value. Write them to a data file, excluding the stop value. Reopen it and print the count, then the last stored number or −1 if empty, on separate lines.",
      "Lis des entiers positifs ou nuls, un par ligne, jusqu’à une valeur négative. Écris-les dans un fichier de données sans la valeur d’arrêt. Rouvre-le puis affiche sur deux lignes l’effectif et le dernier nombre stocké ou −1 si le fichier est vide.",
    ],
    [
      "Create a fichier de entier in wb mode. Close it, reopen in rb and use Taille_fichier. Seek to size − 1 only if the size is positive.",
      "Crée un fichier de entier en mode wb. Ferme-le, rouvre-le en rb et utilise Taille_fichier. Vise la taille moins un uniquement si le fichier est non vide.",
    ],
  ),
};
export type ProjectId = keyof typeof projectSteps;
export const isProject = (id: StepId): id is ProjectId =>
  Object.hasOwn(projectSteps, id);
export interface Draft {
  source: string;
  input: string;
  declarations: DeclarationRow[];
}
export function restoreDraft(value: unknown): Draft {
  const draft = value as Partial<Draft> | null;
  const declarations = Array.isArray(draft?.declarations)
    ? draft.declarations.filter(
        (row) =>
          row &&
          (row.table === "TDO" || row.table === "TDNT") &&
          typeof row.name === "string" &&
          typeof row.definition === "string" &&
          typeof row.scope === "string",
      )
    : [];
  return {
    source: typeof draft?.source === "string" ? draft.source : "",
    input: typeof draft?.input === "string" ? draft.input : "",
    declarations,
  };
}

export const projectCases: Record<ProjectId, [string, string][]> = {
  facMarks: [
    ["4\n9\n12\n7\n16", "2"],
    ["1\n15", "0"],
    ["3\n8\n10\n12", "1"],
    ["5\n8\n8\n8\n8\n7", "4"],
  ],
  facPpcm: [
    ["12\n18", "6\n36"],
    ["7\n7", "7\n7"],
    ["8\n3", "1\n24"],
    ["1\n9", "1\n9"],
  ],
  facMirror: [
    ["AZIZA", "1"],
    ["ABCA", "0"],
    ["A", "1"],
    ["LAVAL", "1"],
    ["AB", "0"],
    ["2002", "1"],
    ["A".repeat(127) + "Z" + "A".repeat(127), "1"],
    ["B".repeat(126) + "XY" + "B".repeat(126), "0"],
  ],
  facPay: [
    ["3\nLina\n500\nSami\n699\nAmal\n700", "2"],
    ["2\nSana\n499\nHedi\n700", "0"],
    ["1\nAsma\n600", "1"],
    ["5\nNour\n499.99\nAya\n500.01\nRim\n699.5\nAmal\n700.01\nAli\n700", "2"],
    [
      "50\n" +
        Array.from(
          { length: 50 },
          (_, i) => "Nom" + i + "\n" + (i % 2 ? "699.75" : "499.75"),
        ).join("\n"),
      "25",
    ],
    ["4\nNada\n500\nSami\n501\nAziz\n620\nRim\n699", "4"],
  ],
  facFib: [
    ["4", "5"],
    ["0", "1"],
    ["1", "1"],
    ["2", "2"],
    ["9", "55"],
  ],
  facLength: [
    ["3\n8\n3\n6", "2"],
    ["0", "0"],
    ["1\n7", "0"],
    ["5\n0\n-2\n5\n5\n1", "4"],
  ],
  facPrint: [
    ["5\n7\n3\n0\n0\n0", "7\n3\n-1"],
    ["1\n0", "-1"],
    ["6\n2\n0\n9\n0\n6\n0", "2\n9\n6"],
    ["6\n8\n4\n0\n3\n0\n0", "8\n4\n3"],
    ["3\n2\n4\n0", "2"],
  ],
  diagonalSums: [
    ["1\n2\n3\n4\n5\n6\n7\n8\n9", "15\n15"],
    ["4\n1\n7\n9\n2\n3\n1\n8\n5", "11\n10"],
    ["0\n0\n0\n0\n8\n0\n0\n0\n0", "8\n8"],
    ["-5\n0\n2\n0\n0\n0\n-1\n0\n1", "-4\n1"],
  ],
  honours: [
    ["15\n10\n17\n0", "2"],
    ["14\n0\n1\n13", "0"],
    ["20\n15\n16\n18", "4"],
    ["14\n14\n14\n15", "1"],
  ],
  insertMark: [
    ["2\n4\n6\n9\n5", "2\n4\n5\n6\n9"],
    ["1\n2\n3\n4\n0", "0\n1\n2\n3\n4"],
    ["-1\n0\n0\n4\n0", "-1\n0\n0\n0\n4"],
    ["1\n3\n4\n5\n8", "1\n3\n4\n5\n8"],
  ],
  recursiveSum: [
    ["125", "8"],
    ["0", "0"],
    ["7", "7"],
    ["10203", "6"],
    ["999999", "54"],
  ],
  fiboTerm: [
    ["7", "13"],
    ["1", "1"],
    ["2", "1"],
    ["3", "2"],
    ["10", "55"],
    ["30", "832040"],
  ],
  toBinary: [
    ["10", "1010"],
    ["0", "0"],
    ["1", "1"],
    ["16", "10000"],
    ["35", "100011"],
    ["65535", "1111111111111111"],
  ],
  areaEstimate: [
    ["2", "1100"],
    ["1", "1200"],
    ["4", "1104"],
    ["10", "1107"],
    ["100", "1107"],
  ],
  reduceFraction: [
    ["15\n27", "5\n9"],
    ["13\n13", "1\n1"],
    ["24\n6", "4\n1"],
    ["7\n11", "7\n11"],
    ["84\n30", "14\n5"],
  ],
  weightedMark: [
    ["Algo\n14\n3", "Algo\n42"],
    ["Maths\n0\n4", "Maths\n0"],
    ["Français\n17\n2", "Français\n34"],
    ["Sport\n11\n1", "Sport\n11"],
    ["Info\n20\n5", "Info\n100"],
  ],
  lastEntry: [
    ["8\n0\n13\n-1", "3\n13"],
    ["-4", "0\n-1"],
    ["0\n-1", "1\n0"],
    ["4\n4\n4\n0\n-8", "4\n0"],
    ["21\n-2\n5", "1\n21"],
  ],
  factorialSum: [
    ["3\n4", "30"],
    ["0\n0", "2"],
    ["1\n5", "121"],
    ["4\n4", "48"],
    ["8\n0", "40321"],
  ],
  orderFive: [
    ["8\n2\n6\n4\n3", "2\n3\n4\n6\n8"],
    ["5\n4\n3\n2\n1", "1\n2\n3\n4\n5"],
    ["1\n1\n2\n2\n3", "1\n1\n2\n2\n3"],
    ["10\n2\n2\n0\n10", "0\n2\n2\n10\n10"],
    ["4\n4\n4\n4\n4", "4\n4\n4\n4\n4"],
  ],
  firstMatch: [
    ["8\n2\n6\n2\n3\n2", "1"],
    ["9\n1\n6\n9\n1\n9", "0"],
    ["5\n1\n2\n8\n4\n4", "4"],
    ["2\n5\n3\n4\n6\n1", "-1"],
    ["3\n7\n0\n2\n8\n0", "2"],
  ],
  duration: [
    ["135", "2\n15"],
    ["0", "0\n0"],
    ["59", "0\n59"],
    ["60", "1\n0"],
    ["61", "1\n1"],
    ["1500", "25\n0"],
  ],
  ticket: [
    ["15", "8"],
    ["0", "4"],
    ["11", "4"],
    ["12", "8"],
    ["59", "8"],
    ["60", "5"],
    ["83", "5"],
  ],
  reverseWeek: [
    ["8\n3\n5\n6\n1\n9\n4", "4\n9\n1\n6\n5\n3\n8"],
    ["1\n2\n3\n4\n5\n6\n7", "7\n6\n5\n4\n3\n2\n1"],
    ["0\n0\n0\n0\n0\n0\n25", "25\n0\n0\n0\n0\n0\n0"],
    ["23\n5\n23\n5\n0\n5\n0", "0\n5\n0\n5\n23\n5\n23"],
    [
      "12500\n5410\n3000\n4320\n10235\n44500\n2000",
      "2000\n44500\n10235\n4320\n3000\n5410\n12500",
    ],
  ],
  tally: [
    ["5\n3\n-2\n0\n4\n7", "3"],
    ["1\n0", "0"],
    ["1\n8", "1"],
    ["3\n-3\n-2\n-1", "0"],
    ["4\n1\n2\n3\n4", "4"],
    ["6\n0\n-1\n1\n2\n0\n-3", "2"],
  ],
};
export { normalizeOutput } from "@algo/grading";
