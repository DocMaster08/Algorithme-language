import {
  ex,
  solve,
  fill,
  main,
  moduleFrame,
  cases,
  lines,
  seq,
  rounded,
  grade,
  prime,
  table,
  same,
  loop,
  feature,
  record,
  array,
  matrix,
  routine,
  procedure,
  multiplication,
  sort,
  some,
  input,
  type Text,
  type Tests,
  type Entry,
} from "./kit.js";

const positives = `Fonction Positif() : réel
Var x : réel
Début
  Répéter
    Lire(x)
  Jusqu'à x > 0
  Retourner x
Fin`;
const dimensions = `Fonction Taille(a,b : entier) : entier
Var n : entier
Début
  Répéter
    Lire(n)
  Jusqu'à (n >= a) ET (n <= b)
  Retourner n
Fin`;
const arm = `Fonction Armstrong(x : entier) : booléen
Var v,d,s : entier
Début
  v ← x
  s ← 0
  Répéter
    d ← v MOD 10
    s ← s+d*d*d
    v ← v DIV 10
  Jusqu'à v = 0
  Retourner s = x
Fin`;
const premier = `Fonction Premier(x : entier) : booléen
Var d : entier
Début
  d ← 2
  Tant que (d*d <= x) ET (x MOD d <> 0) Faire
    d ← d+1
  Fin Tant que
  Retourner (x >= 2) ET (d*d > x)
Fin`;
function filter(isPrime: boolean, retry: boolean) {
  const [lo, hi, base] = isPrime
    ? ([5, 50, "Premier"] as const)
    : ([4, 14, "Armstrong"] as const);
  const name = retry ? "Non" + base : base;
  const test = isPrime ? "x > 0" : "(x >= 100) ET (x <= 999)";
  const raw = isPrime ? [1, 2, 9, 5, 5] : [153, 200, 370, 100];
  const more = isPrime ? [49, 97, 1, 25, 3, 11] : [371, 407, 999, 222, 153];
  const check = (x: number) =>
    isPrime ? prime(x) : [153, 370, 371, 407].includes(x);
  const data: Tests = [
    raw,
    more,
    Array.from({ length: hi }, (_, i) => raw[i % raw.length]!),
    raw.map(() => (isPrime ? 1 : 100)),
  ].map((a, i) => [
    lines([
      ...(i === 1 ? [lo - 1, hi + 1] : []),
      a.length,
      ...(i === 1 ? (isPrime ? [0, -4] : [99, 1000]) : []),
      ...a,
    ]),
    lines(a.filter((x) => check(x) !== retry)),
  ]);
  return solve(
    [
      `Read n (${lo}–${hi}) and store n ${isPrime ? "positive integers" : "three-digit positive integers"}. Repeat each invalid read. Use ${name} to print all ${retry ? "non-matching" : "matching"} numbers in order, including repeats.`,
      `Lis n (${lo} à ${hi}) puis stocke n entiers ${isPrime ? "strictement positifs" : "positifs à trois chiffres"}. Répète chaque saisie invalide. Utilise ${name} pour afficher les nombres ${retry ? "qui échouent au" : "qui réussissent le"} test dans l’ordre, doublons compris.`,
    ],
    moduleFrame(
      "T : Tab\nn,i : entier",
      `n ← Taille(${lo},${hi})\nRemplir(T,n)\nPour i de 0 à n-1 Faire\n    Si ${name}(T[i]) Alors\n        Écrire(T[i])\n    Fin Si\nFin Pour`,
      `Tab = Tableau[0..${hi - 1}] de entier`,
    ),
    `${dimensions}\n\nProcédure Remplir(@T : Tab, n : entier)
Var i,x : entier
Début
  Pour i de 0 à n-1 Faire
    Répéter
      Lire(x)
    Jusqu'à ${test}
    T[i] ← x
  Fin Pour
Fin

${retry ? (isPrime ? premier : arm).replace(base, name).replace(/Retourner (.*)/, "Retourner Non ($1)") : isPrime ? premier : arm}`,
    data,
    [array, routine, feature("Use remainders", "Utiliser les restes", "MOD")],
  );
}
const operations = [
  ["(15+6+1)*2+5.0", "(15+6+1)*2+5.", "49", "Réel"],
  ["1-2+3.0", "1-2+3.", "2", "Réel"],
  ['Long("Python") DIV 2', 'len("Python") // 2', "3", "Entier"],
  ["4*5*6*7*0*3+15", "4*5*6*7*0*3+15", "15", "Entier"],
  ['Non (Ord("A") > Ord("a"))', 'not (ord("A") > ord("a"))', "Vrai", "Booléen"],
  ["21-7*Ent(2.75)", "21-7*int(2.75)", "7", "Entier"],
  ["Aléa(1,100) > 120", "randint(1,100) > 120", "Faux", "Booléen"],
  ["(10 <> 9+1) OU (12 > -1)", "(10 != 9+1) or (12 > -1)", "Vrai", "Booléen"],
  ["Ent(Abs(-3.75))/2", "int(abs(-3.75))/2", "1.5", "Réel"],
  [
    'Chr(Ord("a")-32)+Majus("b")',
    'chr(ord("a")-32)+"b".upper()',
    "AB",
    "Chaîne",
  ],
] as const;
export const items: Entry[] = [
  ex(
    1,
    ["Area of a trapezoid", "Aire d’un trapèze"],
    [
      "The average of the parallel bases is the width of an equivalent rectangle.",
      "La moyenne des bases parallèles donne la largeur d’un rectangle de même aire.",
    ],
    "h = 3, b₁ = 2, b₂ = 6 → 3 × 4 = 12",
    [
      "Reuse the positive reader three times. Add the bases before dividing by two, then multiply by the height.",
      "Appelle trois fois la fonction de saisie positive. Additionne les bases avant de diviser par deux puis multiplie par la hauteur.",
    ],
    (r) =>
      solve(
        [
          `Write Positif and Aire. Read height then both bases as positive reals, retrying invalid values. Return the area${r ? " of two identical trapezoids" : ""}.`,
          `Écris Positif et Aire. Lis la hauteur puis les deux bases réelles positives en répétant toute saisie invalide. Renvoie l’aire ${r ? "de deux trapèzes identiques" : "du trapèze"}.`,
        ],
        moduleFrame(
          "h,b1,b2 : réel",
          "h ← Positif()\nb1 ← Positif()\nb2 ← Positif()\nÉcrire(Aire(h,b1,b2))",
        ),
        `${positives}\nFonction Aire(h,a,b : réel) : réel\nDébut\n  Retourner h*(a+b)${r ? "" : "/2"}\nFin`,
        [
          [3, 4, 5],
          [2.5, 1, 2],
          [1, 0.5, 8.5],
          [8, 9, 4],
        ].map(([h, a, b], i) => [
          i === 3 ? "0\n-1\n8\n0\n9\n-3\n4" : lines([h!, a!, b!]),
          String((h! * (a! + b!)) / (r ? 1 : 2)),
        ]),
        [routine, multiplication],
      ),
  ),
  ex(
    2,
    ["Expressions and types", "Expressions et types"],
    [
      "Evaluate the inner calls, then the operators. A real operand can produce a whole value while retaining its real type.",
      "Évalue les appels internes puis les opérateurs. Un opérande réel peut donner une valeur entière de type réel.",
    ],
    table(
      [same("V1"), same("Python"), ["Result", "Résultat"]],
      ["7 DIV 2", "7 // 2", "3 · Entier"],
      ["7 / 2", "7 / 2", "3.5 · Réel"],
    ),
    [
      "DIV gives an integer. / gives a real. Aléa stays between its bounds. A comparison gives Vrai or Faux.",
      "DIV donne un entier et / un réel. Aléa respecte ses bornes. Une comparaison donne Vrai ou Faux.",
    ],
    (r) => {
      const a = r
        ? ([
            ["7*3+1.0", "7*3+1.", "22", "Réel"],
            ["(18-6) DIV 4", "(18-6) // 4", "3", "Entier"],
            ['Long("Bac") MOD 2', 'len("Bac") % 2', "1", "Entier"],
            ["4*0+3*6", "4*0+3*6", "18", "Entier"],
            ['Ord("Z") > Ord("a")', 'ord("Z") > ord("a")', "Faux", "Booléen"],
            ["Ent(9.9)-3", "int(9.9)-3", "6", "Entier"],
            ["Aléa(2,7) < 8", "randint(2,7) < 8", "Vrai", "Booléen"],
            ["(6=2*3) ET (5<0)", "(6==2*3) and (5<0)", "Faux", "Booléen"],
            ["Abs(-9)/2", "abs(-9)/2", "4.5", "Réel"],
            ['Majus("si")', '"si".upper()', "SI", "Chaîne"],
          ] as const)
        : operations;
      return fill(
        [
          "For each numbered V1 expression alongside its Python equivalent, enter the value without quotes and its French type (Entier, Réel, Booléen or Chaîne).",
          "Pour chaque expression V1 accompagnée de son équivalent Python, donne la valeur sans guillemets puis son type français (Entier, Réel, Booléen ou Chaîne).",
        ],
        a.map(([v, p], i) => `${i + 1}. ${v}\n   Python → ${p}`).join("\n"),
        a.flatMap(([, , v, t], i): [Text, string | number][] => [
          [
            ["Value " + (i + 1), "Valeur " + (i + 1)],
            Number.isNaN(+v) ? v : +v,
          ],
          [["Type " + (i + 1), "Type " + (i + 1)], t],
        ]),
      );
    },
  ),
  ex(
    3,
    ["Reciprocal cubes", "Inverses des cubes"],
    [
      "Each term has a different denominator. The first denominator is 1, never 0.",
      "Chaque terme possède son dénominateur. Le premier vaut 1, jamais 0.",
    ],
    "n = 2 → 1 + 1/8 = 1.125",
    [
      "Validate n before the sum. Use real division and round only the final result.",
      "Valide n avant le cumul. Utilise la division réelle et arrondis seulement le résultat final.",
    ],
    (r) =>
      solve(
        [
          `Read n until 1 ≤ n ≤ 100. Sum 1/i^${r ? 2 : 3} for i from 1 through n into s. The frame prints hundred-thousandths.`,
          `Lis n jusqu’à obtenir 1 ≤ n ≤ 100. Calcule dans s la somme des 1/i^${r ? 2 : 3} de 1 à n. Le cadre affiche des cent-millièmes.`,
        ],
        main("n,i : entier\ns : réel", "□\nÉcrire(Arrondi(100000*s))"),
        `Répéter\n    Lire(n)\nJusqu'à (n >= 1) ET (n <= 100)\ns ← 0\nPour i de 1 à n Faire\n    s ← s+1/(i*i${r ? "" : "*i"})\nFin Pour`,
        [3, 1, 100, 7].map((n) => [
          n === 7 ? "0\n101\n7" : String(n),
          String(
            rounded(seq(n, 1).reduce((s, i) => s + 1 / i ** (r ? 2 : 3), 0)),
          ),
        ]),
        [loop],
      ),
  ),
  ex(
    4,
    ["Trace Travail", "Dérouler Travail"],
    [
      "Separate the changing parameter from the local accumulator. Record both after every pair of updates.",
      "Distingue le paramètre modifié du cumul local. Note les deux après chaque paire de mises à jour.",
    ],
    "43 MOD 10 = 3\n43 DIV 10 = 4",
    [
      "R adds each last digit while N loses that digit. Both are integers and the loop includes the last digit.",
      "R additionne les chiffres des unités tandis que N perd ce chiffre. Les deux sont entiers et le dernier chiffre est bien traité.",
    ],
    (r) =>
      fill(
        [
          "Enter the return type, the local name and its type in French. Give R and N after each pass. Choose the purpose (1 digit count, 2 digit sum, 3 reversal).",
          "Donne le type du résultat, le nom de la variable locale et son type. Indique R et N après chaque passage. Choisis le rôle (1 nombre de chiffres, 2 somme, 3 inversion).",
        ],
        `Travail(${r ? 407 : 125})\nR ← 0\nRépéter\n  R ← R + N MOD 10\n  N ← N DIV 10\nJusqu'à N = 0\nRetourner R`,
        [
          [["Return type", "Type renvoyé"], "Entier"],
          ["TDO", "R"],
          ["Type", "Entier"],
          ["R₁", r ? 7 : 5],
          ["N₁", r ? 40 : 12],
          ["R₂", 7],
          ["N₂", r ? 4 : 1],
          ["R₃", r ? 11 : 8],
          ["N₃", 0],
          [["Purpose", "Rôle"], 2],
        ],
      ),
  ),
  ex(
    5,
    ["Armstrong numbers", "Nombres d’Armstrong"],
    [
      "Preserve the original three-digit value for the final comparison.",
      "Garde le nombre initial de trois chiffres pour la comparaison finale.",
    ],
    "370 = 3³ + 7³ + 0³",
    [
      "Process a copy with MOD and DIV. Cube each digit before adding it.",
      "Décompose une copie par MOD et DIV. Élève chaque chiffre au cube avant de l’ajouter.",
    ],
    (r) => filter(false, r),
  ),
  ex(
    6,
    ["Prime numbers in a vector", "Nombres premiers d’un vecteur"],
    [
      "One is excluded. Every composite has a divisor no greater than its square root.",
      "Un est exclu. Tout entier composé possède un diviseur inférieur ou égal à sa racine carrée.",
    ],
    "49 → 7 × 7 → Faux",
    [
      "Start at 2. A divisor found at d*d = x still makes x composite.",
      "Pars de 2. Un diviseur trouvé pour d*d = x suffit à exclure ce carré.",
    ],
    (r) => filter(true, r),
  ),
  ex(
    7,
    ["A random square", "Un carré aléatoire"],
    [
      "A random matrix has no unique correct sum. The checker recomputes it from your displayed cells.",
      "Une matrice aléatoire n’a pas une somme unique. Le vérificateur la recalcule à partir des cases affichées.",
    ],
    "1 2\n3 4\n→ 10",
    [
      "Fill and display in row order. Include the last row and column exactly once.",
      "Remplis et affiche dans l’ordre des lignes. Compte la dernière ligne et la dernière colonne une seule fois.",
    ],
    (r) => {
      const high = r ? 50 : 100;
      const sizes = [2, 4, 5, 10];
      const weight = (i: number, n: number) =>
        r
          ? Number(Math.floor(i / n) === i % n) +
            Number(Math.floor(i / n) + (i % n) === n - 1)
          : 1;
      const q = solve(
        [
          `Write Charger(@M : Mat, @n : entier) and Bilan(M : Mat, n : entier). Read n until 2 ≤ n ≤ 10. Fill M with Aléa(1,${high}). Print each cell on a separate line in row order and then the ${r ? "sum of both diagonals (count the centre twice)" : "sum"}. The example is one possible draw.`,
          `Écris Charger(@M : Mat, @n : entier) et Bilan(M : Mat, n : entier). Lis n jusqu’à obtenir 2 ≤ n ≤ 10. Remplis M avec Aléa(1,${high}). Affiche une case par ligne dans l’ordre des lignes puis la somme ${r ? "des deux diagonales (centre compté deux fois)" : "totale"}. L’exemple est un tirage possible.`,
        ],
        moduleFrame(
          "M : Mat\nn : entier",
          "Charger(M,n)\nBilan(M,n)",
          "Mat = Tableau[0..9,0..9] de entier",
        ),
        `Procédure Charger(@M : Mat, @n : entier)
Var i,j : entier
Début
 Répéter
  Lire(n)
 Jusqu'à (n>=2) ET (n<=10)
 Pour i de 0 à n-1 Faire
  Pour j de 0 à n-1 Faire
   M[i,j] ← Aléa(1,${high})
  Fin Pour
 Fin Pour
Fin
Procédure Bilan(M : Mat, n : entier)
Var i,j,s : entier
Début
s ← 0\nPour i de 0 à n-1 Faire\n    Pour j de 0 à n-1 Faire\n        Écrire(M[i,j])\n        ${r ? "Si i = j Alors\n            s ← s+M[i,j]\n        Fin Si\n        Si i+j = n-1 Alors\n            s ← s+M[i,j]\n        Fin Si" : "s ← s+M[i,j]"}\n    Fin Pour\nFin Pour\nÉcrire(s)\nFin`,
        sizes.map((n) => [
          n === 4 ? "1\n11\n4" : String(n),
          lines([
            ...seq(n * n).map((i) => 1 + (i % high)),
            seq(n * n).reduce((s, i) => s + (1 + (i % high)) * weight(i, n), 0),
          ]),
        ]),
        [
          matrix,
          procedure,
          loop,
          grade(
            "Draw a fresh value for every cell",
            "Effectuer un tirage par case",
            (runs) =>
              runs.every(
                (x, i) =>
                  x.draws === sizes[i]! ** 2 &&
                  x.used.includes("alea") &&
                  x.drawBounds === "1," + high,
              ),
          ),
        ],
      );
      q.practice!.accept = (input, out) => {
        const n = Number(input.split("\n").at(-1)),
          a = out.split("\n").map(Number),
          sum = a.pop();
        return (
          a.length === n * n &&
          a.every((v) => Number.isInteger(v) && v >= 1 && v <= high) &&
          sum === a.reduce((x, y, i) => x + y * weight(i, n), 0)
        );
      };
      return q;
    },
  ),

  ex(
    8,
    ["Rank marks by bubbling", "Classer les moyennes à bulles"],
    [
      "One pass moves the largest mark to the right. Print the original marks before the first swap.",
      "Un passage pousse la plus grande moyenne à droite. Affiche les valeurs initiales avant le premier échange.",
    ],
    "3 1 2 → 1 3 2 → 1 2 3",
    [
      "Compare neighbours. Save the left value, exchange, and repeat the pass on the remaining prefix.",
      "Compare deux voisins. Sauvegarde celui de gauche, échange puis recommence sur la partie qui reste.",
    ],
    (r) => marks(false, r),
  ),
  ex(
    9,
    ["Selection as a procedure", "La sélection en procédure"],
    [
      "Pass the table by reference. Track the extreme index until the end of the scan.",
      "Passe le tableau par adresse. Conserve l’indice extrême jusqu’à la fin du parcours.",
    ],
    "7 3 2 → k = 2 → 2 3 7",
    [
      "Change only k while scanning. A single swap then fixes the next position.",
      "Modifie seulement k pendant la recherche. Un seul échange fixe ensuite la position suivante.",
    ],
    (r) => marks(true, r),
  ),
  ex(
    10,
    ["Four matrix results", "Quatre résultats sur une matrice"],
    [
      "Test the two diagonals independently. Their intersection belongs to both sums.",
      "Teste les diagonales séparément. Leur intersection appartient aux deux sommes.",
    ],
    "10 11 12\n13 14 15\n16 17 18\n→ 18, 126, 42, 42",
    [
      "Visit each cell once. Initialise the extreme with the first value and identify the second diagonal by i+j=n−1.",
      "Visite chaque case une fois. Initialise l’extrême avec la première valeur et repère l’autre diagonale par i+j=n−1.",
    ],
    (r) =>
      solve(
        [
          `Write Charger(@M : Mat, @n : entier) and Bilan(M : Mat, n : entier). Validate n (3–10) and each two-digit positive integer in the n×n grid. Store in M and print the ${r ? "minimum" : "maximum"}, total, main and secondary sums on four lines.`,
          `Écris Charger(@M : Mat, @n : entier) et Bilan(M : Mat, n : entier). Valide n (3 à 10) et chaque entier positif de deux chiffres du carré. Stocke dans M puis affiche sur quatre lignes le ${r ? "minimum" : "maximum"}, le total puis les sommes des diagonales principale et secondaire.`,
        ],
        moduleFrame(
          "M : Mat\nn : entier",
          "Charger(M,n)\nBilan(M,n)",
          "Mat = Tableau[0..9,0..9] de entier",
        ),
        `Procédure Charger(@M : Mat, @n : entier)
Var i,j,x : entier
Début
 Répéter
  Lire(n)
 Jusqu'à (n>=3) ET (n<=10)
 Pour i de 0 à n-1 Faire
  Pour j de 0 à n-1 Faire
   Répéter
    Lire(x)
   Jusqu'à (x>=10) ET (x<=99)
   M[i,j] ← x
  Fin Pour
 Fin Pour
Fin
Procédure Bilan(M : Mat, n : entier)
Var i,j,s,a,b,v : entier
Début
s ← 0\na ← 0\nb ← 0\nPour i de 0 à n-1 Faire\n Pour j de 0 à n-1 Faire\n  Si ((i=0) ET (j=0)) OU (M[i,j] ${r ? "<" : ">"} v) Alors\n   v ← M[i,j]\n  Fin Si\n  s ← s+M[i,j]\n  Si i=j Alors\n   a ← a+M[i,j]\n  Fin Si\n  Si i+j=n-1 Alors\n   b ← b+M[i,j]\n  Fin Si\n Fin Pour\nFin Pour\nÉcrire(v)\nÉcrire(s)\nÉcrire(a)\nÉcrire(b)\nFin`,
        [4, 3, 10].map((n) => {
          const a =
              n === 4
                ? [
                    12, 10, 60, 10, 22, 14, 36, 11, 45, 93, 10, 18, 65, 71, 12,
                    86,
                  ]
                : seq(n * n).map((i) => 10 + ((13 * i + 6) % 90)),
            sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
          return [
            lines([
              ...(n === 3 ? [2, 11] : []),
              n,
              ...(n === 3 ? [9, 100] : []),
              ...a,
            ]),
            lines([
              (r ? Math.min : Math.max)(...a),
              sum(a),
              sum(seq(n).map((i) => a[i * n + i]!)),
              sum(seq(n).map((i) => a[i * n + n - i - 1]!)),
            ]),
          ];
        }),
        [matrix, procedure, loop],
      ),
  ),
  ex(
    11,
    ["Model and update a student", "Modéliser et modifier un élève"],
    [
      "Think of two everyday objects and list two properties for each. Pick a type for each property. A code and a mark are different kinds of number.",
      "Choisis deux objets du quotidien et cite deux propriétés pour chacun. Choisis un type par propriété. Un code et une moyenne sont des nombres de natures différentes.",
    ],
    table(
      [
        ["Object", "Objet"],
        ["Fields", "Champs"],
      ],
      ["Voiture", "matricule : chaîne, puissance : entier"],
      ["Livre", "titre : chaîne, prix : réel"],
    ),
    [
      "Read fields separately. Print the initial row before changing E.mg and print only the updated mark afterwards.",
      "Lis les champs séparément. Affiche la fiche avant de modifier E.mg puis affiche seulement la nouvelle moyenne.",
    ],
    (r) =>
      solve(
        [
          `Read code, surname, first name and real mark into E. Print the four fields together. Increase the mark by ${r ? "0.75" : "1.5"} and print it.`,
          `Lis code, nom, prénom et moyenne réelle dans E. Affiche les quatre champs ensemble. Augmente la moyenne de ${r ? "0,75" : "1,5"} et affiche-la.`,
        ],
        main(
          "E : Eleve",
          "□",
          "Eleve = Enregistrement\n c : entier\n n,p : chaîne\n mg : réel\nFin Eleve",
        ),
        `Lire(E.c)\nLire(E.n)\nLire(E.p)\nLire(E.mg)\nÉcrire(E.c,E.n,E.p,E.mg)\nE.mg ← E.mg+${r ? 0.75 : 1.5}\nÉcrire(E.mg)`,
        [
          [1234, "Elbahi", "Anis", 13.25],
          [7, "Ben Ali", "Nour", 0],
          [18, "Ferchichi", "Yassine", 16.5],
        ].map((a) => [
          lines(a),
          a.join(" ") + "\n" + (Number(a[3]) + (r ? 0.75 : 1.5)),
        ]),
        [record],
      ),
  ),
  ex(
    12,
    ["A developer and a date", "Un développeur et une date"],
    [
      "Define the date before the record that uses it. Five languages belong to an array, not five different fields.",
      "Définis la date avant la fiche qui l’utilise. Regroupe les cinq langages dans un tableau.",
    ],
    "Date → dt → d.dt.j\nprog[0] … prog[4]",
    [
      "Use a field selector for the nested date and an index for a language. Read every field before printing.",
      "Utilise un point pour la date imbriquée et un indice pour le langage. Lis tous les champs avant d’afficher.",
    ],
    (r) =>
      solve(
        [
          `Define Date (j,m,a), Dev (c,n,p,prog,dt,adrs) and variable d. Read code, surname, first name, five languages, day, month, year and address. Print each on its own line in that order${r ? ", reversing just the languages" : ""}.`,
          `Déclare Date (j,m,a), Dev (c,n,p,prog,dt,adrs) et la variable d. Lis code, nom, prénom, cinq langages, jour, mois, année et adresse. Affiche un champ par ligne dans cet ordre${r ? ", en inversant seulement les langages" : ""}.`,
        ],
        "Algorithme Profil\n□\nFin",
        `Type
 Date = Enregistrement
    j,m,a : entier
 Fin Date
 Langues = Tableau[0..4] de chaîne
 Dev = Enregistrement
    c : entier
    n,p : chaîne
    prog : Langues
    dt : Date
    adrs : chaîne
 Fin Dev
Var
    d : Dev
    i : entier
Début
 Lire(d.c)
 Lire(d.n)
 Lire(d.p)
 Pour i de 0 à 4 Faire
    Lire(d.prog[i])
 Fin Pour
 Lire(d.dt.j,d.dt.m,d.dt.a)
 Lire(d.adrs)
 Écrire(d.c)
 Écrire(d.n)
 Écrire(d.p)
 Pour i de ${r ? "4 à 0 Pas -1" : "0 à 4"} Faire
    Écrire(d.prog[i])
 Fin Pour
 Écrire(d.dt.j)
 Écrire(d.dt.m)
 Écrire(d.dt.a)
 Écrire(d.adrs)`,
        [
          [
            1,
            "Ben",
            "Rim",
            "C",
            "R",
            "Go",
            "Python",
            "Ada",
            1,
            2,
            2001,
            "Sfax",
          ],
          [
            37,
            "Bahri",
            "Ali",
            "SQL",
            "JS",
            "TS",
            "C",
            "Java",
            31,
            12,
            1990,
            "La Marsa",
          ],
        ].map((a) => [
          lines(a),
          lines([
            ...a.slice(0, 3),
            ...(r ? a.slice(3, 8).reverse() : a.slice(3, 8)),
            ...a.slice(8),
          ]),
        ]),
        [record, array],
      ),
  ),
  ex(
    13,
    ["Admissions by merit", "Admission par ordre de mérite"],
    [
      "A swap moves all information belonging to a pupil. A tie leaves input order unchanged.",
      "Un échange déplace toutes les données d’un élève. Une égalité préserve l’ordre initial.",
    ],
    "Lina 12 · Yassine 15 · Azza 12 → Yassine · Lina · Azza",
    [
      "Use a strict comparison for descending bubble sort. Apply the threshold only when displaying.",
      "Utilise une comparaison stricte pour le tri à bulles décroissant. Applique le seuil seulement à l’affichage.",
    ],
    (r) =>
      solve(
        [
          `Write Saisir(@T : Tab, @n : entier), Trier(@T : Tab, n : entier) and Afficher(T : Tab, n : entier). Validate n (3–39). Read code, full name and mark (retry outside 0–20) for each pupil. Bubble-sort whole records by decreasing mark. Print code, name and mark together for each mark ≥ ${r ? 12 : 10}, in stable order.`,
          `Écris Saisir(@T : Tab, @n : entier), Trier(@T : Tab, n : entier) et Afficher(T : Tab, n : entier). Valide n (3 à 39). Lis code, nom complet et moyenne (à relire hors de [0,20]) de chaque élève. Trie les fiches entières à bulles par moyenne décroissante. Affiche code, nom et moyenne ensemble pour chaque moyenne ≥ ${r ? 12 : 10}, en conservant l’ordre des ex æquo.`,
        ],
        moduleFrame(
          "T : Tab\nn : entier",
          "Saisir(T,n)\nTrier(T,n)\nAfficher(T,n)",
          "Eleve = Enregistrement\n c : entier\n np : chaîne\n mg : réel\nFin Eleve\nTab = Tableau[0..38] de Eleve",
        ),
        `Procédure Saisir(@T : Tab, @n : entier)
Var i : entier
Début
Répéter
 Lire(n)
Jusqu'à (n>=3) ET (n<=39)
Pour i de 0 à n-1 Faire
 Lire(T[i].c)
 Lire(T[i].np)
 Répéter
  Lire(T[i].mg)
 Jusqu'à (T[i].mg>=0) ET (T[i].mg<=20)
Fin Pour
Fin
Procédure Trier(@T : Tab, n : entier)
Var i,j : entier
 v : Eleve
Début
Pour i de 1 à n-1 Faire
 Pour j de 0 à n-1-i Faire
  Si T[j].mg < T[j+1].mg Alors
   v ← T[j]
   T[j] ← T[j+1]
   T[j+1] ← v
  Fin Si
 Fin Pour
Fin Pour
Fin
Procédure Afficher(T : Tab, n : entier)
Var i : entier
Début
Pour i de 0 à n-1 Faire
 Si T[i].mg >= ${r ? 12 : 10} Alors
  Écrire(T[i].c,T[i].np,T[i].mg)
 Fin Si
Fin Pour
Fin`,
        [
          [10, 12, 10, 16.5, 9],
          [1, 4, 8],
          [20, 7, 15, 15],
          seq(39).map((i) => i % 21),
        ].map((a, k) => {
          const rows = a.map((x, i) => [100 + i, "Nom " + i, x]);
          return [
            lines([
              ...(k === 2 ? [40, 2] : []),
              a.length,
              ...rows.flat(),
            ]).replace("Nom 0\n20", "Nom 0\n-1\n21\n20"),
            lines(
              rows
                .filter((x) => Number(x[2]) >= (r ? 12 : 10))
                .sort((x, y) => Number(y[2]) - Number(x[2]))
                .map((v) => v.join(" ")),
            ),
          ];
        }),
        [record, procedure, loop, adjacent()],
      ),
  ),
];
function adjacent() {
  return grade(
    "Exchange adjacent cells",
    "Échanger des voisins",
    (runs) =>
      runs.every((x) => !x.actions.includes("distantMove")) &&
      runs.some((x) => x.actions.includes("adjacentMove")),
  );
}
function marks(sel: boolean, r: boolean) {
  const lo = sel ? 3 : 6,
    hi = sel ? 40 : 39,
    method = sel ? "Tri_selection" : "Bulles",
    op = r ? "<" : ">";
  const a = sel ? "i" : "j",
    b = sel ? "k" : "j+1";
  const swap = `v ← T[${a}]\n      T[${a}] ← T[${b}]\n      T[${b}] ← v`;
  return solve(
    [
      `Write all four procedures. Validate n (${lo}–${hi}) and n real marks (0–20). Print one mark per line before and after ${sel ? "selection" : "bubble"} sort in ${r ? "descending" : "ascending"} order.`,
      `Écris les quatre procédures. Valide n (${lo} à ${hi}) et n moyennes réelles (0 à 20). Affiche une moyenne par ligne avant et après tri ${sel ? "par sélection" : "à bulles"} ${r ? "décroissant" : "croissant"}.`,
    ],
    moduleFrame(
      "T : Tab\nn : entier",
      `Saisir(n)\nRemplir(T,n)\nAfficher(T,n)\n${method}(T,n)\nAfficher(T,n)`,
      "Tab = Tableau[0..39] de réel",
    ),
    `Procédure Saisir(@n : entier)
Début
 Répéter
  Lire(n)
 Jusqu'à (n>=${lo}) ET (n<=${hi})
Fin
Procédure Remplir(@T : Tab, n : entier)
Var i : entier
Début
 Pour i de 0 à n-1 Faire
  Répéter
   Lire(T[i])
  Jusqu'à (T[i]>=0) ET (T[i]<=20)
 Fin Pour
Fin
Procédure Afficher(T : Tab, n : entier)
Var i : entier
Début
 Pour i de 0 à n-1 Faire
  Écrire(T[i])
 Fin Pour
Fin
Procédure ${method}(@T : Tab, n : entier)
Var i,j,k : entier
    v : réel
Début
${
  sel
    ? ` Pour i de 0 à n-2 Faire
  k ← i
  Pour j de i+1 à n-1 Faire
   Si T[k] ${op} T[j] Alors
    k ← j
   Fin Si
  Fin Pour
  Si i <> k Alors
      ${swap}
  Fin Si
 Fin Pour`
    : ` Pour i de 1 à n-1 Faire
  Pour j de 0 à n-i-1 Faire
   Si T[j] ${op} T[j+1] Alors
      ${swap}
   Fin Si
  Fin Pour
 Fin Pour`
}
Fin`,
    [
      [9, 12.5, 4, 0, 20, 9],
      seq(lo),
      seq(lo).reverse(),
      seq(hi).map((i) => i % 21),
    ].map((a, i) => [
      lines([
        ...(i === 1 ? [lo - 1, hi + 1] : []),
        a.length,
        ...(i === 1 ? [-1, 21] : []),
        ...a,
      ]),
      lines([...a, ...[...a].sort((x, y) => (r ? y - x : x - y))]),
    ]),
    [
      procedure,
      array,
      sel
        ? grade(
            "Select before swapping",
            "Sélectionner avant l’échange",
            (runs) =>
              runs.some((x) => x.actions.includes("distantMove")) &&
              runs.every((x) => x.moves < x.inputs),
          )
        : adjacent(),
    ],
  );
}
