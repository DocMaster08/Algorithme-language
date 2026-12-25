import { same, table } from "./model.js";
import type { Guides } from "./teaching.js";
export const schoolGuides = {
  cubes: {
    intro: [
      "Think of 1, 1/8 and 1/27 as three separate terms. Each comes from a different counter value. Build the denominator before doing the division.",
      "Considère 1, 1/8 et 1/27 comme trois termes distincts. Chacun correspond à une valeur du compteur. Construis le dénominateur avant de diviser.",
    ],
    example: table(
      [
        same("i"),
        same("i × i × i"),
        ["Term added", "Terme ajouté"],
        ["Running sum", "Cumul"],
      ],
      ["1", "1", "1", "1"],
      ["2", "8", "1/8", "1.125"],
      ["3", "27", "1/27", "≈ 1.16204"],
    ),
    conclusion: [
      "The accumulator starts at zero. Use / to retain fractions. With DIV, every term after the first would disappear.",
      "Le cumul démarre à zéro. Utilise / pour garder les fractions. Avec DIV, tous les termes après le premier disparaîtraient.",
    ],
  },
  armstrong: {
    heading: ["Separate the digits of 370", "Isoler les chiffres de 370"],
    intro: [
      "In 370, the last digit is 0 and the part still to process is 37. MOD 10 extracts the digit. DIV 10 removes it from a working copy.",
      "Dans 370, le dernier chiffre est 0 et la partie à traiter ensuite est 37. MOD 10 extrait le chiffre. DIV 10 le retire de la copie de travail.",
    ],
    example: table(
      [
        ["Copy", "Copie"],
        ["Digit", "Chiffre"],
        ["Digit sum", "Somme des chiffres"],
        ["Sum of cubes", "Somme des cubes"],
      ],
      ["370", "0", "0", "0"],
      ["37", "7", "7", "343"],
      ["3", "3", "10", "370"],
    ),
    conclusion: [
      "The ordinary digit sum is 10. The sum of cubes is 370, equal to the original. Keep that original until the comparison.",
      "La somme simple vaut 10. La somme des cubes vaut 370, comme le nombre de départ. Conserve ce nombre pour la comparaison.",
    ],
  },
  diagonals: {
    intro: [
      "Follow the two routes across a square, starting at opposite corners of the first row. For a side of n cells, the last column is n−1.",
      "Pars des deux coins de la première ligne du carré. Pour un côté de n cases, la dernière colonne a pour indice n−1.",
    ],
    example: table(
      [same("i"), same("M[i,i]"), same("M[i,2−i]")],
      ["0", "M[0,0] = 1", "M[0,2] = 3"],
      ["1", "M[1,1] = 5", "M[1,1] = 5"],
      ["2", "M[2,2] = 9", "M[2,0] = 7"],
    ),
    conclusion: [
      "In the square filled from 1 to 9, each sum is 15. The center belongs to both diagonals. A total over the whole matrix visits the center just once.",
      "Dans le carré rempli de 1 à 9, chaque somme vaut 15. Le centre appartient aux deux diagonales. Pour la somme de toute la matrice, visite le centre une seule fois.",
    ],
  },
  developer: {
    intro: [
      "Read a long access path one piece at a time. A pair of brackets selects a cell. A dot chooses a field of that cell.",
      "Lis un accès complexe morceau par morceau. Les crochets sélectionnent une case. Le point choisit un champ de cette case.",
    ],
    example: table(
      [
        ["Access", "Accès"],
        ["Selection", "Sélection"],
      ],
      ["T[2]", ["Third person", "Troisième personne"]],
      ["T[2].nom", ["That person’s name", "Son nom"]],
      ["T[2].prog", ["Their list of languages", "Sa liste de langages"]],
      ["T[2].prog[0]", ["First language", "Premier langage"]],
    ),
    conclusion: [
      "Design the inner type first. If a person has five language names, define an array of five strings. Use that type for the prog field of the outer record.",
      "Conçois le type intérieur en premier. Pour cinq noms de langages, définis un tableau de cinq chaînes. Utilise ce type pour le champ prog de la fiche.",
    ],
  },
  rankRecords: {
    intro: [
      "Give each student a card with a name and an average. Moving only the averages would award one student another’s mark. Move the whole card.",
      "Imagine une fiche par élève avec son nom et sa moyenne. Déplacer les moyennes seules donnerait à un élève la note d’un autre. Déplace la fiche entière.",
    ],
    example: table(
      [
        ["Pass", "Passe"],
        ["First", "Premier"],
        ["Second", "Deuxième"],
        ["Third", "Troisième"],
      ],
      ["0", "Amal 14", "Inès 15", "Ali 15"],
      ["1", "Inès 15", "Amal 14", "Ali 15"],
      ["2", "Inès 15", "Ali 15", "Amal 14"],
    ),
    conclusion: [
      "Insert Ali after Inès to preserve the input order of ties. Apply the admission rule to the final records.",
      "Insère Ali après Inès pour conserver l’ordre des ex æquo. Applique ensuite la condition d’admission aux fiches triées.",
    ],
  },
  filePasses: {
    heading: [
      "Read a file from the first line",
      "Lire un fichier depuis la première ligne",
    ],
    intro: [
      "A file has a name on disk and a handle in the program. The handle F gives access to one open file. The mode determines what opening it does.",
      "Un fichier a un nom sur disque et une variable dans le programme. La variable F donne accès au fichier ouvert. Le mode détermine l’effet de l’ouverture.",
    ],
    example: table(
      [same("Instruction"), ["Effect", "Effet"]],
      [
        'Ouvrir("zoo.txt",F,"w")',
        ["Start an empty text file", "Créer un texte vide"],
      ],
      [
        'Écrire_nl(F,"Lynx")',
        ["Write a line and end it", "Écrire puis terminer la ligne"],
      ],
      ["Fermer(F)", ["Finish the write pass", "Terminer l’écriture"]],
      [
        'Ouvrir("zoo.txt",F,"r")',
        ["Read from the beginning", "Lire depuis le début"],
      ],
    ),
    conclusion: [
      "After Lire_ligne(F,nom), nom holds Lynx. Test Fin_fichier(F) before each read. Close F again at the end of the pass.",
      "Après Lire_ligne(F,nom), nom contient Lynx. Teste Fin_fichier(F) avant chaque lecture. Referme F à la fin du parcours.",
    ],
  },
  typedNumbers: {
    intro: [
      "A typed file stores a succession of values of one declared type. Imagine a file containing the two integers 8 and 2. Try each mode separately.",
      "Un fichier typé conserve une suite de valeurs d’un même type déclaré. Imagine un fichier contenant les entiers 8 et 2. Essaie chaque mode séparément.",
    ],
    example: table(
      [same("Mode"), same("Action"), ["After closing", "Après fermeture"]],
      ["rb", ["Read 8", "Lire 8"], "8 · 2"],
      ["ab", ["Append 5", "Ajouter 5"], "8 · 2 · 5"],
      ["wb", ["Write 5", "Écrire 5"], "5"],
    ),
    conclusion: [
      "Opening in wb discards the old content immediately. Reopen in rb before reading back your values.",
      "L’ouverture en wb efface immédiatement l’ancien contenu. Rouvre en rb avant de relire les valeurs.",
    ],
  },
  perfectFile: {
    intro: [
      "Two loops have different jobs here. The outer loop reads one integer from the file. The inner loop finds the proper divisors of that integer.",
      "Les deux boucles ont des rôles distincts. La boucle externe lit un entier du fichier. La boucle interne cherche les diviseurs propres de cet entier.",
    ],
    example: table(
      [
        ["Read", "Lecture"],
        ["Divisors", "Diviseurs"],
        ["Sum", "Somme"],
        ["Equal?", "Égalité ?"],
      ],
      ["6", "1 + 2 + 3", "6", "Vrai"],
      ["8", "1 + 2 + 4", "7", "Faux"],
      ["28", "1 + 2 + 4 + 7 + 14", "28", "Vrai"],
    ),
    conclusion: [
      "Reset the divisor sum after each read. A message reserved for perfect numbers appears for 6 and 28 only.",
      "Remets la somme des diviseurs à zéro après chaque lecture. Le message réservé aux nombres parfaits apparaît pour 6 et 28 seulement.",
    ],
  },
  classData: {
    intro: [
      "A file provides one record at a time. An array lets you return to a previous record and move it. Copy each successful read into the next free cell.",
      "Un fichier livre une fiche à la fois. Un tableau permet de revenir à une fiche et de la déplacer. Copie chaque lecture réussie dans la case libre suivante.",
    ],
    example: table(
      [
        ["Read", "Lecture"],
        same("Destination"),
        ["Occupied cells", "Cases occupées"],
      ],
      ["Rim 16", "T[0]", "1"],
      ["Anis 12", "T[1]", "2"],
      ["Sana 17", "T[2]", "3"],
    ),
    conclusion: [
      "Count only accepted records. Close the reader and finish sorting in memory before opening the file for replacement.",
      "Compte seulement les fiches acceptées. Ferme le fichier de lecture puis termine le tri en mémoire avant d’ouvrir le fichier en écriture.",
    ],
  },
  fileRanking: {
    intro: [
      "Insert a new record with average 16 into a prefix already sorted from highest to lowest. Keep a copy in v while a gap moves left.",
      "Insère une fiche de moyenne 16 dans une partie déjà triée par ordre décroissant. Garde une copie dans v pendant que la place libre se déplace à gauche.",
    ],
    example: table(
      [same("Action"), same("T[0]"), same("T[1]"), same("T[2]"), same("T[3]")],
      ["v ← T[3]", "18", "14", "12", "□"],
      ["T[3] ← T[2]", "18", "14", "□", "12"],
      ["T[2] ← T[1]", "18", "□", "14", "12"],
      ["T[1] ← v", "18", "16", "14", "12"],
    ),
    conclusion: [
      "The squares show which copy can be overwritten. Stop at 18. Save all four records to the file even when only the first two qualify for display.",
      "Le carré indique la copie qu’on peut écraser. Arrête-toi à 18. Enregistre les quatre fiches même si seules les deux premières sont affichées.",
    ],
  },
  shorterPass: {
    intro: [
      "One left-to-right pass compares neighbours. Whenever they are reversed, the larger value moves right. It reaches the last free position by the end of that pass.",
      "Une passe de gauche à droite compare les voisins. Quand ils sont inversés, la plus grande valeur avance à droite. Elle atteint la dernière place libre en fin de passe.",
    ],
    example: table(
      [same("i"), ["Before", "Avant"], same("j"), ["After", "Après"]],
      ["0", "4  2  3  1", "0, 1, 2", "2  3  1  4"],
      ["1", "2  3  1  4", "0, 1", "2  1  3  4"],
      ["2", "2  1  3  4", "0", "1  2  3  4"],
    ),
    conclusion: [
      "After i passes, leave the final i cells alone. The right member of the last pair is n−i−1, so its left neighbour j is n−i−2.",
      "Après i passes, laisse les i dernières cases en place. Le membre droit de la dernière paire est n−i−1. Son voisin gauche j vaut donc n−i−2.",
    ],
  },
  selectionBac: {
    intro: [
      "Imagine pointing at the smallest value seen so far. The finger is pm, its position. Keep scanning without moving any values.",
      "Imagine que ton doigt indique le plus petit élément déjà vu. Sa position est pm. Continue le parcours sans déplacer les valeurs.",
    ],
    example: table(
      [same("j"), same("T[j]"), same("pm"), same("T[pm]")],
      ["0", "8", "0", "8"],
      ["1", "3", "1", "3"],
      ["2", "5", "1", "3"],
      ["3", "2", "3", "2"],
    ),
    conclusion: [
      "Only now exchange T[0] and T[3]. If pm already points to the first free cell, the exchange is unnecessary.",
      "Échange seulement maintenant T[0] et T[3]. Si pm indique déjà la première case libre, l’échange est inutile.",
    ],
  },
  insertKey: {
    intro: [
      "Insert 4 into the sorted prefix 2, 5, 8. Copy 4 into v before moving anything. The square marks a cell whose previous contents are safe to overwrite.",
      "Insère 4 dans la partie triée 2, 5, 8. Copie 4 dans v avant tout déplacement. Le carré marque la case dont on peut écraser le contenu.",
    ],
    example: table(
      [same("j"), same("T"), same("Action")],
      ["3", "2  5  8  □", "v ← 4"],
      ["2", "2  5  □  8", "8 → T[3]"],
      ["1", "2  □  5  8", "5 → T[2]"],
      ["1", "2  4  5  8", "T[1] ← v"],
    ),
    conclusion: [
      "Two shifts opened position 1. The predecessor is now 2, so the key fits. At j = 0 there is no predecessor to inspect.",
      "Deux décalages libèrent la position 1. Le voisin précédent vaut 2, donc la clé est à sa place. À j = 0, il n’y a plus de prédécesseur à examiner.",
    ],
  },
  shellGap: {
    intro: [
      "Insertion usually compares adjacent cells. Shell starts farther away. With gap p = 4, cells 0, 4 and 8 form a tiny list of their own.",
      "L’insertion compare habituellement des voisins. Shell commence à distance. Avec un pas p = 4, les cases 0, 4 et 8 forment une petite liste.",
    ],
    example: table(
      [
        same("Indices"),
        ["Before", "Avant"],
        ["After insertion", "Après insertion"],
      ],
      ["0 · 4 · 8", "8  4  2", "2  4  8"],
      ["1 · 5", "7  1", "1  7"],
      ["2 · 6", "3  6", "3  6"],
      ["3 · 7", "9  5", "5  9"],
    ),
    conclusion: [
      "For nine cells, grow 1 → 4 → 13. Divide by three with DIV before each pass, giving 4 then 1. Only the last pass joins all groups.",
      "Pour neuf cases, fais croître le pas de 1 à 4 puis à 13. Avant chaque passe, applique DIV 3 pour obtenir 4 puis 1. La dernière passe réunit tous les groupes.",
    ],
  },
  rankSort: {
    intro: [
      "For each value, count how many others must come before it. That count is its destination index in a second array V.",
      "Pour chaque valeur, compte les éléments qui doivent la précéder. Ce nombre est son indice de destination dans un deuxième tableau V.",
    ],
    example: table(
      [
        same("i"),
        same("T[i]"),
        ["Smaller", "Plus petits"],
        same("Destination"),
      ],
      ["0", "7", "2", "V[2]"],
      ["1", "2", "0", "V[0]"],
      ["2", "5", "1", "V[1]"],
    ),
    conclusion: [
      "Read V in index order to get 2, 5, 7. If two values are equal, also count earlier equal values so their destinations stay distinct.",
      "Lis V dans l’ordre des indices pour obtenir 2, 5, 7. En cas d’égalité, compte aussi les valeurs identiques déjà rencontrées pour éviter une destination commune.",
    ],
  },
  calls: {
    intro: [
      "To compute Som(4), keep 4 aside and ask for Som(3). Each call has its own n. The additions wait until a call can answer immediately.",
      "Pour calculer Som(4), mets 4 de côté et demande Som(3). Chaque appel possède son propre n. Les additions attendent qu’un appel puisse répondre immédiatement.",
    ],
    example: table(
      [
        ["Call", "Appel"],
        ["Pending", "En attente"],
        ["Returned", "Renvoi"],
      ],
      ["Som(4)", "4 + Som(3)", "10"],
      ["Som(3)", "3 + Som(2)", "6"],
      ["Som(2)", "2 + Som(1)", "3"],
      ["Som(1)", "1 + Som(0)", "1"],
      ["Som(0)", "—", "0"],
    ),
    conclusion: [
      "Read the first column down and the last column up. Five calls produce four additions. The call at zero counts too.",
      "Lis la première colonne vers le bas puis la dernière vers le haut. Cinq appels produisent quatre additions. L’appel en zéro compte aussi.",
    ],
  },
  digitText: {
    heading: ["Find the digits in B20a3", "Repérer les chiffres dans B20a3"],
    intro: [
      "To sum the digits in B20a3, inspect one character at a time. A letter contributes zero. A digit contributes its numeric value.",
      "Pour additionner les chiffres de B20a3, examine un caractère à la fois. Une lettre contribue pour zéro. Un chiffre apporte sa valeur numérique.",
    ],
    example: table(
      [
        ["Text", "Texte"],
        ["First", "Premier"],
        ["Pending sum", "Somme en attente"],
      ],
      ["B20a3", "B", '0 + S("20a3")'],
      ["20a3", "2", '2 + S("0a3")'],
      ["0a3", "0", '0 + S("a3")'],
      ["a3", "a", '0 + S("3")'],
      ["3", "3", '3 + S("")'],
    ),
    conclusion: [
      "The empty string returns 0 without reading a character. There were three digits, including zero, but their sum is 5.",
      "La chaîne vide renvoie 0 sans accéder à une case. Il y avait trois chiffres, zéro compris, mais leur somme vaut 5.",
    ],
  },
  smaller: {
    intro: [
      "Before writing a recursive call, circle the part of the problem that shrinks. For a power it is the exponent. For a sum it is the number of active cells.",
      "Avant d’écrire un appel récursif, repère la partie du problème qui diminue. Pour une puissance, c’est l’exposant. Pour une somme, c’est le nombre de cases utiles.",
    ],
    example: table(
      [same("n"), ["Power", "Puissance"], same("T = [4,7,2]")],
      ["3", "2 × P(2)", "2 + S(2)"],
      ["2", "2 × P(1)", "7 + S(1)"],
      ["1", "2 × P(0)", "4 + S(0)"],
      ["0", "1", "0"],
    ),
    conclusion: [
      "Multiplication starts from 1 and addition from 0. A prefix of length n ends at T[n−1].",
      "La multiplication démarre à 1 et l’addition à 0. Une partie initiale de longueur n se termine à T[n−1].",
    ],
  },
  fibCalls: {
    intro: [
      "Here F(0) is 0 and F(1) is 1. Every larger index creates two calls. Draw both branches before calculating the sum.",
      "Ici F(0) vaut 0 et F(1) vaut 1. Tout indice supérieur crée deux appels. Dessine les deux branches avant de calculer la somme.",
    ],
    example: table(
      [
        ["Call", "Appel"],
        ["Left", "Gauche"],
        ["Right", "Droite"],
        ["Result", "Résultat"],
      ],
      ["F(4)", "F(3)", "F(2)", "3"],
      ["F(3)", "F(2)", "F(1)", "2"],
      ["F(2)", "F(1)", "F(0)", "1"],
    ),
    conclusion: [
      "F(2) occurs on two paths. Each occurrence starts its own pair of calls, even though the answer is the same.",
      "F(2) apparaît sur deux chemins. Chaque occurrence relance ses deux appels même si le résultat est identique.",
    ],
  },
  ends: {
    intro: [
      "Use a dot to make a space visible. Replace a pair of consecutive spaces by one space, then look again. A run of three needs two deletions.",
      "Représente chaque espace par un point. Remplace une paire d’espaces consécutives par une seule, puis recommence la recherche. Trois espaces exigent deux suppressions.",
    ],
    example: table(
      [
        ["Step", "Étape"],
        ["Text", "Texte"],
        ["Length", "Longueur"],
      ],
      ["0", "·A···BC·", "8"],
      ["1", "·A··BC·", "7"],
      ["2", "·A·BC·", "6"],
    ),
    conclusion: [
      "A single space at either end survives this rule. Trimming the ends would require a separate instruction.",
      "Une espace isolée à chaque extrémité reste en place. Supprimer les espaces de bord demanderait une consigne distincte.",
    ],
  },
  orderOf: {
    intro: [
      "Cover all but the last few results. How many previous terms must stay visible to compute the next one? That number gives the order of the recurrence.",
      "Cache les anciens résultats. Combien de termes précédents dois-tu garder visibles pour calculer le suivant ? Ce nombre donne l’ordre de la récurrence.",
    ],
    example: table(
      [
        ["Update", "Mise à jour"],
        ["Terms needed", "Termes nécessaires"],
        ["Order", "Ordre"],
      ],
      ["uₙ = uₙ₋₁ + 3", "uₙ₋₁", "1"],
      ["uₙ = uₙ₋₁ + uₙ₋₂", "uₙ₋₁, uₙ₋₂", "2"],
      ["s ← s + M[i,j]", "s", "1"],
    ),
    conclusion: [
      "A fixed number and a fresh input do not count as earlier results. The number of loops tells you nothing about the order.",
      "Une constante ou une nouvelle saisie ne compte pas comme terme précédent. Le nombre de boucles ne détermine pas l’ordre.",
    ],
  },
  thue: {
    intro: [
      "Imagine two stamps. The stamp for 0 prints 01. The stamp for 1 prints 10. Stamp each character of the old word once onto a fresh line.",
      "Imagine deux tampons. Celui de 0 imprime 01 et celui de 1 imprime 10. Applique un tampon par caractère de l’ancien mot sur une ligne neuve.",
    ],
    example: table(
      [same("n"), same("Uₙ"), ["Next word", "Mot suivant"]],
      ["0", "0", "01"],
      ["1", "01", "01 10"],
      ["2", "0110", "01 10 10 01"],
    ),
    conclusion: [
      "Remove the visual gaps to obtain 01101001. Every character creates two, so the length doubles at each step.",
      "Enlève les séparations visuelles pour obtenir 01101001. Chaque caractère en crée deux, donc la longueur double à chaque étape.",
    ],
  },
  pascal: {
    intro: [
      "Place 1 at the two ends of each row. Inside the row, add the neighbours immediately above the new position.",
      "Place 1 aux deux extrémités de chaque ligne. À l’intérieur, additionne les deux voisins situés juste au-dessus de la nouvelle position.",
    ],
    example: table(
      [same("n"), same("Construction"), ["Row", "Ligne"]],
      ["0", "1", "1"],
      ["1", "1 · 1", "1 1"],
      ["2", "1 · (1+1) · 1", "1 2 1"],
      ["3", "1 · (1+2) · (2+1) · 1", "1 3 3 1"],
    ),
    conclusion: [
      "Row n contains n+1 values. At an interior column j use columns j−1 and j of the previous row.",
      "La ligne n contient n+1 valeurs. Pour une colonne intérieure j, lis les colonnes j−1 et j de la ligne précédente.",
    ],
  },
  fibWindow: {
    intro: [
      "Start this sequence at U₁ = U₂ = 1. The two most recent terms fit in a and b. Store their sum in c before moving either value.",
      "Cette suite commence par U₁ = U₂ = 1. Les deux derniers termes tiennent dans a et b. Conserve leur somme dans c avant de déplacer une valeur.",
    ],
    example: table(
      [["Index", "Rang"], same("a"), same("b"), same("c = a+b")],
      ["3", "1", "1", "2"],
      ["4", "1", "2", "3"],
      ["5", "2", "3", "5"],
    ),
    conclusion: [
      "Move b into a, then c into b. The pair now represents two neighbouring terms one rank farther along.",
      "Recopie b dans a puis c dans b. Le couple représente alors deux termes voisins décalés d’un rang.",
    ],
  },
  golden: {
    intro: [
      "Divide each Fibonacci term by the one before it. Compare consecutive ratios only after you have two genuine ratios. Keep full precision for the test.",
      "Divise chaque terme de Fibonacci par son prédécesseur. Attends deux vrais rapports pour les comparer. Conserve toute la précision pendant le test.",
    ],
    example: table(
      [
        ["Ratio", "Rapport"],
        ["Value", "Valeur"],
        ["Absolute change", "Écart absolu"],
      ],
      ["2/1", "2", "—"],
      ["3/2", "1.5", "0.5"],
      ["5/3", "≈ 1.6667", "≈ 0.1667"],
      ["8/5", "1.6", "≈ 0.0667"],
    ),
    conclusion: [
      "With ε = 0.1 the first acceptable change here occurs at 8/5. Take the absolute value because the ratios alternate around the limit.",
      "Avec ε = 0,1, le premier écart acceptable ici est celui de 8/5. Prends la valeur absolue car les rapports oscillent autour de la limite.",
    ],
  },
  differences: {
    intro: [
      "What does Quoi(120,50) return? For each call, move y into the first position and put x MOD y in the second. At y = 0, return x immediately.",
      "Que renvoie Quoi(120,50) ? À chaque appel, place y en première position et x MOD y en seconde. Dès que y vaut 0, renvoie x.",
    ],
    example: table(
      [["Call", "Appel"], same("x MOD y"), ["Next", "Suite"]],
      ["Quoi(120,50)", "20", "Quoi(50,20)"],
      ["Quoi(50,20)", "10", "Quoi(20,10)"],
      ["Quoi(20,10)", "0", "Quoi(10,0)"],
      ["Quoi(10,0)", "—", "10"],
    ),
    conclusion: [
      "Every call returns 10. This is Euclid’s PGCD. One remainder replaces several subtractions. Starting with the same pair, a single subtraction gives (70,50).",
      "Chaque appel renvoie 10. C’est le PGCD par la méthode d’Euclide. Un reste remplace plusieurs soustractions. Avec le même couple, une seule soustraction donne (70,50).",
    ],
  },
  factorFile: {
    intro: [
      "Keep the original integer for the left of the equals sign. Divide a copy x by the smallest possible divisor d. Reuse d after a success.",
      "Conserve l’entier initial pour la partie gauche de l’égalité. Divise une copie x par le plus petit diviseur possible d. Réutilise d après chaque réussite.",
    ],
    example: table(
      [same("x"), same("d"), ["New x", "Nouveau x"], ["Factors", "Facteurs"]],
      ["36", "2", "18", "2"],
      ["18", "2", "9", "2.2"],
      ["9", "2", "9", "2.2"],
      ["9", "3", "3", "2.2.3"],
      ["3", "3", "1", "2.2.3.3"],
    ),
    conclusion: [
      "Increase d only when division fails. For 10 < p < q < 100000, write the two bounds first, then a line for every integer from p through q.",
      "Augmente d seulement si la division échoue. Pour 10 < p < q < 100000, écris les deux bornes puis une ligne par entier de p à q inclus.",
    ],
  },
  series: {
    intro: [
      "A series adds terms. Store the most recent term in t and the accumulated sum in s. For x = 3, start with t = s = 1.",
      "Une série additionne des termes. Garde le dernier terme dans t et le cumul dans s. Pour x = 3, initialise t et s à 1.",
    ],
    example: table(
      [same("i"), same("t ← t × 3 / i"), same("s ← s + t")],
      ["1", "3", "4"],
      ["2", "4.5", "8.5"],
      ["3", "4.5", "13"],
    ),
    conclusion: [
      "The previous term already contains the smaller power and factorial. Multiplying by x/i adds just the new factors.",
      "Le terme précédent contient déjà la puissance et la factorielle du rang précédent. Multiplier par x/i apporte seulement les nouveaux facteurs.",
    ],
  },
  arrangements: {
    intro: [
      "Choose two letters from A, B and C without replacement. If the order matters, AB and BA are different outcomes.",
      "Choisis deux lettres parmi A, B et C sans remise. Si l’ordre compte, AB et BA sont deux résultats différents.",
    ],
    example: table(
      [
        ["Group", "Groupe"],
        ["Orders", "Ordres"],
        ["Count", "Nombre"],
      ],
      ["AB", "AB · BA", "2"],
      ["AC", "AC · CA", "2"],
      ["BC", "BC · CB", "2"],
    ),
    conclusion: [
      "There are 3 × 2 arrangements. Divide by 2! to count the three groups. In general C(n,p) = A(n,p)/p!.",
      "Il y a 3 × 2 arrangements. Divise par 2! pour compter les trois groupes. En général C(n,p) = A(n,p)/p!.",
    ],
  },
  divisibility: {
    heading: ["Which numbers divide 2340?", "Quels nombres divisent 2340 ?"],
    intro: [
      "Test 2340 without a long division. Different divisors need different pieces of the number.",
      "Teste 2340 sans poser une division. Chaque diviseur exige une information précise sur le nombre.",
    ],
    example: table(
      [["Divisor", "Diviseur"], ["What to test", "À tester"], same("2340")],
      ["3", ["Digit sum", "Somme des chiffres"], "2 + 3 + 4 + 0 = 9"],
      ["4", ["Last two digits", "Deux derniers chiffres"], "40 MOD 4 = 0"],
      ["5", ["Final 0 or 5", "Dernier chiffre 0 ou 5"], "0"],
      ["6", ["Even and divisible by 3", "Pair et divisible par 3"], "Vrai"],
    ),
    conclusion: [
      "Extract digits with MOD 10, then shorten the working number with DIV 10. Repeat until no digits remain.",
      "Extrais chaque chiffre avec MOD 10 puis raccourcis le nombre de travail avec DIV 10. Recommence jusqu’à épuisement des chiffres.",
    ],
  },
  encodeBase: {
    intro: [
      "In base 16, a single digit can represent 10 through 15 using A through F. Each division by 16 reveals the rightmost digit still missing.",
      "En base 16, les lettres A à F représentent les valeurs de 10 à 15. Chaque division par 16 révèle le chiffre manquant le plus à droite.",
    ],
    example: table(
      [["Value", "Valeur"], same("DIV 16"), same("MOD 16"), ["Word", "Mot"]],
      ["490", "30", "10", "A"],
      ["30", "1", "14", "EA"],
      ["1", "0", "1", "1EA"],
    ),
    conclusion: [
      "Put each new digit on the left. For input zero, write one zero even though there are no positive quotients.",
      "Place chaque nouveau chiffre à gauche. Si l’entrée vaut zéro, écris un zéro même si aucun quotient n’est positif.",
    ],
  },
  decodeBase: {
    intro: [
      "Start from zero and read 1E5A from left to right. Make room for each new digit by multiplying the running value by 16.",
      "Pars de zéro et lis 1E5A de gauche à droite. Pour faire une place à chaque chiffre, multiplie le cumul par 16.",
    ],
    example: table(
      [["Digit", "Chiffre"], ["Calculation", "Calcul"], same("Total")],
      ["1", "0 × 16 + 1", "1"],
      ["E", "1 × 16 + 14", "30"],
      ["5", "30 × 16 + 5", "485"],
      ["A", "485 × 16 + 10", "7770"],
    ),
    conclusion: [
      "Check that each digit value is less than the base before using it. For example, 8 is invalid in an octal word.",
      "Vérifie que chaque chiffre est inférieur à la base avant le calcul. Par exemple, 8 est interdit dans un mot octal.",
    ],
  },
  fixedPoint: {
    intro: [
      "A fixed point comes back unchanged when you apply f. On the graph, look for a point where the curve meets the line y = x.",
      "Un point fixe reste inchangé quand on lui applique f. Sur le graphique, cherche la rencontre de la courbe avec la droite y = x.",
    ],
    example: table(
      [same("x"), same("f(x) = x² − 3x + 4"), same("f(x) − x")],
      ["1", "2", "1"],
      ["1.5", "1.75", "0.25"],
      ["2", "2", "0"],
      ["2.5", "2.75", "0.25"],
    ),
    conclusion: [
      "The difference is (x−2)². Starting above 2 moves farther away, even though a fixed point exists. Limit the iterations and report failure if the tolerance is never reached.",
      "La différence vaut (x−2)². En partant au-dessus de 2, on s’en éloigne malgré l’existence du point fixe. Limite les itérations et signale l’échec si la tolérance reste hors d’atteinte.",
    ],
  },
  trigPoint: {
    intro: [
      "Use radians. Start two independent sequences at zero, feeding each result back into its own function.",
      "Travaille en radians. Pars de zéro pour deux suites indépendantes. Chaque résultat devient la prochaine entrée de sa propre fonction.",
    ],
    example: table(
      [same("n"), same("1 − sin(x)"), same("cos(x)")],
      ["0", "0", "0"],
      ["1", "1", "1"],
      ["2", "0.15853", "0.54030"],
      ["3", "0.84213", "0.85755"],
    ),
    conclusion: [
      "The first estimates agree because sin(0) = 0 and cos(0) = 1. The next estimates separate. Round only the displayed values.",
      "Les premières estimations coïncident car sin(0) = 0 et cos(0) = 1. Les suivantes divergent l’une de l’autre. Arrondis seulement à l’affichage.",
    ],
  },
  constantsSeries: {
    intro: [
      "Euler’s sum of inverse squares gives an approximation to π. Keep the sum s and the displayed estimate in distinct variables.",
      "La somme des inverses des carrés d’Euler donne une approximation de π. Conserve la somme s et l’estimation affichée dans deux variables distinctes.",
    ],
    example: table(
      [same("k"), same("1/k²"), same("6s"), same("√(6s)")],
      ["1", "1", "6", "≈ 2.44949"],
      ["2", "0.25", "7.5", "≈ 2.73861"],
      ["3", "1/9", "≈ 8.16667", "≈ 2.85774"],
    ),
    conclusion: [
      "Compare two successive square roots. Their difference measures the last change. It does not guarantee the same distance to the exact constant.",
      "Compare deux racines successives. Leur différence mesure la dernière variation. Elle ne garantit pas la même distance à la constante exacte.",
    ],
  },
  expSeries: {
    intro: [
      "For exp(2), t is the next contribution and s is the whole approximation. Begin with the constant term 1.",
      "Pour exp(2), t représente la contribution suivante et s l’approximation entière. Commence par le terme constant 1.",
    ],
    example: table(
      [same("i"), same("t ← t × 2 / i"), same("s"), same("Δs")],
      ["0", "1", "1", "—"],
      ["1", "2", "3", "2"],
      ["2", "2", "5", "2"],
      ["3", "4/3", "19/3", "4/3"],
    ),
    conclusion: [
      "Two consecutive terms can both be 2 while the sum still grows. Save the old sum before testing the absolute change.",
      "Deux termes consécutifs peuvent valoir 2 pendant que la somme augmente encore. Conserve l’ancienne somme avant de tester la variation absolue.",
    ],
  },
  rectangles: {
    intro: [
      "Split [0,2] into four equal strips. Each rectangle uses the height of the curve at the left edge. Here f(x) = 1/(1+x²).",
      "Découpe [0,2] en quatre bandes égales. Chaque rectangle prend la hauteur de la courbe au bord gauche. Ici f(x) = 1/(1+x²).",
    ],
    example: table(
      [same("i"), same("x"), same("f(x)"), ["Area", "Aire"]],
      ["0", "0", "1", "0.5"],
      ["1", "0.5", "0.8", "0.4"],
      ["2", "1", "0.5", "0.25"],
      ["3", "1.5", "≈ 0.30769", "≈ 0.15385"],
    ),
    conclusion: [
      "The width is h = (b−a)/n. The last rectangle starts at b−h. This decreasing curve lies below the tops of the rectangles.",
      "La largeur est h = (b−a)/n. Le dernier rectangle commence en b−h. Cette courbe décroissante reste sous le haut des rectangles.",
    ],
  },
  trapezoids: {
    intro: [
      "Join the two heights at the ends of a strip. Its area is the width times the mean of those heights.",
      "Relie les hauteurs aux deux extrémités d’une bande. Son aire est le produit de la largeur par la moyenne des hauteurs.",
    ],
    example: table(
      [
        ["Interval", "Intervalle"],
        ["Left", "Gauche"],
        ["Right", "Droite"],
        ["Area", "Aire"],
      ],
      ["[0,1]", "1", "0.5", "0.75"],
      ["[1,2]", "0.5", "0.2", "0.35"],
    ),
    conclusion: [
      "The two strips contribute 1.10 together. The middle height contributes half to each strip.",
      "Les deux bandes donnent ensemble 1,10. La hauteur centrale contribue pour moitié à chaque bande.",
    ],
  },
  optimize: {
    intro: [
      "Trace the outside edge of the plate. Count four sloping sides of length x and two horizontal sides of length y. The inner seams contribute nothing to the perimeter.",
      "Suis le contour de la pièce. Compte quatre côtés obliques de longueur x et deux côtés horizontaux de longueur y. Les deux jonctions intérieures ne comptent pas dans le périmètre.",
    ],
    example: table(
      [["Quantity", "Grandeur"], ["Formula", "Formule"], same("x = 0.40 m")],
      ["P", "4x + 2y", "2 m"],
      ["y", "1 − 2x", "0.20 m"],
      ["Rectangle", "xy", "0.08 m²"],
      ["Triangles", "√3 × x² / 2", "≈ 0.13856 m²"],
    ),
    conclusion: [
      "Positive lengths give 0 < x < 0.5. Try the 49 integer centimetres. Store both the largest area and the side that produced it.",
      "Les longueurs positives imposent 0 < x < 0,5. Teste les 49 valeurs entières en centimètres. Conserve l’aire maximale et le côté correspondant.",
    ],
  },
} satisfies Guides;
