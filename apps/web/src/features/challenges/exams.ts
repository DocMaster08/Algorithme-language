import { bank, program } from "./model.js";
const bac = bank("bac");
const archive = "https://app.box.com/s/csc6bdgfec0y2y1hieimcwvabt7e4xtx/file/";
const papers: Record<string, number> = {
  "2021 P": 922205943863,
  "2019 P": 922126554123,
  "2020 C": 922199495010,
  "2019 C": 922129177188,
  "2021 C": 922213126526,
};
export const exams = [
  bac(
    "transpose",
    1,
    1,
    "2021 C · 1",
    ["Turn the matrix", "Transposer la matrice"],
    [
      "Read row count n and column count m (1–10), then n × m integers row by row. Print the transpose row by row.",
      "Lis le nombre de lignes n et de colonnes m (1 à 10), puis n × m entiers ligne par ligne. Affiche la transposée ligne par ligne.",
    ],
    [
      "Each input column becomes a row. Keep the column fixed while moving down the rows. Swap the bounds as well as the loop order.",
      "Chaque colonne devient une ligne. Fixe la colonne et descends les lignes. Inverse les bornes des boucles en même temps que leur ordre.",
    ],
    [
      ["2|3|1|2|3|4|5|6", "1|4|2|5|3|6"],
      ["1|2|7|8", "7|8"],
      ["2|2|-3|1|2|5", "-3|2|1|5"],
    ],
    program(
      "Transpose",
      `Var
  a : Tableau de 10 lignes et 10 colonnes d’entiers
  n,m,i,j : Entier`,
      `Lire(n,m)
Pour i De 0 à n-1 Faire
  Pour j De 0 à m-1 Faire
    Lire(a[i,j])
  FinPour
FinPour
Pour j De 0 à m-1 Faire
  Pour i De 0 à n-1 Faire
    Écrire(a[i,j])
  FinPour
FinPour`,
    ),
  ),
  bac(
    "product",
    1,
    3,
    "2020 C · 4",
    ["Matrix product", "Produit matriciel"],
    [
      "Read n, m, p (2–50) then integer matrices A (n × m) and B (m × p) in row order. Print A × B in row order. Each output cell is the dot product of a row of A with a column of B.",
      "Lis n, m, p (2 à 50) puis les matrices entières A (n × m) et B (m × p) ligne par ligne. Affiche A × B dans le même ordre. Chaque case est le produit scalaire d’une ligne de A par une colonne de B.",
    ],
    [
      "For each pair i,j reset the sum. The shared index k walks along row i and down column j, giving m products for each result.",
      "Pour chaque couple i,j remets la somme à zéro. L’indice commun k parcourt la ligne i et la colonne j. Chaque résultat additionne donc m produits.",
    ],
    [
      ["2|2|2|1|2|3|4|5|6|7|8", "19|22|43|50"],
      ["2|3|2|1|2|3|4|5|6|1|0|0|1|1|1", "4|5|10|11"],
      ["2|2|3|1|0|0|1|-1|2|3|5|6|0", "-1|2|3|5|6|0"],
    ],
    program(
      "Product",
      `Var
  a,b : Tableau de 50 lignes et 50 colonnes d’entiers
  n,m,p,i,j,k,s : Entier`,
      `Lire(n,m,p)
Pour i De 0 à n-1 Faire
  Pour k De 0 à m-1 Faire
    Lire(a[i,k])
  FinPour
FinPour
Pour k De 0 à m-1 Faire
  Pour j De 0 à p-1 Faire
    Lire(b[k,j])
  FinPour
FinPour
Pour i De 0 à n-1 Faire
  Pour j De 0 à p-1 Faire
    s ← 0
    Pour k De 0 à m-1 Faire
      s ← s+a[i,k]*b[k,j]
    FinPour
    Écrire(s)
  FinPour
FinPour`,
    ),
  ),
  bac(
    "duel",
    2,
    2,
    "2020 C · 1",
    ["Duel at the file ends", "Duel aux extrémités du fichier"],
    [
      "Read n (1–100) then n integers into a binary file. Compare the ends of the active interval. Discard the smaller end, or the left one on a tie. Print the last surviving value. Use direct file access.",
      "Lis n (1 à 100) puis n entiers à stocker dans un fichier binaire. Compare les extrémités de la zone active. Élimine la plus petite valeur ou celle de gauche en cas d’égalité. Affiche la dernière valeur restante. Utilise l’accès direct.",
    ],
    [
      "Pointer positions the next read. Each comparison keeps at least one copy of the maximum inside the interval. Move one bound and read the final position even for a single item.",
      "Pointer place la prochaine lecture. Chaque comparaison conserve au moins un exemplaire du maximum dans l’intervalle. Déplace une seule borne puis lis la position finale, même pour un seul élément.",
    ],
    [
      ["7|5|11|3|7|18|13|8", "18"],
      ["1|-8", "-8"],
      ["4|-1|-2|-5|-1", "-1"],
    ],
    program(
      "Duel",
      `Var
  f : Fichier de Entier
  i,n,g,d,x,y : Entier`,
      `Lire(n)
Ouvrir("val.dat",f,"wb")
Pour i De 1 à n Faire
  Lire(x)
  Écrire(f,x)
FinPour
Fermer(f)
Ouvrir("val.dat",f,"rb")
g ← 0
d ← n-1
Tant que g<d Faire
  Pointer(f,g)
  Lire(f,x)
  Pointer(f,d)
  Lire(f,y)
  Si x>y Alors
    d ← d-1
  Sinon
    g ← g+1
  FinSi
Fin Tant que
Pointer(f,g)
Lire(f,x)
Fermer(f)
Écrire(x)`,
    ),
  ),
  bac(
    "calendar",
    3,
    2,
    "2021 C · 2",
    ["Order the appointments", "Trier les rendez-vous"],
    [
      "Read n (3–49) appointments in one year, each given as day number, month number and description. Print just the descriptions in chronological order. Keep equal dates in input order.",
      "Lis n (3 à 49) rendez-vous de la même année, chacun décrit par le jour, le mois et un libellé. Affiche uniquement les libellés par ordre chronologique. Garde l’ordre de saisie pour une même date.",
    ],
    [
      "Make a sortable key with 100 × month + day. Insertion sort shifts only later appointments to the right. Equal keys stay in their original order.",
      "Forme une clé avec 100 × mois + jour. Le tri par insertion décale seulement les rendez-vous plus tardifs vers la droite. Les clés égales gardent leur ordre initial.",
    ],
    [
      ["3|2|2|B|30|1|A|3|2|C", "A|B|C"],
      ["3|1|1|B|1|1|A|1|1|C", "B|A|C"],
      ["3|31|12|Z|5|4|Y|1|4|X", "X|Y|Z"],
    ],
    program(
      "Calendar",
      `Type
  Rdv = Enregistrement
    j,m : Entier
    libelle : Chaîne
  Fin Rdv
Var
  a : Tableau de 49 Rdv
  x : Rdv
  n,i,k : Entier`,
      `Lire(n)
Pour i De 0 à n-1 Faire
  Lire(x.j,x.m)
  Lire(x.libelle)
  k ← i
  Tant que k>0 Et 100*a[k-1].m+a[k-1].j>100*x.m+x.j Faire
    a[k] ← a[k-1]
    k ← k-1
  Fin Tant que
  a[k] ← x
FinPour
Pour i De 0 à n-1 Faire
  Écrire(a[i].libelle)
FinPour`,
    ),
  ),
  bac(
    "swapmax",
    4,
    1,
    "2019 P · 1",
    ["One recursive swap", "Un échange récursif"],
    [
      "Read two real numbers. Implement Quoi(a,b) recursively. Return a if a−b ≥ 0 and otherwise return Quoi(b,a). Print the result.",
      "Lis deux réels. Programme Quoi(a,b) récursivement. Renvoie a si a−b ≥ 0 et sinon Quoi(b,a). Affiche le résultat.",
    ],
    [
      "If a is smaller than b, swapping makes the very next call reach the base case. Equality stops immediately. This returns the maximum in at most two calls.",
      "Si a est inférieur à b, l’échange mène au cas de base dès l’appel suivant. L’égalité arrête aussi la récursion. On obtient le maximum en deux appels au plus.",
    ],
    [
      ["2|7", "7"],
      ["-2.5|-8", "-2.5"],
      ["4|4", "4"],
    ],
    program(
      "Swapmax",
      `Var
  x,y : Réel`,
      `Lire(x,y)
Écrire(Quoi(x,y))`,
    ) +
      `

Fonction Quoi(a,b : Réel) : Réel
Début
  Si a-b>=0 Alors
    Retourner a
  Sinon
    Retourner Quoi(b,a)
  FinSi
Fin`,
  ),
  bac(
    "hanoi",
    4,
    3,
    "2019 C · 3",
    ["Hanoi move log", "Journal des tours de Hanoï"],
    [
      "Move n disks (1–8) from A to B via C. Move only the top disk, never a larger one onto a smaller one. Save each move in Deplace.dat. Replay the shortest sequence from the file, printing source and destination together, e.g. AB.",
      "Déplace n disques (1 à 8) de A vers B via C. Déplace seulement le disque du haut, jamais un grand sur un petit. Enregistre chaque mouvement dans Deplace.dat. Relis cette suite minimale et affiche pour chaque déplacement le départ et l’arrivée accolés, par exemple AB.",
    ],
    [
      "Move the top n−1 to the spare peg. Record the direct move, then transfer the pile from the spare peg to the destination. Zero disks need no moves. Reopen the log to replay in order.",
      "Déplace les n−1 premiers disques sur la tour libre. Enregistre le déplacement direct puis transfère la pile vers la destination. Zéro disque ne demande aucun déplacement. Rouvre le journal pour le relire dans l’ordre.",
    ],
    [
      ["2", "AC|AB|CB"],
      ["1", "AB"],
      ["3", "AB|AC|BC|AB|CA|CB|AB"],
    ],
    program(
      "Hanoi",
      `Type
  Coup = Enregistrement
    dep,arr : Chaîne
  Fin Coup
  Journal = Fichier de Coup
Var
  f : Journal
  n : Entier
  v : Coup`,
      `Lire(n)
Ouvrir("Deplace.dat",f,"wb")
Hanoi(n,"A","B","C",f)
Fermer(f)
Ouvrir("Deplace.dat",f,"rb")
Tant que Non Fin_fichier(f) Faire
  Lire(f,v)
  Écrire(v.dep+v.arr)
Fin Tant que
Fermer(f)`,
    ) +
      `

Procédure Hanoi(k : Entier ; d,a,b : Chaîne ; @log : Journal)
Var
  x : Coup
Début
  Si k>0 Alors
    Hanoi(k-1,d,b,a,log)
    x.dep ← d
    x.arr ← a
    Écrire(log,x)
    Hanoi(k-1,b,a,d,log)
  FinSi
Fin`,
  ),
  bac(
    "alternating",
    5,
    2,
    "2020 C · 3",
    ["An alternating recurrence", "Une suite alternée"],
    [
      "Read an integer n (0–20). Write a function Suite that returns Uₙ given U₀ = 1 and Uₖ = (−2)ᵏ ÷ (2 × Uₖ₋₁) for k ≥ 1. Print Uₙ.",
      "Lis un entier n (0 à 20). Écris une fonction Suite qui renvoie Uₙ sachant que U₀ = 1 et Uₖ = (−2)ᵏ ÷ (2 × Uₖ₋₁) pour k ≥ 1. Affiche Uₙ.",
    ],
    [
      "Carry the current power and the previous term. Multiply the power by −2 before dividing by twice the previous term. For n = 0 the loop leaves the initial 1 unchanged.",
      "Conserve la puissance courante et le terme précédent. Multiplie la puissance par −2 avant de diviser par le double du terme précédent. Pour n = 0, la boucle conserve la valeur initiale 1.",
    ],
    [
      ["3", "2"],
      ["0", "1"],
      ["2", "-2"],
      ["6", "-8"],
    ],
    program(
      "Alternating",
      `Var
  n : Entier`,
      `Lire(n)
Écrire(Suite(n))`,
    ) +
      `

Fonction Suite(n : Entier) : Réel
Var
  k,p : Entier
  u : Réel
Début
  p ← 1
  u ← 1
  Pour k De 1 à n Faire
    p ← p*(-2)
    u ← p/(2*u)
  FinPour
  Retourner u
Fin`,
  ),
  bac(
    "octal",
    6,
    2,
    "2021 P · 3",
    ["Octal to binary", "De l’octal au binaire"],
    [
      "Read a string of 1–30 octal digits. Build a lookup table of three-bit strings for 0 through 7. Print the corresponding binary string, keeping all leading zeros.",
      "Lis une chaîne de 1 à 30 chiffres octaux. Construis une table des écritures sur trois bits de 0 à 7. Affiche la chaîne binaire correspondante en conservant tous les zéros initiaux.",
    ],
    [
      "For each digit, take three remainders modulo 2. Prepend each bit because division finds the rightmost bit first. Replace every input character with its three-bit entry.",
      "Pour chaque chiffre, calcule trois restes modulo 2. Place chaque bit en tête car la division trouve d’abord le bit de droite. Remplace ensuite chaque caractère par son groupe de trois bits.",
    ],
    [
      ["524", "101010100"],
      ["007", "000000111"],
      ["0", "000"],
      ["31", "011001"],
    ],
    program(
      "Octal",
      `Var
  a : Tableau de 8 chaînes
  s,r : Chaîne
  i,j,x : Entier`,
      `Lire(s)
Pour i De 0 à 7 Faire
  x ← i
  a[i] ← ""
  Pour j De 1 à 3 Faire
    a[i] ← Convch(x MOD 2)+a[i]
    x ← x DIV 2
  FinPour
FinPour
r ← ""
Pour i De 0 à Long(s)-1 Faire
  r ← r+a[Ord(s[i])-48]
FinPour
Écrire(r)`,
    ),
  ),
  bac(
    "squares",
    6,
    3,
    "2021 C · 3",
    ["Triangular squares", "Nombres triangulaires carrés"],
    [
      "Read k (1–5). Find the first k positive integers N that are both triangular and square. For each in increasing order print N, n and m such that N = n(n+1) ÷ 2 = m².",
      "Lis k (1 à 5). Trouve les k premiers entiers positifs N à la fois triangulaires et carrés. Pour chacun dans l’ordre croissant, affiche N, n puis m tels que N = n(n+1) ÷ 2 = m².",
    ],
    [
      "Generate triangular numbers by adding the next n. Keep m at the smallest integer with m² at least the running sum. Both sequences increase, so m never needs to go backwards. Print only exact matches.",
      "Génère les nombres triangulaires en ajoutant le prochain n. Avance m jusqu’au premier carré supérieur ou égal à la somme. Les deux suites sont croissantes, donc m ne recule jamais. Affiche seulement les égalités.",
    ],
    [
      ["2", "1|1|1|36|8|6"],
      ["1", "1|1|1"],
      ["4", "1|1|1|36|8|6|1225|49|35|41616|288|204"],
    ],
    program(
      "Squares",
      `Var
  k,n,m,s : Entier`,
      `Lire(k)
n ← 0
s ← 0
m ← 1
Tant que k>0 Faire
  n ← n+1
  s ← s+n
  Tant que m*m<s Faire
    m ← m+1
  Fin Tant que
  Si m*m=s Alors
    Écrire(s)
    Écrire(n)
    Écrire(m)
    k ← k-1
  FinSi
Fin Tant que`,
    ),
  ),
  bac(
    "surface",
    7,
    2,
    "2019 P · 2.1",
    ["Area under the reciprocal curve", "Aire sous la courbe inverse"],
    [
      "Read real a (1 < a ≤ 5), then integer n (1–1000). Approximate the area under f(x) = 1/x from 1 to a using n equal left rectangles. Print the nearest integer to one million times the area.",
      "Lis un réel a (1 < a ≤ 5) puis un entier n (1 à 1000). Approche l’aire sous f(x) = 1/x de 1 à a avec n rectangles à gauche de même largeur. Affiche l’arrondi entier de l’aire multipliée par un million.",
    ],
    [
      "Divide the interval into steps of width h. Rectangle i starts at 1 + i × h, so its area is h divided by that coordinate. Stop before a and round only the final sum.",
      "Découpe l’intervalle en pas de largeur h. Le rectangle i commence en 1 + i × h. Son aire vaut h divisé par cette abscisse. Arrête-toi avant a et arrondis seulement la somme finale.",
    ],
    [
      ["2|2", "833333"],
      ["3|1", "2000000"],
      ["4|3", "1833333"],
      ["2|4", "759524"],
    ],
    program(
      "Surface",
      `Var
  a,h,s : Réel
  i,n : Entier`,
      `Lire(a)
Lire(n)
h ← (a-1)/n
s ← 0
Pour i De 0 à n-1 Faire
  s ← s+h/(1+i*h)
FinPour
Écrire(Arrondi(1000000*s))`,
    ),
  ),

  bac(
    "fractions",
    2,
    2,
    "2019 P · 3",
    ["Reduce a fraction file", "Simplifier un fichier de fractions"],
    [
      "Read n (1–50) pairs of positive integers, numerator then denominator. Store each pair as a record in Fraction.dat. Write each reduced pair to Irreduct.dat, then read it back and print the pairs in order.",
      "Lis n (1 à 50) couples d’entiers positifs, numérateur puis dénominateur. Stocke les fiches dans Fraction.dat. Écris chaque fraction simplifiée dans Irreduct.dat puis relis et affiche les couples dans l’ordre.",
    ],
    [
      "Run Euclid’s algorithm on copies of both fields. The last nonzero divisor divides both original fields exactly. Divide them by it before writing the record to preserve the fraction’s value.",
      "Applique l’algorithme d’Euclide sur des copies des deux champs. Le dernier diviseur non nul divise les deux valeurs d’origine. Divise-les par ce PGCD avant l’écriture pour conserver la valeur de la fraction.",
    ],
    [
      ["2|12|8|5|7", "3|2|5|7"],
      ["1|9|9", "1|1"],
      ["2|3|15|10|5", "1|5|2|1"],
    ],
    program(
      "Fractions",
      `Type
  Fraction = Enregistrement
    num,denom : Entier
  Fin Fraction
Var
  f,g : Fichier de Fraction
  v : Fraction
  i,n,a,b,r : Entier`,
      `Lire(n)
Ouvrir("Fraction.dat",f,"wb")
Pour i De 1 à n Faire
  Lire(v.num,v.denom)
  Écrire(f,v)
FinPour
Fermer(f)
Ouvrir("Fraction.dat",f,"rb")
Ouvrir("Irreduct.dat",g,"wb")
Tant que Non Fin_fichier(f) Faire
  Lire(f,v)
  a ← v.num
  b ← v.denom
  Tant que b # 0 Faire
    r ← a MOD b
    a ← b
    b ← r
  Fin Tant que
  v.num ← v.num DIV a
  v.denom ← v.denom DIV a
  Écrire(g,v)
Fin Tant que
Fermer(f)
Fermer(g)
Ouvrir("Irreduct.dat",g,"rb")
Tant que Non Fin_fichier(g) Faire
  Lire(g,v)
  Écrire(v.num)
  Écrire(v.denom)
Fin Tant que
Fermer(g)`,
    ),
  ),
  bac(
    "tidy",
    2,
    3,
    "2020 C · 5",
    ["Clean a text file", "Nettoyer un fichier texte"],
    [
      "Read n (1–20) lines of ASCII words, spaces, commas and periods, up to 100 characters each. Store them in Source.txt. In Resultat.txt, use one space between words, none before punctuation and one after it unless at line end. Capitalize the first letter of each line and after a period. Print the cleaned lines without outer spaces. Each line contains words and punctuation marks never touch each other.",
      "Lis n (1 à 20) lignes de 100 caractères au plus formées de mots en lettres ASCII, espaces, virgules et points. Stocke-les dans Source.txt. Dans Resultat.txt, garde une espace entre mots, aucune avant une ponctuation et une après sauf en fin de ligne. Mets en majuscule la première lettre de chaque ligne et celle qui suit un point. Affiche les lignes nettoyées sans espaces aux extrémités. Chaque ligne contient des mots et les signes de ponctuation sont isolés.",
    ],
    [
      "Delay writing a space until the next letter arrives. A comma or period attaches directly to the previous word and requests a space. Only a period resets the capital flag. Reset both flags on each new line.",
      "Attends la prochaine lettre pour écrire une espace. Une virgule ou un point se colle au mot précédent et demande une espace. Seul le point réactive la majuscule. Réinitialise les deux indicateurs à chaque ligne.",
    ],
    [
      ["2|bonjour  ,monde .fin|a  b", "Bonjour, monde. Fin|A b"],
      ["1|oui.non.", "Oui. Non."],
      ["1|un ,  deux  trois .", "Un, deux trois."],
    ],
    program(
      "Tidy",
      `Var
  f,g : Fichier texte
  s,r : Chaîne
  c : Caractère
  i,j,n : Entier
  espace,cap : Booléen`,
      `Lire(n)
Ouvrir("Source.txt",f,"w")
Pour i De 1 à n Faire
  Lire(s)
  Écrire_nl(f,s)
FinPour
Fermer(f)
Ouvrir("Source.txt",f,"r")
Ouvrir("Resultat.txt",g,"w")
Tant que Non Fin_fichier(f) Faire
  Lire_ligne(f,s)
  r ← ""
  espace ← Faux
  cap ← Vrai
  Pour j De 0 à Long(s)-1 Faire
    c ← s[j]
    Si c=" " Alors
      espace ← Vrai
    Sinon Si c="." Ou c="," Alors
      r ← r+c
      espace ← Vrai
      cap ← c="."
    Sinon
      Si espace Et Long(r)>0 Alors
        r ← r+" "
      FinSi
      Si cap Alors
        c ← Majus(c)
      FinSi
      r ← r+c
      espace ← Faux
      cap ← Faux
    FinSi
  FinPour
  Écrire_nl(g,r)
Fin Tant que
Fermer(f)
Fermer(g)
Ouvrir("Resultat.txt",g,"r")
Tant que Non Fin_fichier(g) Faire
  Lire_ligne(g,s)
  Écrire(s)
Fin Tant que
Fermer(g)`,
    ),
  ),
  bac(
    "saddles",
    2,
    3,
    "2021 P · 2",
    ["Saddle points", "Points cols"],
    [
      "Read n, m (1–20), then n × m integers in row order. Find all cells equal to their row minimum and column maximum, including ties. Write each as row,column with zero-based indices to a text file in row order. Print its lines or AUCUN if empty.",
      "Lis n, m (1 à 20) puis n × m entiers ligne par ligne. Repère les cases à la fois minimales sur leur ligne et maximales sur leur colonne, égalités comprises. Écris chaque couple ligne,colonne avec des indices à partir de zéro dans un fichier texte en suivant l’ordre des lignes. Affiche son contenu ou AUCUN si le fichier est vide.",
    ],
    [
      "Keep one minimum per row and one maximum per column. Initialize from real entries to handle negative values. The second pass selects the intersection of the two conditions and keeps every tied position.",
      "Garde un minimum par ligne et un maximum par colonne. Initialise-les avec de vraies cases pour gérer les valeurs négatives. Le second parcours croise les deux conditions et garde toutes les positions en cas d’égalité.",
    ],
    [
      ["2|3|2|1|1|3|0|1", "0,1|0,2"],
      ["2|2|1|2|2|1", "AUCUN"],
      ["1|2|-4|-4", "0,0|0,1"],
    ],
    program(
      "Saddles",
      `Var
  a : Tableau de 20 lignes et 20 colonnes d’entiers
  bas,haut : Tableau de 20 entiers
  i,j,n,m : Entier
  f : Fichier texte
  s : Chaîne`,
      `Lire(n,m)
Pour i De 0 à n-1 Faire
  Pour j De 0 à m-1 Faire
    Lire(a[i,j])
    Si j=0 Ou a[i,j]<bas[i] Alors
      bas[i] ← a[i,j]
    FinSi
    Si i=0 Ou a[i,j]>haut[j] Alors
      haut[j] ← a[i,j]
    FinSi
  FinPour
FinPour
Ouvrir("cols.txt",f,"w")
Pour i De 0 à n-1 Faire
  Pour j De 0 à m-1 Faire
    Si a[i,j]=bas[i] Et a[i,j]=haut[j] Alors
      Écrire_nl(f,Convch(i)+","+Convch(j))
    FinSi
  FinPour
FinPour
Fermer(f)
Ouvrir("cols.txt",f,"r")
Si Fin_fichier(f) Alors
  Écrire("AUCUN")
FinSi
Tant que Non Fin_fichier(f) Faire
  Lire_ligne(f,s)
  Écrire(s)
Fin Tant que
Fermer(f)`,
    ),
  ),
  bac(
    "halve",
    4,
    2,
    "2019 C · 2",
    ["Search by halves", "Recherche par moitiés"],
    [
      "Read n (1–50), then n sorted integers in ascending order and a target. Implement a recursive binary search. Print Vrai if the target occurs and Faux otherwise.",
      "Lis n (1 à 50), puis n entiers triés par ordre croissant et une cible. Programme une recherche dichotomique récursive. Affiche Vrai si la cible est présente et Faux sinon.",
    ],
    [
      "Test for an empty interval before indexing. Equality ends the search. In all other cases the order rules out the midpoint and one entire side. Excluding the midpoint guarantees progress even with two cells.",
      "Teste l’intervalle vide avant de consulter une case. Une égalité termine la recherche. Sinon, l’ordre permet d’écarter le milieu et tout un côté. Exclure le milieu garantit une progression même avec deux cases.",
    ],
    [
      ["5|2|3|6|10|12|6", "Vrai"],
      ["5|2|3|4|10|12|6", "Faux"],
      ["2|4|9|9", "Vrai"],
      ["1|5|-1", "Faux"],
    ],
    program(
      "Halve",
      `Type
  Tab = Tableau de 50 entiers
Var
  a : Tab
  i,n,x : Entier`,
      `Lire(n)
Pour i De 0 à n-1 Faire
  Lire(a[i])
FinPour
Lire(x)
Écrire(Chercher(a,x,0,n-1))`,
    ) +
      `

Fonction Chercher(t : Tab ; v,g,d : Entier) : Booléen
Var
  m : Entier
Début
  Si g>d Alors
    Retourner Faux
  FinSi
  m ← (g+d) DIV 2
  Si t[m]=v Alors
    Retourner Vrai
  FinSi
  Si t[m]>v Alors
    Retourner Chercher(t,v,g,m-1)
  FinSi
  Retourner Chercher(t,v,m+1,d)
Fin`,
  ),
  bac(
    "thue",
    5,
    3,
    "2021 C · 4",
    ["Thue–Morse terms", "Termes de Thue-Morse"],
    [
      "Read k (3–9). Start with the single digit 0. Each new term appends a copy of the previous term with every bit flipped. Write the first k terms to a text file, one per line, then read and print them.",
      "Lis k (3 à 9). Pars du chiffre 0. Chaque nouveau terme s’obtient en ajoutant au précédent sa copie avec tous les bits inversés. Écris les k premiers termes dans un fichier texte, un par ligne, puis relis-les et affiche-les.",
    ],
    [
      "Build the complement separately so the source stays unchanged during the scan. Each step doubles the length. Another way to get the bit at position i is to count the ones in the binary expansion of i and take the remainder modulo 2.",
      "Construis le complément séparément pour garder la source intacte pendant le parcours. La longueur double à chaque étape. On peut aussi obtenir le bit d’indice i en comptant les 1 de l’écriture binaire de i puis en prenant le reste modulo 2.",
    ],
    [
      ["4", "0|01|0110|01101001"],
      ["3", "0|01|0110"],
      ["5", "0|01|0110|01101001|0110100110010110"],
    ],
    program(
      "Thue",
      `Var
  f : Fichier texte
  u,v : Chaîne
  k,i,j : Entier`,
      `Lire(k)
u ← "0"
Ouvrir("suite.txt",f,"w")
Pour i De 1 à k Faire
  Écrire_nl(f,u)
  v ← ""
  Pour j De 0 à Long(u)-1 Faire
    Si u[j]="0" Alors
      v ← v+"1"
    Sinon
      v ← v+"0"
    FinSi
  FinPour
  u ← u+v
FinPour
Fermer(f)
Ouvrir("suite.txt",f,"r")
Tant que Non Fin_fichier(f) Faire
  Lire_ligne(f,u)
  Écrire(u)
Fin Tant que
Fermer(f)`,
    ),
  ),
  bac(
    "triangle",
    7,
    3,
    "2020 C · 2",
    ["The largest triangle", "Le plus grand triangle"],
    [
      "For −1 ≤ x ≤ 1, the triangle has area (x+1)(1−x⁴). Read a precision d (1–5). Find the x that maximizes the area and print x multiplied by 10ᵈ and rounded to the nearest integer.",
      "Pour −1 ≤ x ≤ 1, le triangle a pour aire (x+1)(1−x⁴). Lis une précision d (1 à 5). Trouve l’abscisse x qui maximise l’aire et affiche x multiplié par 10ᵈ puis arrondi à l’entier le plus proche.",
    ],
    [
      "The area rises then falls. Compare two points one third and two thirds along the interval. Drop the outer third with the smaller area. Sixty repetitions make the interval far narrower than the requested precision. Round its midpoint at the end.",
      "L’aire croît puis décroît. Compare deux points au tiers et aux deux tiers de l’intervalle. Élimine le tiers extérieur du côté de la plus petite aire. Après soixante répétitions, l’intervalle est bien plus fin que la précision demandée. Arrondis le milieu à la fin.",
    ],
    [
      ["5", "53156"],
      ["1", "5"],
      ["2", "53"],
      ["3", "532"],
    ],
    program(
      "Triangle",
      `Var
  i,d,k : Entier
  g,h,a,b : Réel`,
      `Lire(d)
g ← -1
h ← 1
Pour i De 1 à 60 Faire
  a ← (2*g+h)/3
  b ← (g+2*h)/3
  Si (a+1)*(1-a*a*a*a)<(b+1)*(1-b*b*b*b) Alors
    g ← a
  Sinon
    h ← b
  FinSi
FinPour
k ← 1
Pour i De 1 à d Faire
  k ← k*10
FinPour
Écrire(Arrondi(k*(g+h)/2))`,
    ),
  ),
].map((p) => ({ ...p, url: archive + papers[p.origin.slice(0, 6)] }));
