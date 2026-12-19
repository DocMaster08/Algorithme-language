import { nodeType, recordType, program, type Text } from "./course.js";
export interface Example {
  title: Text;
  note: Text;
  source: string;
  input?: string;
  schoolNote?: Text;
  schoolSource?: string;
}
export const examples: Example[] = [
  {
    schoolNote: [
      "TDO lists objects and types. Group names with commas. Use Constante de valeur 7 for a fixed value. Each Lire consumes one line per variable.",
      "Le TDO associe chaque objet à son type. Séparez les noms par des virgules. Utilisez Constante de valeur 7 pour une valeur fixe. Lire consomme une ligne par variable.",
    ],
    title: ["Variables & input", "Variables et saisie"],
    note: [
      "Declare a type after the colon. Each lire takes one input line per variable. The arrow stores a value.",
      "Indiquez le type après les deux-points. lire consomme une ligne par variable. La flèche affecte une valeur.",
    ],
    input: "4\n7",
    source: program(
      "    a, b, total: entier",
      `    lire(a, b)
    total <- a + b
    ecrire(total)`,
    ),
  },
  {
    title: ["Arithmetic", "Arithmétique"],
    note: [
      "For positive integers, div gives the whole quotient and mod the remainder. / produces a real number.",
      "Pour les entiers positifs, div donne le quotient entier et mod le reste. / produit un réel.",
    ],
    source: program(
      "    n: entier",
      `    n <- 17
    ecrire(n div 5)
    ecrire(n mod 5)
    ecrire(n / 5)`,
    ),
  },
  {
    title: ["Conditions", "Conditions"],
    note: [
      "Compare with = or <>. Combine tests with et, ou and non.",
      "Comparez avec = ou <>. Combinez les tests avec et, ou et non.",
    ],
    source: program(
      "    n: entier",
      `    n <- 6
    si n >= 1 et n <= 10 alors
        ecrire(Vrai)
    sinon
        ecrire(Faux)
    fin si`,
    ),
  },
  {
    schoolNote: [
      "The first character is at 0, the last at Long(mot) − 1. + joins text.",
      "Le premier caractère est à l’indice 0, le dernier à Long(mot) − 1. + concatène les textes.",
    ],
    title: ["Strings", "Chaînes"],
    note: [
      "Index from 1. Double quotes surround text and single quotes surround one character. + joins text.",
      "Les indices commencent à 1. Les guillemets doubles encadrent une chaîne et les apostrophes un caractère. + concatène les textes.",
    ],
    source: program(
      "    mot: chaine\n    c: caractere",
      `    mot <- "Algo"
    c <- mot[2]
    ecrire(c)
    ecrire(mot + '!')`,
    ),
  },
  {
    schoolNote: [
      "Define Tab in TDNT, then declare t as Tab in TDO. Tableau de 3 entiers has indices 0 through 2. Pas -1 visits them in reverse.",
      "Définissez Tab dans le TDNT et déclarez t de type Tab dans le TDO. Tableau de 3 entiers utilise les indices 0 à 2. Pas -1 permet de les parcourir en sens inverse.",
    ],
    schoolSource: program(
      "    t: Tab\n    i: entier",
      `    Pour i de 0 à 2 faire
        t[i] ← i * i
    Fin pour
    Pour i de 2 à 0 Pas -1 faire
        Écrire(t[i])
    Fin pour`,
      "    Tab = Tableau de 3 entiers",
    ),
    title: ["Arrays & for loops", "Tableaux et boucle pour"],
    note: [
      "Declare both bounds, then visit each index. The final index is included.",
      "Déclarez les deux bornes puis parcourez les indices. Le dernier indice est inclus.",
    ],
    source: program(
      "    t: tableau [1..3] de entier\n    i: entier",
      `    pour i de 1 a 3 faire
        t[i] <- i * i
        ecrire(t[i])
    fin pour`,
    ),
  },
  {
    title: ["While loops", "Boucle tant que"],
    note: [
      "The condition runs before every turn. Change the state so the loop can stop.",
      "Le test précède chaque tour. Modifiez l’état pour que la boucle puisse se terminer.",
    ],
    source: program(
      "    n: entier",
      `    n <- 3
    tant que n > 0 faire
        ecrire(n)
        n <- n - 1
    fin tant que`,
    ),
  },
  {
    title: ["Functions", "Fonctions"],
    schoolNote: [
      "Declare a function before the main program. retourner supplies the result.",
      "Déclarez une fonction avant le programme principal. retourner fournit le résultat.",
    ],
    note: [
      "Define a function before Début. Assign its name to update the result, or use Retourner to exit immediately.",
      "Déclarez la fonction avant Début. Affectez son nom pour modifier le résultat ou utilisez Retourner pour sortir immédiatement.",
    ],
    source: `Algorithme Demo
Fonction Somme(n : Entier) : Entier
Var i : Entier
Début
    Somme ← 0
    Pour i De 1 à n Faire
        Somme ← Somme + i
    FinPour
Fin
Début
    Écrire(Somme(5))
Fin`,
    schoolSource: `fonction carre(n: entier): entier
debut
    retourner n * n
fin

Algorithme Demo
debut
    ecrire(carre(5))
fin`,
  },
  {
    schoolNote: [
      "Define the record in TDNT and declare an object of that type in TDO. A dot selects a field.",
      "Définissez l’enregistrement dans le TDNT et déclarez un objet de ce type dans le TDO. Le point sélectionne un champ.",
    ],
    title: ["Records", "Enregistrements"],
    note: [
      "Group related fields under type. Use a dot to select one field.",
      "Regroupez les champs sous type. Utilisez un point pour accéder à un champ.",
    ],
    source: program(
      "    p: Produit",
      `    p.prix <- 5
    p.stock <- 8
    ecrire(p.stock)`,
      recordType,
    ),
  },
  {
    title: ["Pointers & nodes", "Pointeurs et nœuds"],
    note: [
      "^Noeud declares a pointer. allouer creates a node. Libérer(p) releases it. Never follow another pointer to that cell afterwards.",
      "^Noeud déclare un pointeur. allouer crée un nœud. Libérer(p) le libère. Ne suivez plus les autres pointeurs vers cette cellule.",
    ],
    source: program(
      "    p: ^Noeud",
      `    allouer(p)
    p^.valeur <- 8
    p^.suivant <- nil
    si p <> nil alors
        ecrire(p^.valeur)
    fin si\n    Libérer(p)`,
      nodeType,
    ),
  },
  {
    title: ["Dynamic arrays", "Tableaux dynamiques"],
    note: [
      "Pass the desired length to allouer. Access the first cell with t^[1].",
      "Passez la taille souhaitée à allouer. Accédez à la première case avec t^[1].",
    ],
    source: program(
      "    t: ^tableau de entier",
      `    allouer(t, 3)
    t^[1] <- 42
    ecrire(t^[1])`,
    ),
  },
  {
    title: ["Matrices & constants", "Matrices et constantes"],
    schoolNote: [
      "In TDO, N is a constant. In TDNT, Grille uses N rows and three columns. Access the last cell with m[1, 2].",
      "Dans le TDO, N est une constante. Dans le TDNT, Grille a N lignes et trois colonnes. La dernière case est m[1, 2].",
    ],
    note: [
      "Declare the two ranges in brackets. A constant keeps the same value throughout the program.",
      "Déclarez les deux intervalles entre crochets. Une constante garde sa valeur pendant l’exécution.",
    ],
    source: `Algorithme Matrice
type
    Grille = tableau [0..1, 0..2] de entier
const
    N: entier = 2
var
    m: Grille
Début
    m[N-1, 2] ← 15
    Écrire(m[1, 2])
Fin`,
    schoolSource: `Algorithme Matrice
type
    Grille = Tableau de N lignes et 3 colonnes d’entiers
const
    N: entier = 2
var
    m: Grille
Début
    m[N-1, 2] ← 15
    Écrire(m[1, 2])
Fin`,
  },
  {
    title: ["Numbers & rounding", "Nombres et arrondis"],
    note: [
      "Ent drops the fractional part. Arrondi rounds to the nearest integer. Aléa includes both bounds.",
      "Ent garde la partie entière. Arrondi donne l’entier le plus proche. Aléa inclut les deux bornes.",
    ],
    source: `Algorithme Nombres
Début
    Écrire(Ent(2.75), Arrondi(2.75))
    Écrire(Abs(-4), RacineCarré(25))
    Écrire(Aléa(1, 6))
    Écrire(Min(3, 7), Max(3, 7))
    Écrire(Sin(0), Cos(0))
Fin`,
  },
  {
    title: ["Characters & positions", "Caractères et positions"],
    note: [
      "V2 counts from 1. Position returns 0 if absent. Copy and Efface take a start and a count. Insert edits its second argument. Asc and Car convert codes, Succ and Pred move one character.",
      "En V2 les positions commencent à 1. Position renvoie 0 en cas d’absence. Copy et Efface prennent un début et une longueur. Insert modifie son deuxième argument. Asc et Car convertissent les codes, Succ et Pred décalent d’un caractère.",
    ],
    source: program(
      "    ch: chaine[20]",
      `    Convch(12,ch)
    Insert("A",ch,1)
    Écrire(ch[1], Position("2",ch))
    Écrire(Copy(ch,2,2))
    Efface(ch,2,1)
    Écrire(ch, Car(Asc("a")), Succ("A"), Pred("C"))`,
    ),
    schoolNote: [
      "Ord and Chr convert between characters and codes. Pos starts at 0 and returns −1 when absent. Sous_chaine and Effacer exclude the end offset. Effacer changes the variable.",
      "Ord et Chr passent du caractère au code et inversement. Pos commence à 0 et renvoie −1 en cas d’absence. Sous_chaine et Effacer excluent la fin. Effacer modifie la variable.",
    ],
    schoolSource: program(
      "    ch: chaine",
      `    ch ← "ab cd"
    Écrire(Chr(Ord("a") - 32), Majus(ch))
    Écrire(Long(ch), Pos(" ", ch))
    Écrire(Sous_chaine(ch, 0, 2))
    Effacer(ch, 2, 3)
    Écrire(ch)`,
    ),
  },
  {
    title: ["Conversions", "Conversions"],
    note: [
      "Check text with EstNum before Valeur. ConvCh converts a number back to text.",
      "Testez le texte avec EstNum avant Valeur. ConvCh transforme un nombre en chaîne.",
    ],
    input: "12.5",
    source: program(
      "    ch: chaine",
      `    Lire(ch)
    Si EstNum(ch) alors
        Écrire(ConvCh(Valeur(ch) * 2))
    Sinon
        Écrire("Nombre invalide")
    Fin si`,
    ),
  },
  {
    title: ["Procedures", "Procédures"],
    note: [
      "@ (or var) passes a variable by reference. A semicolon separates parameter groups.",
      "@ (ou var) passe une variable par référence. Le point-virgule sépare les groupes de paramètres.",
    ],
    schoolNote: [
      "@ lets the procedure change the caller’s variable. Set the TDO scope to Ajouter for its local variable.",
      "@ permet à la procédure de modifier la variable fournie. Choisissez Ajouter dans le TDO pour sa variable locale.",
    ],
    source: `Procédure Ajouter(@n: entier ; pasAjout: entier)
var
    somme: entier
Début
    somme ← n + pasAjout
    n ← somme
Fin
Algorithme Demo
var
    x: entier
Début
    x ← 4
    Ajouter(x, 2)
    Écrire(x)
Fin`,
  },
  {
    title: ["Text files", "Fichiers texte"],
    note: [
      "Files live for one run. Open with w to replace, a to append or r to read. Écrire_nl adds a newline.",
      "Les fichiers durent une exécution. Utilisez w pour remplacer, a pour ajouter ou r pour lire. Écrire_nl ajoute un saut de ligne.",
    ],
    source: program(
      "    f: fichier texte\n    ch: chaine",
      `    Ouvrir("notes.txt", f, "w")
    Écrire_nl(f, "14.5")
    Fermer(f)
    Ouvrir("notes.txt", f, "r")
    Tant que Non Fin_fichier(f) Faire
        Lire_ligne(f, ch)
        Écrire(ch)
    Fin tant que
    Fermer(f)`,
    ),
  },
  {
    title: ["Data files", "Fichiers de données"],
    note: [
      "Use wb to write, ab to append and rb to read. Taille_fichier counts records. Pointer sets the next read position, starting at 0.",
      "Utilisez wb pour écrire, ab pour ajouter et rb pour lire. Taille_fichier compte les éléments. Pointer place la prochaine lecture à un indice à partir de 0.",
    ],
    source: program(
      "    f: Notes\n    n: entier",
      `    Ouvrir("notes.dat", f, "wb")
    Écrire(f, 12)
    Écrire(f, 17)
    Fermer(f)
    Ouvrir("notes.dat", f, "rb")
    Pointer(f, Taille_fichier(f) - 1)
    Lire(f, n)
    Fermer(f)
    Écrire(n)`,
      "    Notes = fichier de entier",
    ),
  },
];
