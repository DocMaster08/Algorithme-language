import { fac, program } from "./model.js";
export const first = [
  fac(
    "rotate",
    1,
    1,
    "TD1 · 1",
    ["Three-way rotation", "Permutation circulaire"],
    [
      "Read three integers x, y, z. Rotate their values so x receives y, y receives z and z receives the original x. Print x, y and z in order.",
      "Lis trois entiers x, y, z. Permute leurs valeurs pour que x reçoive y, y reçoive z et z reçoive l’ancien x. Affiche x, y et z dans cet ordre.",
    ],
    [
      "Save x before replacing it. Once y has moved into x, y can safely receive z. The saved value closes the cycle.",
      "Sauvegarde x avant de le remplacer. Une fois y copié dans x, y peut recevoir z. La sauvegarde termine le cycle.",
    ],
    [
      ["3|-1|7", "-1|7|3"],
      ["0|0|8", "0|8|0"],
      ["-8|6|-4", "6|-4|-8"],
    ],
    program(
      "Rotate",
      `Var x,y,z,tmp : Entier`,
      `Lire(x,y,z)
tmp ← x
x ← y
y ← z
z ← tmp
Écrire(x)
Écrire(y)
Écrire(z)`,
    ),
  ),
  fac(
    "rental",
    1,
    2,
    "TD1 · 2",
    ["Choose a rental plan", "Choisir une location"],
    [
      "Read whole kilometres (≥0) then days (≥1). The first 100 km cost 700 millimes each, the next 900 cost 400 each and the rest 200 each. The flat plan costs 100000 per day. Add 300 per day for insurance to both, then 18% VAT. Print both totals in millimes (distance first), then KM, JOUR or EGAL for the cheaper plan or a tie.",
      "Lis les kilomètres entiers (≥0) puis les jours (≥1). Chaque km coûte 700 millimes pour les 100 premiers, 400 pour les 900 suivants et 200 au-delà. Le forfait coûte 100000 par jour. Ajoute aux deux tarifs 300 par jour d’assurance puis 18 % de TVA. Affiche les deux totaux en millimes (distance en premier) puis KM, JOUR ou EGAL selon le tarif le moins cher ou l’égalité.",
    ],
    [
      "Clamp each band separately so earlier kilometres keep their price. Work in millimes. Since each amount is divisible by 100, multiplying by 118 then dividing by 100 keeps the result exact.",
      "Borne chaque tranche pour conserver le tarif des kilomètres précédents. Travaille en millimes. Les montants étant multiples de 100, la multiplication par 118 puis la division entière par 100 donnent un résultat exact.",
    ],
    [
      ["750|4", "390816|473416|KM"],
      ["1300|4", "579616|473416|JOUR"],
      ["175|1", "118354|118354|EGAL"],
      ["100|1", "82954|118354|KM"],
      ["1000|5", "509170|591770|KM"],
    ],
    program(
      "Rental",
      `Var k,j,a,b : Entier`,
      `Lire(k,j)
a ← 700*Min(100,k) + 400*Max(0,Min(900,k-100)) + 200*Max(0,k-1000)
a ← (a+300*j)*118 DIV 100
b ← 100300*j*118 DIV 100
Écrire(a)
Écrire(b)
Si a < b Alors
  Écrire("KM")
Sinon Si a > b Alors
  Écrire("JOUR")
Sinon
  Écrire("EGAL")
FinSi`,
    ),
  ),
  fac(
    "longest",
    3,
    1,
    "TD1 · 3",
    ["Longest word", "Mot le plus long"],
    [
      "Read one line ending in #. Scan one character at a time. Space, period, comma and semicolon separate words. Print the longest word length, or 0 if there are no words.",
      "Lis une ligne terminée par # et parcours-la caractère par caractère. Espace, point, virgule et point-virgule séparent les mots. Affiche la longueur du plus long mot ou 0 si aucun mot.",
    ],
    [
      "Count consecutive letters between separators. Treat # as a final separator so the last word also competes for the maximum.",
      "Compte les caractères entre deux séparateurs. Traite # comme un dernier séparateur pour comparer aussi le dernier mot au maximum.",
    ],
    [
      ["un,deux;trois#", "5"],
      ["...#", "0"],
      ["bonjour  a.#", "7"],
    ],
    program(
      "Longest",
      `Var
  s : Chaine
  i,n,m : Entier`,
      `Lire(s)
n ← 0
m ← 0
Pour i De 1 à Long(s) Faire
  Si Position(s[i]," .,;#") > 0 Alors
    m ← Max(m,n)
    n ← 0
  Sinon
    n ← n+1
  FinSi
FinPour
Écrire(m)`,
    ),
  ),
  fac(
    "sentence",
    3,
    1,
    "TD1 · 4",
    ["Sentence census", "Bilan d’une phrase"],
    [
      "Read a sentence of Latin letters with single spaces and a final period. Print its length including spaces and the period, then word count, then vowel count (AEIOUY, either case). A period alone has zero words.",
      "Lis une phrase en lettres latines avec une espace entre les mots et un point final. Affiche sa longueur, espaces et point inclus, le nombre de mots puis le nombre de voyelles (AEIOUY, sans distinction de casse). Un point seul donne zéro mot.",
    ],
    [
      "A word starts at the first letter or after a space. Stop before the period and convert letters to uppercase for a single vowel test.",
      "Un mot commence à la première lettre ou après une espace. Arrête le parcours avant le point et passe en majuscules pour tester les voyelles une seule fois.",
    ],
    [
      ["Un kiwi.", "8|2|3"],
      ["Y.", "2|1|1"],
      [".", "1|0|0"],
    ],
    program(
      "Sentence",
      `Var
  s : Chaine
  i,m,v : Entier`,
      `Lire(s)
m ← 0
v ← 0
Pour i De 1 à Long(s)-1 Faire
  Si (i=1) OU (s[i-1]=" ") Alors
    m ← m+1
  FinSi
  Si Position(Majus(s[i]),"AEIOUY")>0 Alors
    v ← v+1
  FinSi
FinPour
Écrire(Long(s))
Écrire(m)
Écrire(v)`,
    ),
  ),
  fac(
    "hilbert",
    1,
    3,
    "TD2 · 1",
    ["Hilbert row extremes", "Extrêmes de Hilbert"],
    [
      "Read n (2–10) then n² real values of A, row by row. Construct H[i,j] = 1/(i+j−1) from index 1 and join A and H side by side. For each joined row print its maximum then minimum, each multiplied by 1000 and rounded with Arrondi.",
      "Lis n (2–10) puis les n² réels de A ligne par ligne. Construis H[i,j] = 1/(i+j−1) à partir de 1 puis juxtapose A et H. Pour chaque ligne obtenue affiche son maximum puis son minimum, chacun multiplié par 1000 et arrondi avec Arrondi.",
    ],
    [
      "Place H directly in columns n+1 to 2n. Start both extremes at the first entry of each row. Update them across all 2n columns and round only for output.",
      "Place H directement dans les colonnes n+1 à 2n. Initialise les deux extrêmes avec la première case de chaque ligne. Parcours les 2n colonnes et arrondis seulement à l’affichage.",
    ],
    [
      ["2|3|0|1|2", "3000|0|2000|333"],
      ["2|-2|0.5|0|0", "1000|-2000|500|0"],
      ["3|1|2|3|4|5|6|7|8|9", "3000|333|6000|250|9000|200"],
    ],
    program(
      "Hilbert",
      `Var
  b : Tableau[1..10,1..20] de Réel
  extremes : Tableau[1..10,1..2] de Réel
  n,i,j : Entier`,
      `Lire(n)
Pour i De 1 à n Faire
  Pour j De 1 à n Faire
    Lire(b[i,j])
    b[i,n+j] ← 1/(i+j-1)
  FinPour
  extremes[i,1] ← b[i,1]
  extremes[i,2] ← b[i,1]
  Pour j De 2 à 2*n Faire
    extremes[i,1] ← Max(extremes[i,1],b[i,j])
    extremes[i,2] ← Min(extremes[i,2],b[i,j])
  FinPour
  Écrire(Arrondi(1000*extremes[i,1]))
  Écrire(Arrondi(1000*extremes[i,2]))
FinPour`,
    ),
  ),
  fac(
    "subsequence",
    1,
    2,
    "TD2 · 2",
    ["In the same order", "Dans le même ordre"],
    [
      "Read n, n integers of A, then m and m integers of B (1 ≤ n ≤ m ≤ 100). Print Vrai if all of A occurs in B in order, allowing gaps. Otherwise print Faux.",
      "Lis n, les n entiers de A, puis m et les m entiers de B (1 ≤ n ≤ m ≤ 100). Affiche Vrai si A apparaît dans B dans le même ordre, avec des écarts possibles, sinon Faux.",
    ],
    [
      "Keep a cursor on the next required value. Consume each B value once. A match advances the cursor and cannot be reused for another occurrence.",
      "Garde un indice sur la prochaine valeur attendue. Lis chaque élément de B une fois. Une correspondance avance l’indice et ne peut servir deux fois.",
    ],
    [
      ["3|5|4|9|5|0|5|3|4|9", "Vrai"],
      ["2|2|2|3|1|2|3", "Faux"],
      ["2|2|1|2|1|2", "Faux"],
      ["1|4|1|4", "Vrai"],
    ],
    program(
      "Subsequence",
      `Var
  a : Tableau[1..100] de Entier
  i,j,n,m,x : Entier`,
      `Lire(n)
Pour i De 1 à n Faire
  Lire(a[i])
FinPour
Lire(m)
j ← 1
Pour i De 1 à m Faire
  Lire(x)
  Si (j<=n) ET (x=a[j]) Alors
    j ← j+1
  FinSi
FinPour
Écrire(j>n)`,
    ),
  ),
  fac(
    "consecutive",
    1,
    1,
    "TD2 · 3",
    ["A run of neighbours", "Entiers consécutifs"],
    [
      "Read n (1–100) and n integers into an array. Print Vrai if each value after the first is exactly one greater than its predecessor, otherwise Faux.",
      "Lis n (1–100) puis n entiers dans un tableau. Affiche Vrai si chaque valeur après la première vaut exactement la précédente plus un, sinon Faux.",
    ],
    [
      "Compare adjacent pairs starting at index 2. A single mismatch is enough to keep the answer false. A singleton has no failing pair.",
      "Compare les voisins dès l’indice 2. Un seul écart incorrect suffit à garder Faux. Avec une seule case, aucun couple ne peut échouer.",
    ],
    [
      ["4|12|13|14|15", "Vrai"],
      ["4|9|10|12|13", "Faux"],
      ["2|8|7", "Faux"],
      ["1|-1", "Vrai"],
    ],
    program(
      "Consecutive",
      `Var
  a : Tableau[1..100] de Entier
  n,i : Entier
  ok : Booléen`,
      `Lire(n)
ok ← Vrai
Pour i De 1 à n Faire
  Lire(a[i])
  Si (i>1) ET (a[i] # a[i-1]+1) Alors
    ok ← Faux
  FinSi
FinPour
Écrire(ok)`,
    ),
  ),
  fac(
    "mergeRuns",
    1,
    3,
    "TD2 · 4",
    ["Merge twice", "Deux fusions"],
    [
      "Read n, n integers, m, then m integers (sizes 1–100). If either array decreases anywhere print ERREUR only. Otherwise print the merged values in ascending order with repetitions, a line containing DISTINCT, then the merged values without duplicates.",
      "Lis n, n entiers, m puis m entiers (tailles 1–100). Si un tableau présente une baisse, affiche uniquement ERREUR. Sinon affiche la fusion croissante avec répétitions, une ligne DISTINCT puis la fusion sans doublons.",
    ],
    [
      "Check adjacent values before merging. Take the smaller available head at each step. Equal values become neighbours in the result, so keep only the first of each run in the second pass.",
      "Vérifie les voisins avant de fusionner. Prends à chaque étape la plus petite tête disponible. Les valeurs égales deviennent voisines, donc le second passage garde la première de chaque série.",
    ],
    [
      ["3|1|3|3|2|2|3", "1|2|3|3|3|DISTINCT|1|2|3"],
      ["2|2|1|1|3", "ERREUR"],
      ["1|2|2|5|1", "ERREUR"],
      ["1|8|2|1|2", "1|2|8|DISTINCT|1|2|8"],
    ],
    program(
      "MergeRuns",
      `Var
  a,b : Tableau[1..100] de Entier
  c,d : Tableau[1..200] de Entier
  n,m,i,j,k,l : Entier
  ok : Booléen`,
      `ok ← Vrai
Lire(n)
Pour i De 1 à n Faire
  Lire(a[i])
  Si (i>1) ET (a[i]<a[i-1]) Alors
    ok ← Faux
  FinSi
FinPour
Lire(m)
Pour j De 1 à m Faire
  Lire(b[j])
  Si (j>1) ET (b[j]<b[j-1]) Alors
    ok ← Faux
  FinSi
FinPour
Si NON ok Alors
  Écrire("ERREUR")
Sinon
  i ← 1
  j ← 1
  l ← 0
  Pour k De 1 à n+m Faire
    Si (j>m) OU ((i<=n) ET (a[i]<=b[j])) Alors
      c[k] ← a[i]
      i ← i+1
    Sinon
      c[k] ← b[j]
      j ← j+1
    FinSi
    Écrire(c[k])
    Si (k=1) OU (c[k] # c[k-1]) Alors
      l ← l+1
      d[l] ← c[k]
    FinSi
  FinPour
  Écrire("DISTINCT")
  Pour k De 1 à l Faire
    Écrire(d[k])
  FinPour
FinSi`,
    ),
  ),
  fac(
    "survey",
    1,
    2,
    "TD2 · 5",
    ["Two TV polls", "Sondage sur deux chaînes"],
    [
      "Read n (1–100) then two votes per person, TV1 followed by TV2. Codes 1, 2 and 3 mean favourable, unfavourable and undecided. For TV1 then TV2 print the three percentages in code order, rounded to integers with Arrondi.",
      "Lis n (1–100) puis deux votes par personne, TV1 puis TV2. Les codes 1, 2 et 3 désignent favorable, défavorable et sans opinion. Pour TV1 puis TV2 affiche les trois pourcentages dans l’ordre des codes, arrondis avec Arrondi.",
    ],
    [
      "Use a row for each channel and a column per code. Each row receives n votes, so divide every count by n, even though you read 2n votes.",
      "Utilise une ligne par chaîne et une colonne par code. Chaque ligne reçoit n votes. Divise donc chaque effectif par n malgré les 2n votes lus.",
    ],
    [
      ["2|1|2|3|2", "50|0|50|0|100|0"],
      ["1|2|3", "0|100|0|0|0|100"],
      ["3|1|2|1|2|2|1", "67|33|0|33|67|0"],
    ],
    program(
      "Survey",
      `Var
  c : Tableau[1..2,1..3] de Entier
  i,j,n,v : Entier`,
      `Lire(n)
Pour j De 1 à 2 Faire
  Pour i De 1 à 3 Faire
    c[j,i] ← 0
  FinPour
FinPour
Pour i De 1 à n Faire
  Pour j De 1 à 2 Faire
    Lire(v)
    c[j,v] ← c[j,v]+1
  FinPour
FinPour
Pour j De 1 à 2 Faire
  Pour i De 1 à 3 Faire
    Écrire(Arrondi(100*c[j,i]/n))
  FinPour
FinPour`,
    ),
  ),
  fac(
    "flocks",
    4,
    2,
    "TD2 · 6",
    ["Flock register", "Registre des troupeaux"],
    [
      "Read n (1–100). For each breeder read a CIN as text, then counts of ewes, rams and lambs (positive total). Print each total and lamb percentage. Finally print mean flock size, the first largest flock’s CIN and its size. Round percentages and mean to integers with Arrondi.",
      "Lis n (1–100). Pour chaque éleveur lis son CIN en texte puis les nombres de brebis, béliers et agneaux (total positif). Affiche chaque total et pourcentage d’agneaux. Termine par la taille moyenne, le CIN du premier plus grand troupeau et sa taille. Arrondis les pourcentages et la moyenne à l’entier avec Arrondi.",
    ],
    [
      "Keep one breeder record, the sum of sizes and the largest size seen. Replace the leader only on a strict increase so ties keep the earlier CIN.",
      "Garde une fiche, la somme des tailles et le maximum courant. Remplace le premier uniquement en cas de hausse stricte pour conserver le premier CIN en cas d’égalité.",
    ],
    [
      ["2|001|2|1|1|002|3|1|2", "4|25|6|33|5|002|6"],
      ["1|A|0|0|3", "3|100|3|A|3"],
      ["2|X|1|0|0|Y|0|1|0", "1|0|1|0|1|X|1"],
    ],
    program(
      "Flocks",
      `Types Eleveur = Structure
  cin : Chaine
  brebis,beliers,agneaux : Entier
Fin Structure
Var
  e : Eleveur
  n,i,total,s,m : Entier
  chef : Chaine`,
      `Lire(n)
s ← 0
m ← 0
Pour i De 1 à n Faire
  Lire(e.cin)
  Lire(e.brebis,e.beliers,e.agneaux)
  total ← e.brebis+e.beliers+e.agneaux
  s ← s+total
  Écrire(total)
  Écrire(Arrondi(100*e.agneaux/total))
  Si total>m Alors
    m ← total
    chef ← e.cin
  FinSi
FinPour
Écrire(Arrondi(s/n))
Écrire(chef)
Écrire(m)`,
    ),
  ),
];
