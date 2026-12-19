import { fac, program } from "./model.js";
const nodes = `Types
  Maillon = Structure
    val : Entier
    suiv : ^Maillon
  Fin Structure
  Liste = ^Maillon`;
const appendNode = `Procédure Ajouter(Var l,finL : Liste, v : Entier)
Var p : Liste
Début
  Allouer(p)
  p^.val ← v
  p^.suiv ← Nil
  Si l=Nil Alors
    l ← p
  Sinon
    finL^.suiv ← p
  FinSi
  finL ← p
Fin`;
const readList = `Procédure Charger(Var l : Liste)
Var
  finL : Liste
  j,m,v : Entier
Début
  l ← Nil
  Lire(m)
  Pour j De 1 à m Faire
    Lire(v)
    Ajouter(l,finL,v)
  FinPour
Fin`;
const printList = `Procédure Afficher(p : Liste)
Début
  TantQue p # Nil Faire
    Écrire(p^.val)
    p ← p^.suiv
  FinTQ
  Écrire("FIN")
Fin`;
const member = `Fonction Appartient(v : Entier, p : Liste) : Booléen
Début
  TantQue p # Nil Faire
    Si p^.val=v Alors
      Retourner Vrai
    FinSi
    p ← p^.suiv
  FinTQ
  Retourner Faux
Fin`;
const single = `${nodes}
Var
  l : Liste
  x : Entier
${appendNode}
${readList}`;
export const lists = [
  fac(
    "displayList",
    6,
    1,
    "Listes · A1",
    ["Walk the chain", "Parcourir la chaîne"],
    [
      "Read n (0–50) then n integers into a linked list in input order. Write a display procedure that prints each value, then FIN even for an empty list.",
      "Lis n (0–50) puis n entiers dans une liste chaînée dans l’ordre de saisie. Écris une procédure qui affiche chaque valeur puis FIN même si la liste est vide.",
    ],
    [
      "Append at the tail to preserve order. Traverse with a copy of the head pointer, checking Nil before each access so the original head survives.",
      "Ajoute en fin pour conserver l’ordre. Parcours une copie du pointeur de tête en testant Nil avant chaque accès pour conserver la tête initiale.",
    ],
    [
      ["3|5|7|2", "5|7|2|FIN"],
      ["0", "FIN"],
      ["2|-1|0", "-1|0|FIN"],
    ],
    program(
      "DisplayList",
      `${single}
${printList}`,
      `Charger(l)
Afficher(l)`,
    ),
  ),
  fac(
    "totalList",
    6,
    1,
    "Listes · A2",
    ["Sum along the links", "Somme au fil des liens"],
    [
      "Read n (0–50) and n integers into a linked list. Use a procedure to compute and print their sum. Use 0 for an empty list.",
      "Lis n (0–50) et n entiers dans une liste chaînée. Utilise une procédure pour calculer et afficher leur somme. La liste vide vaut 0.",
    ],
    [
      "Start the accumulator at zero and add the current node before following its successor. The loop stops just beyond the final node.",
      "Pars de zéro et ajoute la valeur courante avant de suivre le lien. La boucle s’arrête juste après le dernier maillon.",
    ],
    [
      ["3|8|-2|3", "9"],
      ["0", "0"],
      ["1|-9", "-9"],
    ],
    program(
      "TotalList",
      `${single}
Procédure Total(p : Liste, Var s : Entier)
Début
  s ← 0
  TantQue p # Nil Faire
    s ← s+p^.val
    p ← p^.suiv
  FinTQ
Fin`,
      `Charger(l)
Total(l,x)
Écrire(x)`,
    ),
  ),
  fac(
    "memberList",
    6,
    1,
    "Listes · A3",
    ["Membership", "Appartenance"],
    [
      "Read n (0–50), n linked integers, then x. Write a membership function and print Vrai if the list contains x, otherwise Faux.",
      "Lis n (0–50), n entiers dans une liste chaînée puis x. Écris une fonction d’appartenance et affiche Vrai si la liste contient x, sinon Faux.",
    ],
    [
      "Stop at the first match. Only reaching Nil without a match proves absence, including when the list starts empty.",
      "Arrête-toi au premier succès. Seule l’arrivée à Nil sans succès prouve l’absence, même si la liste est vide au départ.",
    ],
    [
      ["3|3|5|6|6", "Vrai"],
      ["0|8", "Faux"],
      ["2|1|2|4", "Faux"],
    ],
    program(
      "MemberList",
      `${single}
${member}`,
      `Charger(l)
Lire(x)
Écrire(Appartient(x,l))`,
    ),
  ),
  fac(
    "lengthList",
    6,
    1,
    "Listes · A4",
    ["Length without a counter at input", "Longueur après saisie"],
    [
      "Read n (0–50) and n integers into a linked list. Without passing n, write a function that counts the nodes from the head and print its result.",
      "Lis n (0–50) et n entiers dans une liste chaînée. Sans transmettre n, écris une fonction qui compte les maillons depuis la tête et affiche son résultat.",
    ],
    [
      "Nil contributes zero. Every node adds one to the length of the list starting at its successor.",
      "Nil contribue zéro. Chaque maillon ajoute un à la longueur de la liste qui commence à son suivant.",
    ],
    [
      ["4|1|1|1|1", "4"],
      ["0", "0"],
      ["1|3", "1"],
    ],
    program(
      "LengthList",
      `${single}
Fonction Taille(p : Liste) : Entier
Début
  Si p=Nil Alors
    Retourner 0
  FinSi
  Retourner 1+Taille(p^.suiv)
Fin`,
      `Charger(l)
Écrire(Taille(l))`,
    ),
  ),
  fac(
    "admitted",
    6,
    2,
    "Listes · A5",
    ["Passing students", "Étudiants admis"],
    [
      "Read n (0–50) then a full name, integer level and real average for each student. Build a linked list of student records. In input order print names with average ≥10 and finish with FIN.",
      "Lis n (0–50) puis pour chaque étudiant son nom complet, son niveau entier et sa moyenne réelle. Construis une liste de fiches chaînées. Affiche dans l’ordre les noms de moyenne ≥10 puis FIN.",
    ],
    [
      "Prepend each record, then print on the return from recursion to restore arrival order. Compare the original average to 10 before printing.",
      "Insère chaque fiche en tête puis affiche au retour des appels récursifs pour retrouver l’ordre de saisie. Compare la moyenne originale à 10 avant d’afficher.",
    ],
    [
      ["3|Ali B|1|10|Sami|2|9.9|Lina|1|14", "Ali B|Lina|FIN"],
      ["0", "FIN"],
      ["1|Mehdi|3|8", "FIN"],
    ],
    program(
      "Admitted",
      `Types
  Etudiant = Structure
    nom : Chaine
    niveau : Entier
    moy : Réel
  Fin Structure
  Noeud = Structure
    val : Etudiant
    suiv : ^Noeud
  Fin Structure
Var
  n,i : Entier
  l,p : ^Noeud
Procédure Admis(q : ^Noeud)
Début
  Si q # Nil Alors
    Admis(q^.suiv)
    Si q^.val.moy>=10 Alors
      Écrire(q^.val.nom)
    FinSi
  FinSi
Fin`,
      `Lire(n)
l ← Nil
Pour i De 1 à n Faire
  Allouer(p)
  Lire(p^.val.nom)
  Lire(p^.val.niveau)
  Lire(p^.val.moy)
  p^.suiv ← l
  l ← p
FinPour
Admis(l)
Écrire("FIN")`,
    ),
  ),
  fac(
    "buildList",
    6,
    2,
    "Listes · A6",
    ["Keep both ends", "Conserver les deux extrémités"],
    [
      "Read n (0–50) then n integers. Write a procedure that builds a linked list in input order and returns both endpoints. Print the first then last value or just VIDE when n is zero.",
      "Lis n (0–50) puis n entiers. Écris une procédure construisant la liste chaînée dans l’ordre de saisie et fournissant ses deux extrémités. Affiche la première puis la dernière valeur ou seulement VIDE si n est nul.",
    ],
    [
      "Return the head and tail by address. The first addition assigns both. Later additions change the old tail’s link before replacing the tail pointer.",
      "Transmets les deux extrémités par adresse. Le premier ajout fixe les deux. Les suivants modifient le lien de l’ancienne fin avant d’avancer le pointeur.",
    ],
    [
      ["3|5|6|7", "5|7"],
      ["0", "VIDE"],
      ["1|4", "4|4"],
    ],
    program(
      "BuildList",
      `${nodes}
Var debutL,finL : Liste
${appendNode}
Procédure Construire(Var a,b : Liste)
Var n,i,x : Entier
Début
  a ← Nil
  b ← Nil
  Lire(n)
  Pour i De 1 à n Faire
    Lire(x)
    Ajouter(a,b,x)
  FinPour
Fin`,
      `Construire(debutL,finL)
Si debutL=Nil Alors
  Écrire("VIDE")
Sinon
  Écrire(debutL^.val)
  Écrire(finL^.val)
FinSi`,
    ),
  ),
  fac(
    "listUnion",
    6,
    3,
    "Listes · 1",
    ["Union without duplicates", "Union sans répétitions"],
    [
      "Read n, n distinct integers of L1, m and m distinct integers of L2 (sizes 0–50). Recursively test whether they share a value and print Vrai or Faux. Then recursively append missing elements of L1 to L2 in order, using an insertion procedure with a success flag. Print the resulting list then FIN.",
      "Lis n, les n entiers distincts de L1, m puis les m entiers distincts de L2 (tailles 0–50). Teste récursivement leur intersection et affiche Vrai si elle est non vide, sinon Faux. Ajoute récursivement à L2 les éléments absents de L1 dans l’ordre avec une procédure d’insertion à indicateur de succès. Affiche le résultat puis FIN.",
    ],
    [
      "Test the intersection before modifying L2. Walk L1 recursively and test membership before allocating. Keeping the tail of L2 makes each accepted append constant time after the search.",
      "Teste l’intersection avant de modifier L2. Parcours L1 récursivement et vérifie l’appartenance avant d’allouer. Conserver la fin de L2 donne un ajout en temps constant après la recherche.",
    ],
    [
      ["3|1|2|3|2|2|4", "Vrai|2|4|1|3|FIN"],
      ["0|0", "Faux|FIN"],
      ["2|1|3|1|9", "Faux|9|1|3|FIN"],
    ],
    program(
      "ListUnion",
      `${nodes}
Var a,b,finB : Liste
${appendNode}
${readList}
${printList}
${member}
Fonction Commun(p,q : Liste) : Booléen
Début
  Si p=Nil Alors
    Retourner Faux
  FinSi
  Retourner Appartient(p^.val,q) OU Commun(p^.suiv,q)
Fin
Procédure Insere(x : Entier, Var l,f : Liste, Var ok : Booléen)
Début
  ok ← NON Appartient(x,l)
  Si ok Alors
    Ajouter(l,f,x)
  FinSi
Fin
Procédure UnionListe(p : Liste, Var q,f : Liste)
Var ok : Booléen
Début
  Si p # Nil Alors
    Insere(p^.val,q,f,ok)
    UnionListe(p^.suiv,q,f)
  FinSi
Fin`,
      `Charger(a)
Charger(b)
Écrire(Commun(a,b))
finB ← b
TantQue (finB # Nil) ET (finB^.suiv # Nil) Faire
  finB ← finB^.suiv
FinTQ
UnionListe(a,b,finB)
Afficher(b)`,
    ),
  ),
  fac(
    "twoOrders",
    6,
    2,
    "Listes · 2",
    ["Two insertion orders", "Deux ordres d’insertion"],
    [
      "Read integers until −1, excluding the marker. Build two lists in one pass. Print the reverse list then FIN, followed by the input-order list then FIN.",
      "Lis des entiers jusqu’à −1 exclu. Construis deux listes en un passage. Affiche la liste inversée puis FIN, puis celle dans l’ordre de saisie suivie de FIN.",
    ],
    [
      "Prepend to one list and append to the other. Allocate separate nodes because the same item has different successors in the two lists.",
      "Insère en tête dans la première et en fin dans l’autre. Alloue deux maillons distincts puisque leurs suivants diffèrent.",
    ],
    [
      ["2|34|55|-1", "55|34|2|FIN|2|34|55|FIN"],
      ["-1", "FIN|FIN"],
      ["0|-1", "0|FIN|0|FIN"],
    ],
    program(
      "TwoOrders",
      `${nodes}
Var
  a,b,f : Liste
  x : Entier
${appendNode}
${printList}
Procédure Prepend(Var l : Liste, v : Entier)
Var p : Liste
Début
  Allouer(p)
  p^.val ← v
  p^.suiv ← l
  l ← p
Fin`,
      `a ← Nil
b ← Nil
Répéter
  Lire(x)
  Si x # -1 Alors
    Prepend(a,x)
    Ajouter(b,f,x)
  FinSi
Jusqu’à x = -1
Afficher(a)
Afficher(b)`,
    ),
  ),
  fac(
    "unlink",
    6,
    3,
    "Listes · 3",
    ["Find, unlink, repeat", "Trouver, détacher, répéter"],
    [
      "Read n (0–50), n linked integers and x. Print its first 1-based position or 0. Remove the first x, print the list then FIN. Remove all remaining x, print the list and FIN again. Release removed cells.",
      "Lis n (0–50), n entiers chaînés et x. Affiche sa première position à partir de 1 ou 0. Supprime le premier x, affiche la liste puis FIN. Retire tous les x restants, affiche la liste puis FIN à nouveau. Libère chaque maillon retiré.",
    ],
    [
      "Pass the link to change by reference. Redirect it to the successor before freeing the old cell. After deletion inspect the replacement at that same link to catch adjacent matches.",
      "Passe le lien à modifier par adresse. Redirige-le vers le suivant avant de libérer la cellule. Après suppression examine le nouveau maillon au même emplacement pour traiter les répétitions voisines.",
    ],
    [
      ["4|2|2|1|2|2", "1|2|1|2|FIN|1|FIN"],
      ["0|4", "0|FIN|FIN"],
      ["2|1|3|3", "2|1|FIN|1|FIN"],
      ["1|4|3", "0|4|FIN|4|FIN"],
    ],
    program(
      "Unlink",
      `${single}
${printList}
Fonction Premiere(p : Liste, v : Entier) : Entier
Var i : Entier
Début
  i ← 1
  TantQue p # Nil Faire
    Si p^.val=v Alors
      Retourner i
    FinSi
    p ← p^.suiv
    i ← i+1
  FinTQ
  Retourner 0
Fin
Procédure Retirer(Var p : Liste, v : Entier, tous : Booléen)
Var q : Liste
Début
  Si p=Nil Alors
    Retourner
  FinSi
  Si p^.val=v Alors
    q ← p
    p ← q^.suiv
    Libérer(q)
    Si tous Alors
      Retirer(p,v,tous)
    FinSi
  Sinon
    Retirer(p^.suiv,v,tous)
  FinSi
Fin`,
      `Charger(l)
Lire(x)
Écrire(Premiere(l,x))
Retirer(l,x,Faux)
Afficher(l)
Retirer(l,x,Vrai)
Afficher(l)`,
    ),
  ),
];
