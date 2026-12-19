import { fac, program } from "./model.js";
export const recursion = [
  fac(
    "ackermann",
    5,
    3,
    "TD4 · 1",
    ["Nested Ackermann calls", "Appels imbriqués d’Ackermann"],
    [
      "Read m and n (0–3). Compute A recursively. If m=0 return n+1. Otherwise if n=0 return A(m−1,1). In every other case return A(m−1,A(m,n−1)). Print A(m,n).",
      "Lis m et n (0–3). Calcule A récursivement. Si m=0 renvoie n+1. Sinon si n=0 renvoie A(m−1,1). Dans les autres cas renvoie A(m−1,A(m,n−1)). Affiche A(m,n).",
    ],
    [
      "Check m first so A(0,0) is 1. The inner call reduces n. After it finishes, the outer call reduces m. The small limits keep this rapidly growing recursion manageable.",
      "Teste m en premier pour obtenir A(0,0)=1. L’appel intérieur diminue n. Après son retour, l’appel extérieur diminue m. Les petites bornes limitent la croissance rapide du calcul.",
    ],
    [
      ["2|2", "7"],
      ["0|0", "1"],
      ["1|0", "2"],
      ["3|2", "29"],
    ],
    program(
      "Ackermann",
      `Var m,n : Entier
Fonction Ak(x,y : Entier) : Entier
Début
  Si x=0 Alors
    Retourner y+1
  FinSi
  Si y=0 Alors
    Retourner Ak(x-1,1)
  FinSi
  Retourner Ak(x-1,Ak(x,y-1))
Fin`,
      `Lire(m,n)
Écrire(Ak(m,n))`,
    ),
  ),
  fac(
    "powerPair",
    5,
    2,
    "TD4 · 2",
    ["Two recursive powers", "Deux puissances récursives"],
    [
      "Read integer x and exponent n (0–50). Print x raised to n twice using two recursive functions. First reduce by one, then halve the exponent. Use 1 for exponent zero.",
      "Lis un entier x et un exposant n (0–50). Affiche deux fois x puissance n avec deux fonctions récursives. Diminue d’abord de un puis, dans la seconde, divise l’exposant par deux. Pour zéro renvoie 1.",
    ],
    [
      "Save the half power once and square it. An odd exponent leaves one extra factor x. This brings the recursion depth down from linear to logarithmic.",
      "Mémorise une seule fois la puissance de moitié puis élève-la au carré. Un exposant impair laisse un facteur x supplémentaire. La profondeur passe de linéaire à logarithmique.",
    ],
    [
      ["2|10", "1024|1024"],
      ["-3|3", "-27|-27"],
      ["0|0", "1|1"],
      ["5|1", "5|5"],
    ],
    program(
      "PowerPair",
      `Var x,n : Entier
Fonction Simple(a,k : Entier) : Entier
Début
  Si k=0 Alors
    Retourner 1
  FinSi
  Retourner a*Simple(a,k-1)
Fin
Fonction Rapide(a,k : Entier) : Entier
Var p : Entier
Début
  Si k=0 Alors
    Retourner 1
  FinSi
  p ← Rapide(a,k DIV 2)
  Si k MOD 2=1 Alors
    Retourner a*p*p
  FinSi
  Retourner p*p
Fin`,
      `Lire(x,n)
Écrire(Simple(x,n))
Écrire(Rapide(x,n))`,
    ),
  ),
  fac(
    "fibZero",
    5,
    1,
    "TD4 · 3",
    ["Fibonacci from zero", "Fibonacci à partir de zéro"],
    [
      "Read n from 0 to 16. Print U(n) recursively with U(0)=0, U(1)=1 and U(n)=U(n−1)+U(n−2) for n≥2.",
      "Lis n de 0 à 16. Affiche U(n) récursivement avec U(0)=0, U(1)=1 et U(n)=U(n−1)+U(n−2) pour n≥2.",
    ],
    [
      "For either base case the answer equals the index. Every other call waits for the two preceding terms. This worksheet starts with 0 and 1, so U(4) is 3.",
      "Dans les deux cas de base la réponse est l’indice. Les autres appels attendent les deux termes précédents. Cette variante démarre à 0 et 1, donc U(4) vaut 3.",
    ],
    [
      ["7", "13"],
      ["0", "0"],
      ["1", "1"],
      ["4", "3"],
    ],
    program(
      "FibZero",
      `Var n : Entier
Fonction Fib(k : Entier) : Entier
Début
  Si k<=1 Alors
    Retourner k
  FinSi
  Retourner Fib(k-1)+Fib(k-2)
Fin`,
      `Lire(n)
Écrire(Fib(n))`,
    ),
  ),
  fac(
    "mirrors",
    5,
    2,
    "TD4 · 4",
    ["Two palindrome rules", "Deux règles de palindrome"],
    [
      "Read one nonempty line of at most 100 characters. Recursively test whether it reads the same in reverse, first exactly, then ignoring spaces. Print Vrai or Faux for each. Keep case.",
      "Lis une ligne non vide de 100 caractères au plus. Teste récursivement si elle se lit dans les deux sens, d’abord telle quelle puis en ignorant les espaces. Affiche Vrai ou Faux pour chaque test. Respecte la casse.",
    ],
    [
      "Move two indices inward. In the second mode skip a space on either side before comparing. Meeting or crossing means every necessary pair matched.",
      "Rapproche deux indices. Dans le second mode saute les espaces de chaque côté avant la comparaison. Si les indices se rejoignent ou se croisent, toutes les paires nécessaires correspondent.",
    ],
    [
      ["LA MARIEE IRA MAL", "Faux|Vrai"],
      ["RADAR", "Vrai|Vrai"],
      ["ABCA", "Faux|Faux"],
      ["A", "Vrai|Vrai"],
    ],
    program(
      "Mirrors",
      `Var s : Chaine
Fonction Pal(g,d : Entier, ignorer : Booléen) : Booléen
Début
  Si g>=d Alors
    Retourner Vrai
  FinSi
  Si ignorer ET (s[g]=" ") Alors
    Retourner Pal(g+1,d,ignorer)
  FinSi
  Si ignorer ET (s[d]=" ") Alors
    Retourner Pal(g,d-1,ignorer)
  FinSi
  Retourner (s[g]=s[d]) ET Pal(g+1,d-1,ignorer)
Fin`,
      `Lire(s)
Écrire(Pal(1,Long(s),Faux))
Écrire(Pal(1,Long(s),Vrai))`,
    ),
  ),
  fac(
    "reverse",
    5,
    2,
    "TD4 · 5",
    ["Reverse in place", "Inverser sur place"],
    [
      "Read n (1–100) and n integers. Use a recursive procedure to reverse the array in place, then print its elements.",
      "Lis n (1–100) et n entiers. Inverse le tableau sur place par une procédure récursive puis affiche ses éléments.",
    ],
    [
      "Exchange the endpoints and recurse only on the inside. At most one value remains when the indices meet or cross. Pass the array by reference.",
      "Échange les extrémités et rappelle la procédure sur l’intérieur. Il reste au plus une valeur lorsque les indices se rejoignent ou se croisent. Passe le tableau par adresse.",
    ],
    [
      ["4|5|8|3|1", "1|3|8|5"],
      ["3|2|3|4", "4|3|2"],
      ["1|6", "6"],
    ],
    program(
      "Reverse",
      `Types Tab = Tableau[1..100] de Entier
Var
  t : Tab
  i,n : Entier
Procédure Inverser(Var a : Tab, g,d : Entier)
Var tmp : Entier
Début
  Si g<d Alors
    tmp ← a[g]
    a[g] ← a[d]
    a[d] ← tmp
    Inverser(a,g+1,d-1)
  FinSi
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Inverser(t,1,n)
Pour i De 1 à n Faire
  Écrire(t[i])
FinPour`,
    ),
  ),
  fac(
    "sumReal",
    5,
    1,
    "TD4 · 6",
    ["Recursive total", "Somme récursive"],
    [
      "Read n (1–100) and n real numbers with at most two decimal places. Recursively sum the array. Print the sum multiplied by 100 and rounded with Arrondi.",
      "Lis n (1–100) et n réels à deux décimales au plus. Calcule récursivement la somme du tableau. Affiche la somme multipliée par 100 et arrondie avec Arrondi.",
    ],
    [
      "The empty prefix contributes zero. Add the last element to the sum of the smaller prefix. Scale only the final result to avoid intermediate rounding.",
      "Le préfixe vide vaut zéro. Ajoute le dernier élément à la somme du préfixe plus court. Multiplie uniquement le résultat final pour éviter les arrondis intermédiaires.",
    ],
    [
      ["3|1.2|3|-0.1", "410"],
      ["1|-3.25", "-325"],
      ["2|0.1|0.2", "30"],
    ],
    program(
      "SumReal",
      `Types Tab = Tableau[1..100] de Réel
Var
  t : Tab
  i,n : Entier
Fonction Somme(k : Entier) : Réel
Début
  Si k=0 Alors
    Retourner 0
  FinSi
  Retourner t[k]+Somme(k-1)
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Écrire(Arrondi(100*Somme(n)))`,
    ),
  ),
  fac(
    "recursiveCount",
    5,
    1,
    "TD4 · 7",
    ["One match per call", "Un test par appel"],
    [
      "Read n (1–100), n integers and a target x. Print its occurrence count using a recursive function.",
      "Lis n (1–100), n entiers puis une cible x. Affiche le nombre d’occurrences avec une fonction récursive.",
    ],
    [
      "Remove the last cell conceptually. Add one to the smaller count only when this cell matches. The empty prefix has no matches.",
      "Isole la dernière case. Ajoute un au résultat du préfixe uniquement si cette case correspond. Le préfixe vide ne contient aucune occurrence.",
    ],
    [
      ["5|1|2|2|3|2|2", "3"],
      ["1|0|0", "1"],
      ["2|4|5|3", "0"],
    ],
    program(
      "RecursiveCount",
      `Types Tab = Tableau[1..100] de Entier
Var
  t : Tab
  i,n,x : Entier
Fonction Compte(k : Entier) : Entier
Début
  Si k=0 Alors
    Retourner 0
  FinSi
  Si t[k]=x Alors
    Retourner 1+Compte(k-1)
  FinSi
  Retourner Compte(k-1)
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(t[i])
FinPour
Lire(x)
Écrire(Compte(n))`,
    ),
  ),
  fac(
    "sequences",
    5,
    3,
    "TD4 · 8",
    ["Three sequence tests", "Trois tests de suites"],
    [
      "Read n, n integers of A, m and m integers of B (sizes 1–50). Write three recursive tests. Print whether A has only distinct nonnegative entries, whether A is nondecreasing and whether B appears in A in order with gaps allowed. Print Vrai or Faux independently for each.",
      "Lis n, les n entiers de A, m puis les m entiers de B (tailles 1–50). Écris trois tests récursifs. Affiche si A contient uniquement des entiers distincts positifs ou nuls, si A est croissante au sens large et si B est extraite de A dans l’ordre avec écarts possibles. Affiche Vrai ou Faux indépendamment pour chaque test.",
    ],
    [
      "Validate the last element against its prefix. For order compare neighbours. For extraction consume one A value per call and advance in B only on a match. Check exhaustion of B first so simultaneous endings succeed.",
      "Compare le dernier élément au préfixe pour la validité et à son voisin pour l’ordre. Pour l’extraction consomme une valeur de A à chaque appel et avance dans B seulement en cas d’égalité. Teste la fin de B en premier pour accepter une fin simultanée.",
    ],
    [
      ["6|1|2|5|3|9|7|4|1|2|3|7", "Vrai|Faux|Vrai"],
      ["3|1|1|2|2|2|1", "Faux|Vrai|Faux"],
      ["2|-1|0|1|0", "Faux|Vrai|Vrai"],
      ["1|2|1|2", "Vrai|Vrai|Vrai"],
    ],
    program(
      "Sequences",
      `Var
  a,b : Tableau[1..50] de Entier
  i,n,m : Entier
Fonction Valide(k : Entier) : Booléen
Var j : Entier
Début
  Si k=0 Alors
    Retourner Vrai
  FinSi
  Pour j De 1 à k-1 Faire
    Si a[j]=a[k] Alors
      Retourner Faux
    FinSi
  FinPour
  Retourner (a[k]>=0) ET Valide(k-1)
Fin
Fonction Croissante(k : Entier) : Booléen
Début
  Retourner (k<=1) OU ((a[k-1]<=a[k]) ET Croissante(k-1))
Fin
Fonction Extraite(g,d : Entier) : Booléen
Début
  Si d>m Alors
    Retourner Vrai
  FinSi
  Si g>n Alors
    Retourner Faux
  FinSi
  Si a[g]=b[d] Alors
    Retourner Extraite(g+1,d+1)
  FinSi
  Retourner Extraite(g+1,d)
Fin`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(a[i])
FinPour
Lire(m)
Pour i De 1 à m Faire
  Lire(b[i])
FinPour
Écrire(Valide(n))
Écrire(Croissante(n))
Écrire(Extraite(1,1))`,
    ),
  ),
];
