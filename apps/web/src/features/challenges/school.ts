import { bank, program } from "./model.js";
const third = bank("course");
export const school = [
  third(
    "stopwatch",
    1,
    1,
    "",
    ["Split a time", "Le chronomètre"],
    [
      "Read a duration in whole seconds (0–86400). Print the number of complete minutes, then the remaining seconds.",
      "Lis une durée en secondes entières (0 à 86400). Affiche le nombre de minutes entières puis les secondes restantes.",
    ],
    [
      "DIV counts complete groups of 60. MOD keeps what is left, so exactly two minutes gives 2 then 0.",
      "DIV compte les paquets de 60. MOD donne le reste. Deux minutes pile donnent donc 2 puis 0.",
    ],
    [
      ["125", "2|5"],
      ["0", "0|0"],
      ["120", "2|0"],
      ["59", "0|59"],
    ],
    program(
      "Stopwatch",
      `Var
  n : Entier`,
      `Lire(n)
Écrire(n DIV 60)
Écrire(n MOD 60)`,
    ),
  ),
  third(
    "postage",
    2,
    1,
    "",
    ["At the post office", "Au bureau de poste"],
    [
      "Read a parcel weight in grams (1–5000). Shipping costs 3 dinars up to and including 500 g, 5 up to and including 2000 g and 8 above that. Print only the price.",
      "Lis le poids d’un colis en grammes (1 à 5000). L’envoi coûte 3 dinars jusqu’à 500 g inclus, 5 jusqu’à 2000 g inclus et 8 au-delà. Affiche uniquement le prix.",
    ],
    [
      "Check the smaller limit first. Reaching the second test already guarantees a weight over 500 g.",
      "Teste la plus petite limite en premier. Si tu arrives au deuxième test, le poids dépasse déjà 500 g.",
    ],
    [
      ["750", "5"],
      ["500", "3"],
      ["2000", "5"],
      ["2001", "8"],
    ],
    program(
      "Postage",
      `Var
  g : Entier`,
      `Lire(g)
Si g<=500 Alors
  Écrire(3)
Sinon
  Si g<=2000 Alors
    Écrire(5)
  Sinon
    Écrire(8)
  FinSi
FinSi`,
    ),
  ),
  third(
    "warm",
    3,
    2,
    "",
    ["Heat wave", "Vague de chaleur"],
    [
      "Read n (1–100), then n daily integer temperatures. Print the longest stretch of consecutive days at or above 35°C. Print 0 if there are none.",
      "Lis n (1 à 100) puis n températures journalières entières. Affiche le plus grand nombre de jours consécutifs à au moins 35 °C ou 0 si aucun jour ne convient.",
    ],
    [
      "Count the streak ending today. A cooler day resets just that counter. Update the record every day to include a streak ending on the last day.",
      "Compte les jours chauds consécutifs jusqu’à aujourd’hui. Un jour frais remet seulement ce compteur à zéro. Actualise le record chaque jour pour inclure une série qui finit le dernier jour.",
    ],
    [
      ["6|35|37|34|38|39|35", "3"],
      ["1|34", "0"],
      ["4|40|39|30|35", "2"],
    ],
    program(
      "Warm",
      `Var
  i,n,x,s,b : Entier`,
      `Lire(n)
s ← 0
b ← 0
Pour i De 1 à n Faire
  Lire(x)
  Si x>=35 Alors
    s ← s+1
  Sinon
    s ← 0
  FinSi
  Si s>b Alors
    b ← s
  FinSi
FinPour
Écrire(b)`,
    ),
  ),
  third(
    "peaks",
    4,
    2,
    "",
    ["Count the peaks", "Compter les sommets"],
    [
      "Read n (3–50), then n integer heights. Count interior heights strictly greater than both immediate neighbours. Ignore the two endpoints.",
      "Lis n (3 à 50) puis n hauteurs entières. Compte les hauteurs intérieures strictement supérieures à leurs deux voisines immédiates. Ignore les deux extrémités.",
    ],
    [
      "Store all heights, then scan indices 1 to n−2. Each index now has two valid neighbours. A tie on either side rules out a peak.",
      "Mémorise les hauteurs puis parcours les indices de 1 à n−2. Chacun a alors deux voisins valides. Une égalité d’un seul côté suffit pour exclure un sommet.",
    ],
    [
      ["5|2|7|1|6|4", "2"],
      ["4|1|3|3|0", "0"],
      ["3|-4|-1|-2", "1"],
    ],
    program(
      "Peaks",
      `Var
  h : Tableau de 50 entiers
  i,n,c : Entier`,
      `Lire(n)
Pour i De 0 à n-1 Faire
  Lire(h[i])
FinPour
c ← 0
Pour i De 1 à n-2 Faire
  Si h[i]>h[i-1] Et h[i]>h[i+1] Alors
    c ← c+1
  FinSi
FinPour
Écrire(c)`,
    ),
  ),
  third(
    "ticket",
    5,
    2,
    "",
    ["Lucky ticket", "Billet chanceux"],
    [
      "Read a six-digit integer. Write a function that sums three digits. Print Vrai if the first three digits have the same sum as the last three, otherwise Faux.",
      "Lis un entier à six chiffres. Écris une fonction qui additionne trois chiffres. Affiche Vrai si les trois premiers chiffres ont la même somme que les trois derniers, sinon Faux.",
    ],
    [
      "Separate the halves with DIV and MOD 1000. The function extracts hundreds, tens and units. A half like 003 still has sum 3.",
      "Sépare les deux parties avec DIV et MOD 1000. La fonction extrait centaines, dizaines et unités. Même pour 003 la somme vaut bien 3.",
    ],
    [
      ["123321", "Vrai"],
      ["102003", "Vrai"],
      ["999000", "Faux"],
    ],
    program(
      "Ticket",
      `Var
  n : Entier`,
      `Lire(n)
Écrire(Somme(n DIV 1000)=Somme(n MOD 1000))`,
    ) +
      `

Fonction Somme(x : Entier) : Entier
Début
  Retourner x DIV 100 + (x DIV 10) MOD 10 + x MOD 10
Fin`,
  ),
  third(
    "median",
    6,
    2,
    "",
    ["The middle score", "La note médiane"],
    [
      "Read an odd n (1–49) and n integer scores. Sort them in ascending order and print the middle score. Count repeated scores separately.",
      "Lis un nombre impair n (1 à 49) puis n notes entières. Trie les notes par ordre croissant et affiche celle du milieu. Les doublons comptent séparément.",
    ],
    [
      "Insert each score into the sorted prefix by shifting larger scores one slot right. With indexing from zero the middle index is n DIV 2.",
      "Insère chaque note dans la partie déjà triée en décalant les plus grandes à droite. Avec un premier indice à zéro, celui du milieu vaut n DIV 2.",
    ],
    [
      ["5|15|8|9|17|13", "13"],
      ["1|4", "4"],
      ["3|8|4|8", "8"],
    ],
    program(
      "Median",
      `Var
  a : Tableau de 49 entiers
  i,j,n,x : Entier`,
      `Lire(n)
Pour i De 0 à n-1 Faire
  Lire(x)
  j ← i
  Tant que j>0 Et a[j-1]>x Faire
    a[j] ← a[j-1]
    j ← j-1
  Fin Tant que
  a[j] ← x
FinPour
Écrire(a[n DIV 2])`,
    ),
  ),
  third(
    "threshold",
    7,
    3,
    "",
    ["First qualifying score", "Premier score admissible"],
    [
      "Read n (1–100), a target, then n integers in ascending order. Use binary search to print the first zero-based index whose value is at least the target. Print −1 if none qualifies.",
      "Lis n (1 à 100), un seuil puis n entiers triés par ordre croissant. Utilise la dichotomie pour afficher le premier indice dont la valeur atteint ou dépasse le seuil. Les indices commencent à 0. Affiche −1 si aucune valeur ne convient.",
    ],
    [
      "Start with the half-open interval [0,n). Keep a qualifying midpoint as the new upper bound. Discard a smaller midpoint by advancing past it. The bounds meet at n if every value was too small.",
      "Pars de l’intervalle semi-ouvert [0,n[. Si le milieu convient, fais-en la borne haute. Sinon, avance juste après lui. Les bornes se rejoignent en n si tout est trop petit.",
    ],
    [
      ["5|6|1|4|7|7|9", "2"],
      ["3|5|5|5|6", "0"],
      ["1|8|7", "-1"],
      ["2|2|1|2", "1"],
    ],
    program(
      "Threshold",
      `Var
  a : Tableau de 100 entiers
  i,n,x,g,d,m : Entier`,
      `Lire(n,x)
Pour i De 0 à n-1 Faire
  Lire(a[i])
FinPour
g ← 0
d ← n
Tant que g<d Faire
  m ← (g+d) DIV 2
  Si a[m]>=x Alors
    d ← m
  Sinon
    g ← m+1
  FinSi
Fin Tant que
Si g=n Alors
  Écrire(-1)
Sinon
  Écrire(g)
FinSi`,
    ),
  ),
  third(
    "bells",
    8,
    2,
    "",
    ["Two bells", "Deux cloches"],
    [
      "Two bells ring together now. Read their positive integer periods in seconds (1–10000). Print the number of seconds until they next ring together.",
      "Deux cloches sonnent ensemble maintenant. Lis leurs périodes entières en secondes (1 à 10000). Dans combien de secondes sonneront-elles de nouveau ensemble ?",
    ],
    [
      "The first shared time is the least common multiple. Euclid’s remainder loop finds the greatest common divisor. Divide one period by it before multiplying by the other.",
      "Le premier instant commun est le PPCM. Les restes successifs d’Euclide donnent le PGCD. Divise une période par ce PGCD avant de multiplier par l’autre.",
    ],
    [
      ["6|8", "24"],
      ["7|7", "7"],
      ["5|11", "55"],
      ["12|3", "12"],
    ],
    program(
      "Bells",
      `Var
  a,b,x,y,r : Entier`,
      `Lire(a,b)
x ← a
y ← b
Tant que y # 0 Faire
  r ← x MOD y
  x ← y
  y ← r
Fin Tant que
Écrire((a DIV x)*b)`,
    ),
  ),
  third(
    "relay",
    9,
    2,
    "",
    ["Pick a runner", "Choisir un coureur"],
    [
      "Read n (1–50) records giving a runner’s name then time in whole seconds. Store the fastest record and print its name then time. The first runner wins a tie.",
      "Lis n (1 à 50) fiches contenant chacune le nom d’un coureur puis son temps en secondes entières. Garde la fiche du plus rapide et affiche son nom puis son temps. En cas d’égalité, garde le premier.",
    ],
    [
      "Read the first record as the current winner. Replace the entire record only for a strictly shorter time so the name stays paired with the time.",
      "Le premier coureur est le gagnant provisoire. Remplace la fiche entière seulement pour un temps strictement inférieur afin de garder le nom associé au temps.",
    ],
    [
      ["3|Aya|42|Sami|39|Ali|39", "Sami|39"],
      ["1|Omar|56", "Omar|56"],
      ["2|Ines|31|Nour|30", "Nour|30"],
    ],
    program(
      "Relay",
      `Type
  Coureur = Enregistrement
    nom : Chaîne
    temps : Entier
  Fin Coureur
Var
  x,b : Coureur
  n,i : Entier`,
      `Lire(n)
Lire(b.nom)
Lire(b.temps)
Pour i De 2 à n Faire
  Lire(x.nom)
  Lire(x.temps)
  Si x.temps<b.temps Alors
    b ← x
  FinSi
FinPour
Écrire(b.nom)
Écrire(b.temps)`,
    ),
  ),
  third(
    "ledger",
    10,
    2,
    "",
    ["Replay the ledger", "Relire le journal"],
    [
      "Read n (1–100) signed integer transactions and save them to a binary file. Reopen it and print the final balance and the lowest balance reached, including the initial zero.",
      "Lis n (1 à 100) opérations entières signées et enregistre-les dans un fichier binaire. Relis-le et affiche le solde final puis le solde minimal atteint en comptant le zéro initial.",
    ],
    [
      "Close the file before reopening for reading. Add each transaction to a running balance. Update the minimum after each addition so an early overdraft is remembered.",
      "Ferme le fichier avant de le rouvrir en lecture. Ajoute chaque opération au solde. Mets à jour le minimum après chaque ajout pour conserver la trace d’un découvert même temporaire.",
    ],
    [
      ["4|5|-9|1|6", "3|-4"],
      ["1|10", "10|0"],
      ["2|-5|-4", "-9|-9"],
    ],
    program(
      "Ledger",
      `Var
  f : Fichier de Entier
  i,n,x,s,b : Entier`,
      `Lire(n)
Ouvrir("journal.dat",f,"wb")
Pour i De 1 à n Faire
  Lire(x)
  Écrire(f,x)
FinPour
Fermer(f)
Ouvrir("journal.dat",f,"rb")
s ← 0
b ← 0
Tant que Non Fin_fichier(f) Faire
  Lire(f,x)
  s ← s+x
  Si s<b Alors
    b ← s
  FinSi
Fin Tant que
Fermer(f)
Écrire(s)
Écrire(b)`,
    ),
  ),
];
