import type { PageId } from "./curriculum.js";
import {
  code,
  note,
  table,
  same,
  flow,
  type Block,
  type Replay,
} from "./model.js";
import type { Text } from "../../course.js";
import { bacPrograms } from "../bac/programs.js";
type Examples = Partial<Record<PageId, Block[]>>;
const demo = (
  caption: Text,
  source: string,
  input: string[] = [],
  edition: Replay["edition"] = "school",
): Replay => ({ kind: "replay", source, caption, input, edition });
const ask = (task: Text, answer: string, why: Text, exact = false): Block => ({
  kind: "predict",
  task,
  answer,
  why,
  exact,
});
const heading = (en: string, fr: string): Block => ({
  kind: "subheading",
  text: [en, fr],
});
const sums = `Fonction Som(n : Entier) : Entier
Début
  Si n = 0 Alors
    Retourner 0
  FinSi
  Som ← n + Som(n-1)
Fin`;
const queue: Block = { kind: "picture", name: "queue" };
export const extraBlocks: Examples = {
  assignment: [
    demo(
      [
        "Follow a score through three writes.",
        "Observe le score après trois affectations.",
      ],
      "Algorithme Partie\nVar score : Entier\nDébut\n  score ← 8\n  score ← score + 5\n  score ← score - 2\n  Écrire(score)\nFin",
    ),
  ],
  display: [
    table(
      [same("Écrire"), ["Screen", "Écran"]],
      ['Écrire("n")', "n"],
      ["Écrire(n)", "4"],
      ['Écrire("n",n)', "n 4"],
    ),
    ask(
      [
        'For n = 4, predict the exact line from Écrire("Total", n+2).',
        'Pour n = 4, prévois la ligne exacte de Écrire("Total", n+2).',
      ],
      "Total 6",
      [
        "Keep the label, insert one space and evaluate the addition.",
        "Garde le libellé, insère une espace et calcule l’addition.",
      ],
      true,
    ),
  ],
  counted: [
    demo(
      [
        "Watch the counter and the running total.",
        "Suis le compteur et le cumul.",
      ],
      "Algorithme Cumul\nVar i,s : Entier\nDébut\n  s ← 0\n  Pour i de 1 à 3 Faire\n    s ← s+i\n  Fin Pour\n  Écrire(s)\nFin",
    ),
    heading("Repair a running total", "Corriger un cumul"),
    code("s ← 0\nPour i de 1 à 3 Faire\n    s ← s - i\nFin Pour"),
    ask(
      [
        "The first pass gives −1 instead of 1. Which symbol should replace the minus sign to add each i?",
        "Le premier passage donne −1 au lieu de 1. Quel symbole doit remplacer le signe moins pour ajouter chaque i ?",
      ],
      "+",
      [
        "Keep the previous total on the right. With addition, the three totals are 1, 3 and 6.",
        "Garde le cumul précédent à droite. Avec l’addition, les trois cumuls valent 1, 3 et 6.",
      ],
    ),
  ],
  arrayTypes: [
    note(
      "In the TDNT, give the shape a name. In the TDO, use that name to declare an object.",
      "Dans le TDNT, nomme la forme du tableau. Dans le TDO, utilise ce nom pour déclarer un objet.",
    ),
    table(
      [same("Table"), ["Name", "Nom"], ["Definition", "Définition"]],
      ["TDNT", "Semaine", "Tableau de 7 entiers"],
      ["TDO", "ventes", "Semaine"],
    ),
  ],
  narrowRange: [
    table(
      [same("T = [4,9]"), same("d"), same("f"), same("mil")],
      [["Start", "Départ"], "0", "1", "0"],
      ["4 < 9", "1", "1", "1"],
      ["T[1] = 9", "1", "1", "1"],
    ),
    ask(
      [
        "If d ← mil is used after the first miss, which index is tested again?",
        "Avec d ← mil après le premier échec, quel indice sera testé à nouveau ?",
      ],
      "0",
      [
        "mil is still (0+1) DIV 2. Advance beyond it.",
        "mil vaut toujours (0+1) DIV 2. Dépasse cet indice.",
      ],
    ),
  ],
  cubes: [
    heading(
      "Which operation happens first?",
      "Quelle opération effectuer en premier ?",
    ),
    note(
      "Before combining operators, determine both the value and its type. For an expression containing a random value, reason from its possible range.",
      "Avant de combiner les opérateurs, détermine la valeur et son type. Pour une valeur aléatoire, raisonne sur son intervalle.",
    ),
    table(
      [
        same("Expression"),
        ["Reasoning", "Calcul"],
        ["Result", "Résultat"],
        same("Type"),
      ],
      ['Long("Python") DIV 2', "6 DIV 2", "3", "Entier"],
      ['NON (Ord("A") > Ord("a"))', "NON (65 > 97)", "Vrai", "Booléen"],
      ["21 − 7 × Ent(2.75)", "21 − 14", "7", "Entier"],
      ["Aléa(1,100) > 120", "100 < 120", "Faux", "Booléen"],
      ["Ent(Abs(−3.75)) / 2", "3 / 2", "1.5", "Réel"],
      ['Chr(Ord("a")−32) + Majus("b")', '"A" + "B"', '"AB"', "Chaîne"],
    ),
    ask(
      [
        "What type does (15+6+1)*2 + 5.0 produce? Use the French type name.",
        "Quel est le type de (15+6+1)*2 + 5.0 ? Écris le nom du type en français.",
      ],
      "Réel",
      [
        "The real operand 5.0 makes the result real even when its value is whole.",
        "L’opérande réel 5.0 donne un résultat réel même si sa valeur est entière.",
      ],
    ),
  ],
  armstrong: [
    demo(
      [
        "Find the ordinary digit sum of 370. Compare each addition with the cubes above.",
        "Calcule la somme simple des chiffres de 370. Compare chaque addition avec les cubes précédents.",
      ],
      "Algorithme Chiffres\nVar x,s : Entier\nDébut\n  x ← 370\n  s ← 0\n  Tant que x > 0 Faire\n    s ← s + x MOD 10\n    x ← x DIV 10\n  Fin Tant que\n  Écrire(s)\nFin",
    ),
  ],
  diagonals: [
    note(
      "For a matrix with room for ten rows, validate n first. Use two loops for filling and displaying the square.",
      "Pour une matrice de capacité dix, valide d’abord n. Utilise deux boucles pour remplir et afficher le carré.",
    ),
    code(
      "Répéter\n    Lire(n)\nJusqu’à (n >= 1) ET (n <= 10)\nPour i de 0 à n-1 Faire\n    Pour j de 0 à n-1 Faire\n        M[i,j] ← Aléa(1,99)\n        Écrire(i,j,M[i,j])\n    Fin Pour\nFin Pour",
    ),
  ],
  developer: [
    ask(
      [
        "For a developer d with languages in prog, write the access to the fifth language.",
        "Pour un développeur d dont les langages sont dans prog, écris l’accès au cinquième langage.",
      ],
      "d.prog[4]",
      [
        "The dot selects prog. The first language has index zero.",
        "Le point sélectionne prog. Le premier langage a l’indice zéro.",
      ],
    ),
  ],
  perfectFile: [
    code('Si SommeDiviseurs(x) = x Alors\n    Écrire(x,"parfait")\nFin Si'),
  ],
  rankSort: [
    ask(
      [
        "In [5,2,5], which index receives the second 5 when ties keep their order?",
        "Dans [5,2,5], quel indice reçoit le deuxième 5 si l’ordre des ex æquo est conservé ?",
      ],
      "2",
      [
        "Count one smaller value and one earlier equal value.",
        "Compte une valeur inférieure et une valeur égale antérieure.",
      ],
    ),
  ],
  calls: [
    demo(
      [
        "With input 4, watch each call get its own n.",
        "Avec 4 en entrée, suis le n propre à chaque appel.",
      ],
      bacPrograms.calls,
      ["4"],
    ),
  ],
  ends: [
    ask(
      [
        "Keep single spaces at both ends. Replace each space with · and reduce ··A··B·· to single spaces.",
        "Conserve une espace à chaque extrémité. Note chaque espace par · et réduis les répétitions de ··A··B··.",
      ],
      "·A·B·",
      [
        "Each of the three runs leaves one visible dot.",
        "Chacun des trois groupes laisse un seul point visible.",
      ],
    ),
  ],
  differences: [
    demo(
      [
        "Trace the unknown return from Quoi, then identify its role.",
        "Suis le retour de Quoi puis identifie son rôle.",
      ],
      `Fonction Quoi(x,y : entier) : entier
Début
  Si y = 0 Alors
    Retourner x
  Sinon
    Retourner Quoi(y,x MOD y)
  Fin Si
Fin
Algorithme Mystere
Début
  Écrire(Quoi(120,50))
Fin`,
    ),
    ask(
      [
        "Which pair follows Quoi(81,30)? Enter x,y without spaces.",
        "Quel couple suit Quoi(81,30) ? Écris x,y sans espaces.",
      ],
      "30,21",
      [
        "Carry the divisor first, then the remainder.",
        "Reporte le diviseur, puis le reste.",
      ],
    ),
  ],
  pascal: [
    ask(
      [
        "Write row 4 with one space between coefficients.",
        "Écris la ligne 4 avec une espace entre les coefficients.",
      ],
      "1 4 6 4 1",
      [
        "Keep both borders and add neighbours in 1 3 3 1.",
        "Garde les deux bords et additionne les voisins dans 1 3 3 1.",
      ],
    ),
  ],
  fixedPoint: [{ kind: "plot", chart: { curve: "quadratic", x: 2 } }],
  trigPoint: [
    { kind: "plot", chart: { curve: "sine" } },
    { kind: "plot", chart: { curve: "cosine" } },
  ],
  rectangles: [{ kind: "plot", chart: { curve: "area", strips: 4 } }],
  trapezoids: [
    { kind: "plot", chart: { curve: "area", strips: 2, trapezoids: true } },
  ],
  optimize: [
    { kind: "picture", name: "plate" },
    { kind: "plot", chart: { curve: "metal", x: 0.44 } },
  ],
  facDeclare: [
    heading("From declaration to execution", "Des déclarations à l’exécution"),
    table(
      [same("Instruction"), ["Effect", "Effet"]],
      ["Lire(nb)", ["Store the input 4 in nb", "Placer la saisie 4 dans nb"]],
      [
        "total ← nb * tarif",
        ["Replace total with 4 × 3", "Affecter 4 × 3 à total"],
      ],
      ["Écrire(total)", ["Display 12", "Afficher 12"]],
    ),
    demo(
      [
        "Follow a trip for four people at 3 dinars each.",
        "Suis maintenant un trajet de quatre personnes à 3 dinars chacune.",
      ],
      `Algorithme Trajet
Const tarif : Entier = 3
Var nb,total : Entier
Début
  Lire(nb)
  total ← nb * tarif
  Écrire(total)
Fin`,
      ["4"],
      "university",
    ),
  ],
  facArithmetic: [
    heading("Choose a type for each value", "Choisir le type de chaque valeur"),
    table(
      [
        ["Type", "Type"],
        ["Example", "Exemple"],
        ["Use", "Usage"],
      ],
      ["Entier", "12", ["Quantity", "Quantité"]],
      ["Réel", "2.75", ["Mean", "Moyenne"]],
      ["Booléen", "Vrai", ["Condition", "Condition"]],
      ["Caractère", '"A"', ["One symbol", "Un symbole"]],
      ["Chaine", '"A12"', ["Identifier text", "Code alphanumérique"]],
    ),
  ],
  facCalendar: [
    heading("Read a compound condition", "Lire une condition composée"),
    table(
      [same("a"), same("b"), same("a ET b"), same("a OU b"), same("NON a")],
      ["Faux", "Faux", "Faux", "Faux", "Vrai"],
      ["Faux", "Vrai", "Faux", "Vrai", "Vrai"],
      ["Vrai", "Faux", "Faux", "Vrai", "Faux"],
      ["Vrai", "Vrai", "Vrai", "Vrai", "Faux"],
    ),
  ],
  facSubtract: [
    demo(
      [
        "Watch only the larger number change.",
        "Observe le changement du plus grand des deux nombres.",
      ],
      `Algorithme Rubans
Var a,b : Entier
Début
  a ← 18
  b ← 12
  TantQue a # b Faire
    Si a > b Alors
      a ← a-b
    Sinon
      b ← b-a
    FinSi
  FinTQ
  Écrire(a)
Fin`,
      [],
      "university",
    ),
  ],
  facGrid: [
    heading("Clear the same cells", "Mettre ces mêmes cases à zéro"),
    code("Pour i de 1 à n Faire\n    M[i,i] ← 0\n    M[i,n+1-i] ← 0\nFinPour"),
  ],
  facBishop: [{ kind: "picture", name: "board" }],
  facScope: [
    heading("Where does the array come from?", "D’où vient le tableau ?"),
    note(
      "Compare two interfaces. A global version silently depends on T. The second form tells the caller which array to provide.",
      "Compare les deux interfaces. La première dépend du tableau global T. La seconde indique à l’appelant quel tableau fournir.",
    ),
    table(
      [
        ["Global array", "Tableau global"],
        ["Explicit parameter", "Paramètre explicite"],
      ],
      ["Lire(T[i])", "Lire(A[i])"],
      ["total ← Somme()", "total ← Somme(T)"],
      ["s ← s + T[i]", "s ← s + A[i]"],
    ),
    demo(
      [
        "Follow the two routines sharing T. For inputs 1 through 10, watch the running total reach 55.",
        "Suis les deux modules qui partagent T. Pour les valeurs de 1 à 10, observe le cumul atteindre 55.",
      ],
      `Algorithme Groupe
Var T : Tableau[1..10] de Entier
Procédure Saisie()
Var i : Entier
Début
 Pour i de 1 à 10 Faire
  Lire(T[i])
 FinPour
Fin
Fonction Somme() : Entier
Var i,s : Entier
Début
 s ← 0
 Pour i de 1 à 10 Faire
  s ← s+T[i]
 FinPour
 Somme ← s
Fin
Début
 Saisie()
 Écrire(Somme())
Fin`,
      Array.from({ length: 10 }, (_, i) => String(i + 1)),
      "university",
    ),
  ],
  facSwap: [
    demo(
      [
        "Check x−y before and after the swap.",
        "Compare x−y avant et après la permutation.",
      ],
      "Algorithme Echange\nVar x,y,tmp : Entier\nDébut\n  x ← 3\n  y ← 8\n  Écrire(x-y)\n  tmp ← x\n  x ← y\n  y ← tmp\n  Écrire(x-y)\nFin",
      [],
      "university",
    ),
  ],
  facFrames: [
    demo(
      [
        "Watch Som(3) add the saved values on the way back.",
        "Observe comment Som(3) additionne les valeurs mémorisées au retour.",
      ],
      "Algorithme Sommes\n" + sums + "\nDébut\n  Écrire(Som(3))\nFin",
      [],
      "university",
    ),
  ],
  facAlias: [
    heading(
      "Copy the value into another cell",
      "Copier la valeur dans une autre cellule",
    ),
    note(
      "Before changing A from 5 to 7, allocate a different cell B with Allouer(r) and copy r^ ← p^. B keeps 5 even after q changes A.",
      "Avant de passer A de 5 à 7, alloue une autre cellule B avec Allouer(r) puis recopie r^ ← p^. B conserve 5 même après la modification de A par q.",
    ),
    code("Allouer(p)\np^ ← 5\nq ← p\nAllouer(r)\nr^ ← p^\nq^ ← 7"),
    { kind: "picture", name: "alias" },
  ],
  facLifo: [{ kind: "picture", name: "stack" }],
  facFifo: [queue],
};

export const afterExample: Examples = {
  arrayTypes: [
    {
      kind: "declaration",
      task: [
        "Define the type Equipe for six integers.",
        "Définis le type Equipe pour six entiers.",
      ],
      name: "Equipe",
      definition: "Tableau de 6 entiers",
    },
  ],
  arrangements: [
    ask(
      [
        "Write the coefficients of (a+b)³ in descending powers of a.",
        "Donne les coefficients de (a+b)³ par puissances décroissantes de a.",
      ],
      "1 3 3 1",
      [
        "Build row three of Pascal’s triangle. Separate the four values with spaces.",
        "Construis la ligne trois du triangle de Pascal. Sépare les quatre valeurs par des espaces.",
      ],
    ),
  ],
  facDeclare: [
    table(
      [same("Instruction"), ["Before", "Avant"], ["After", "Après"]],
      ["Lire(stock)", "—", "12"],
      ["Lire(livraison)", "stock = 12", "livraison = 5"],
      ["stock ← stock + livraison", "12 + 5", "stock = 17"],
    ),
  ],
  facArithmetic: [
    code(
      "Lire(a,b,c)\nsomme ← a+b+c\nproduit ← a*b*c\nmoyenne ← somme/3\nÉcrire(somme,produit,moyenne)",
    ),
    note(
      "For 2, 3 and 5 the sum is 10 and the product is 30. Preserve 10/3 as a real value until display.",
      "Pour 2, 3 et 5 la somme vaut 10 et le produit 30. Garde 10/3 en réel jusqu’à l’affichage.",
    ),
  ],
  facCalendar: [
    note(
      "Check 1 ≤ mois ≤ 12 first. Selon selects one value or a group of values. Only the branch for month 2 needs a Si inside it.",
      "Commence par vérifier 1 ≤ mois ≤ 12. Selon sélectionne une valeur ou un groupe de valeurs. Seule la branche du mois 2 nécessite un Si interne.",
    ),
  ],
  facPerfect: [
    ask(
      [
        "For inputs −2, 0, 6 how many reads does Répéter … Jusqu’à n > 0 make?",
        "Pour les saisies −2, 0, 6 combien de lectures effectue Répéter … Jusqu’à n > 0 ?",
      ],
      "3",
      [
        "The successful read also counts.",
        "La lecture qui réussit compte aussi.",
      ],
    ),
  ],
  facBank: [
    flow(
      ["Read the command", "Lire la commande"],
      ["Stop if F", "Arrêter si F"],
      ["Find the account", "Trouver le compte"],
      ["Update if found", "Modifier si trouvé"],
    ),
  ],
  facRows: [
    note(
      "Try the procedure below on a two-row matrix. Once the display works, put the parity test around the call.",
      "Essaie la procédure sur une matrice de deux lignes. Une fois l’affichage correct, place le test de parité autour de l’appel.",
    ),
  ],
  facEuclid: [
    table(
      [
        ["Module", "Module"],
        ["Responsibility", "Rôle"],
      ],
      ["Lecture", ["Read two positive integers", "Lire deux entiers positifs"]],
      [
        "Maximum",
        ["Choose the starting multiple", "Choisir le multiple de départ"],
      ],
      ["PGCD", ["Reduce by remainders", "Réduire par les restes"]],
      [
        "PPCM",
        ["Test successive multiples", "Tester les multiples successifs"],
      ],
      [
        "Affichage",
        ["Present the two results", "Présenter les deux résultats"],
      ],
    ),
  ],
  facAscii: [
    heading("Print the whole alphabet", "Afficher tout l’alphabet"),
    code(
      'Algorithme Alphabet\nVar c : Caractère\nDébut\n  Pour c de "a" à "z" Faire\n    Écrire(c,Asc(c))\n  FinPour\nFin',
    ),
    note(
      "The first line pairs a with 97 and the last pairs z with 122. For a lowercase ASCII letter c, Car(Asc(c)−32) gives its uppercase equivalent.",
      "La première ligne associe a à 97 et la dernière z à 122. Pour une minuscule ASCII c, Car(Asc(c)−32) donne la majuscule correspondante.",
    ),
  ],
  facVowels: [
    heading(
      "Reject nonletters first",
      "Écarter les caractères non alphabétiques",
    ),
    code(
      'Répéter\n  Lire(c)\nJusqu\'à (Majus(c) >= "A") ET (Majus(c) <= "Z")\nSi Position(Majus(c),"AEIOUY") > 0 Alors\n  Écrire("voyelle")\nSinon\n  Écrire("consonne")\nFinSi',
    ),
  ],
  facText: [
    heading(
      "Count from the starting position",
      "Compter à partir de la position initiale",
    ),
    { kind: "strip", word: "PASCAL", origin: 1, start: 1, end: 4 },
    note('Copy("PASCAL",2,3) gives ASC.', 'Copy("PASCAL",2,3) donne ASC.'),
    heading("Compare two strings", "Comparer deux chaînes"),
    note(
      "To compare strings, scan from the left until the first difference. Compare the codes there. If one word ends first after a shared prefix, it comes first.",
      "Pour comparer deux chaînes, avance depuis la gauche jusqu’à la première différence. Compare les codes à cet endroit. Si un mot se termine après un préfixe commun, le plus court vient en premier.",
    ),
    table(
      [
        same("Expression"),
        ["Decisive comparison", "Comparaison décisive"],
        ["Result", "Résultat"],
      ],
      ['"a" > "A"', "97 > 65", "Vrai"],
      ['"CAR" < "CAS"', '"R" < "S"', "Vrai"],
      ['"CAR" < "CARTE"', ["Shared prefix", "Préfixe commun"], "Vrai"],
      ['"" = " "', "0 ≠ 1", "Faux"],
    ),
    ask(
      [
        'Is "programme" < "programmation"? Enter Vrai or Faux.',
        'Est-ce que "programme" < "programmation" ? Écris Vrai ou Faux.',
      ],
      "Faux",
      [
        "After programm, compare e with a. The later length cannot reverse that decision.",
        "Après programm, compare e et a. La longueur ne change plus le résultat.",
      ],
    ),
  ],
  facPayroll: [
    code(
      "Types Employe = Structure\n    Matricule : Entier\n    Nom : Chaine\n    Sal : Réel\n    Etat_civil : Caractère\nFin Structure\nPersonnel = Tableau[1..50] de Employe",
    ),
    note(
      "Read each field using its declared type. For mixed types, use a separate Lire for each field.",
      "Lis chaque champ selon son type déclaré. Pour des types différents, utilise une instruction Lire par champ.",
    ),
  ],
  facAlias: [
    heading(
      "What happens to the last address?",
      "Que devient la dernière adresse ?",
    ),
    table(
      [
        ["Operation", "Opération"],
        ["Cell A", "Cellule A"],
        ["Safe next step", "Étape sûre"],
      ],
      [
        "q ← p",
        ["Shared", "Partagée"],
        ["Use either alias", "Utiliser p ou q"],
      ],
      [
        "Libérer(q)",
        ["Released", "Libérée"],
        ["Clear p with p ← Nil", "Mettre p à Nil"],
      ],
      [
        "p ← Nil, q ← Nil",
        ["Lost if still allocated", "Perdue si encore allouée"],
        [
          "Release before losing the last address",
          "Libérer avant de perdre la dernière adresse",
        ],
      ],
    ),
    note(
      "The last row is a separate scenario. Losing the last address prevents access to a cell that is still allocated. After release, clear stale aliases without dereferencing them.",
      "La dernière ligne décrit un autre scénario. Perdre la dernière adresse rend inaccessible une cellule encore allouée. Après libération, efface les anciens alias sans les déréférencer.",
    ),
  ],
  facHead: [
    heading(
      "Print on the way down or back",
      "Afficher à la descente ou au retour",
    ),
    code(
      "Procédure Afficher(p : Liste)\nDébut\n  Si p # Nil Alors\n    Écrire(p^.Elem)\n    Afficher(p^.Suiv)\n  FinSi\nFin",
    ),
    table(
      [
        ["Position of Écrire", "Position de Écrire"],
        ["For 7 → 4 → 9", "Pour 7 → 4 → 9"],
      ],
      [["Before the call", "Avant l’appel"], "7  4  9"],
      [["After the call", "Après l’appel"], "9  4  7"],
    ),
  ],
  facFind: [
    note(
      "If Elem holds a student record, follow p to the node, select Elem and then the average. Test p^.Elem.mg >= 10 before displaying p^.Elem.nom.",
      "Si Elem contient une fiche d’élève, suis p vers le maillon, sélectionne Elem puis la moyenne. Teste p^.Elem.mg >= 10 avant d’afficher p^.Elem.nom.",
    ),
  ],
  facDouble: [
    table(
      [
        ["Case", "Cas"],
        ["Update", "Mise à jour"],
      ],
      [["First node p", "Premier maillon p"], "p^.Prec ← Nil, p^.Suiv ← Nil"],
      [["Append q", "Ajouter q"], "q^.Prec ← p, q^.Suiv ← Nil, p^.Suiv ← q"],
      [
        ["Remove tail q", "Retirer la queue q"],
        "Queue ← q^.Prec, Queue^.Suiv ← Nil, Libérer(q)",
      ],
      [
        ["Remove only node p", "Retirer le seul maillon p"],
        "Tete ← Nil, Queue ← Nil, Libérer(p)",
      ],
    ),
  ],
  facLifo: [
    heading(
      "Move a cursor with two stacks",
      "Déplacer un curseur avec deux piles",
    ),
    note(
      "For a movable cursor, keep a stack on each side. Both tops touch the cursor. Moving left transfers one letter to the right stack.",
      "Pour un curseur mobile, conserve une pile de chaque côté. Les sommets touchent le curseur. Un déplacement vers la gauche transfère une lettre à la pile droite.",
    ),
    table(
      [
        ["Action", "Action"],
        ["Left top", "Sommet gauche"],
        ["Right top", "Sommet droit"],
        ["Text", "Texte"],
      ],
      [["Start", "Départ"], "B", "C", "AB│CD"],
      ["←", "A", "B", "A│BCD"],
      [["Erase left", "Effacer à gauche"], "∅", "B", "│BCD"],
    ),
  ],
  facPostfix: [
    heading(
      "From infix to postfix",
      "De la notation infixée à la notation postfixée",
    ),
    note(
      "For conversion, keep operators on a second stack. Send numbers straight to the output. Multiplication waits above addition. A closing parenthesis releases operators up to the matching opening parenthesis.",
      "Pour la conversion, réserve une deuxième pile aux opérateurs. Envoie les nombres directement en sortie. La multiplication attend au-dessus de l’addition. Une parenthèse fermante libère les opérateurs jusqu’à l’ouvrante correspondante.",
    ),
    table(
      [
        ["Read", "Lecture"],
        ["Operators", "Opérateurs"],
        ["Output", "Sortie"],
      ],
      ["2 +", "+", "2"],
      ["3 ×", "+ ×", "2 3"],
      ["4", "+ ×", "2 3 4"],
      [["End", "Fin"], "∅", "2 3 4 × +"],
    ),
    ask(
      [
        "Convert (2+3)×4 to postfix using spaces and ×.",
        "Convertis (2+3)×4 en postfixé avec des espaces et ×.",
      ],
      "2 3 + 4 ×",
      [
        "Close the addition before processing the product.",
        "Termine l’addition avant de traiter le produit.",
      ],
    ),
  ],
  facFifo: [
    table(
      [
        ["Operation", "Opération"],
        ["Before", "Avant"],
        ["After", "Après"],
      ],
      [["Inspect", "Consulter"], "3 → 8", "3 → 8"],
      [["Remove", "Retirer"], "3 → 8", "8"],
      [["Append 5", "Ajouter 5"], "8", "8 → 5"],
    ),
  ],
  facIndices: [
    note(
      "A fixed array can be full even when the last link is 0. Check that a free slot exists before inserting another record.",
      "Un tableau de capacité fixe peut être plein même si le dernier lien vaut 0. Vérifie qu’une case est libre avant une nouvelle insertion.",
    ),
  ],
};
