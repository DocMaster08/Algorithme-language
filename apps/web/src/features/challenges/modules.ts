import { fac, program } from "./model.js";
export const modules = [
  fac(
    "classify",
    3,
    2,
    "TD3 · 1",
    ["Four character classes", "Quatre familles de caractères"],
    [
      "Read a line ending in #. Write three predicates for ASCII letters, digits and separators (space, period, comma, semicolon). Exclude #. Print counts of letters, digits, separators and other symbols in that order.",
      "Lis une ligne terminée par #. Écris trois prédicats pour les lettres ASCII, les chiffres et les séparateurs (espace, point, virgule, point-virgule). Exclus #. Affiche les nombres de lettres, chiffres, séparateurs et autres symboles dans cet ordre.",
    ],
    [
      "Use a single chain of conditions for mutually exclusive counters. The final branch catches anything outside the three sets.",
      "Une chaîne de conditions fait avancer un seul compteur par caractère. La dernière branche regroupe tout ce qui reste.",
    ],
    [
      ["A2, b!#", "2|1|2|1"],
      ["#", "0|0|0|0"],
      ["12;z.#", "1|2|2|0"],
    ],
    program(
      "Classify",
      `Var
  s : Chaine
  a,b,c,d,i : Entier
Fonction Lettre(x : Caractère) : Booléen
Début
  Retourner ((x>="A") ET (x<="Z")) OU ((x>="a") ET (x<="z"))
Fin
Fonction Chiffre(x : Caractère) : Booléen
Début
  Retourner (x>="0") ET (x<="9")
Fin
Fonction Sep(x : Caractère) : Booléen
Début
  Retourner Position(x," .,;")>0
Fin`,
      `Lire(s)
a ← 0
b ← 0
c ← 0
d ← 0
Pour i De 1 à Long(s)-1 Faire
  Si Lettre(s[i]) Alors
    a ← a+1
  Sinon Si Chiffre(s[i]) Alors
    b ← b+1
  Sinon Si Sep(s[i]) Alors
    c ← c+1
  Sinon
    d ← d+1
  FinSi
FinPour
Écrire(a)
Écrire(b)
Écrire(c)
Écrire(d)`,
    ),
  ),
  fac(
    "positions",
    2,
    2,
    "TD3 · 2a",
    ["First and last", "Première et dernière positions"],
    [
      "Read n (1–100), n real numbers and a target x. Write a procedure returning the first and last 1-based positions of x through Var parameters. Print both positions. Use 0 for both if absent.",
      "Lis n (1–100), n réels puis une cible x. Écris une procédure qui fournit par Var les première et dernière positions de x à partir de 1. Affiche les deux positions. En cas d’absence, affiche deux zéros.",
    ],
    [
      "Start at 0. Set the first position once and replace the last on every match. On sorted data you may stop as soon as a value exceeds x.",
      "Pars de 0. Fixe la première position une seule fois et actualise la dernière à chaque succès. Sur un tableau trié, arrête-toi dès qu’une valeur dépasse x.",
    ],
    [
      ["4|3.5|2|3.5|4|3.5", "1|3"],
      ["1|2|3", "0|0"],
      ["3|4|4|1|1", "3|3"],
    ],
    program(
      "Positions",
      `Types Tab = Tableau[1..100] de Réel
Var
  t : Tab
  i,n,p,q : Entier
  x : Réel
Procédure Bornes(a : Tab, m : Entier, v : Réel, Var g,d : Entier)
Var j : Entier
Début
  g ← 0
  d ← 0
  Pour j De 1 à m Faire
    Si a[j]=v Alors
      Si g=0 Alors
        g ← j
      FinSi
      d ← j
    FinSi
  FinPour
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Lire(x)
Bornes(t,n,x,p,q)
Écrire(p)
Écrire(q)`,
    ),
  ),
  fac(
    "halves",
    2,
    2,
    "TD3 · 2b",
    ["Search by halves", "Recherche par moitiés"],
    [
      "Read n (1–100), n sorted real values then x. Write an iterative binary search procedure. Print the first matching position from 1, or 0. When duplicates occur, continue left after a match.",
      "Lis n (1–100), n réels triés puis x. Écris une procédure de recherche dichotomique itérative. Affiche le premier indice trouvé à partir de 1 ou 0. En cas de doublons, continue à gauche après un succès.",
    ],
    [
      "Keep the possible interval inclusive. If the middle is too small discard it and the left half. Otherwise save an equal position and shrink the right bound. Stop when the interval is empty.",
      "Garde les bornes inclusives. Si le milieu est trop petit, élimine-le avec la moitié gauche. Sinon mémorise une éventuelle égalité puis réduis la borne droite. Arrête quand l’intervalle est vide.",
    ],
    [
      ["5|1|3|3|3|8|3", "2"],
      ["2|1|2|2", "2"],
      ["3|1|3|5|4", "0"],
      ["1|-1|-1", "1"],
    ],
    program(
      "Halves",
      `Types Tab = Tableau[1..100] de Réel
Var
  t : Tab
  i,n,p : Entier
  x : Réel
Procédure Chercher(a : Tab, taille : Entier, v : Réel, Var pos : Entier)
Var g,d,m : Entier
Début
  g ← 1
  d ← taille
  pos ← 0
  TantQue g<=d Faire
    m ← (g+d) DIV 2
    Si a[m]<v Alors
      g ← m+1
    Sinon
      Si a[m]=v Alors
        pos ← m
      FinSi
      d ← m-1
    FinSi
  FinTQ
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Lire(x)
Chercher(t,n,x,p)
Écrire(p)`,
    ),
  ),
  fac(
    "locate",
    2,
    1,
    "TD3 · 3",
    ["Search with two outputs", "Recherche à deux résultats"],
    [
      "Read n (1–100), n integers, then x. Write SEARCH with two Var results. Print whether x exists (Vrai or Faux), then its first position starting at 1, or 0 if absent.",
      "Lis n (1–100), n entiers puis x. Écris SEARCH avec deux résultats Var. Affiche la présence de x (Vrai ou Faux) puis sa première position à partir de 1 ou 0 en cas d’absence.",
    ],
    [
      "Initialise both outputs for failure. On the first match assign both and return from the procedure before later duplicates can change the index.",
      "Initialise les sorties pour l’absence. Au premier succès, renseigne-les et quitte la procédure avant qu’un doublon ne change l’indice.",
    ],
    [
      ["4|7|2|2|4|2", "Vrai|2"],
      ["1|4|5", "Faux|0"],
      ["2|8|3|3", "Vrai|2"],
    ],
    program(
      "Locate",
      `Types Tab = Tableau[1..100] de Entier
Var
  t : Tab
  i,n,x : Entier
  p : Entier
  ok : Booléen
Procédure Search(v : Entier, a : Tab, m : Entier, Var trouve : Booléen, Var pos : Entier)
Var j : Entier
Début
  trouve ← Faux
  pos ← 0
  Pour j De 1 à m Faire
    Si a[j]=v Alors
      trouve ← Vrai
      pos ← j
      Retourner
    FinSi
  FinPour
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Lire(x)
Search(x,t,n,ok,p)
Écrire(ok)
Écrire(p)`,
    ),
  ),
  fac(
    "removeFirst",
    2,
    2,
    "TD3 · 4",
    ["Delete once", "Supprimer une fois"],
    [
      "Read n (1–100), n integers then x. Use a procedure to remove the first x in place. Print whether anything changed (Vrai or Faux), the new length and the remaining values in order.",
      "Lis n (1–100), n entiers puis x. Utilise une procédure pour retirer le premier x sur place. Affiche si le tableau a changé (Vrai ou Faux), la nouvelle taille puis les valeurs restantes dans l’ordre.",
    ],
    [
      "Use a second index for writes. Skip a matching value only while the flag is false. The write index never overtakes the read index.",
      "Utilise un deuxième indice pour écrire. Ignore une valeur égale seulement tant que le drapeau est faux. L’écriture ne dépasse jamais la lecture.",
    ],
    [
      ["4|1|2|2|3|2", "Vrai|3|1|2|3"],
      ["1|5|5", "Vrai|0"],
      ["2|4|5|6", "Faux|2|4|5"],
    ],
    program(
      "RemoveFirst",
      `Types Tab = Tableau[1..100] de Entier
Var
  t : Tab
  i,n,x : Entier
  trouve : Booléen
Procédure Premier(v : Entier, Var a : Tab, Var taille : Entier, Var ok : Booléen)
Var j,k : Entier
Début
  ok ← Faux
  k ← 0
  Pour j De 1 à taille Faire
    Si (a[j]=v) ET (NON ok) Alors
      ok ← Vrai
    Sinon
      k ← k+1
      a[k] ← a[j]
    FinSi
  FinPour
  taille ← k
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Lire(x)
Premier(x,t,n,trouve)
Écrire(trouve)
Écrire(n)
Pour i De 1 à n Faire
  Écrire(t[i])
FinPour`,
    ),
  ),
  fac(
    "removeAll",
    2,
    2,
    "TD3 · 5",
    ["Keep the survivors", "Conserver les autres valeurs"],
    [
      "Read n (1–100), n integers then x. Remove every x in place using a procedure. Print Vrai if anything changed, otherwise Faux, then the new length and surviving elements in order.",
      "Lis n (1–100), n entiers puis x. Supprime tous les x sur place avec une procédure. Affiche Vrai si le tableau a changé, sinon Faux, puis la nouvelle taille et les éléments conservés dans l’ordre.",
    ],
    [
      "Copy each nonmatching value to the next free position. Advancing the write cursor only on a copy handles consecutive deletions without skipping an item.",
      "Copie chaque élément différent vers la prochaine place libre. Avancer l’écriture uniquement lors d’une copie traite les suppressions consécutives sans saut.",
    ],
    [
      ["5|2|2|1|2|3|2", "Vrai|2|1|3"],
      ["2|4|4|4", "Vrai|0"],
      ["1|3|5", "Faux|1|3"],
    ],
    program(
      "RemoveAll",
      `Types Tab = Tableau[1..100] de Entier
Var
  t : Tab
  i,n,x : Entier
  trouve : Booléen
Procédure Tout(v : Entier, Var a : Tab, Var taille : Entier, Var ok : Booléen)
Var j,k : Entier
Début
  ok ← Faux
  k ← 0
  Pour j De 1 à taille Faire
    Si (a[j]=v) Alors
      ok ← Vrai
    Sinon
      k ← k+1
      a[k] ← a[j]
    FinSi
  FinPour
  taille ← k
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Lire(x)
Tout(x,t,n,trouve)
Écrire(trouve)
Écrire(n)
Pour i De 1 à n Faire
  Écrire(t[i])
FinPour`,
    ),
  ),
  fac(
    "joinArrays",
    2,
    1,
    "TD3 · 6",
    ["Join two arrays", "Juxtaposer deux tableaux"],
    [
      "Read n, n integers, m and m integers (sizes 1–100). Write a procedure that builds a third array by appending the second after the first. Print the new length then the values.",
      "Lis n, n entiers, m puis m entiers (tailles 1–100). Écris une procédure qui construit un troisième tableau en plaçant le second à la suite du premier. Affiche la nouvelle taille puis les valeurs.",
    ],
    [
      "The first block keeps its indices. Shift every index of the second by n, so its first element lands at n+1.",
      "Le premier bloc garde ses indices. Décale ceux du deuxième de n pour que sa première valeur arrive à n+1.",
    ],
    [
      ["2|3|1|2|1|4", "4|3|1|1|4"],
      ["1|-1|1|0", "2|-1|0"],
      ["1|9|2|5|2", "3|9|5|2"],
    ],
    program(
      "JoinArrays",
      `Types Tab = Tableau[1..200] de Entier
Var
  a,b,c : Tab
  i,n,m,k : Entier
Procédure Joindre(u,v : Tab, p,q : Entier, Var w : Tab, Var taille : Entier)
Var j : Entier
Début
  taille ← p+q
  Pour j De 1 à p Faire
    w[j] ← u[j]
  FinPour
  Pour j De 1 à q Faire
    w[p+j] ← v[j]
  FinPour
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(a[i])
FinPour
Lire(m)
Pour i De 1 à m Faire
  Lire(b[i])
FinPour
Joindre(a,b,n,m,c,k)
Écrire(k)
Pour i De 1 à k Faire
  Écrire(c[i])
FinPour`,
    ),
  ),
  fac(
    "occur",
    2,
    1,
    "TD3 · 7",
    ["Count matches", "Compter les occurrences"],
    [
      "Read n (1–100), n integers and x. Write a function Occur to count x in the array and print the result.",
      "Lis n (1–100), n entiers et x. Écris une fonction Occur pour compter les x dans le tableau puis affiche le résultat.",
    ],
    [
      "The result starts at zero and increases once per matching cell. In V2 assignment to the function name updates the result without leaving the loop.",
      "Le résultat part de zéro et augmente à chaque correspondance. En V2 affecter le nom de la fonction modifie le résultat sans quitter la boucle.",
    ],
    [
      ["4|2|3|2|2|2", "3"],
      ["1|3|2", "0"],
      ["2|-1|-1|-1", "2"],
    ],
    program(
      "Occur",
      `Types Tab = Tableau[1..100] de Entier
Var
  t : Tab
  i,n,x : Entier
Fonction Occur(v : Entier, a : Tab, m : Entier) : Entier
Var j : Entier
Début
  Occur ← 0
  Pour j De 1 à m Faire
    Si a[j]=v Alors
      Occur ← Occur+1
    FinSi
  FinPour
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Lire(x)
Écrire(Occur(x,t,n))`,
    ),
  ),
  fac(
    "anagram",
    3,
    2,
    "TD3 · 8",
    ["Same letters?", "Les mêmes lettres ?"],
    [
      "Read two nonempty uppercase words A–Z. Write a procedure returning Vrai if each letter occurs equally often in both words, otherwise Faux. Print its result.",
      "Lis deux mots non vides en majuscules A–Z. Écris une procédure qui fournit Vrai si chaque lettre apparaît autant de fois dans les deux mots, sinon Faux. Affiche le résultat.",
    ],
    [
      "Use one counter per letter. Add for the first word, subtract for the second. A nonzero counter exposes a missing or extra copy even when the lengths match.",
      "Utilise un compteur par lettre. Ajoute pour le premier mot, retranche pour le second. Un compteur non nul révèle un manque ou un excès même à longueur égale.",
    ],
    [
      ["MARIE|AIMER", "Vrai"],
      ["AIMERA|MARIEE", "Faux"],
      ["AAB|ABA", "Vrai"],
      ["A|AA", "Faux"],
    ],
    program(
      "Anagram",
      `Var
  a,b : Chaine
  ok : Booléen
Procédure Anagramme(u,v : Chaine, Var egal : Booléen)
Var
  c : Tableau[65..90] de Entier
  i,k : Entier
Début
  Pour i De 65 à 90 Faire
    c[i] ← 0
  FinPour
  Pour i De 1 à Long(u) Faire
    k ← Asc(u[i])
    c[k] ← c[k]+1
  FinPour
  Pour i De 1 à Long(v) Faire
    k ← Asc(v[i])
    c[k] ← c[k]-1
  FinPour
  egal ← Vrai
  Pour i De 65 à 90 Faire
    Si c[i] # 0 Alors
      egal ← Faux
    FinSi
  FinPour
Fin`,
      `Lire(a,b)
Anagramme(a,b,ok)
Écrire(ok)`,
    ),
  ),
  fac(
    "hotel",
    4,
    3,
    "TD3 · 9",
    ["Hotel census", "Recensement à l’hôtel"],
    [
      "Read n rooms (1–50) and a target nationality (1–30). Each room gives its unique number, capacity (1–4) and guest count (0 to capacity). Each guest gives integer ID, name, nationality and age. Print the number of free rooms, guests of the target nationality, then each nonzero child count (age ≤12) as code then count in ascending code order. Print FIN then the most common guest nationality (lowest on ties, 0 if empty). Use functions for free rooms, the target count and the winning code. Build the child report in one pass and display it with a procedure.",
      "Lis n chambres (1–50) et une nationalité cible (1–30). Chaque chambre donne numéro unique, capacité (1–4) et effectif (0 à capacité). Chaque client donne identifiant entier, nom, nationalité et âge. Affiche le nombre de chambres libres, l’effectif de la nationalité cible puis chaque effectif non nul d’enfants (âge ≤12) sous forme code puis effectif par code croissant. Affiche FIN puis la nationalité majoritaire parmi tous les clients (plus petit code si égalité, 0 si vide). Utilise des fonctions pour les chambres libres, la cible et le code majoritaire, et une procédure pour les enfants. Calcule les effectifs des enfants en un seul parcours.",
    ],
    [
      "Nest a guest array in each room. A zero count marks a free room. During input update two histograms, one for everyone and one for children. Print the child counts, then scan the 30 totals. Replace the winner only for a strictly larger total to keep the smallest code on ties.",
      "Place un tableau de clients dans chaque chambre. Un effectif nul indique une chambre libre. À la lecture, actualise deux tableaux de fréquences pour les clients et les enfants. Affiche les effectifs des enfants puis parcours les 30 totaux. Remplace le gagnant seulement pour un total strictement supérieur afin de garder le plus petit code en cas d’égalité.",
    ],
    [
      [
        "2|2|101|1|0|102|3|3|1|Ali|2|12|2|Eva|1|10|3|Sam|2|30",
        "1|2|1|1|2|1|FIN|2",
      ],
      ["1|2|101|1|0", "1|0|FIN|0"],
      ["1|1|5|2|2|10|A|3|19|11|B|1|13", "0|1|FIN|1"],
    ],
    program(
      "Hotel",
      `Types
  Client = Structure
    id,pays,age : Entier
    nom : Chaine
  Fin Structure
  Chambre = Structure
    num,capacite,nb : Entier
    libre : Booléen
    clients : Tableau[1..4] de Client
  Fin Structure
  Sejour = Tableau[1..50] de Chambre
  Effectifs = Tableau[0..30] de Entier
Var
  h : Sejour
  total,enfants : Effectifs
  i,j,n,cible,k : Entier
Fonction Libres(t : Sejour ; taille : Entier) : Entier
Var
  r,nb : Entier
Début
  nb ← 0
  Pour r De 1 à taille Faire
    Si t[r].libre Alors
      nb ← nb+1
    FinSi
  FinPour
  Retourner nb
Fin
Fonction Residents(t : Effectifs ; code : Entier) : Entier
Début
  Retourner t[code]
Fin
Procédure Afficher(t : Effectifs)
Var
  code : Entier
Début
  Pour code De 1 à 30 Faire
    Si t[code]>0 Alors
      Écrire(code)
      Écrire(t[code])
    FinSi
  FinPour
Fin
Fonction Majorite(t : Effectifs) : Entier
Var
  code,chef : Entier
Début
  chef ← 0
  Pour code De 1 à 30 Faire
    Si t[code]>t[chef] Alors
      chef ← code
    FinSi
  FinPour
  Retourner chef
Fin`,
      `Lire(n,cible)
Pour k De 0 à 30 Faire
  total[k] ← 0
  enfants[k] ← 0
FinPour
Pour i De 1 à n Faire
  Lire(h[i].num,h[i].capacite,h[i].nb)
  h[i].libre ← h[i].nb=0
  Pour j De 1 à h[i].nb Faire
    Lire(h[i].clients[j].id)
    Lire(h[i].clients[j].nom)
    Lire(h[i].clients[j].pays,h[i].clients[j].age)
    k ← h[i].clients[j].pays
    total[k] ← total[k]+1
    Si h[i].clients[j].age<=12 Alors
      enfants[k] ← enfants[k]+1
    FinSi
  FinPour
FinPour
Écrire(Libres(h,n))
Écrire(Residents(total,cible))
Afficher(enfants)
Écrire("FIN")
Écrire(Majorite(total))`,
    ),
  ),
];
