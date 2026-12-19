import { step } from "./step.js";
import type { StepId } from "./course.js";

export const arraySteps = {
  elementType: step(
    ["One name, one type", "Un seul nom, un seul type"],
    [
      "An array holds several values of the same type. These cells must all contain integers. Tap the value that does not belong.",
      "Un tableau regroupe plusieurs valeurs de même type. Ces cases doivent toutes contenir des entiers. Touche la valeur qui ne convient pas.",
    ],
    [2],
    ["Check the type of each value.", "Vérifie le type de chaque valeur."],
    [
      "Quotation marks make a number into text.",
      "Les guillemets transforment un nombre en texte.",
    ],
    [
      "A negative integer and zero both fit. Look for text.",
      "Un entier négatif et zéro conviennent. Cherche du texte.",
    ],
    [
      "“12” is text. Replacing it with the integer 12 gives every cell the same type.",
      "« 12 » est du texte. En le remplaçant par l’entier 12, toutes les cases ont le même type.",
    ],
  ),
  arrayIndex: step(
    ["Find a cell by its index", "Retrouve une case par son indice"],
    [
      "In Lycée mode, numbering starts at 0. Select the first cell, then the fourth, then the last.",
      "En mode Lycée, la numérotation commence à 0. Sélectionne la première case, puis la quatrième et enfin la dernière.",
    ],
    [0, 3, 6],
    ["Start with T[0].", "Commence par T[0]."],
    [
      "The fourth cell is three steps from the start.",
      "La quatrième case est à trois pas du début.",
    ],
    [
      "Read the small index under each value.",
      "Lis le petit indice sous la valeur de la case.",
    ],
    [
      "Seven cells use indices 0 through 6. T[7] would be outside the array.",
      "Sept cases portent les indices de 0 à 6. T[7] serait hors du tableau.",
    ],
  ),
  directArray: step(
    ["Declare an array directly", "Déclare un tableau directement"],
    [
      "Complete the TDO to store seven whole numbers in T.",
      "Complète le TDO pour stocker sept nombres entiers dans T.",
    ],
    [1],
    [
      "The declaration gives the number of cells and their type.",
      "La déclaration indique le nombre de cases et leur type.",
    ],
    [
      "The last index is 6, but there are seven cells.",
      "Le dernier indice vaut 6, mais il y a sept cases.",
    ],
    [
      "Check both the size and the element type.",
      "Vérifie à la fois la taille et le type des éléments.",
    ],
    [
      "The TDO can describe the entire array in a single row.",
      "Le TDO peut décrire tout le tableau en une seule ligne.",
    ],
  ),
  namedArray: step(
    ["Give the type a name", "Nomme le type"],
    [
      "First choose how to define Semaine as seven integers in the new type declaration table (TDNT). Then choose how to declare an array T of that type in the object declaration table (TDO).",
      "Dans le tableau de déclaration des nouveaux types (TDNT), choisis la définition de Semaine pour sept entiers. Dans le tableau de déclaration des objets (TDO), choisis ensuite la déclaration de T de type Semaine.",
    ],
    [2, 0],
    ["First define the type.", "Définis d’abord le type."],
    [
      "Put the array description in the TDNT. Reuse its name in the TDO.",
      "Place la description du tableau dans le TDNT. Réutilise son nom dans le TDO.",
    ],
    [
      "Semaine names a type. T is the object that stores the values.",
      "Semaine désigne un type. T est l’objet qui contient les valeurs.",
    ],
    [
      "T has seven integer cells with either declaration. Other arrays can reuse Semaine.",
      "Les deux déclarations donnent sept cases entières à T. D’autres tableaux peuvent réutiliser Semaine.",
    ],
  ),

  weekRange: step(
    ["Seven days, seven reads", "Sept jours, sept lectures"],
    [
      "Store one price per day for a single product. Choose the loop bounds that visit each cell exactly once.",
      "Stocke un prix par jour pour un produit. Choisis les bornes qui parcourent chaque case exactement une fois.",
    ],
    [2],
    ["The first day goes in T[0].", "Le premier jour correspond à T[0]."],
    [
      "Pour includes the last value. Count both ends.",
      "Pour inclut la valeur finale. Compte les deux bornes.",
    ],
    [
      "Check that the loop reaches index 0 and never tries index 7.",
      "Vérifie que la boucle atteint l’indice 0 sans jamais atteindre 7.",
    ],
    [
      "The first loop reads all seven prices, in order.",
      "La première boucle lit les sept prix dans l’ordre.",
    ],
  ),
  fillWeek: step(
    ["Load the weekly prices", "Remplis la semaine"],
    [
      "Store seven daily prices in order. For each price shown, find the current value of i and select the cell where Lire(T[i]) will put that price.",
      "Range les sept prix dans l’ordre des jours. Pour chaque prix affiché, repère la valeur de i et sélectionne la case où Lire(T[i]) va le placer.",
    ],
    [0, 1, 2, 3, 4, 5, 6],
    ["Where will 12500 be stored?", "Où faut-il ranger 12500 ?"],
    [
      "The next empty cell has index i.",
      "La prochaine case vide porte l’indice i.",
    ],
    [
      "The highlighted input belongs at the index shown by i.",
      "La saisie indiquée va dans la case d’indice i.",
    ],
    [
      "All seven cells are filled. A second loop can now read the prices without asking again.",
      "Les sept cases sont remplies. Une deuxième boucle peut lire les prix sans nouvelle saisie.",
    ],
  ),
  weekSum: step(
    ["Watch the total grow", "Suis le cumul"],
    [
      "Start with s = 0. Select the new sum each time the highlighted price is added.",
      "Pars de s = 0. Choisis la nouvelle somme à chaque ajout du prix surligné.",
    ],
    [1, 2, 0, 1, 0, 2, 1],
    ["Add T[0] to zero.", "Ajoute T[0] à zéro."],
    [
      "Keep the previous sum and add the value in the current cell.",
      "Garde la somme précédente et ajoute la valeur de la case courante.",
    ],
    [
      "Add the highlighted price exactly once.",
      "Ajoute le prix de la case. Un seul nouveau prix entre dans la somme.",
    ],
    [
      "The seven prices total 81965. Resetting s inside the loop would lose the earlier days.",
      "Le total des sept prix est 81965. Remettre s à zéro dans la boucle ferait perdre les jours précédents.",
    ],
  ),
  weekProgram: step(
    ["Run the weekly total", "Exécute le calcul de la semaine"],
    [
      "Compute the total for seven days. In Lire(…), type the cell that receives today’s price. After s ←, type the previous sum plus that price. Try your own prices, then check all cases.",
      "Calcule le total des sept jours. Dans Lire(…), écris la case qui reçoit le prix du jour. Après s ←, écris la somme précédente augmentée de ce prix. Essaie tes prix, puis vérifie tous les cas.",
    ],
    [],
    [
      "Use the same cell in both loops.",
      "Utilise la même case dans les deux boucles.",
    ],
    [
      "Read into T[i]. Add T[i] to the previous sum s.",
      "Lis dans T[i]. Ajoute T[i] à la somme précédente s.",
    ],
    [
      "Check the index and the previous sum.",
      "Vérifie l’indice et la somme précédente.",
    ],
    [
      "Your program filled the array and passed all weekly total tests.",
      "Ton programme a rempli le tableau et réussi tous les tests de somme hebdomadaire.",
    ],
  ),

  coordinates: step(
    ["A row and a column", "Une ligne et une colonne"],
    [
      "In M[row, column], both indices start at 0. Select the cells M[0,0], M[2,4] and M[4,6] in order. Find the row first, then move across it.",
      "Dans M[ligne, colonne], les deux indices commencent à 0. Sélectionne dans l’ordre M[0,0], M[2,4] et M[4,6]. Repère d’abord la ligne, puis suis-la jusqu’à la colonne.",
    ],
    [0, 18, 34],
    ["Start in the top left corner.", "Commence en haut à gauche."],
    [
      "For M[i,j], read row i on the left and column j across the top.",
      "Pour M[i,j], repère la ligne i à gauche et la colonne j en haut.",
    ],
    [
      "The first index selects the row. The second selects the column.",
      "Le premier indice désigne la ligne. Le second désigne la colonne.",
    ],
    [
      "Five rows and seven columns give 35 cells. The last address is M[4,6].",
      "Cinq lignes et sept colonnes donnent 35 cases. La dernière adresse est M[4,6].",
    ],
  ),
  directMatrix: step(
    ["Declare a matrix directly", "Déclare une matrice directement"],
    [
      "Choose the TDO description for five rows and seven columns of integers.",
      "Choisis la description du TDO pour cinq lignes et sept colonnes d’entiers.",
    ],
    [0],
    ["The row count comes first.", "Le nombre de lignes vient en premier."],
    [
      "Declare the dimensions, not the final indices.",
      "Déclare les dimensions du tableau. Les derniers indices sont plus petits.",
    ],
    [
      "Check the order and count every row and column, including index 0.",
      "Vérifie l’ordre et compte chaque ligne et colonne, y compris l’indice 0.",
    ],
    [
      "M[i,j] can now hold an integer for i from 0 to 4 and j from 0 to 6.",
      "M[i,j] peut maintenant contenir un entier pour i de 0 à 4 et j de 0 à 6.",
    ],
  ),
  namedMatrix: step(
    ["Reuse the matrix type", "Réutilise le type matrice"],
    [
      "Define TAB for a 5 × 7 matrix in the TDNT. Then use TAB to declare the price matrix T.",
      "Définis TAB pour une matrice de 5 × 7 dans le TDNT. Utilise ensuite TAB pour déclarer la matrice des prix T.",
    ],
    [1, 2],
    ["Choose a two-dimensional type.", "Choisis un type à deux dimensions."],
    [
      "Define the shape once and reuse its name.",
      "Définis les dimensions une fois puis réutilise le nom du type.",
    ],
    [
      "The TDNT describes the shape. The TDO links T to the type name.",
      "Le TDNT décrit les dimensions. Le TDO associe T au nom du type.",
    ],
    [
      "TAB is the type and T is the matrix. Its cells still hold integers.",
      "TAB est le type et T la matrice. Ses cases contiennent toujours des entiers.",
    ],
  ),

  nestedBounds: step(
    ["Five products over seven days", "Cinq produits sur sept jours"],
    [
      "Each row represents a product and each column a day. Choose the last value of i for the outer loop, then of j for the inner loop.",
      "Chaque ligne représente un produit et chaque colonne un jour. Choisis la dernière valeur de i pour la boucle externe, puis celle de j pour la boucle interne.",
    ],
    [1, 0],
    ["First visit all five products.", "Parcours d’abord les cinq produits."],
    [
      "Both counters start at zero. Subtract one from each dimension.",
      "Les deux compteurs commencent à zéro. Retire un à chaque dimension.",
    ],
    [
      "i visits products. j visits the days for one product.",
      "i parcourt les produits. j parcourt les jours d’un produit.",
    ],
    [
      "The inner loop runs seven times for each of five products, giving 35 reads.",
      "La boucle interne effectue sept tours pour chacun des cinq produits, soit 35 lectures.",
    ],
  ),
  nextRow: step(
    ["Turn the corner", "Passe à la ligne suivante"],
    [
      "Cells T[0,0] through T[0,4] are filled. Select the next four cells the loops will visit. Move across columns 0 to 6, then restart at column 0 of the next row.",
      "Les cases de T[0,0] à T[0,4] sont remplies. Sélectionne les quatre prochaines cases visitées. Parcours les colonnes de 0 à 6, puis reprends à la colonne 0 de la ligne suivante.",
    ],
    [5, 6, 7, 8],
    [
      "Stay on the same row while there are days left.",
      "Reste sur la même ligne tant qu’il reste des jours.",
    ],
    [
      "After column 6, increment i and restart j at 0.",
      "Après la colonne 6, augmente i et recommence j à 0.",
    ],
    [
      "Finish the current row before moving down. Each row begins in column 0.",
      "Termine la ligne courante avant de descendre. Chaque ligne commence à la colonne 0.",
    ],
    [
      "After T[0,6], the next read is T[1,0]. Both indices change at the row boundary.",
      "Après T[0,6], on lit T[1,0]. Les deux indices changent au passage à la ligne suivante.",
    ],
  ),
  grandTotal: step(
    ["Keep all five subtotals", "Conserve les cinq sous-totaux"],
    [
      "The second pair of loops adds all 35 prices to s. Where should s be set to zero so every product counts?",
      "La deuxième paire de boucles ajoute les 35 prix à s. Où faut-il initialiser s à zéro pour compter tous les produits ?",
    ],
    [0],
    ["Choose a position for s ← 0.", "Choisis un emplacement pour s ← 0."],
    [
      "Initialize s exactly once, before visiting any row.",
      "Initialise s une seule fois avant de parcourir les lignes.",
    ],
    [
      "Resetting inside a loop discards prices that were already counted.",
      "Remettre la somme à zéro dans une boucle efface des prix déjà comptés.",
    ],
    [
      "Initialize once before both loops. Each visit adds one price to the same total.",
      "Initialise la somme une seule fois avant les deux boucles. Chaque visite ajoute un prix au même total.",
    ],
  ),
  matrixProgram: step(
    ["Run the 35-price algorithm", "Exécute le calcul des 35 prix"],
    [
      "Total all 35 prices. In Lire(…), enter the cell for product i on day j. After s ←, write the expression that adds this cell to the running total. Try the grid, then check all cases.",
      "Calcule le total des 35 prix. Dans Lire(…), indique la case du produit i au jour j. Après s ←, écris l’expression qui ajoute cette case au total précédent. Essaie la grille, puis vérifie tous les cas.",
    ],
    [],
    [
      "Use both counters to address a price.",
      "Utilise les deux compteurs pour désigner un prix.",
    ],
    [
      "Read T[i,j] and add this cell to s. Use a comma between the indices.",
      "Lis T[i,j] et ajoute cette case à s. Sépare les indices par une virgule.",
    ],
    [
      "Check the two indices and the accumulator.",
      "Vérifie les deux indices et le cumul.",
    ],
    [
      "Your two pairs of loops handled every test. Try changing just the last price and watch the total.",
      "Tes deux paires de boucles ont réussi tous les tests. Modifie le dernier prix et observe le total.",
    ],
  ),
};
export type ArrayId = keyof typeof arraySteps;
export const isArrayStep = (id: StepId): id is ArrayId =>
  Object.hasOwn(arraySteps, id);
export type PriceId = "weekProgram" | "matrixProgram";
export const isPriceProgram = (id: StepId): id is PriceId =>
  id === "weekProgram" || id === "matrixProgram";
