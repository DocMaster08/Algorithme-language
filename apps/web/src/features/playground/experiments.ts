import { examples } from "../learn/library.js";
import type { Text } from "../learn/course.js";

interface Demo {
  title: Text;
  task: Text;
  source: string;
  input: string;
  schoolSource?: string | undefined;
}
function guide(name: string, en: string, fr: string): Demo {
  const example = examples.find((e) => e.title[0] === name)!;
  return { ...example, input: example.input ?? "", task: [en, fr] };
}
function tryIt(
  title: Text,
  task: Text,
  vars: string,
  body: string,
  input = "",
  schoolSource?: string,
): Demo {
  return {
    title,
    task,
    source: `Algorithme Essai
${vars}
Début
${body}
Fin`,
    input,
    schoolSource:
      schoolSource ??
      (vars.startsWith("Var ")
        ? `Algorithme Essai\nVar\n ${vars.slice(4)}\nDébut\n${body}\nFin`
        : undefined),
  };
}
const array = (title: Text, task: Text, body: string, input = "") =>
  tryIt(
    title,
    task,
    "Var T : Tableau[1..4] de Entier\n i,j,x : Entier",
    body,
    input,
    "Algorithme Essai\nType\n Tab = Tableau de 4 entiers\nVar\n T : Tab\n i,j,x : Entier\nDébut\n" +
      body +
      "\nFin",
  );
const nodes =
  "Types Noeud = Structure\n valeur : Entier\n suivant : ^Noeud\nFinStructure\nVar a,b : ^Noeud";
const pair = ` Allouer(a)
 Allouer(b)
 a^.valeur ← 7
 b^.valeur ← 3
 a^.suivant ← b
 b^.suivant ← Nil`;
const release = " Libérer(a)\n Libérer(b)";
export const experiments = {
  input: guide(
    "Variables & input",
    "Change the two input lines. Predict the sum before running.",
    "Modifie les deux lignes d’entrée. Prévois la somme avant d’exécuter.",
  ),
  arithmetic: guide(
    "Arithmetic",
    "Replace 17 by 20. Which result becomes zero?",
    "Remplace 17 par 20. Quel résultat devient nul ?",
  ),
  numbers: guide(
    "Numbers & rounding",
    "Try 2.25 instead of 2.75. Compare Ent and Arrondi.",
    "Essaie 2,25 au lieu de 2,75. Compare Ent et Arrondi.",
  ),
  condition: guide(
    "Conditions",
    "Try 0, 1 and 10. Which bounds are included?",
    "Essaie 0, 1 et 10. Quelles bornes sont incluses ?",
  ),
  text: guide(
    "Characters & positions",
    "Change the text. How does the position of the searched character change?",
    "Modifie le texte. Comment varie la position du caractère recherché ?",
  ),
  while: guide(
    "While loops",
    "Start at zero. Does the loop body run?",
    "Pars de zéro. Le corps de la boucle est-il exécuté ?",
  ),
  array: guide(
    "Arrays & for loops",
    "Change the value stored at each index. Follow the output order.",
    "Modifie la valeur rangée à chaque indice. Suis l’ordre d’affichage.",
  ),
  matrix: guide(
    "Matrices & constants",
    "Choose another cell. Change both its write and its read.",
    "Choisis une autre case. Modifie à la fois son écriture et sa lecture.",
  ),
  function: guide(
    "Functions",
    "Call the function twice with different arguments.",
    "Appelle la fonction deux fois avec des arguments différents.",
  ),
  procedure: guide(
    "Procedures",
    "Change the step. Check the caller’s value after the call.",
    "Modifie le pas. Vérifie la valeur chez l’appelant après l’appel.",
  ),
  record: guide(
    "Records",
    "Print both fields. Change only the stock and run again.",
    "Affiche les deux champs. Modifie seulement le stock et relance.",
  ),
  textFile: guide(
    "Text files",
    "Write another line before closing. What does the second pass read?",
    "Écris une autre ligne avant la fermeture. Que lit le second parcours ?",
  ),
  dataFile: guide(
    "Data files",
    "Write one more integer. Check the order on reading.",
    "Écris un entier de plus. Vérifie l’ordre de lecture.",
  ),
  pointer: guide(
    "Pointers & nodes",
    "Change the stored value. Find where the node is released.",
    "Modifie la valeur stockée. Repère la libération du maillon.",
  ),
  parity: tryIt(
    ["Even or odd", "Parité"],
    [
      "Try an even number and compare the remainder.",
      "Essaie un nombre pair et compare le reste.",
    ],
    "Var n : Entier",
    " Lire(n)\n Écrire(n MOD 2)",
    "13",
  ),
  digits: tryIt(
    ["Decimal digits", "Chiffres décimaux"],
    [
      "Try 1020. Which digit appears first?",
      "Essaie 1020. Quel chiffre apparaît en premier ?",
    ],
    "Var n : Entier",
    ` Lire(n)
 Répéter
  Écrire(n MOD 10)
  n ← n DIV 10
 Jusqu'à n=0`,
    "153",
  ),
  swap: tryIt(
    ["Exchange values", "Échange de valeurs"],
    [
      "Predict the result if the saved value is overwritten.",
      "Prévois le résultat si on écrase la valeur sauvegardée.",
    ],
    "Var a,b,tmp : Entier",
    ` Lire(a,b)
 tmp ← b
 b ← a
 a ← tmp
 Écrire(a,b)`,
    "3\n8",
  ),
  divisors: tryIt(
    ["Divisor pairs", "Couples de diviseurs"],
    [
      "Try a square. How often does its square root appear?",
      "Essaie un carré. Combien de fois vois-tu sa racine ?",
    ],
    "Var n,i : Entier",
    ` Lire(n)
 Pour i de 1 à n Faire
  Si n MOD i=0 Alors
   Écrire(i,n DIV i)
  FinSi
 FinPour`,
    "12",
  ),
  factorial: tryIt(
    ["Running product", "Produit cumulé"],
    [
      "Change the final factor and follow each partial product.",
      "Modifie le dernier facteur et suis les produits partiels.",
    ],
    "Var i,p : Entier",
    ` p ← 1
 Pour i de 2 à 5 Faire
  p ← p*i
  Écrire(p)
 FinPour`,
  ),
  gcd: tryIt(
    ["Remainders", "Restes successifs"],
    [
      "Exchange the two positive inputs. Compare the first and last remainders.",
      "Inverse les deux entrées positives. Compare le premier et le dernier reste.",
    ],
    "Var a,b,r : Entier",
    ` Lire(a,b)
 TantQue b>0 Faire
  r ← a MOD b
  Écrire(r)
  a ← b
  b ← r
 Fin Tant Que`,
    "56\n21",
  ),
  sort: array(
    ["One sorting pass", "Un passage de tri"],
    [
      "Which value reaches the end? Reverse the comparison.",
      "Quelle valeur arrive à la fin ? Inverse la comparaison.",
    ],
    ` Pour i de 0 à 3 Faire
  Lire(T[i])
 FinPour
 Pour j de 1 à 3 Faire
  Si T[j-1]>T[j] Alors
   x ← T[j]
   T[j] ← T[j-1]
   T[j-1] ← x
  FinSi
 FinPour
 Pour i de 0 à 3 Faire
  Écrire(T[i])
 FinPour`,
    "5\n2\n7\n3",
  ),
  scan: array(
    ["Matching positions", "Positions trouvées"],
    [
      "Change the target on the last line. Try a duplicate and an absent value.",
      "Modifie la cible en dernière ligne. Essaie un doublon et une valeur absente.",
    ],
    ` Pour i de 0 à 3 Faire
  Lire(T[i])
 FinPour
 Lire(x)
 Pour j de 0 à 3 Faire
  Écrire(T[j]=x)
 FinPour`,
    "2\n8\n2\n6\n2",
  ),
  binary: array(
    ["Binary search", "Recherche dichotomique"],
    [
      "The last line is the target. Try 5, then 9 and compare the middle indices visited.",
      "La dernière ligne donne la cible. Essaie 5 puis 9 et compare les indices médians visités.",
    ],
    ` Pour i de 0 à 3 Faire
  Lire(T[i])
 FinPour
 Lire(x)
 i ← 0
 j ← 3
 TantQue i<j Faire
  Écrire((i+j) DIV 2)
  Si T[(i+j) DIV 2]<x Alors
   i ← (i+j) DIV 2+1
  Sinon
   j ← (i+j) DIV 2
  FinSi
 Fin Tant Que
 Écrire(T[i]=x)`,
    "2\n4\n6\n9\n6",
  ),
  mirror: tryIt(
    ["Outside pairs", "Paires symétriques"],
    [
      "Try an even word. Check the central pair.",
      "Essaie un mot de longueur paire. Vérifie le couple central.",
    ],
    "Var ch : Chaine\n i : Entier",
    ` Lire(ch)
 Pour i de 1 à Long(ch) DIV 2 Faire
  Écrire(ch[i],ch[Long(ch)-i+1])
 FinPour`,
    "AVION",
  ),
  recursion: tryIt(
    ["Call and return", "Appel et retour"],
    [
      "Change the depth. Which value appears twice in a row?",
      "Modifie la profondeur. Quelle valeur apparaît deux fois de suite ?",
    ],
    `Procédure Visite(n : Entier)
Début
 Si n>0 Alors
  Écrire(n)
  Visite(n-1)
  Écrire(n)
 FinSi
Fin`,
    " Visite(3)",
    "",
    `Procédure Visite(n : Entier)
Début
 Si n>0 Alors
  Écrire(n)
  Visite(n-1)
  Écrire(n)
 FinSi
Fin
Algorithme Essai
Début
 Visite(3)
Fin`,
  ),
  sequence: tryIt(
    ["Two previous terms", "Deux termes précédents"],
    [
      "Change the two seeds. When do the sequences diverge?",
      "Modifie les deux valeurs initiales. Quand les suites divergent-elles ?",
    ],
    "Var a,b,c,i : Entier",
    ` Lire(a,b)
 Pour i de 1 à 6 Faire
  c ← 2*b-a
  Écrire(c)
  a ← b
  b ← c
 FinPour`,
    "1\n3",
  ),
  convergence: tryIt(
    ["Successive estimates", "Approximations successives"],
    [
      "Increase the number of steps. Compare the last two estimates.",
      "Augmente le nombre d’étapes. Compare les deux dernières approximations.",
    ],
    "Var x : Réel\n i : Entier",
    ` x ← 2
 Pour i de 1 à 5 Faire
  x ← (x+2/x)/2
  Écrire(x)
 FinPour`,
  ),
  area: tryIt(
    ["Approximate an area", "Estimer une aire"],
    [
      "Double the number of strips. Does the estimate approach 0.5?",
      "Double le nombre de bandes. La valeur se rapproche-t-elle de 0,5 ?",
    ],
    "Var i,n : Entier\n s : Réel",
    ` Lire(n)
 s ← 0
 Pour i de 1 à n Faire
  s ← s+(i/n)/n
 FinPour
 Écrire(s)`,
    "4",
  ),
  chain: tryIt(
    ["Follow a link", "Suivre un lien"],
    [
      "Change b’s value. Read it again through a.",
      "Modifie la valeur de b. Relis-la en passant par a.",
    ],
    nodes,
    pair + "\n Écrire(a^.suivant^.valeur)\n" + release,
  ),
  ring: tryIt(
    ["Return to the head", "Retour en tête"],
    [
      "Give the cells equal values. Does the address test change?",
      "Donne la même valeur aux deux cellules. Le test des adresses change-t-il ?",
    ],
    nodes,
    pair + "\n b^.suivant ← a\n Écrire(a^.suivant^.suivant=a)\n" + release,
  ),
  stack: tryIt(
    ["Top of stack", "Sommet de pile"],
    [
      "Push 7, then 3. Which one leaves first?",
      "Empile 7 puis 3. Quelle valeur sort en premier ?",
    ],
    nodes + "\n sommet : ^Noeud",
    ` Allouer(a)
 a^.valeur ← 7
 a^.suivant ← Nil
 sommet ← a
 Allouer(b)
 b^.valeur ← 3
 b^.suivant ← sommet
 sommet ← b
 Écrire(sommet^.valeur)
 sommet ← sommet^.suivant
 Libérer(b)
 Écrire(sommet^.valeur)
 Libérer(sommet)`,
  ),
  queue: tryIt(
    ["Front and rear", "Tête et queue"],
    [
      "Enqueue 7, then 3. Compare the departure order with a stack.",
      "Enfile 7 puis 3. Compare l’ordre de sortie avec celui d’une pile.",
    ],
    nodes + "\n tete,queue : ^Noeud",
    ` Allouer(a)
 a^.valeur ← 7
 a^.suivant ← Nil
 tete ← a
 queue ← a
 Allouer(b)
 b^.valeur ← 3
 b^.suivant ← Nil
 queue^.suivant ← b
 queue ← b
 Écrire(tete^.valeur)
 tete ← tete^.suivant
 Libérer(a)
 Écrire(tete^.valeur)
 Libérer(tete)
 queue ← Nil`,
  ),
};
export type Experiment = keyof typeof experiments;
