import { fac, program } from "./model.js";
const doubly = `Types
  Element = Structure
    val : Entier
    prec,suiv : ^Element
  Fin Structure
  Liste = ^Element
Var
  l,f,p,q : Liste
  n,i,x : Entier
Procédure Detacher(Var tete,finL : Liste, z : Liste)
Début
  Si z^.prec=Nil Alors
    tete ← z^.suiv
  Sinon
    z^.prec^.suiv ← z^.suiv
  FinSi
  Si z^.suiv=Nil Alors
    finL ← z^.prec
  Sinon
    z^.suiv^.prec ← z^.prec
  FinSi
  Libérer(z)
Fin`,
  loadDouble = `l ← Nil
f ← Nil
Lire(n)
Pour i De 1 à n Faire
  Allouer(p)
  Lire(p^.val)
  p^.prec ← f
  p^.suiv ← Nil
  Si f=Nil Alors
    l ← p
  Sinon
    f^.suiv ← p
  FinSi
  f ← p
FinPour
Lire(x)
p ← l`,
  both = `p ← l
TantQue p # Nil Faire
  Écrire(p^.val)
  p ← p^.suiv
FinTQ
Écrire("FIN")
p ← f
TantQue p # Nil Faire
  Écrire(p^.val)
  p ← p^.prec
FinTQ
Écrire("FIN")`;
export const advanced = [
  fac(
    "detach",
    6,
    3,
    "Listes · 4a",
    ["Repair both links", "Réparer les deux liens"],
    [
      "Read n (0–50), n sorted integers and x. Build a doubly linked list. Remove the first x if present. Print forward then backward, ending each traversal with FIN.",
      "Lis n (0–50), n entiers triés puis x. Construis une liste doublement chaînée. Supprime le premier x s’il existe. Affiche la liste dans les deux sens, d’abord de la tête à la fin, en terminant chaque parcours par FIN.",
    ],
    [
      "Stop at the first value at least x. If equal, reconnect both neighbours or move the affected endpoint before releasing the node. The reverse traversal checks the back links.",
      "Arrête-toi à la première valeur au moins égale à x. En cas d’égalité reconnecte les voisins ou déplace l’extrémité concernée avant de libérer. Le retour vérifie les liens précédents.",
    ],
    [
      ["4|1|3|3|5|3", "1|3|5|FIN|5|3|1|FIN"],
      ["1|7|7", "FIN|FIN"],
      ["2|2|5|4", "2|5|FIN|5|2|FIN"],
      ["2|1|2|2", "1|FIN|1|FIN"],
    ],
    program(
      "Detach",
      `${doubly}`,
      `${loadDouble}
TantQue (p # Nil) ET (p^.val<x) Faire
  p ← p^.suiv
FinTQ
Si (p # Nil) ET (p^.val=x) Alors
  Detacher(l,f,p)
FinSi
${both}`,
    ),
  ),
  fac(
    "predecessors",
    6,
    3,
    "Listes · 4b",
    ["Remove the predecessors", "Retirer les prédécesseurs"],
    [
      "Read n (0–50), n integers in a doubly linked list and x. Delete the original predecessor of every x that has one. Print forward then backward, ending each traversal with FIN.",
      "Lis n (0–50), n entiers dans une liste doublement chaînée puis x. Supprime le prédécesseur initial de chaque x qui en a un. Affiche la liste de la tête à la fin puis en sens inverse, en terminant chaque parcours par FIN.",
    ],
    [
      "Move forward and remove only the node behind the cursor. For consecutive matches the earlier x becomes the next victim. Never revisit a processed x after the links change.",
      "Avance et retire uniquement le maillon derrière le curseur. Si deux x se suivent, le premier sera retiré au tour suivant. Ne revisite pas un x traité après modification des liens.",
    ],
    [
      ["10|6|2|4|8|6|7|0|4|5|2|4", "6|4|8|6|7|4|5|2|FIN|2|5|4|7|6|8|4|6|FIN"],
      ["3|2|4|4|4", "4|FIN|4|FIN"],
      ["1|4|4", "4|FIN|4|FIN"],
      ["0|1", "FIN|FIN"],
    ],
    program(
      "Predecessors",
      `${doubly}`,
      `${loadDouble}
TantQue p # Nil Faire
  Si (p^.val=x) ET (p^.prec # Nil) Alors
    q ← p^.prec
    Detacher(l,f,q)
  FinSi
  p ← p^.suiv
FinTQ
${both}`,
    ),
  ),
  fac(
    "inventory",
    6,
    3,
    "Listes · 5",
    ["Families in stock", "Stocks par famille"],
    [
      "Read n (1–50). Each item supplies an integer family code, unique integer item code, name, real price and integer quantity. Build linked families containing linked items, creating a family on its first appearance. Read a family code and print its recursive total quantity (0 if missing). Then print the code of the least stocked family (lowest code on ties) and its quantity.",
      "Lis n (1–50). Chaque article donne le code entier de famille, le code entier unique d’article, le nom, le prix réel et la quantité entière. Crée une liste de familles contenant des listes d’articles en ajoutant les familles à leur première apparition. Lis un code de famille et affiche sa quantité totale récursive (0 si absente). Affiche ensuite le code de la famille de stock minimal (plus petit code en cas d’égalité) puis sa quantité.",
    ],
    [
      "Find the family by code before inserting. Each family owns a separate chain, so stock is the current quantity plus the stock of the remaining articles. Compare totals rather than the number of nodes.",
      "Cherche la famille par code avant l’insertion. Chaque famille possède sa chaîne, donc le stock vaut la quantité courante plus le stock des articles suivants. Compare les totaux de quantités même si les listes ont des longueurs différentes.",
    ],
    [
      ["3|1|11|A|2.5|100|2|12|B|3|150|1|13|C|1|420|1", "520|2|150"],
      ["1|7|8|X|4|2|9", "0|7|2"],
      ["2|1|3|A|8|4|2|5|B|6|4|2", "4|1|4"],
    ],
    program(
      "Inventory",
      `Types
  Article = Structure
    code,qte : Entier
    nom : Chaine
    prix : Réel
    suiv : ^Article
  Fin Structure
  Famille = Structure
    code : Entier
    articles : ^Article
    suiv : ^Famille
  Fin Structure
Var
  l,p,best : ^Famille
  n,i,k : Entier
Fonction Localiser(f : Entier) : ^Famille
Var q : ^Famille
Début
  q ← l
  TantQue (q # Nil) ET (q^.code # f) Faire
    q ← q^.suiv
  FinTQ
  Retourner q
Fin
Procédure Ajouter(f : Entier)
Var
  q : ^Famille
  a : ^Article
Début
  q ← Localiser(f)
  Si q=Nil Alors
    Allouer(q)
    q^.code ← f
    q^.articles ← Nil
    q^.suiv ← l
    l ← q
  FinSi
  Allouer(a)
  Lire(a^.code)
  Lire(a^.nom)
  Lire(a^.prix)
  Lire(a^.qte)
  a^.suiv ← q^.articles
  q^.articles ← a
Fin
Fonction Stock(a : ^Article) : Entier
Début
  Si a=Nil Alors
    Retourner 0
  FinSi
  Retourner a^.qte+Stock(a^.suiv)
Fin
Fonction MinimumStock(q : ^Famille) : ^Famille
Var
  chef : ^Famille
  m,s : Entier
Début
  chef ← q
  m ← Stock(q^.articles)
  TantQue q # Nil Faire
    s ← Stock(q^.articles)
    Si (s<m) OU ((s=m) ET (q^.code<chef^.code)) Alors
      chef ← q
      m ← s
    FinSi
    q ← q^.suiv
  FinTQ
  Retourner chef
Fin`,
      `Lire(n)
l ← Nil
Pour i De 1 à n Faire
  Lire(k)
  Ajouter(k)
FinPour
Lire(k)
p ← Localiser(k)
Si p=Nil Alors
  Écrire(0)
Sinon
  Écrire(Stock(p^.articles))
FinSi
best ← MinimumStock(l)
Écrire(best^.code)
Écrire(Stock(best^.articles))`,
    ),
  ),
  fac(
    "promotion",
    6,
    3,
    "Listes · 6",
    ["Next year’s class", "Classe de l’année prochaine"],
    [
      "Read n students (1–30). Each gives integer ID, name, subject count (1–10), then label, grade and positive coefficient per subject. Use linked lists. Print each weighted average in input order, then the mean of those averages, all scaled by 100 and rounded with Arrondi. Delete students at or below the unrounded class mean. Print remaining IDs in input order then FIN.",
      "Lis n étudiants (1–30). Chacun donne matricule entier, nom, nombre de matières (1–10) puis libellé, note et coefficient positif par matière. Utilise des listes chaînées. Affiche chaque moyenne pondérée dans l’ordre puis la moyenne des moyennes, toutes multipliées par 100 et arrondies avec Arrondi. Supprime les étudiants dont la moyenne ne dépasse pas la moyenne de classe non arrondie. Affiche les matricules restants dans l’ordre puis FIN.",
    ],
    [
      "Each student can have a different number of subjects. A nested list grows as needed. Compute all averages before filtering so deletions never change the threshold. Release each removed student’s subjects first.",
      "Chaque étudiant peut avoir un nombre différent de matières. Une liste imbriquée grandit selon les besoins. Calcule toutes les moyennes avant de filtrer pour conserver le seuil initial. Libère d’abord les matières de chaque étudiant supprimé.",
    ],
    [
      [
        "2|7|Ali|2|Math|10|1|Algo|14|3|9|Rim|1|Algo|11|2",
        "1300|1100|1200|7|FIN",
      ],
      ["1|3|Sami|1|Info|12|1", "1200|1200|FIN"],
      ["3|1|A|1|M|5|1|2|B|1|M|10|1|3|C|1|M|15|1", "500|1000|1500|1000|3|FIN"],
    ],
    program(
      "Promotion",
      `Types
  Matiere = Structure
    lib : Chaine
    note,coef : Réel
    suiv : ^Matiere
  Fin Structure
  Etudiant = Structure
    id : Entier
    nom : Chaine
    cours : ^Matiere
    moy : Réel
    suiv : ^Etudiant
  Fin Structure
Var
  l,p : ^Etudiant
  n : Entier
  seuil : Réel
Procédure Creer(Var q : ^Etudiant, reste : Entier)
Var
  a : ^Matiere
  j,m : Entier
Début
  Si reste=0 Alors
    q ← Nil
    Retourner
  FinSi
  Allouer(q)
  Lire(q^.id)
  Lire(q^.nom)
  Lire(m)
  q^.cours ← Nil
  Pour j De 1 à m Faire
    Allouer(a)
    Lire(a^.lib)
    Lire(a^.note,a^.coef)
    a^.suiv ← q^.cours
    q^.cours ← a
  FinPour
  Creer(q^.suiv,reste-1)
Fin
Fonction Moyenne(a : ^Matiere) : Réel
Var s,c : Réel
Début
  s ← 0
  c ← 0
  TantQue a # Nil Faire
    s ← s+a^.note*a^.coef
    c ← c+a^.coef
    a ← a^.suiv
  FinTQ
  Retourner s/c
Fin
Procédure Filtrer(Var q : ^Etudiant)
Var
  r : ^Etudiant
  a : ^Matiere
Début
  Si q=Nil Alors
    Retourner
  FinSi
  Si q^.moy<=seuil Alors
    r ← q
    q ← r^.suiv
    TantQue r^.cours # Nil Faire
      a ← r^.cours
      r^.cours ← a^.suiv
      Libérer(a)
    FinTQ
    Libérer(r)
    Filtrer(q)
  Sinon
    Filtrer(q^.suiv)
  FinSi
Fin`,
      `Lire(n)
Creer(l,n)
seuil ← 0
p ← l
TantQue p # Nil Faire
  p^.moy ← Moyenne(p^.cours)
  Écrire(Arrondi(p^.moy*100))
  seuil ← seuil+p^.moy
  p ← p^.suiv
FinTQ
seuil ← seuil/n
Écrire(Arrondi(seuil*100))
Filtrer(l)
p ← l
TantQue p # Nil Faire
  Écrire(p^.id)
  p ← p^.suiv
FinTQ
Écrire("FIN")`,
    ),
  ),
];
