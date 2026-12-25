import type { PageId } from "./curriculum.js";
import { table, same, type Concept } from "./model.js";
import {
  array,
  loop,
  record,
  binaryFile,
  digits,
  recurse,
  recursiveProc,
  procedure,
  feature,
  branch,
  matrix,
} from "@algo/grading";
import { sample, program, pair, task, lines } from "./application-kit.js";

export function advanced(): [PageId, Concept][] {
  const entries: [PageId, Concept][] = [];
  const add = (id: PageId, c: Concept) => entries.push([id, c]);
  add(
    "armstrong",
    pair(
      [
        "Choose the contribution of a digit",
        "Choisir la contribution d’un chiffre",
      ],
      [
        "The loop is the same for both sums. Decide whether each extracted digit contributes its value or its cube.",
        "La boucle est commune aux deux sommes. Décide si chaque chiffre extrait apporte sa valeur ou son cube.",
      ],
      sample("23", "3 + 2 = 5", "27 + 8 = 35"),
      [
        "Take the last digit with MOD 10.",
        "Isole le dernier chiffre avec MOD 10.",
      ],
      [
        "Remove it with DIV 10 after updating the sum.",
        "Retire-le avec DIV 10 après avoir actualisé le cumul.",
      ],
      (cube) =>
        task(
          cube
            ? [
                "Print the sum of the cubes of the digits of n (0–9999). Use a loop, MOD and DIV.",
                "Affiche la somme des cubes des chiffres de n (0 à 9999) avec une boucle, MOD et DIV.",
              ]
            : [
                "Print the ordinary sum of the digits of n (0–9999). Use a loop, MOD and DIV.",
                "Affiche la somme simple des chiffres de n (0 à 9999) avec une boucle, MOD et DIV.",
              ],
          program("n,d,s : entier", "Lire(n)\n□"),
          `s ← 0\nTant que n > 0 Faire\n    d ← n MOD 10\n    s ← s+${cube ? "d*d*d" : "d"}\n    n ← n DIV 10\nFin Tant que\nÉcrire(s)`,
          [1025, 0, 7, 9999, 153].map((n) => [
            String(n),
            String(
              [...String(n)].reduce(
                (s, d) => s + Number(d) ** (cube ? 3 : 1),
                0,
              ),
            ),
          ]),
          [loop, digits],
          "s ← 0\nTant que n > 0 Faire\n    d ← …",
          [
            "Zero keeps the initial sum. Each pass uses one digit and shortens the number.",
            "Zéro conserve la somme initiale. Chaque passage traite un chiffre et raccourcit le nombre.",
          ],
        ),
    ),
  );

  add(
    "perfectFile",
    pair(
      ["Filter a typed file", "Filtrer un fichier typé"],
      [
        "The outer loop reads one stored number. Inside it, restart the divisor sum for that number. Print only after all candidates have been tested.",
        "La boucle externe lit un entier du fichier. À l’intérieur, réinitialise la somme de ses diviseurs. Affiche seulement après le dernier test.",
      ],
      sample("6  9  28", "6 → 6, 9 → 4, 28 → 28", "6  28"),
      [
        "Check Fin_fichier before each read.",
        "Teste Fin_fichier avant chaque lecture.",
      ],
      [
        "Keep the comparison inside the file loop, after the divisor loop.",
        "Place la comparaison dans la boucle du fichier après celle des diviseurs.",
      ],
      (other) =>
        task(
          [
            `Read the whole open file of positive integers. Using nested loops, print each ${other ? "non-perfect" : "perfect"} value followed by the word ${other ? "autre" : "parfait"} on the same line. Keep repeats.`,
            `Lis tout le fichier ouvert d’entiers positifs. Avec deux boucles imbriquées, affiche chaque nombre ${other ? "non parfait" : "parfait"} suivi du mot ${other ? "autre" : "parfait"} sur la même ligne. Conserve les répétitions.`,
          ],
          program(
            "f : fichier de entier\nn,i,x,d,s : entier",
            'Lire(n)\nOuvrir("n.dat",f,"wb")\nPour i de 1 à n Faire\n    Lire(x)\n    Écrire(f,x)\nFin Pour\nFermer(f)\nOuvrir("n.dat",f,"rb")\n□\nFermer(f)',
          ),
          `Tant que Non Fin_fichier(f) Faire\n    Lire(f,x)\n    s ← 0\n    Pour d de 1 à x-1 Faire\n        Si x MOD d = 0 Alors\n            s ← s+d\n        Fin Si\n    Fin Pour\n    Si s ${other ? "<>" : "="} x Alors\n        Écrire(x,"${other ? "autre" : "parfait"}")\n    Fin Si\nFin Tant que`,
          [[6, 9, 28], [1, 6, 6, 12], [28, 2, 3, 496, 7], []].map((a) => [
            lines([a.length, ...a]),
            lines(
              a
                .filter((x) => [6, 28, 496].includes(x) !== other)
                .map((x) => x + (other ? " autre" : " parfait")),
            ),
          ]),
          [binaryFile, loop],
          "Tant que Non Fin_fichier(f) Faire\n    Lire(f,x)\n    s ← 0\n    …",
          [
            "The read advances the file. Resetting s prevents one number’s divisors from affecting the next.",
            "La lecture avance dans le fichier. Remettre s à zéro évite de transmettre une somme au nombre suivant.",
          ],
          "nested",
        ),
    ),
  );

  add(
    "rankSort",
    pair(
      ["Write each rank once", "Écrire chaque rang une fois"],
      [
        "With duplicates, two equal values need different ranks. Count equal values only to the left of the current index.",
        "Deux valeurs égales ont besoin de rangs distincts. Compte les valeurs égales seulement à gauche de l’indice courant.",
      ],
      table(
        [same("i"), same("T[i]"), same("Rang")],
        ["0", "4", "1"],
        ["1", "2", "0"],
        ["2", "4", "2"],
      ),
      [
        "Count how many values must precede T[i].",
        "Compte les valeurs qui doivent précéder T[i].",
      ],
      [
        "For a tie use j < i. Store in V only after scanning every j.",
        "Pour une égalité, utilise j < i. Écris dans V après avoir parcouru tous les j.",
      ],
      (desc) =>
        task(
          [
            `Use nested loops to compute each ${desc ? "descending" : "ascending"} rank R[i] starting at 0, breaking ties by original order. Set V[R[i]] to T[i]. Keep T intact (1 ≤ n ≤ 12).`,
            `Calcule par boucles imbriquées chaque rang ${desc ? "décroissant" : "croissant"} R[i] à partir de 0, en conservant l’ordre initial des ex æquo. Place T[i] dans V[R[i]]. Préserve T (1 ≤ n ≤ 12).`,
          ],
          program(
            "T,R,V : Tableau[0..11] de entier\ni,j,n,k : entier",
            "Lire(n)\nPour i de 0 à n-1 Faire\n    Lire(T[i])\nFin Pour\n□\nPour i de 0 à n-1 Faire\n    Écrire(T[i],R[i],V[i])\nFin Pour",
          ),
          `Pour i de 0 à n-1 Faire\n    k ← 0\n    Pour j de 0 à n-1 Faire\n        Si (T[j] ${desc ? ">" : "<"} T[i]) OU ((T[j] = T[i]) ET (j < i)) Alors\n            k ← k+1\n        Fin Si\n    Fin Pour\n    R[i] ← k\n    V[k] ← T[i]\nFin Pour`,
          [
            [3, 2, 3, 1],
            [0],
            [4, 4, 4],
            [-2, 1, 2, -2, 0],
            [8, 3, 1, 2, 3, 6, 2, 5, 4, 1, -1, 3],
          ].map((a) => {
            const order = a
              .map((_, i) => i)
              .sort((i, j) => (a[i]! - a[j]!) * (desc ? -1 : 1));
            return [
              lines([a.length, ...a]),
              lines(
                a.map((x, i) => [x, order.indexOf(i), a[order[i]!]].join(" ")),
              ),
            ];
          }),
          [array, loop],
          "Pour i de 0 à n-1 Faire\n    k ← 0\n    Pour j de 0 à … Faire",
          [
            "The inner loop assigns each occurrence its own slot. Saving R lets you verify every destination independently of the sorted values.",
            "La boucle interne réserve une place par occurrence. R permet de vérifier chaque destination indépendamment des valeurs triées.",
          ],
          "nested",
        ),
    ),
  );

  add(
    "digitText",
    pair(
      ["Count by shrinking the string", "Compter en raccourcissant la chaîne"],
      [
        "The empty string contributes zero. On each call count the first character if it qualifies, then pass the suffix starting at index 1.",
        "La chaîne vide apporte zéro. À chaque appel, compte le premier caractère s’il convient puis transmets le suffixe à partir de l’indice 1.",
      ],
      sample("B4A", "4A", "A", '""'),
      ["Start with the empty string.", "Commence par la chaîne vide."],
      [
        "Add either 0 or 1 to the result of the call on the shorter string.",
        "Ajoute 0 ou 1 au résultat de l’appel sur la chaîne raccourcie.",
      ],
      (letters) =>
        task(
          [
            `Write the full recursive function Compte(ch : chaîne) : entier to count ${letters ? "uppercase letters A to Z" : "digits 0 to 9"}. Input contains letters and digits.`,
            `Écris toute la fonction récursive Compte(ch : chaîne) : entier pour compter les ${letters ? "majuscules de A à Z" : "chiffres de 0 à 9"}. L’entrée contient des lettres et des chiffres.`,
          ],
          "□\n" + program("s : chaîne", "Lire(s)\nÉcrire(Compte(s))"),
          `Fonction Compte(ch : chaîne) : entier\nVar k : entier\nDébut\n    Si Long(ch) = 0 Alors\n        Retourner 0\n    Sinon\n        k ← 0\n        Si (ch[0] >= "${letters ? "A" : "0"}") ET (ch[0] <= "${letters ? "Z" : "9"}") Alors\n            k ← 1\n        Fin Si\n        Retourner k+Compte(Sous_chaine(ch,1,Long(ch)))\n    Fin Si\nFin`,
          ["B20a3", "0", "X", "AZ09", "abcd", "0090"].map((ch) => [
            ch,
            String(
              [...ch].filter((c) => (letters ? /[A-Z]/ : /[0-9]/).test(c))
                .length,
            ),
          ]),
          [recurse],
          "Fonction Compte(ch : chaîne) : entier\n…\nDébut\n    Si Long(ch) = 0 Alors\n        …",
          [
            "Test for the empty string before reading ch[0]. The suffix omits exactly one character, so the calls terminate.",
            "Teste la chaîne vide avant de lire ch[0]. Le suffixe perd exactement un caractère, ce qui garantit l’arrêt.",
          ],
          "routine",
        ),
    ),
  );

  add(
    "pascal",
    pair(
      ["Produce a complete triangle", "Produire le triangle complet"],
      [
        "Number the first row 0. Each row i has i+1 entries. Write 1 on both borders before calculating the interior from the row above.",
        "Numérote la première ligne 0. La ligne i contient i+1 cases. Place 1 aux deux bords avant de calculer l’intérieur à partir de la ligne précédente.",
      ],
      sample("1", "1 1", "1 2 1", "1 3 3 1"),
      ["Row 0 has just one cell.", "La ligne 0 contient une seule case."],
      [
        "For interior cells add M[i−1,j−1] and M[i−1,j].",
        "À l’intérieur, additionne M[i−1,j−1] et M[i−1,j].",
      ],
      (last) =>
        task(
          [
            `Use nested loops to fill Pascal’s triangle through row n (0–8). Print ${last ? "only row n" : "every row"}, one value per line from left to right.`,
            `Remplis par boucles imbriquées le triangle de Pascal jusqu’à la ligne n (0 à 8). Affiche ${last ? "uniquement la ligne n" : "toutes les lignes"}, de gauche à droite, une valeur par ligne.`,
          ],
          program(
            "M : Tableau[0..8,0..8] de entier\nn,i,j : entier",
            "Lire(n)\n□",
          ),
          `Pour i de 0 à n Faire\n    Pour j de 0 à i Faire\n        Si (j = 0) OU (i = j) Alors\n            M[i,j] ← 1\n        Sinon\n            M[i,j] ← M[i-1,j-1]+M[i-1,j]\n        Fin Si\n${last ? "        Si i = n Alors\n            Écrire(M[i,j])\n        Fin Si" : "        Écrire(M[i,j])"}\n    Fin Pour\nFin Pour`,
          [3, 0, 1, 5, 8].map((n) => {
            const rows: number[][] = [[1]];
            for (let i = 1; i <= n; i++) {
              const prev = rows[i - 1]!;
              rows.push([1, ...prev.slice(1).map((x, j) => x + prev[j]!), 1]);
            }
            return [String(n), lines(last ? rows[n]! : rows.flat())];
          }),
          [matrix],
          "Pour i de 0 à n Faire\n    Pour j de 0 à i Faire\n        Si …",
          [
            "The border test protects row 0 and both ends. Every other value has two parents in the previous row.",
            "Le test des bords protège la ligne 0 et les deux extrémités. Chaque autre case a deux parents à la ligne précédente.",
          ],
          "nested",
        ),
    ),
  );

  add(
    "encodeBase",
    pair(
      ["Generate the representation", "Produire la représentation"],
      [
        "Remainders arrive from right to left. In bases up to ten, ConvCh turns one remainder into one digit. Prepend it to the result.",
        "Les restes arrivent de droite à gauche. Jusqu’à la base dix, ConvCh transforme chaque reste en un chiffre. Ajoute-le à gauche du résultat.",
      ],
      sample("13 → 6 → 3 → 1 → 0", "1 → 01 → 101 → 1101"),
      ["Process zero once.", "Traite zéro une fois."],
      [
        "Use Répéter so the first remainder is always recorded.",
        "Avec Répéter, le premier reste est toujours conservé.",
      ],
      (retry) =>
        task(
          [
            `Convert n (0–4095) to base b (2–10) using DIV and MOD. Print the digits${retry ? " and then their count on a new line" : ""}.`,
            `Convertis n (0 à 4095) en base b (2 à 10) avec DIV et MOD. Affiche les chiffres${retry ? " puis leur nombre sur une nouvelle ligne" : ""}.`,
          ],
          program("n,b : entier\ns : chaîne", "Lire(n,b)\n□"),
          's ← ""\nRépéter\n    s ← ConvCh(n MOD b)+s\n    n ← n DIV b\nJusqu\'à n = 0\nÉcrire(s)' +
            (retry ? "\nÉcrire(Long(s))" : ""),
          [
            [13, 2],
            [0, 7],
            [1, 2],
            [81, 3],
            [4095, 2],
            [50, 10],
            [130, 8],
          ].map(([n, b]) => {
            const s = n!.toString(b);
            return [n + "\n" + b, retry ? s + "\n" + s.length : s];
          }),
          [digits, loop],
          's ← ""\nRépéter\n    s ← …',
          [
            "Prepending preserves place value. Integer division removes the digit just processed. Stop when the quotient reaches zero.",
            "Ajouter à gauche conserve le poids du chiffre. La division entière retire le chiffre traité. Arrête dès que le quotient vaut zéro.",
          ],
        ),
    ),
  );

  add(
    "rectangles",
    pair(
      ["Choose the sampling edge", "Choisir le bord de mesure"],
      [
        "For f(x) = x² on [0,1], two strips have width 0.5. Using the left edges gives 0.125. Using the right edges gives 0.625.",
        "Pour f(x) = x² sur [0,1], deux bandes ont une largeur de 0,5. Les bords gauches donnent 0,125 et les bords droits 0,625.",
      ],
      table(
        [same("i"), ["Left", "Gauche"], ["Right", "Droite"]],
        ["0", "0", "0.5"],
        ["1", "0.5", "1"],
      ),
      ["Compute h = 1/n once.", "Calcule une fois h = 1/n."],
      [
        "Each strip contributes h × x². Round only after summing.",
        "Chaque bande apporte h × x². Arrondis seulement la somme finale.",
      ],
      (right) =>
        task(
          [
            `Use a loop and n strips (1–100) for x² on [0,1]. Evaluate at the ${right ? "right" : "left"} edge. Print Arrondi(1000*s) for the final area s.`,
            `Utilise une boucle et n bandes (1 à 100) pour x² sur [0,1]. Évalue au bord ${right ? "droit" : "gauche"}. Affiche Arrondi(1000*s) pour l’aire finale s.`,
          ],
          program("n,i : entier\nx,h,s : réel", "Lire(n)\n□"),
          `h ← 1/n\ns ← 0\nPour i de 0 à n-1 Faire\n    x ← ${right ? "(i+1)" : "i"}*h\n    s ← s+h*x*x\nFin Pour\nÉcrire(Arrondi(1000*s))`,
          [3, 1, 2, 4, 8, 100].map((n) => [
            String(n),
            String(
              Math.round(
                (1000 * (n + (right ? 1 : -1)) * (2 * n + (right ? 1 : -1))) /
                  (6 * n * n),
              ),
            ),
          ]),
          [loop],
          "h ← 1/n\ns ← 0\nPour i de 0 à n-1 Faire\n    x ← …",
          [
            "The loop visits exactly n heights. Multiply by the width before adding each rectangle, then scale and round once.",
            "La boucle visite exactement n hauteurs. Multiplie par la largeur avant d’ajouter chaque rectangle puis applique le facteur et l’arrondi une seule fois.",
          ],
        ),
    ),
  );

  add(
    "facBank",
    pair(
      ["Apply one transaction", "Traiter une opération"],
      [
        "Look up the account number before updating the balance in the matching column. This exercise rejects a withdrawal that exceeds the available balance.",
        "Cherche le numéro avant de modifier le solde dans la même colonne. Dans cet exercice, un retrait supérieur au solde est refusé.",
      ],
      sample("12  48  75", "20  80  30", "E 48 90", "20  80  30"),
      ["Scan indices 1 through 3.", "Parcours les indices de 1 à 3."],
      [
        "Check the account first. Keep every other balance unchanged.",
        "Vérifie le compte en premier. Préserve les autres soldes.",
      ],
      (withdraw) =>
        task(
          [
            `Process one ${withdraw ? "withdrawal without overdraft" : "deposit"} of a nonnegative amount m for account x. The three numbers are distinct. Ignore a missing account. Use a loop.`,
            `Traite ${withdraw ? "un retrait sans découvert" : "un dépôt"} de montant positif ou nul m pour le compte x. Les trois numéros sont distincts. Ignore un compte absent. Utilise une boucle.`,
          ],
          `Algorithme Banque
Var numero,solde : Tableau[1..3] de Entier
    i,x,m : Entier
Début
    Pour i de 1 à 3 Faire
        Lire(numero[i])
        Lire(solde[i])
    FinPour
    Lire(x,m)
    □
    Pour i de 1 à 3 Faire
        Écrire(solde[i])
    FinPour
Fin`,
          `Pour i de 1 à 3 Faire\n    Si (numero[i] = x)${withdraw ? " ET (solde[i] >= m)" : ""} Alors\n        solde[i] ← solde[i] ${withdraw ? "-" : "+"} m\n    FinSi\nFinPour`,
          [
            [48, 10],
            [75, 30],
            [12, 40],
            [99, 1],
            [12, 2],
          ].map((row) => [
            lines([12, 20, 48, 80, 75, 30, ...row]),
            lines(
              [20, 80, 30].map((b, i) =>
                [12, 48, 75][i] === row[0] && (!withdraw || b >= row[1]!)
                  ? b + (withdraw ? -1 : 1) * row[1]!
                  : b,
              ),
            ),
          ]),
          [array, branch],
          "Pour i de 1 à 3 Faire\n    Si numero[i] = x Alors\n        …",
          [
            "The index links both arrays. A failed test leaves the current balance untouched.",
            "L’indice relie les deux tableaux. Un test faux laisse le solde courant intact.",
          ],
          "implementation",
          true,
        ),
    ),
  );

  add(
    "facRows",
    pair(
      ["Read and filter a matrix", "Lire et filtrer une matrice"],
      [
        "A reader needs Var because it fills the caller’s grid. A display routine only reads a row. Test the sum after all three entries are known.",
        "La procédure de saisie utilise Var pour remplir la grille de l’appelant. L’affichage lit seulement une ligne. Teste la somme après ses trois valeurs.",
      ],
      sample("1 2 3 → 6", "2 4 5 → 11"),
      ["Use Var M in Remplir.", "Utilise Var M dans Remplir."],
      [
        "Keep i fixed while j visits the three columns.",
        "Garde i fixe pendant que j parcourt les trois colonnes.",
      ],
      (odd) =>
        task(
          [
            `Write both procedures. Remplir reads the 2×3 grid row by row. AfficherLigne prints one value per line for row i, ${odd ? "right to left" : "left to right"}. The caller selects rows with ${odd ? "odd" : "even"} sums.`,
            `Écris les deux procédures. Remplir lit la grille 2×3 ligne par ligne. AfficherLigne affiche la ligne i, une valeur par ligne, de ${odd ? "droite à gauche" : "gauche à droite"}. Le programme sélectionne les lignes de somme ${odd ? "impaire" : "paire"}.`,
          ],
          `Algorithme Filtre
Types Grille = Tableau[1..2,1..3] de Entier
Var T : Grille
    r : Entier
□
Début
    Remplir(T)
    Pour r de 1 à 2 Faire
        Si (T[r,1]+T[r,2]+T[r,3]) MOD 2 ${odd ? "#" : "="} 0 Alors
            AfficherLigne(T,r)
        FinSi
    FinPour
Fin`,
          `Procédure Remplir(Var M : Grille)
Var i,j : Entier
Début
    Pour i de 1 à 2 Faire
        Pour j de 1 à 3 Faire
            Lire(M[i,j])
        FinPour
    FinPour
Fin
Procédure AfficherLigne(M : Grille, i : Entier)
Var j : Entier
Début
    Pour j de ${odd ? "3 à 1 Pas -1" : "1 à 3"} Faire
        Écrire(M[i,j])
    FinPour
Fin`,
          [
            [1, 2, 3, 2, 4, 5],
            [5, 2, 2, 7, 3, 1],
            [4, 6, 2, 9, 8, 1],
            [-1, 0, 2, -2, 4, 8],
          ].map((a) => [
            lines(a),
            lines(
              [a.slice(0, 3), a.slice(3)]
                .filter((row) => !!(row.reduce((s, x) => s + x, 0) % 2) === odd)
                .flatMap((row) => (odd ? row.reverse() : row)),
            ),
          ]),
          [matrix, procedure],
          "Procédure Remplir(Var M : Grille)\nVar i,j : Entier\nDébut\n    …",
          [
            "The two input loops set six cells in the caller. The second routine visits the selected row once in the specified direction.",
            "Les deux boucles remplissent les six cases chez l’appelant. La seconde procédure parcourt la ligne retenue dans le sens demandé.",
          ],
          "routine",
          true,
        ),
    ),
  );

  add(
    "facAscii",
    pair(
      ["Generate the alphabet table", "Produire la table de l’alphabet"],
      [
        "Consecutive letters have consecutive ASCII codes. A loop over codes can recover each character with Car.",
        "Les codes ASCII des lettres se suivent. Une boucle sur les codes permet de retrouver chaque caractère avec Car.",
      ],
      sample('Asc("A") = 65', 'Car(66) = "B"', 'Car(67) = "C"'),
      [
        "Start at the code of the first letter.",
        "Pars du code de la première lettre.",
      ],
      [
        "Include the final letter and print the character before its code.",
        "Inclus la dernière lettre et affiche le caractère avant son code.",
      ],
      (upper) => {
        const start = upper ? 65 : 97;
        return task(
          [
            `Use one loop to print the 26 ${upper ? "uppercase" : "lowercase"} letters and their codes, one pair per line. No input is needed.`,
            `Utilise une boucle pour afficher les 26 ${upper ? "majuscules" : "minuscules"} et leurs codes, un couple par ligne. Aucune saisie.`,
          ],
          "Algorithme Alphabet\nVar i : Entier\n    c : Caractère\nDébut\n    □\nFin",
          `Pour i de ${start} à ${start + 25} Faire\n    Écrire(Car(i),i)\nFinPour`,
          [
            [
              "",
              lines(
                Array.from(
                  { length: 26 },
                  (_, i) => String.fromCharCode(start + i) + " " + (start + i),
                ),
              ),
            ],
          ],
          [loop],
          `Pour i de ${start} à … Faire\n    Écrire(…,i)`,
          [
            "The end is the first code plus 25 because both bounds are included. Car converts the current code to its letter.",
            "La dernière borne vaut le premier code plus 25 car les deux bornes sont incluses. Car donne la lettre correspondante.",
          ],
          "implementation",
          true,
        );
      },
    ),
  );

  add(
    "facText",
    pair(
      ["Identify the deciding position", "Repérer la position décisive"],
      [
        "Compare the characters from index 1 until they differ. A proper prefix comes first. The empty string has no characters, while a space occupies one position.",
        "Compare les caractères à partir de 1 jusqu’à la première différence. Un préfixe strict vient avant le mot. Une chaîne vide ne contient rien, une espace occupe une position.",
      ],
      sample('"CAR" < "CAS"', '"CAR" < "CARTE"', '"" < " "'),
      [
        "First identify the shared prefix.",
        "Repère d’abord le préfixe commun.",
      ],
      [
        "When no common position differs, compare the lengths.",
        "Si aucune position commune ne diffère, compare les longueurs.",
      ],
      (retry) => ({
        task: [
          "Enter the first differing index for A and B. Then answer the three comparisons with Vrai or Faux.",
          "Indique le premier indice différent entre A et B. Réponds ensuite aux trois comparaisons par Vrai ou Faux.",
        ],
        sample: retry ? 'A = "LAC"    B = "LUNE"' : 'A = "MIEL"    B = "MIDI"',
        labels: [
          same("i"),
          same("A < B"),
          same(retry ? '"DO" < "DOS"' : '"SOLEIL" < "SOL"'),
          same(retry ? '" " < ""' : '"" < " "'),
        ],
        answer: retry
          ? ["2", "Vrai", "Vrai", "Faux"]
          : ["3", "Faux", "Faux", "Vrai"],
        scaffold: "A[1] = B[1] → i ← 2\nA[2] … B[2]",
        why: [
          "At the first difference compare character codes. If no characters differ, compare the lengths.",
          "À la première différence, compare les codes. Si les caractères communs sont identiques, compare les longueurs.",
        ],
      }),
    ),
  );

  add(
    "facStaff",
    pair(
      ["Filter complete records", "Filtrer des fiches complètes"],
      [
        "Store the employee number, name, civil status and real salary in the same row. Never truncate before comparing a salary with a boundary.",
        "Conserve matricule, nom, état civil et salaire réel dans la même fiche. Ne tronque jamais le salaire avant de tester les bornes.",
      ],
      sample("499.75 → Faux", "500 → Vrai", "699.5 → Vrai", "700 → Faux"),
      [
        "Compare the salary of the current record.",
        "Compare le salaire de la fiche courante.",
      ],
      [
        "The complement of the interval uses OU.",
        "Le complément de l’intervalle utilise OU.",
      ],
      (outside) =>
        task(
          [
            `Use a loop to print the employee number, name and civil status of each person ${outside ? "outside" : "inside"} the band 500 ≤ salary < 700, in order, then the count. There are 1–8 employees.`,
            `Utilise une boucle pour afficher dans l’ordre matricule, nom et état civil des personnes dont le salaire est ${outside ? "hors de" : "dans"} la tranche [500,700[, puis leur nombre. Il y a 1 à 8 personnes.`,
          ],
          `Algorithme Tranche
Types
 Employe = Structure
    matricule : Entier
    nom,etat : Chaine
    sal : Réel
 FinStructure
Var T : Tableau[1..8] de Employe
    n,i,k : Entier
Début
    Lire(n)
    Pour i de 1 à n Faire
        Lire(T[i].matricule)
        Lire(T[i].nom)
        Lire(T[i].etat)
        Lire(T[i].sal)
    FinPour
    □
Fin`,
          `k ← 0\nPour i de 1 à n Faire\n    Si ${outside ? "(T[i].sal < 500) OU (T[i].sal >= 700)" : "(T[i].sal >= 500) ET (T[i].sal < 700)"} Alors\n        Écrire(T[i].matricule,T[i].nom,T[i].etat)\n        k ← k+1\n    FinSi\nFinPour\nÉcrire(k)`,
          [
            [499.75, 500, 699.5, 700],
            [700],
            [600, 600],
            [500.1, 702, 498.99, 501, 700, 530, 698, 499],
          ].map((a) => {
            const rows = a.map((x, i) => [
              50 + i,
              "Nom" + i,
              i % 2 ? "C" : "M",
              x,
            ]);
            const chosen = rows.filter(
              (_, i) => (a[i]! >= 500 && a[i]! < 700) !== outside,
            );
            return [
              lines([a.length, ...rows.flat()]),
              lines([
                ...chosen.map((row) => row.slice(0, 3).join(" ")),
                chosen.length,
              ]),
            ];
          }),
          [record, branch],
          "k ← 0\nPour i de 1 à n Faire\n    Si …",
          [
            "The comparison uses a real salary. Print fields from the same record, increment once, then print the total after the loop.",
            "Compare le salaire réel. Affiche les champs de la même fiche, incrémente une fois, puis affiche le total après la boucle.",
          ],
          "implementation",
          true,
        ),
    ),
  );

  add(
    "facIteration",
    pair(
      ["Compute a term in fixed space", "Calculer un terme à mémoire fixe"],
      [
        "For seeds u₀ and u₁, the pair always holds consecutive terms. After one update the old u₁ becomes the first value. After n updates the first value is uₙ.",
        "Pour deux termes initiaux u₀ et u₁, le couple contient toujours deux termes consécutifs. Après une mise à jour, u₁ passe en tête. Après n mises à jour, la première valeur est uₙ.",
      ],
      sample("(1,1)", "(1,2)", "(2,3)", "(3,5)"),
      ["Use exactly n updates.", "Effectue exactement n mises à jour."],
      [
        "Save the sum before shifting a and b.",
        "Mémorise la somme avant de décaler a et b.",
      ],
      (retry) =>
        task(
          [
            `Using only scalar variables and a loop, print uₙ for 0 ≤ n ≤ 20. Start at (${retry ? 2 : 1},1) and add the last two terms.`,
            `Avec des variables simples et une boucle, affiche uₙ pour 0 ≤ n ≤ 20. Pars de (${retry ? 2 : 1},1) et additionne les deux derniers termes.`,
          ],
          "Algorithme Suite\nVar n,i,a,b,t : Entier\nDébut\n    Lire(n)\n    □\nFin",
          `a ← ${retry ? 2 : 1}\nb ← 1\nPour i de 1 à n Faire\n    t ← a+b\n    a ← b\n    b ← t\nFinPour\nÉcrire(a)`,
          [4, 0, 1, 2, 8, 20].map((n) => {
            let a = retry ? 2 : 1,
              b = 1;
            for (let i = 0; i < n; i++) [a, b] = [b, a + b];
            return [String(n), String(a)];
          }),
          [loop],
          "a ← …\nb ← 1\nPour i de 1 à n Faire\n    t ← …",
          [
            "No updates are needed for term zero. Saving t keeps both old values available for the sum.",
            "Le rang zéro ne demande aucun passage. Le temporaire t permet de calculer la somme avec les deux anciennes valeurs.",
          ],
          "implementation",
          true,
        ),
    ),
  );

  add(
    "facHead",
    pair(
      ["Choose when to print a node", "Choisir quand afficher un maillon"],
      [
        "Head insertion reverses input order. In a recursive traversal, printing before the call follows the links. Printing after it follows the returns.",
        "L’insertion en tête inverse l’ordre de saisie. En récursivité, afficher avant l’appel suit les liens. Afficher après l’appel suit les retours.",
      ],
      sample("1 2 3", "3 → 2 → 1 → Nil", "1 2 3"),
      ["Stop before dereferencing Nil.", "Arrête avant de déréférencer Nil."],
      [
        "Move the output before or after the call on L^.Suiv.",
        "Place l’affichage avant ou après l’appel sur L^.Suiv.",
      ],
      (reverse) =>
        task(
          [
            `Write the complete recursive procedure Afficher(L : Liste). Print one value per line in ${reverse ? "original input order" : "head-to-tail order"}. Leave the nodes intact for cleanup. n is between 0 and 20.`,
            `Écris la procédure récursive complète Afficher(L : Liste). Affiche une valeur par ligne ${reverse ? "dans l’ordre de saisie" : "de la tête vers la fin"}. Garde les maillons intacts pour leur libération. n va de 0 à 20.`,
          ],
          `Algorithme Parcours
Types
 Cellule = Structure
    Elem : Entier
    Suiv : ^Cellule
 FinStructure
 Liste = ^Cellule
Var p,Tete : Liste
    i,n : Entier
□
Début
    Lire(n)
    Tete ← Nil
    Pour i de 1 à n Faire
        Allouer(p)
        Lire(p^.Elem)
        p^.Suiv ← Tete
        Tete ← p
    FinPour
    Afficher(Tete)
    TantQue Tete # Nil Faire
        p ← Tete
        Tete ← p^.Suiv
        Libérer(p)
    FinTQ
Fin`,
          `Procédure Afficher(L : Liste)\nDébut\n    Si L # Nil Alors\n        ${reverse ? "Afficher(L^.Suiv)\n        Écrire(L^.Elem)" : "Écrire(L^.Elem)\n        Afficher(L^.Suiv)"}\n    FinSi\nFin`,
          [
            [4, 8, 1],
            [],
            [-1],
            [2, 0, 2, 6],
            Array.from({ length: 20 }, (_, i) => i),
          ].map((a) => [
            lines([a.length, ...a]),
            lines(reverse ? a : [...a].reverse()),
          ]),
          [recursiveProc],
          "Procédure Afficher(L : Liste)\nDébut\n    Si L # Nil Alors\n        …",
          [
            "The guard skips the empty list. Each call takes one link. Returning from a call restores the preceding node without changing a link.",
            "La garde ignore la liste vide. Chaque appel suit un lien. Le retour retrouve le maillon précédent sans modifier les liens.",
          ],
          "routine",
          true,
        ),
    ),
  );

  add(
    "facLifo",
    pair(
      ["Pop safely", "Dépiler sans perdre la suite"],
      [
        "A linked stack keeps its top at the head. Save that address, advance the top and only then release the saved cell.",
        "Le sommet d’une pile chaînée est en tête. Conserve son adresse, avance le sommet puis libère la cellule conservée.",
      ],
      sample("7 → 4 → Nil", "p → 7", "Sommet → 4", "Libérer(p)"),
      ["Always check for Nil first.", "Teste toujours Nil avant de lire."],
      [
        "Read the element before releasing the old top.",
        "Lis l’élément avant de libérer l’ancien sommet.",
      ],
      (doubled) =>
        task(
          [
            `Empty a stack of n integers (0–12) with a loop. Print ${doubled ? "twice each value" : "each value"} once per line in removal order. Free every removed node.`,
            `Vide par une boucle une pile de n entiers (0 à 12). Affiche ${doubled ? "le double de chaque valeur" : "chaque valeur"} sur une ligne dans l’ordre de dépilement. Libère chaque maillon retiré.`,
          ],
          `Algorithme Pile
Types
 Cellule = Structure
    Elem : Entier
    Suiv : ^Cellule
 FinStructure
Var p,Sommet : ^Cellule
    n,i : Entier
Début
    Sommet ← Nil
    Lire(n)
    Pour i de 1 à n Faire
        Allouer(p)
        Lire(p^.Elem)
        p^.Suiv ← Sommet
        Sommet ← p
    FinPour
    □
Fin`,
          `TantQue Sommet # Nil Faire\n    p ← Sommet\n    Sommet ← p^.Suiv\n    Écrire(${doubled ? "2*" : ""}p^.Elem)\n    Libérer(p)\nFinTQ`,
          [
            [6, 2, 4],
            [],
            [-3],
            [0, 3, 3, 1],
            Array.from({ length: 12 }, (_, i) => i),
          ].map((a) => [
            lines([a.length, ...a]),
            lines([...a].reverse().map((x) => (doubled ? 2 * x : x))),
          ]),
          [
            loop,
            {
              label: [
                "Release every allocated node",
                "Libérer chaque maillon alloué",
              ],
              pass: (runs) =>
                runs.length > 0 &&
                runs.every((r) => r.releases === r.allocations),
            },
          ],
          "TantQue Sommet # Nil Faire\n    p ← Sommet\n    …",
          [
            "The saved pointer keeps the removed node accessible. Move to its successor, read the saved value and release the cell once.",
            "Le pointeur temporaire garde le maillon accessible. Passe au suivant, lis la valeur sauvegardée puis libère la cellule une seule fois.",
          ],
          "implementation",
          true,
        ),
    ),
  );

  return entries;
}
