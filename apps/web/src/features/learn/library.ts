import { nodeType, recordType, program, type Text } from "./course.js";
export interface Example {
  title: Text;
  note: Text;
  source: string;
  input?: string;
}
export const examples: Example[] = [
  {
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
    note: [
      "Declare a function before the main program. retourner supplies the result.",
      "Déclarez une fonction avant le programme principal. retourner fournit le résultat.",
    ],
    source: `fonction carre(n: entier): entier
debut
    retourner n * n
fin

Algorithme Demo
debut
    ecrire(carre(5))
fin`,
  },
  {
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
      "^Noeud declares a pointer. allouer creates a node. Follow p^ only while p points to a node.",
      "^Noeud déclare un pointeur. allouer crée un nœud. Utilisez p^ uniquement si p pointe vers un nœud.",
    ],
    source: program(
      "    p: ^Noeud",
      `    allouer(p)
    p^.valeur <- 8
    p^.suivant <- nil
    si p <> nil alors
        ecrire(p^.valeur)
    fin si`,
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
];
