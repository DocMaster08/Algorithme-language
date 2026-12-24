import {
  unit,
  skill,
  assessment,
  predict,
  practice,
  ints,
  seq,
} from "./practice.js";
import { code, table, flow, same, note } from "./model.js";
const orderRule = unit(
  ["What makes a sort correct?", "Quand un tri est-il correct ?"],
  [
    "Check order and keep every original value.",
    "Vérifie l’ordre et conserve toutes les valeurs.",
  ],
  skill(
    ["Equal scores stay", "Conserver les ex æquo"],
    [
      "Ascending order allows equal neighbours. Every pair must satisfy T[i] ≤ T[i+1]. A sort rearranges values. It cannot add a missing score or discard a duplicate.",
      "L’ordre croissant accepte deux voisins égaux. Chaque paire doit vérifier T[i] ≤ T[i+1]. Trier change les positions sans ajouter ni supprimer de note.",
    ],
    [
      flow(same("7 | 3 | 7 | 2"), same("2 | 3 | 7 | 7")),
      note(
        "2, 3, 7 is ordered but loses one score.",
        "2, 3, 7 est ordonné mais il manque une note.",
      ),
    ],
    [
      "Count copies of each number.",
      "Compte les exemplaires de chaque nombre.",
    ],
    [
      "Write the smallest remaining value in each cell.",
      "Place dans chaque case la plus petite valeur restante.",
    ],
    (v) => {
      const a = [7 - v, 2 + v, 7 - v, v, 5 + v];
      return predict(
        [
          "Enter the sorted values, smallest first.",
          "Donne les valeurs triées de la plus petite à la plus grande.",
        ],
        a.join(" | "),
        seq(5).map((i) => "T[" + i + "]"),
        a.sort((x, y) => x - y),
        [
          "Equal values occupy distinct cells.",
          "Deux valeurs égales occupent deux cases distinctes.",
        ],
      );
    },
  ),
  skill(
    ["Sort only occupied cells", "Trier les cases remplies"],
    [
      "TAB can hold 100 integers. Read n between 5 and 100, then fill just indices 0 to n − 1. Pass T by reference so the caller sees the changes.",
      "TAB peut contenir 100 entiers. Saisis n entre 5 et 100 puis remplis seulement les indices de 0 à n − 1. Passe T par référence pour modifier le tableau de l’appelant.",
    ],
    [
      code("Saisir(n)\nRemplir(T,n)\nTriBulle(T,n)\nAfficher(T,n)"),
      code("Procédure TriBulle(@T: TAB ; n: entier)"),
    ],
    ["Start indexing at 0.", "Commence à l’indice 0."],
    [
      "The right neighbour must also exist.",
      "Le voisin de droite doit aussi exister.",
    ],
    (v) =>
      predict(
        [
          "Give the last filled index and the last valid left index of a pair.",
          "Donne le dernier indice rempli et le dernier indice gauche possible d’une paire.",
        ],
        "n = " + (5 + v) + " · T[i], T[i+1]",
        ["T", "i max"],
        [4 + v, 3 + v],
        [
          "The pair ends at n − 1, so it starts at n − 2.",
          "La paire finit à n − 1, elle commence donc à n − 2.",
        ],
      ),
  ),
);
const exchange = unit(
  ["Exchange two values", "Permuter deux valeurs"],
  [
    "Keep the original left value safe while overwriting it.",
    "Sauvegarde la valeur gauche avant de l’écraser.",
  ],
  skill(
    ["A temporary cell", "Une case temporaire"],
    [
      "After x ← y, the old x is gone. Save it in a local integer aux first. Both parameters need @ to change the caller’s cells.",
      "Après x ← y, l’ancien x est perdu. Conserve-le d’abord dans un entier local aux. Les deux paramètres portent @ pour modifier les cases de l’appelant.",
    ],
    [
      table(
        [same("Instruction"), same("x"), same("y"), same("aux")],
        ["aux ← x", "8", "3", "8"],
        ["x ← y", "3", "3", "8"],
        ["y ← aux", "3", "8", "8"],
      ),
    ],
    ["Pause after the second line.", "Arrête-toi après la deuxième ligne."],
    ["Only aux still holds the old x.", "Seul aux contient encore l’ancien x."],
    (v) =>
      predict(
        [
          "Give the values before the last assignment.",
          "Donne les valeurs avant la dernière affectation.",
        ],
        `x ← ${9 + v}\ny ← ${2 + v}\naux ← x\nx ← y`,
        ["x", "y", "aux"],
        [2 + v, 2 + v, 9 + v],
        [
          "The copy temporarily makes x and y equal.",
          "La copie rend temporairement x et y égaux.",
        ],
      ),
  ),
  skill(
    ["Finish Permuter", "Terminer Permuter"],
    [
      "A call such as Permuter(T[i], T[i+1]) exchanges two cells. The local backup is needed until both writes are complete.",
      "Un appel comme Permuter(T[i], T[i+1]) échange deux cases. La sauvegarde locale reste utile jusqu’à la deuxième écriture.",
    ],
    [flow(same("x = 7, y = 2"), same("Permuter(x,y)"), same("x = 2, y = 7"))],
    ["Identify the overwritten parameter.", "Repère le paramètre écrasé."],
    [
      "Copy the saved value into the other parameter.",
      "Recopie la sauvegarde dans l’autre paramètre.",
    ],
    (v) => {
      const [x, y] = v % 2 ? ["y", "x"] : ["x", "y"],
        z = v < 2 ? "aux" : "memo";
      return practice(
        "←",
        [
          "Complete the swap with one assignment. The temporary variable is local.",
          "Complète la permutation avec une affectation. La variable temporaire est locale.",
        ],
        `Procédure Permuter(@x: entier ; @y: entier)\nvar\n${z}: entier\nDébut\n    ${z} ← ${x}\n    ${x} ← ${y}\n    □\nFin\n` +
          ints("a,b", "Lire(a,b)\nPermuter(a,b)\nÉcrire(a,b)"),
        y + " ← " + z,
        [
          ["8\n3", "3 8"],
          ["0\n-1", "-1 0"],
          ["4\n4", "4 4"],
        ],
        [
          "The backup restores the value lost during the first write.",
          "La sauvegarde restitue la valeur écrasée lors de la première écriture.",
        ],
      );
    },
  ),
);
const bubblePass = unit(
  ["Bubble sort · One pass", "Tri à bulles · Un passage"],
  [
    "Trace comparisons on the changing array.",
    "Suis les comparaisons sur le tableau en cours de modification.",
  ],
  skill(
    ["Swap only an inversion", "Permuter seulement en cas de désordre"],
    [
      "For ascending order, swap when the left value is larger. With 8 then 3, testing 8 < 3 would leave the wrong order untouched.",
      "Pour obtenir l’ordre croissant, permute si la valeur gauche est plus grande. Avec 8 puis 3, le test 8 < 3 laisserait la paire en désordre.",
    ],
    [
      code(
        "Pour i de 0 à n - 2 Faire\n    Si T[i] > T[i+1] Alors\n        Permuter(T[i],T[i+1])\n    Fin Si\nFin Pour",
      ),
    ],
    ["Evaluate each pair separately.", "Évalue chaque paire séparément."],
    ["Equal values need no exchange.", "Deux valeurs égales restent en place."],
    (v) => {
      const a = v + 3,
        pairs = [
          [a, 2],
          [a, a],
          [1, a],
        ].slice();
      if (v % 2) pairs.reverse();
      return predict(
        [
          "For each independent pair, enter Vrai to swap or Faux to keep.",
          "Pour chaque paire indépendante, écris Vrai pour permuter ou Faux pour garder.",
        ],
        "T[i] > T[i+1]",
        pairs.map((p) => p.join(" | ")),
        pairs.map(([x, y]) => (x! > y! ? "Vrai" : "Faux")),
        [
          "A strict comparison avoids pointless swaps.",
          "Un test strict évite les permutations inutiles.",
        ],
      );
    },
  ),
  skill(
    ["Follow the larger neighbour", "Suivre le plus grand voisin"],
    [
      "The right cell of a comparison is the left cell of the next. After a full pass, a maximum reaches the last position. Earlier cells may still be unordered.",
      "La case droite d’une comparaison devient la case gauche de la suivante. Un maximum atteint la fin après un passage complet. Le début peut rester en désordre.",
    ],
    [
      table(
        [same("i"), same("T")],
        ["—", "4  2  1  3"],
        ["0", "2  4  1  3"],
        ["1", "2  1  4  3"],
        ["2", "2  1  3  4"],
      ),
    ],
    ["Move one position at a time.", "Avance d’une case à la fois."],
    [
      "Use the updated pair for the next comparison.",
      "Utilise la paire modifiée pour la comparaison suivante.",
    ],
    (v) =>
      predict(
        [
          "Give the array after exactly one left-to-right pass.",
          "Donne le tableau après un seul passage de gauche à droite.",
        ],
        [9 + v, 4 + v, 1, 3 + v].join(" | "),
        ["T[0]", "T[1]", "T[2]", "T[3]"],
        [4 + v, 1, 3 + v, 9 + v],
        [
          "The largest travels three places. The smallest moves only one place left.",
          "Le maximum avance de trois cases. Le minimum ne recule que d’une case.",
        ],
      ),
  ),
);
const cleanPass = unit(
  ["Bubble sort · When to stop", "Tri à bulles · Quand arrêter"],
  [
    "Use a Boolean flag to detect a complete pass without swaps.",
    "Détecte un passage sans permutation avec un booléen.",
  ],
  skill(
    ["A flag for the whole pass", "Un indicateur pour tout le passage"],
    [
      "Assume the array is sorted at the start of each pass. Any swap disproves that assumption. A later ordered pair cannot erase the evidence.",
      "Suppose le tableau trié au début de chaque passage. Une permutation invalide cette hypothèse. Une paire bien rangée ensuite ne change pas ce constat.",
    ],
    [
      code(
        "Répéter\n    trie ← Vrai\n    Pour i de 0 à n - 2 Faire\n        Si T[i] > T[i+1] Alors\n            Permuter(T[i],T[i+1])\n            trie ← Faux\n        Fin Si\n    Fin Pour\nJusqu'à trie",
      ),
    ],
    [
      "Read the entire row of swap counts.",
      "Lis tous les nombres de permutations.",
    ],
    [
      "Only zero swaps leaves trie true.",
      "Seul un passage sans échange laisse trie vrai.",
    ],
    (v) => {
      const a = [v % 2, 0, v + 1];
      return predict(
        [
          "Each label gives swaps in a separate pass. Enter the final trie value, Vrai or Faux.",
          "Chaque ligne indique le nombre de permutations d’un passage indépendant. Donne la valeur finale de trie, Vrai ou Faux.",
        ],
        "trie ← Vrai",
        a.map((x, i) => String.fromCharCode(65 + i) + " · " + x),
        a.map((x) => (x ? "Faux" : "Vrai")),
        [
          "Once false, the flag stays false until the next pass.",
          "Une fois faux, l’indicateur reste faux jusqu’au passage suivant.",
        ],
      );
    },
  ),
  skill(
    ["Count the confirming pass", "Compter le passage de vérification"],
    [
      "This version checks all n − 1 pairs on every pass. Even a sorted array needs one pass to prove it.",
      "Cette version vérifie les n − 1 paires à chaque passage. Même un tableau trié nécessite un passage pour le confirmer.",
    ],
    [flow(same("3 1 2"), same("1 2 3 · Faux"), same("1 2 3 · Vrai"))],
    ["Include the last zero.", "Inclus le dernier zéro."],
    ["Multiply passes by n − 1.", "Multiplie le nombre de passages par n − 1."],
    (v) =>
      predict(
        [
          "Given swaps per pass, count all passes and neighbour comparisons.",
          "À partir des permutations par passage, compte les passages puis les comparaisons de voisins.",
        ],
        `n = ${v + 5}\n↔  ${v % 2 ? "1 → 0" : "3 → 1 → 0"}`,
        ["Passages", "Comparaisons"],
        [v % 2 ? 2 : 3, (v % 2 ? 2 : 3) * (v + 4)],
        [
          "The final check costs a full pass.",
          "La vérification finale coûte un passage complet.",
        ],
      ),
  ),
);
const sortRace = unit(
  ["Selection sort", "Tri par sélection"],
  [
    "Find the index of the minimum in the remaining cells, then move it once.",
    "Cherche l’indice du minimum dans la partie restante puis déplace-le une fois.",
  ],
  skill(
    ["Remember a position", "Mémoriser une position"],
    [
      "Start at p, the first unfixed cell. Keep the best index, not the value. Compare through n − 1. With a strict comparison the first minimum wins a tie.",
      "Pars de p, première case non fixée. Garde l’indice du meilleur candidat, pas sa valeur. Compare jusqu’à n − 1. Un test strict conserve le premier minimum en cas d’égalité.",
    ],
    [
      code(
        "posmin ← p\nPour i de p + 1 à n - 1 Faire\n    Si T[i] < T[posmin] Alors\n        posmin ← i\n    Fin Si\nFin Pour\nRetourner posmin",
      ),
    ],
    ["Ignore the fixed prefix.", "Ignore le début déjà fixé."],
    [
      "Update only for a strictly smaller value.",
      "Change d’indice seulement pour une valeur strictement inférieure.",
    ],
    (v) =>
      predict(
        [
          "Starting at p = 1, give the minimum index and its value.",
          "À partir de p = 1, donne l’indice du minimum et sa valeur.",
        ],
        [1, 8 + v, ...(v % 2 ? [7, 2 + v, 2 + v] : [2 + v, 2 + v, 7])].join(
          " | ",
        ),
        ["posmin", "T[posmin]"],
        [v % 2 ? 3 : 2, 2 + v],
        ["Index 0 is already fixed.", "L’indice 0 est déjà fixé."],
      ),
  ),
  skill(
    ["Fix one position", "Fixer une position"],
    [
      "Selection scans the remaining cells before exchanging at most one pair. Bubble sort may exchange many neighbours in one pass. Compare both in the simulator after this check.",
      "La sélection parcourt les cases restantes avant une permutation au maximum. Le tri à bulles peut permuter plusieurs voisins par passage. Compare les deux dans le simulateur après cet exercice.",
    ],
    [
      code(
        "Pour p de 0 à n - 2 Faire\n    m ← ChercherPosMin(T,n,p)\n    Si m <> p Alors\n        Permuter(T[p],T[m])\n    Fin Si\nFin Pour",
      ),
      flow(same("6 4 1 5"), same("1 | 4 6 5")),
    ],
    ["Find the minimum first.", "Cherche d’abord le minimum."],
    ["Exchange it with T[0] only.", "Permute-le uniquement avec T[0]."],
    (v) =>
      predict(
        [
          "Give the four cells after the first selection pass.",
          "Donne les quatre cases après le premier passage de sélection.",
        ],
        [8 + v, 5 + v, v, 4].join(" | "),
        ["T[0]", "T[1]", "T[2]", "T[3]"],
        [v, 5 + v, 8 + v, 4],
        [
          "The old first value moves to the minimum’s position.",
          "L’ancienne première valeur rejoint la position du minimum.",
        ],
      ),
  ),
);
const topics = { orderRule, exchange, bubblePass, cleanPass, sortRace };
export const sortPages = { ...topics, sortReview: assessment(topics) };
