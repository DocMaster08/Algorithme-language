import {
  type Course,
  add,
  more,
  run,
  program,
  lines,
  series,
  code,
  table,
  same,
  note,
  flow,
  loop,
  input,
  array,
  matrix,
  feature,
  branch,
  some,
  grade,
} from "./kit.js";
export function extend(p: Course) {
  more(
    p,
    "facDeclare",
    table(
      [
        ["Meaning", "Sens"],
        ["Course notation", "Notation du cours"],
        ["Reason", "Raison"],
      ],
      [
        ["Account number", "Numéro de compte"],
        "numero_2",
        ["Digit after a letter", "Chiffre après une lettre"],
      ],
      [
        ["First attempt", "Premier essai"],
        "2eme",
        ["Starts with a digit", "Commence par un chiffre"],
      ],
      [
        ["Repair", "Correction"],
        "essai_2",
        ["One name, no spaces", "Un seul nom sans espaces"],
      ],
    ),
    note(
      "For the course’s portable notation, use letters A–Z, digits and _. Never start with a digit. Keep keywords for instructions. The editor also accepts accented letters.",
      "Pour la notation portable du cours, utilise les lettres A à Z, les chiffres et _. Ne commence jamais par un chiffre. Réserve les mots-clés aux instructions. L’éditeur accepte aussi les lettres accentuées.",
    ),
  );
  add(
    p,
    "facArithmetic",
    ["Swap without losing a value", "Permuter sans perdre une valeur"],
    [
      "Evaluate the right side of an assignment before changing the destination. Once x receives y, the old x is gone unless you saved it.",
      "Calcule le membre droit avant de modifier la destination. Dès que x reçoit y, son ancienne valeur est perdue si tu ne l’as pas gardée.",
    ],
    [
      table(
        [["After", "Après"], same("x"), same("y"), same("tmp")],
        ["Lire(x,y)", "8", "3", "—"],
        ["tmp ← x", "8", "3", "8"],
        ["x ← y", "3", "3", "8"],
        ["y ← tmp", "3", "8", "8"],
      ),
    ],
    [
      "Which variable will be overwritten first?",
      "Quelle variable sera écrasée en premier ?",
    ],
    [
      "Copy it to tmp, move the other value, then restore the copy.",
      "Copie-la dans tmp, déplace l’autre valeur puis utilise la copie.",
    ],
    (r) =>
      run(
        [
          `Swap the two integers${r ? ", then double the new x" : ""}. The supplied code prints x−y before and after your work, then x and y separately.`,
          `Permute les deux entiers${r ? " puis double la nouvelle valeur de x" : ""}. Le cadre affiche x−y avant et après ton code, puis x et y séparément.`,
        ],
        program(
          "x,y,tmp : Entier",
          "Lire(x,y)\nÉcrire(x-y)\n□\nÉcrire(x-y)\nÉcrire(x)\nÉcrire(y)",
        ),
        "tmp ← x\nx ← y\ny ← tmp" + (r ? "\nx ← x*2" : ""),
        [
          [7, 2],
          [0, -3],
          [5, 5],
          [-8, 4],
        ].map(([x, y]) => [
          lines([x!, y!]),
          lines([x! - y!, (r ? 2 : 1) * y! - x!, (r ? 2 : 1) * y!, x!]),
        ]),
        [input],
        [
          "The old x moves into y. The old y becomes x before any further calculation.",
          "L’ancien x passe dans y. L’ancien y devient x avant tout autre calcul.",
        ],
      ),
  );
  more(
    p,
    "facArithmetic",
    note(
      "For 5, 2 and 4 the sum is 11 and the product is 40. Keep 11/3 as a real. DIV drops the fractional part and Arrondi chooses the nearest integer.",
      "Pour 5, 2 et 4 la somme vaut 11 et le produit 40. Conserve 11/3 comme réel. DIV supprime la partie fractionnaire et Arrondi donne l’entier le plus proche.",
    ),
  );
  add(
    p,
    "facCalendar",
    ["Count down to month end", "Compter jusqu’à la fin du mois"],
    [
      "Separate the length of the month from the day being counted. On 29 February 2024 there are zero days after today in that month.",
      "Distingue la durée du mois et le jour compté. Le 29 février 2024 il reste zéro jour après aujourd’hui dans ce mois.",
    ],
    [
      table(
        [
          same("j / m / a"),
          ["Length", "Durée"],
          ["After today", "Après ce jour"],
        ],
        ["27 / 2 / 1900", "28", "1"],
        ["27 / 2 / 2000", "29", "2"],
        ["30 / 4 / 2025", "30", "0"],
      ),
    ],
    [
      "Start with a common 31-day month.",
      "Pars d’un mois ordinaire de 31 jours.",
    ],
    [
      "Separate February and the four 30-day months. Use MOD for century exceptions.",
      "Isole février et les quatre mois de 30 jours. Utilise MOD pour les exceptions des siècles.",
    ],
    (r) =>
      run(
        [
          `Given a valid day, month and year, print the month length, then the days left ${r ? "including today" : "after today"}, one number per line.`,
          `Pour un jour, un mois et une année valides, affiche la durée du mois puis les jours restants ${r ? "en incluant aujourd’hui" : "après aujourd’hui"}, un nombre par ligne.`,
        ],
        program("j,m,a,d : Entier", "Lire(j,m,a)\n□"),
        `d ← 31
Si m=2 Alors
 d ← 28
 Si (a MOD 400=0) OU ((a MOD 4=0) ET (a MOD 100 # 0)) Alors
  d ← 29
 FinSi
Sinon
 Si (m=4) OU (m=6) OU (m=9) OU (m=11) Alors
  d ← 30
 FinSi
FinSi
Écrire(d)
Écrire(d-j${r ? "+1" : ""})`,
        [
          [28, 2, 2024],
          [26, 2, 1900],
          [29, 2, 2000],
          [31, 12, 2025],
          [1, 1, 2024],
          ...[4, 6, 9, 11].map((m) => [29, m, 2023]),
        ].map((data) => {
          const d = new Date(Date.UTC(data[2]!, data[1]!, 0)).getUTCDate();
          return [lines(data), lines([d, d - data[0]! + Number(r)])];
        }),
        [
          branch,
          feature("Test leap years", "Tester les années bissextiles", "MOD"),
        ],
        [
          "Subtract the day from the length. Include one extra day only if today counts.",
          "Soustrais le jour à la durée. Ajoute un jour uniquement si aujourd’hui compte.",
        ],
      ),
  );
  add(
    p,
    "facPerfect",
    ["Search a whole interval", "Parcourir tout un intervalle"],
    [
      "A fresh sum belongs to each candidate. Start at 2 so that 1 is a proper divisor. Pair d with n DIV d to avoid a full scan of every candidate.",
      "Chaque candidat a son propre cumul. Pars de 2 pour que 1 soit un diviseur propre. Associe d à n DIV d pour éviter un parcours complet à chaque essai.",
    ],
    [
      table(
        [same("n"), same("d"), same("n DIV d"), ["Add", "Ajouter"]],
        ["36", "2", "18", "2 + 18"],
        ["36", "3", "12", "3 + 12"],
        ["36", "6", "6", "6"],
      ),
    ],
    [
      "Never add the candidate itself.",
      "N’ajoute jamais le candidat lui-même.",
    ],
    [
      "Visit d while d*d ≤ n. Include a paired divisor once when both factors coincide.",
      "Continue tant que d*d ≤ n. Ne compte qu’une fois deux facteurs égaux.",
    ],
    (r) =>
      run(
        [
          `Read a bound b (2–1000). Find every perfect integer strictly below b. Print ${r ? "their count" : "each on its own line, in increasing order"}.`,
          `Lis la borne b (2 à 1000). Cherche tous les entiers parfaits strictement inférieurs à b. Affiche ${r ? "leur nombre" : "chacun sur une ligne, par ordre croissant"}.`,
        ],
        program("b,n,d,s,k : Entier", "Lire(b)\n□"),
        `k ← 0
Pour n de 2 à b-1 Faire
 s ← 1
 d ← 2
 TantQue d*d<=n Faire
  Si n MOD d=0 Alors
   s ← s+d
   Si d*d # n Alors
    s ← s+n DIV d
   FinSi
  FinSi
  d ← d+1
 FinTQ
 Si s=n Alors
  ${r ? "k ← k+1" : "Écrire(n)"}
 FinSi
FinPour${r ? "\nÉcrire(k)" : ""}`,
        [30, 2, 6, 7, 28, 496, 1000].map((b) => {
          const a = [6, 28, 496].filter((x) => x < b);
          return [String(b), r ? String(a.length) : lines(a)];
        }),
        [loop, feature("Test exact divisors", "Tester les diviseurs", "MOD")],
        [
          "Each outer pass resets the sum. At 1000 the qualifying values are 6, 28 and 496.",
          "Chaque tour extérieur réinitialise la somme. Pour 1000 on retient 6, 28 et 496.",
        ],
        "nested",
      ),
  );
  more(
    p,
    "facPerfect",
    table(
      [
        ["Known in advance", "Connu au départ"],
        ["Loop", "Boucle"],
        ["Initial state", "État initial"],
      ],
      ["n!", "Pour i de 1 à n", "p ← 1"],
      ["xʸ", "Pour i de 1 à y", "p ← 1"],
      ["d² ≤ n", "TantQue", "d ← 2"],
    ),
    note(
      "Multiply by i for a factorial and by the same x for a power. Zero iterations preserve 1 in either case.",
      "Multiplie par i pour la factorielle et par le même x pour une puissance. Zéro passage conserve 1 dans les deux cas.",
    ),
  );
  add(
    p,
    "facSubtract",
    ["Count the reductions", "Compter les réductions"],
    [
      "A loop guard protects the equal-input case. One subtraction decreases the sum of the two positive values. This explains why the loop stops.",
      "Le test d’entrée protège le cas de deux valeurs égales. Chaque soustraction diminue la somme des deux valeurs positives. Voilà pourquoi la boucle termine.",
    ],
    [flow(same("(12,9)"), same("(3,9)"), same("(3,6)"), same("(3,3)"))],
    [
      "Only one operand changes per pass.",
      "Un seul opérande change à chaque tour.",
    ],
    [
      "Subtract the smaller from the larger. Count after the conditional.",
      "Soustrais le plus petit du plus grand. Compte après la condition.",
    ],
    (r) =>
      run(
        [
          `Read a,b (1–200). Use successive subtractions to print their PGCD and then the number of ${r ? "changes to a alone" : "subtractions"}, on separate lines.`,
          `Lis a,b (1 à 200). Par soustractions successives affiche leur PGCD puis le nombre de ${r ? "modifications de a uniquement" : "soustractions"}, sur deux lignes.`,
        ],
        program("a,b,k : Entier", "Lire(a,b)\n□"),
        `k ← 0
TantQue a # b Faire
 Si a>b Alors
  a ← a-b
  k ← k+1
 Sinon
  b ← b-a${r ? "" : "\n  k ← k+1"}
 FinSi
FinTQ
Écrire(a)
Écrire(k)`,
        [
          [18, 12],
          [9, 9],
          [2, 13],
          [99, 3],
          [49, 14],
        ].map((data) => {
          let a = data[0]!,
            b = data[1]!,
            k = 0;
          while (a !== b) {
            if (a > b) {
              a -= b;
              k++;
            } else {
              b -= a;
              if (!r) k++;
            }
          }
          return [lines(data), lines([a, k])];
        }),
        [
          loop,
          grade(
            "Use subtraction without remainders",
            "Soustraire sans utiliser les restes",
            (runs) =>
              runs.every((x) => !x.used.includes("MOD")) &&
              runs.some((x) => x.used.includes("MINUS")),
          ),
        ],
        [
          "The final value is shared. Counting only one branch measures which side changed.",
          "La valeur finale est commune. Compter une seule branche indique quel côté a changé.",
        ],
      ),
  );
  more(
    p,
    "facAbove",
    note(
      "For 4, 5, 5 and 5 the mean is 4.75. Three marks exceed it. Rounding the mean to 5 before the comparison would give zero.",
      "Pour 4, 5, 5 et 5 la moyenne vaut 4,75. Trois notes la dépassent. Arrondir d’abord à 5 donnerait zéro.",
    ),
  );
  add(
    p,
    "facBank",
    ["From one operation to a journal", "D’une opération au journal"],
    [
      "Each transaction finds the same column in two arrays. An unknown account changes nothing. F ends the journal immediately, so it has no number or amount.",
      "Chaque transaction utilise la même colonne de deux tableaux. Un compte inconnu ne change rien. F clôt immédiatement le journal, sans numéro ni montant.",
    ],
    [
      table(
        [["Command", "Commande"], same("C56"), same("A7")],
        ["—", "40", "15"],
        ["D C56 8", "48", "15"],
        ["E A7 17", "48", "15"],
        ["F", "48", "15"],
      ),
    ],
    [
      "Read the command before asking for its data.",
      "Lis la commande avant de demander ses données.",
    ],
    [
      "After every D or E, find the account and test the available balance before debiting.",
      "Après chaque D ou E, retrouve le compte et teste le solde avant un retrait.",
    ],
    (r) =>
      run(
        [
          `Read D (deposit), E (withdraw), or F. For D/E also read an account code then a nonnegative integer amount. Reject unknown accounts and overdrafts. At F print balances in array order${r ? ", then the number of rejected operations" : ""}, one per line.`,
          `Lis D (dépôt), E (retrait) ou F. Pour D/E lis aussi le code du compte puis un montant entier positif ou nul. Refuse comptes inconnus et découverts. À F affiche les soldes dans l’ordre du tableau${r ? ", puis le nombre de refus" : ""}, un par ligne.`,
        ],
        program(
          "numero : Tableau[1..2] de Chaine\nsolde : Tableau[1..2] de Entier\nop : Caractère\nx : Chaine\ni,m,k : Entier",
          'numero[1] ← "C56"\nnumero[2] ← "A7"\nsolde[1] ← 40\nsolde[2] ← 15\n□',
        ),
        `k ← 0
Lire(op)
TantQue op # 'F' Faire
 Lire(x)
 Lire(m)
 i ← 1
 TantQue (i<=2) ET (numero[i] # x) Faire
  i ← i+1
 FinTQ
 Si i>2 Alors
  k ← k+1
 Sinon
  Si op='D' Alors
   solde[i] ← solde[i]+m
  Sinon
   Si m<=solde[i] Alors
    solde[i] ← solde[i]-m
   Sinon
    k ← k+1
   FinSi
  FinSi
 FinSi
 Lire(op)
FinTQ
Écrire(solde[1])
Écrire(solde[2])${r ? "\nÉcrire(k)" : ""}`,
        [
          ["D C56 8 E A7 17 F", "48 15 1"],
          ["F", "40 15 0"],
          ["E C56 40 D X 1 D A7 7 F", "0 22 1"],
          ["E A7 3 E A7 14 D C56 4 E C56 7 F", "37 12 1"],
        ].map(([i, o]) => [
          lines(i!.split(" ")),
          lines(o!.split(" ").slice(0, r ? 3 : 2)),
        ]),
        [loop, array, branch],
        [
          "Look up the code before reading a balance. Check the bounds before indexing.",
          "Cherche le code avant de consulter le solde. Vérifie la borne avant l’accès.",
        ],
      ),
  );
  add(
    p,
    "facGrid",
    ["Transform both diagonals", "Transformer les deux diagonales"],
    [
      "With indices starting at 1, row i meets columns i and n+1−i. In an odd square they coincide in the middle.",
      "En base 1, la ligne i rencontre les colonnes i et n+1−i. Dans un carré impair elles coïncident au centre.",
    ],
    [code("1 2 3     0 2 0\n4 5 6  →  4 0 6\n7 8 9     0 8 0")],
    [
      "Both indices must stay between 1 and n.",
      "Les deux indices restent entre 1 et n.",
    ],
    [
      "Use one pass over rows. Check the two columns in that row.",
      "Parcours les lignes une fois. Repère les deux colonnes sur chaque ligne.",
    ],
    (r) =>
      run(
        [
          `Set both diagonals of M (1 ≤ n ≤ 8) to ${r ? 1 : 0}. Leave the other values unchanged. The caller prints the matrix in row order.`,
          `Mets les deux diagonales de M (1 ≤ n ≤ 8) à ${r ? 1 : 0}. Conserve les autres valeurs. Le cadre affiche la matrice ligne par ligne.`,
        ],
        program(
          "M : Tableau[1..8,1..8] de Entier\ni,j,n : Entier",
          "Lire(n)\nPour i de 1 à n Faire\n Pour j de 1 à n Faire\n  Lire(M[i,j])\n FinPour\nFinPour\n□\nPour i de 1 à n Faire\n Pour j de 1 à n Faire\n  Écrire(M[i,j])\n FinPour\nFinPour",
        ),
        `Pour i de 1 à n Faire
 M[i,i] ← ${Number(r)}
 M[i,n+1-i] ← ${Number(r)}
FinPour`,
        [3, 1, 2, 4, 8].map((n) => {
          const a = series(n * n);
          return [
            lines([n, ...a]),
            lines(
              a.map((x, i) => {
                const j = i % n,
                  k = Math.floor(i / n);
                return j === k || j + k === n - 1 ? Number(r) : x;
              }),
            ),
          ];
        }),
        [matrix, loop],
        [
          "The two writes agree in the centre. This takes n passes even though the caller prints n² cells.",
          "Les deux écritures coïncident au centre. Il suffit de n tours même si le cadre affiche n² cases.",
        ],
      ),
  );
  add(
    p,
    "facBishop",
    ["Mark the whole board", "Marquer tout l’échiquier"],
    [
      "On either diagonal the vertical and horizontal distances are equal. Absolute values let one comparison cover all four directions.",
      "Sur les deux diagonales les distances verticale et horizontale sont égales. Les valeurs absolues couvrent les quatre directions en une seule comparaison.",
    ],
    [code("(3,4) → (5,2)    |5−3| = |2−4|\n(3,4) → (6,2)    |6−3| ≠ |2−4|")],
    [
      "Test a proposed square (i,j) against the origin (a,b).",
      "Compare une case (i,j) au départ (a,b).",
    ],
    [
      "At the origin both distances are zero. Decide separately whether to include it.",
      "Au départ les distances sont nulles. Décide séparément s’il faut l’inclure.",
    ],
    (r) =>
      run(
        [
          `Read row a and column b (1–8). Fill M with 1 on the bishop’s diagonals, ${r ? "excluding" : "including"} its starting square. Put 0 elsewhere. Use two nested loops.`,
          `Lis la ligne a et la colonne b (1 à 8). Mets 1 sur les diagonales du fou, ${r ? "sauf sur" : "y compris sur"} la case de départ. Mets 0 ailleurs. Utilise deux boucles imbriquées.`,
        ],
        program(
          "M : Tableau[1..8,1..8] de Entier\ni,j,a,b : Entier",
          "Lire(a,b)\n□\nPour i de 1 à 8 Faire\n Pour j de 1 à 8 Faire\n  Écrire(M[i,j])\n FinPour\nFinPour",
        ),
        `Pour i de 1 à 8 Faire
 Pour j de 1 à 8 Faire
  Si (Abs(i-a)=Abs(j-b))${r ? " ET (i # a)" : ""} Alors
   M[i,j] ← 1
  Sinon
   M[i,j] ← 0
  FinSi
 FinPour
FinPour`,
        [
          [1, 1],
          [4, 5],
          [2, 8],
          [7, 3],
        ].map(([a, b]) => [
          lines([a!, b!]),
          lines(
            series(8).flatMap((i) =>
              series(8).map((j) =>
                Number(
                  Math.abs(i - a!) === Math.abs(j - b!) && (!r || i !== a),
                ),
              ),
            ),
          ),
        ]),
        [matrix, branch],
        [
          "Equal absolute distances mark an entire X. Only the origin has zero distance.",
          "Deux distances absolues égales forment un X. Seule la case de départ a une distance nulle.",
        ],
        "nested",
      ),
  );
}
