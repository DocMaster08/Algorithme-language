import {
  type Course,
  add,
  more,
  run,
  lines,
  series,
  code,
  table,
  same,
  note,
  flow,
  loop,
  array,
  procedure,
  routine,
  byReference,
} from "./kit.js";
export function extend(p: Course) {
  more(
    p,
    "facDecompose",
    flow(same("−5, 0, 3"), same("5, 0, 3"), same("8 / 3"), same("2.666…")),
    note(
      "Design backwards from the printed mean. Each distance is an integer, their sum is an integer, and only the final division needs a real.",
      "Pars de la moyenne à afficher. Les distances sont entières, leur somme aussi. Seule la division finale demande un réel.",
    ),
  );
  add(
    p,
    "facScope",
    ["Expose a shared dependency", "Rendre une dépendance explicite"],
    [
      "S8 reads ten cells into a global array. A procedure with a Var parameter can fill any array of the same type. The same function can then work on a second array without changing its code.",
      "S8 remplit dix cases d’un tableau global. Une procédure avec un paramètre Var peut remplir tout tableau du même type. La même fonction peut alors traiter un deuxième tableau sans changer de code.",
    ],
    [
      code(
        "Procédure Remplir(Var A : Tab)\nVar i : Entier\nDébut\n Pour i de 1 à 10 Faire\n  Lire(A[i])\n FinPour\nFin",
      ),
      table(
        [
          ["Call", "Appel"],
          ["Local", "Local"],
          ["Visible change", "Modification visible"],
        ],
        ["Remplir(T)", "i", "T[1..10]"],
        ["Somme(T)", "i, s", ["None", "Aucune"]],
      ),
    ],
    [
      "Read into the parameter, keeping the loop index local.",
      "Lis dans le paramètre et garde l’indice local.",
    ],
    [
      "The procedure fills ten slots. The function starts with zero and reads those slots.",
      "La procédure remplit dix cases. La fonction part de zéro et consulte ces cases.",
    ],
    (r) =>
      run(
        [
          `Write Remplir(Var A : Tab) and integer function Somme(A : Tab). Read ten integers into the supplied array and return the sum of ${r ? "their absolute values" : "its elements"}. The caller uses two different arrays.`,
          `Écris Remplir(Var A : Tab) et la fonction entière Somme(A : Tab). Lis dix entiers dans le tableau fourni et renvoie la somme ${r ? "de leurs valeurs absolues" : "des éléments"}. Le programme utilise deux tableaux distincts.`,
        ],
        `Algorithme DeuxGroupes
Types Tab = Tableau[1..10] de Entier
Var T,U : Tab
□
Début
 Remplir(T)
 Remplir(U)
 Écrire(Somme(T))
 Écrire(Somme(U))
Fin`,
        `Procédure Remplir(Var A : Tab)
Var i : Entier
Début
 Pour i de 1 à 10 Faire
  Lire(A[i])
 FinPour
Fin
Fonction Somme(A : Tab) : Entier
Var i,s : Entier
Début
 s ← 0
 Pour i de 1 à 10 Faire
  s ← s+${r ? "Abs(A[i])" : "A[i]"}
 FinPour
 Somme ← s
Fin`,
        [
          [series(10), series(10, -10)],
          [series(10, -4), series(10, 12)],
          [series(10, 0), series(10, -5)],
        ].map((groups) => [
          lines(groups.flat()),
          lines(
            groups.map((a) => a.reduce((s, x) => s + (r ? Math.abs(x) : x), 0)),
          ),
        ]),
        [array, routine, procedure, loop],
        [
          "With a global array both calls could read the last group. Passing the actual array preserves the two results.",
          "Avec un seul tableau global les deux appels risquent de lire le dernier groupe. Le paramètre distingue les deux résultats.",
        ],
        "routine",
      ),
  );
  add(
    p,
    "facSwap",
    ["Two results through Var", "Deux résultats avec Var"],
    [
      "Two assignments can affect the caller only if the parameters refer to its own cells. Check both outcomes with inputs already in order and out of order.",
      "Deux affectations ne modifient l’appelant que si les paramètres désignent ses propres cases. Vérifie les deux résultats sur des données déjà rangées puis inversées.",
    ],
    [
      table(
        [
          ["Call", "Appel"],
          ["Local x, y after swap", "x, y locaux après échange"],
          ["Caller a, b", "a, b chez l’appelant"],
        ],
        ["P(a,b)", "9, 4", "4, 9"],
        ["P(Var x,y)", "9, 4", "9, 4"],
      ),
    ],
    [
      "Both parameters must be writable.",
      "Les deux paramètres doivent être modifiables.",
    ],
    [
      "Save the first value in a local variable before replacing it.",
      "Conserve la première valeur dans une variable locale avant de la remplacer.",
    ],
    (r) =>
      run(
        [
          `Write procedure Ranger(Var x,y : Entier) so the caller receives the ${r ? "smaller" : "larger"} integer first. Leave equal pairs unchanged.`,
          `Écris la procédure Ranger(Var x,y : Entier) pour placer le plus ${r ? "petit" : "grand"} entier en premier chez l’appelant. Conserve les couples égaux.`,
        ],
        "Algorithme Ordre\nVar a,b : Entier\n□\nDébut\n Lire(a,b)\n Ranger(a,b)\n Écrire(a)\n Écrire(b)\nFin",
        `Procédure Ranger(Var x,y : Entier)
Var t : Entier
Début
 Si x${r ? ">" : "<"}y Alors
  t ← x
  x ← y
  y ← t
 FinSi
Fin`,
        [
          [3, 8],
          [9, 4],
          [4, 4],
          [-5, -2],
        ].map((a) => [
          lines(a),
          lines([...a].sort((a, b) => (r ? a - b : b - a))),
        ]),
        [byReference(2)],
        [
          "A temporary value protects x. The comparison decides whether exchanging the pair is necessary.",
          "La copie temporaire protège x. La comparaison indique si l’échange est nécessaire.",
        ],
        "routine",
      ),
  );
  more(
    p,
    "facRows",
    note(
      "In the original 20 × 20 problem, read 400 cells once. Call Somme for each of the 20 rows and AfficherLigne only for even sums. The smaller exercise keeps the same interface.",
      "Pour le problème initial de 20 × 20, lis 400 cases une fois. Appelle Somme pour chacune des 20 lignes et AfficherLigne uniquement pour les sommes paires. L’exercice réduit conserve cette interface.",
    ),
  );
  more(
    p,
    "facEuclid",
    table(
      [["Call", "Appel"], same("a"), same("b"), ["Effect", "Effet"]],
      [
        "Lecture",
        "12",
        "18",
        ["Two positive inputs", "Deux entrées positives"],
      ],
      ["Maximum", "18", "12", ["Largest first", "Plus grand en premier"]],
      ["PGCD", "18", "12", "18 MOD 12 → 6"],
      ["PPCM", "18", "12", "18 → 36"],
      ["Affichage", "6", "36", ["Two lines", "Deux lignes"]],
    ),
  );
}
