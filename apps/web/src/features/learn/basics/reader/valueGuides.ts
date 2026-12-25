import { same, table } from "./model.js";
import type { Guides } from "./teaching.js";
export const valueGuides = {
  facAscii: {
    intro: [
      "A character and its code are two ways of identifying the same symbol. For example, C is a letter and 67 is its ASCII code. Choose the function by the kind of result you need.",
      "Un caractère et son code désignent le même symbole. Par exemple, C est une lettre et 67 est son code ASCII. Choisis la fonction selon la nature du résultat voulu.",
    ],
    example: table(
      [same("Expression"), ["Result", "Résultat"], same("Type")],
      ['Asc("C")', "67", "Entier"],
      ["Car(67)", '"C"', "Caractère"],
      ['Pred("C")', '"B"', "Caractère"],
      ['Succ("C")', '"D"', "Caractère"],
    ),
    conclusion: [
      'The uppercase block runs from 65 to 90 and the lowercase block from 97 to 122. The neighbour of a letter can be punctuation. Succ("Z") gives "[".',
      'Les majuscules occupent les codes 65 à 90 et les minuscules 97 à 122. Le voisin d’une lettre peut être un signe de ponctuation. Succ("Z") donne "[".',
    ],
  },
  facVowels: {
    intro: [
      "First decide what counts as a valid input. Here we accept one letter from A to Z or a to z. Once it is valid, convert it to uppercase so one test covers both cases.",
      "Décide d’abord quelle saisie accepter. Ici il faut une lettre de A à Z ou de a à z. Après validation, passe-la en majuscule pour traiter les deux casses avec un seul test.",
    ],
    example: table(
      [
        same("c"),
        same("Majus(c)"),
        same('Position(…, "AEIOUY")'),
        ["Vowel?", "Voyelle ?"],
      ],
      ['"a"', '"A"', "1", "Vrai"],
      ['"B"', '"B"', "0", "Faux"],
      ['"y"', '"Y"', "6", "Vrai"],
    ),
    conclusion: [
      "Position returns the first index where it finds a match. The index 0 means absent. This exercise includes Y among the vowels.",
      "Position renvoie l’indice de la première occurrence. L’indice 0 signifie que la lettre est absente. Dans cet exercice, Y fait partie des voyelles.",
    ],
  },
  facText: {
    heading: ["Index a string", "Repérer les caractères d’une chaîne"],
    intro: [
      "A string stores an ordered sequence of characters. Chaine[20] sets a capacity. If ch contains TUNIS, only five positions are occupied. Number them from 1 in V2.",
      "Une chaîne contient une suite ordonnée de caractères. Chaine[20] fixe une capacité. Si ch contient TUNIS, seules cinq positions sont occupées. En V2, numérote-les à partir de 1.",
    ],
    example: table(
      [
        same("Expression"),
        ["Result", "Résultat"],
        ["What it measures", "Interprétation"],
      ],
      ["Long(ch)", "5", ["Current length", "Longueur actuelle"]],
      ["ch[3]", '"N"', ["One character", "Un caractère"]],
      [
        'Position("NI",ch)',
        "3",
        ["First matching index", "Premier indice trouvé"],
      ],
      ['Position("X",ch)', "0", ["No match", "Aucune occurrence"]],
      [
        "Copy(ch,3,2)",
        '"NI"',
        ["Two characters from 3", "Deux caractères à partir de 3"],
      ],
    ),
    conclusion: [
      "The third argument of Copy is a count. Starting at 3 and taking two characters visits positions 3 and 4. The original string stays intact.",
      "Le troisième argument de Copy est une quantité. Partir de 3 et prendre deux caractères utilise les positions 3 et 4. La chaîne initiale reste intacte.",
    ],
  },
  facEdit: {
    intro: [
      "A function like Copy gives you a result to store. A procedure like Efface changes the variable passed to it. Follow the value of ch after each instruction.",
      "Une fonction comme Copy fournit un résultat à mémoriser. Une procédure comme Efface modifie la variable reçue. Suis la valeur de ch après chaque instruction.",
    ],
    example: table(
      [same("Instruction"), same("ch"), same("s")],
      ['ch ← "ROUTE"', "ROUTE", "—"],
      ["s ← Copy(ch,2,2)", "ROUTE", "OU"],
      ["Efface(ch,2,2)", "RTE", "OU"],
      ['Insert("A",ch,2)', "RATE", "OU"],
      ["Convch(42,s)", "RATE", "42"],
    ),
    conclusion: [
      'Insert places the new text before the indicated position. After the deletion, count positions in RTE again. The last line replaces s with the string of digits "42".',
      'Insert place le nouveau texte avant la position indiquée. Après la suppression, recompte les positions dans RTE. La dernière ligne remplace s par la chaîne de chiffres "42".',
    ],
  },
  facMirrorPairs: {
    intro: [
      "Compare a word with its mirror one pair at a time. For RADAR, the first letter faces the fifth and the second faces the fourth.",
      "Compare un mot à son reflet, paire par paire. Dans RADAR, la première lettre fait face à la cinquième et la deuxième à la quatrième.",
    ],
    example: table(
      [same("i"), same("j = 6−i"), ["Pair", "Paire"], same("Action")],
      ["1", "5", "R ↔ R", ["Continue", "Continuer"]],
      ["2", "4", "A ↔ A", ["Continue", "Continuer"]],
      ["3", "3", "D ↔ D", ["Skip", "Ignorer"]],
    ),
    conclusion: [
      "For length n, opposite indices add to n+1. Check n DIV 2 distinct pairs. If n is odd, the center needs no comparison.",
      "Pour une longueur n, la somme des indices opposés vaut n+1. Vérifie n DIV 2 paires distinctes. Si n est impair, inutile de comparer le centre.",
    ],
  },
  facProduct: {
    intro: [
      "An item in a shop needs several facts at once. Group them into a Structure named Produit. A variable p of that type represents one particular item.",
      "Dans un magasin, plusieurs informations décrivent un article. Regroupe-les dans une Structure nommée Produit. Une variable p de ce type représente un article précis.",
    ],
    example: table(
      [["Field", "Champ"], ["Value", "Valeur"], same("Type")],
      ["p.nom", '"Stylo"', "Chaine"],
      ["p.prix", "2.5", "Réel"],
      ["p.stock", "14", "Entier"],
    ),
    conclusion: [
      'A catalog code such as "0042" would be a separate string field so its zeros survive. A quantity is an integer because a sale changes it by arithmetic.',
      'Un code catalogue comme "0042" aurait son propre champ de type chaîne pour conserver les zéros. Une quantité est entière car une vente la modifie par un calcul.',
    ],
  },
  facCopy: {
    intro: [
      "Think of q ← p as copying a filled form. Each field in q starts with the same value as its counterpart in p. Now change one field in q.",
      "Imagine que q ← p recopie une fiche remplie. Chaque champ de q reçoit la valeur du champ correspondant de p. Modifie ensuite un champ de q.",
    ],
    example: table(
      [same("Instruction"), same("p.stock"), same("q.stock"), same("p = q")],
      ["q ← p", "8", "8", "Vrai"],
      ["q.stock ← q.stock−2", "8", "6", "Faux"],
      ["p.stock ← 6", "6", "6", "Vrai"],
    ),
    conclusion: [
      "Here the other fields remain identical. Two records of the same type compare equal only when every corresponding field agrees. Use # for inequality.",
      "Ici les autres champs restent identiques. Deux structures du même type sont égales si tous les champs correspondants coïncident. Utilise # pour l’inégalité.",
    ],
  },
  facComplex: {
    heading: [
      "Multiply two complex numbers",
      "Multiplier deux nombres complexes",
    ],
    intro: [
      "Represent a + bi with two fields, re for a and im for b. When adding, combine like terms. When multiplying, expand all four products before collecting them.",
      "Représente a + bi par deux champs, re pour a et im pour b. Pour additionner, réunis les termes de même nature. Pour multiplier, développe les quatre produits avant de les regrouper.",
    ],
    example: table(
      [
        same("(2 + 3i)(4 − i)"),
        ["Real part", "Partie réelle"],
        ["Coefficient of i", "Coefficient de i"],
      ],
      ["2 × 4", "8", "0"],
      ["2 × (−i)", "0", "−2"],
      ["3i × 4", "0", "12"],
      ["3i × (−i)", "3", "0"],
      ["Total", "11", "10"],
    ),
    conclusion: [
      "The last term contributes +3 because i² = −1. For (a+bi)(c+di), store ac−bd in z.re and ad+bc in z.im. A new record keeps the inputs available.",
      "Le dernier terme apporte +3 car i² = −1. Pour (a+bi)(c+di), affecte ac−bd à z.re et ad+bc à z.im. Une nouvelle structure préserve les deux entrées.",
    ],
  },
  facPayroll: {
    intro: [
      "A personnel table contains one record per employee. To read a salary, choose the row first. The employee number is data on the row and may be very different from its index.",
      "Un tableau du personnel contient une fiche par employé. Pour lire un salaire, choisis d’abord la ligne. Le matricule est une donnée de la fiche et peut être très différent de son indice.",
    ],
    example: table(
      [
        same("i"),
        same("Matricule"),
        same("Nom"),
        same("Sal"),
        same("Etat_civil"),
      ],
      ["1", "17", "Lina", "499.75", "C"],
      ["2", "42", "Hédi", "699.50", "M"],
      ["3", "8", "Rim", "700.00", "C"],
    ),
    conclusion: [
      "T[2].Sal is 699.50. Use Réel for a salary with fractions and Caractère for a one-letter status. The shorter exercise below uses only the first three fields.",
      "T[2].Sal vaut 699,50. Utilise Réel pour un salaire avec décimales et Caractère pour un état civil codé sur une lettre. L’exercice abrégé ci-dessous utilise les trois premiers champs.",
    ],
  },
  facStaff: {
    intro: [
      "A salary band has two boundaries. Read [500,700[ as starting at 500 inclusive and stopping just before 700. Test each boundary on the same employee.",
      "Une tranche salariale a deux limites. Lis [500,700[ en incluant 500 et en t’arrêtant juste avant 700. Teste les deux limites sur le même employé.",
    ],
    example: table(
      [
        same("Sal"),
        same("Sal ≥ 500"),
        same("Sal < 700"),
        ["Count?", "Compter ?"],
      ],
      ["499.75", "Faux", "Vrai", ["No", "Non"]],
      ["500", "Vrai", "Vrai", ["Yes", "Oui"]],
      ["699.50", "Vrai", "Vrai", ["Yes", "Oui"]],
      ["700", "Vrai", "Faux", ["No", "Non"]],
    ),
    conclusion: [
      "Increment once only if both tests succeed. Rounding 699.50 to 700 before the test would wrongly exclude an employee.",
      "Incrémente une seule fois si les deux tests réussissent. Arrondir 699,50 à 700 avant le test exclurait à tort un employé.",
    ],
  },
  facFrames: {
    intro: [
      "Each call has its own workspace, called a frame. Fact(3) keeps its 3 while Fact(2) works with a different n. The pending multiplication belongs to the waiting call.",
      "Chaque appel possède son propre espace de travail, appelé cadre d’appel. Fact(3) garde son 3 pendant que Fact(2) utilise un autre n. La multiplication en attente appartient à l’appel suspendu.",
    ],
    example: table(
      [
        ["Call", "Appel"],
        ["Waiting for", "En attente de"],
        ["Return", "Retour"],
      ],
      ["Fact(3)", "3 × Fact(2)", "6"],
      ["Fact(2)", "2 × Fact(1)", "2"],
      ["Fact(1)", "1 × Fact(0)", "1"],
      ["Fact(0)", "—", "1"],
    ),
    conclusion: [
      "Follow calls downward. The base case gives 1 without another call. Read upward for the returns, multiplying once per waiting frame. Four calls produce three multiplications.",
      "Suis les appels vers le bas. Le cas de base donne 1 sans nouvel appel. Remonte pour les retours, avec une multiplication par cadre en attente. Quatre appels produisent trois multiplications.",
    ],
  },
  facTree: {
    heading: ["Count the work behind F(3)", "Compter les appels de F(3)"],
    intro: [
      "In this version, F(0) and F(1) both equal 1. Every other call asks for two smaller terms. Count the calls at each depth, including repeated ones.",
      "Dans cette version, F(0) et F(1) valent tous les deux 1. Chaque autre appel demande deux termes plus petits. Compte les appels à chaque profondeur, répétitions comprises.",
    ],
    example: table(
      [
        ["Depth", "Profondeur"],
        ["Calls", "Appels"],
        ["Count", "Nombre"],
      ],
      ["0", "F(3)", "1"],
      ["1", "F(2) · F(1)", "2"],
      ["2", "F(1) · F(0)", "2"],
    ),
    conclusion: [
      "F(3) returns 3. Count 1 + 2 + 2 = 5 calls, including the two visits to F(1). A loop can store that value and reuse it.",
      "F(3) renvoie 3. On compte 1 + 2 + 2 = 5 appels, dont deux passages par F(1). Une boucle peut mémoriser cette valeur et la réutiliser.",
    ],
  },
  facIteration: {
    intro: [
      "Imagine a window covering two neighbouring terms of a sequence. Slide it forward by one position. The old right value becomes the new left value.",
      "Imagine une fenêtre sur deux termes voisins d’une suite. Décale-la d’un rang. L’ancienne valeur de droite devient la nouvelle valeur de gauche.",
    ],
    example: table(
      [["Before", "Avant"], same("c ← a+b"), same("a ← b"), same("b ← c")],
      ["(1,1)", "2", "1", "2"],
      ["(1,2)", "3", "2", "3"],
      ["(2,3)", "5", "3", "5"],
    ),
    conclusion: [
      "Store c before changing a. Otherwise both inputs to the addition might be the old b. The loop reuses three cells regardless of the rank.",
      "Sauvegarde c avant de modifier a. Sinon tu risques d’additionner deux fois l’ancien b. La boucle réutilise trois cases quel que soit le rang.",
    ],
  },
  facMutual: {
    intro: [
      "To decide whether 3 is even, ask whether 2 is odd. Each question calls the other function with one less. This alternating pattern is mutual recursion.",
      "Pour savoir si 3 est pair, demande si 2 est impair. Chaque question appelle l’autre fonction avec une unité de moins. Cette alternance forme une récursion mutuelle.",
    ],
    example: table(
      [
        ["Call", "Appel"],
        ["Next call", "Appel suivant"],
        ["Return", "Retour"],
      ],
      ["Pair(3)", "Impair(2)", "Faux"],
      ["Impair(2)", "Pair(1)", "Faux"],
      ["Pair(1)", "Impair(0)", "Faux"],
      ["Impair(0)", "—", "Faux"],
    ),
    conclusion: [
      "Zero is even. Pair(0) returns Vrai and Impair(0) returns Faux. The functions pass the answer back unchanged. Restrict the starting input to nonnegative integers.",
      "Zéro est pair. Pair(0) renvoie Vrai et Impair(0) renvoie Faux. Chaque fonction transmet la réponse sans l’inverser. Limite l’entrée aux entiers positifs ou nuls.",
    ],
  },
  facHanoi: {
    heading: ["Move two discs to C", "Déplacer deux disques vers C"],
    intro: [
      "Start with two discs on A and aim for C. You can move only a top disc. The small one must leave A before the large one can travel, and it needs a temporary peg B.",
      "Pars de deux disques sur A pour les amener sur C. Seul un disque au sommet peut bouger. Le petit doit quitter A avant le grand. Il lui faut donc un support temporaire B.",
    ],
    example: table(
      [["Move", "Déplacement"], same("A"), same("B"), same("C")],
      ["0", "2 · 1", "—", "—"],
      ["1 → B", "2", "1", "—"],
      ["2 → C", "—", "1", "2"],
      ["1 → C", "—", "—", "2 · 1"],
    ),
    conclusion: [
      "For n discs, move the top n−1 to the spare peg, move disc n, then move the smaller tower onto it. A larger disc may never rest on a smaller one. Zero discs need no moves.",
      "Pour n disques, déplace les n−1 du haut sur le support libre, déplace le disque n puis pose la petite tour dessus. Ne pose jamais un grand disque sur un plus petit. Zéro disque exige zéro déplacement.",
    ],
  },
} satisfies Guides;
