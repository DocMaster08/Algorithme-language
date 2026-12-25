import {
  type Course,
  choose,
  add,
  more,
  run,
  trace,
  program,
  lines,
  code,
  table,
  same,
  note,
  procedure,
  routine,
  recurse,
  recursiveProc,
  feature,
  branch,
  multiplication,
  stack,
} from "./kit.js";
export function extend(p: Course) {
  more(
    p,
    "facFrames",
    table(
      [
        ["Waiting call", "Appel en attente"],
        ["Saved work", "Travail conservé"],
        ["Return", "Retour"],
      ],
      ["Fact(3)", "3 × Fact(2)", "6"],
      ["Fact(2)", "2 × Fact(1)", "2"],
      ["Fact(1)", "1 × Fact(0)", "1"],
      ["Fact(0)", "—", "1"],
    ),
    note(
      "Read the first column down, then the last one up. Each pending multiplication needs the n of its own call.",
      "Descends la première colonne puis remonte la dernière. Chaque multiplication en attente utilise le n de son propre appel.",
    ),
  );
  add(
    p,
    "facTree",
    ["What does a call cost?", "Quel est le coût d’un appel ?"],
    [
      "The answer F(n), total calls C(n) and peak active frames D(n) measure different things. One branch finishes before its sibling starts. Their costs add in time but their frames never all coexist.",
      "Le résultat F(n), le total des appels C(n) et le maximum de cadres actifs D(n) sont distincts. Une branche se termine avant l’autre. Leurs durées s’ajoutent mais tous leurs cadres ne coexistent jamais.",
    ],
    [
      code("F(3)\n├─ F(2)\n│  ├─ F(1)\n│  └─ F(0)\n└─ F(1)"),
      table(
        [same("n"), same("F(n)"), same("C(n)"), same("D(n)")],
        ["0", "1", "1", "1"],
        ["1", "1", "1", "1"],
        ["2", "2", "3", "2"],
        ["3", "3", "5", "3"],
      ),
    ],
    [
      "Each leaf costs one call and one active frame.",
      "Chaque feuille coûte un appel et un cadre actif.",
    ],
    [
      "Add both subtree counts plus one. For depth add one to the larger depth.",
      "Additionne les deux nombres d’appels puis ajoute un. Pour la profondeur ajoute un au maximum des profondeurs.",
    ],
    (r) =>
      trace(
        [
          "For direct recursion give total calls, peak active F frames and the number of additions, excluding the main program.",
          "Pour la récursion directe donne le total des appels, le maximum de cadres F actifs et le nombre d’additions, hors programme principal.",
        ],
        `F(${r ? 6 : 5})    F(0) = F(1) = 1\nF(n) = F(n−1) + F(n−2)`,
        [
          [
            "C(n)",
            r ? 25 : 15,
            [
              "Include the starting call and the base cases.",
              "Compte l’appel initial et les cas de base.",
            ],
          ],
          [
            "D(n)",
            r ? 6 : 5,
            [
              "Only count frames on the longest active path.",
              "Compte uniquement les cadres du chemin actif le plus long.",
            ],
          ],
          [
            ["Additions", "Additions"],
            r ? 12 : 7,
            [
              "Leaves return directly. Count one sum at each other node.",
              "Les feuilles renvoient directement leur valeur. Compte une somme par autre nœud.",
            ],
          ],
        ],
        [
          "Each internal node adds once. The longest descending path follows n−1 until it reaches 1.",
          "Chaque nœud interne additionne une fois. La plus longue descente suit n−1 jusqu’à 1.",
        ],
      ),
  );
  more(
    p,
    "facIteration",
    table(
      [
        ["Strategy", "Méthode"],
        ["Time", "Temps"],
        ["Extra space", "Espace auxiliaire"],
      ],
      [
        ["Direct Fibonacci", "Fibonacci direct"],
        ["Exponential", "Exponentiel"],
        "O(n)",
      ],
      [["Cache all results", "Mémoriser les résultats"], "O(n)", "O(n)"],
      [["Rolling pair", "Couple glissant"], "O(n)", "O(1)"],
    ),
    note(
      "Count stored terms for a fixed integer size. With a tight memory budget and only the last result needed, the rolling pair avoids both the table and the growing call stack.",
      "Compte les termes stockés à taille d’entier fixe. Si la mémoire est limitée et seul le dernier résultat demandé, le couple glissant évite le tableau et la pile d’appels croissante.",
    ),
  );

  add(
    p,
    "facIteration",
    ["Choose a storage strategy", "Justifier un choix de stockage"],
    [
      "An algorithm can trade memory for faster access. Decide which values will be requested after the calculation.",
      "Conserver des résultats en mémoire peut accélérer leur consultation. Identifie les valeurs à retrouver après le calcul.",
    ],
    [
      table(
        [
          ["After computing F(6)", "Après le calcul de F(6)"],
          ["Values kept", "Valeurs gardées"],
          ["Read F(2) directly?", "Lire directement F(2) ?"],
        ],
        [["Last pair", "Dernier couple"], "F(5), F(6)", ["No", "Non"]],
        [["Table", "Tableau"], "F(0)…F(6)", ["Yes", "Oui"]],
      ),
    ],
    [
      "Compare the number of values kept as n grows.",
      "Compare le nombre de valeurs conservées quand n augmente.",
    ],
    [
      "An unfinished call also takes space. An indexed table gives direct access to old terms.",
      "Un appel en attente prend aussi de la place. Un tableau indexé donne un accès direct aux anciens termes.",
    ],
    (retry) =>
      choose(
        retry
          ? [
              "After one pass, any F(i) from 0 to n must be available without recomputation. Which argument holds?",
              "Après un seul parcours, on doit pouvoir lire tout F(i) de 0 à n sans refaire de calcul. Quel argument est valable ?",
            ]
          : [
              "Only F(n) is needed. The number of available integer cells is fixed. Which argument holds?",
              "Seul F(n) est demandé. Le nombre de cases entières disponibles est fixe. Quel argument est valable ?",
            ],
        retry ? 1 : 0,
        [
          [
            "Keep a rolling pair because the next sum uses only two terms.",
            "Garder un couple glissant car la prochaine somme utilise deux termes.",
          ],
          retry
            ? [
                "Older terms disappear from the pair.",
                "Les termes plus anciens disparaissent du couple.",
              ]
            : [
                "Two terms and one temporary suffice for any number of steps.",
                "Deux termes et une variable temporaire suffisent quel que soit le nombre d’étapes.",
              ],
        ],
        [
          [
            "Keep a table so every index has its own saved term.",
            "Garder un tableau pour mémoriser chaque terme à son indice.",
          ],
          retry
            ? [
                "One indexed read retrieves any saved term.",
                "Un accès par indice retrouve tout terme mémorisé.",
              ]
            : [
                "A table grows with n.",
                "La taille du tableau augmente avec n.",
              ],
        ],
        [
          [
            "Use direct recursion because it needs no storage.",
            "Choisir la récursion directe car elle ne demande aucun stockage.",
          ],
          [
            "Pending calls still occupy stack space.",
            "Les appels en attente occupent de la place dans la pile.",
          ],
        ],
      ),
  );
  add(
    p,
    "facMutual",
    ["Make the cycle terminate", "Faire terminer le cycle"],
    [
      "Subtracting one reverses parity. At zero the two functions must disagree. If both delegate at zero, neither can return.",
      "Retirer un inverse la parité. À zéro les deux fonctions doivent donner des réponses opposées. Si elles délèguent toutes les deux à zéro, aucune ne peut terminer.",
    ],
    [
      table(
        [same("n"), same("Pair(n)"), same("Impair(n)")],
        ["0", "Vrai", "Faux"],
        ["1", "Impair(0)", "Pair(0)"],
        ["2", "Impair(1)", "Pair(1)"],
      ),
    ],
    [
      "Each function must call the other.",
      "Chaque fonction doit appeler l’autre.",
    ],
    [
      "Return directly at zero. Otherwise pass n−1 to the other predicate.",
      "Réponds directement à zéro. Sinon passe n−1 à l’autre prédicat.",
    ],
    (r) =>
      run(
        [
          `Write mutually recursive Boolean functions Pair(n) and Impair(n) for 0–30. Test the parity of ${r ? "n+1" : "n"} using only base cases and calls on n−1.`,
          `Écris les fonctions booléennes mutuellement récursives Pair(n) et Impair(n) pour 0 à 30. Teste la parité de ${r ? "n+1" : "n"} uniquement par cas de base et appels sur n−1.`,
        ],
        "Algorithme Parite\nVar n : Entier\n□\nDébut\n Lire(n)\n Écrire(Pair(n))\n Écrire(Impair(n))\nFin",
        `Fonction Pair(n : Entier) : Booléen
Début
 Si n=0 Alors
  Pair ← ${r ? "Faux" : "Vrai"}
 Sinon
  Pair ← Impair(n-1)
 FinSi
Fin
Fonction Impair(n : Entier) : Booléen
Début
 Si n=0 Alors
  Impair ← ${r ? "Vrai" : "Faux"}
 Sinon
  Impair ← Pair(n-1)
 FinSi
Fin`,
        [3, 0, 1, 2, 7, 16, 30].map((n) => [
          String(n),
          (n + Number(r)) % 2 ? "Faux\nVrai" : "Vrai\nFaux",
        ]),
        [
          recurse,
          feature(
            "Use both call directions",
            "Utiliser les deux sens d’appel",
            "call:pair:impair",
            "call:impair:pair",
          ),
        ],
        [
          "Each call reduces the distance to zero. Two consecutive calls return to the original predicate with a smaller argument.",
          "Chaque appel rapproche de zéro. Deux appels successifs retrouvent le prédicat initial avec un argument plus petit.",
        ],
        "routine",
      ),
  );
  add(
    p,
    "facHanoi",
    ["Generate the move log", "Produire le journal des déplacements"],
    [
      "To move a tower, park the smaller discs on the spare peg. Move the largest disc once, then put the smaller ones on it. The spare peg changes role in each call.",
      "Pour déplacer une tour, pose les petits disques sur la tige libre. Déplace le grand disque une fois, puis repose les petits dessus. La tige libre change de rôle à chaque appel.",
    ],
    [
      table(
        [["Two discs", "Deux disques"], same("A"), same("B"), same("C")],
        ["—", "2 1", "∅", "∅"],
        ["A → C", "2", "∅", "1"],
        ["A → B", "∅", "2", "1"],
        ["C → B", "∅", "2 1", "∅"],
      ),
    ],
    [
      "A tower of zero discs needs no output.",
      "Zéro disque ne demande aucun affichage.",
    ],
    [
      "Print the large move between the two smaller transfers. Pass the three peg names as arguments.",
      "Affiche le grand déplacement entre les deux petits transferts. Passe les trois noms en paramètres.",
    ],
    (r) => {
      const show = (x: string, y: string) => (r ? y + " " + x : x + " " + y);
      function moves(n: number, x: string, y: string, z: string): string[] {
        return n
          ? [...moves(n - 1, x, z, y), show(x, y), ...moves(n - 1, z, y, x)]
          : [];
      }
      return run(
        [
          `Write recursive procedure Deplacer(n : Entier, a,b,c : Chaine) from a to b via c for 0–5 discs. Print each move as ${r ? "destination then source" : "source then destination"}, separated by one space.`,
          `Écris la procédure récursive Deplacer(n : Entier, a,b,c : Chaine) de a vers b via c pour 0 à 5 disques. Affiche pour chaque coup ${r ? "l’arrivée puis le départ" : "le départ puis l’arrivée"}, séparés par une espace.`,
        ],
        'Algorithme Tours\nVar n : Entier\n□\nDébut\n Lire(n)\n Deplacer(n,"A","B","C")\nFin',
        `Procédure Deplacer(n : Entier, a,b,c : Chaine)
Début
 Si n>0 Alors
  Deplacer(n-1,a,c,b)
  Écrire(${r ? "b,a" : "a,b"})
  Deplacer(n-1,c,b,a)
 FinSi
Fin`,
        [2, 0, 1, 3, 5].map((n) => [String(n), lines(moves(n, "A", "B", "C"))]),
        [recursiveProc],
        [
          "The first transfer clears the source down to the largest disc. The second restores the smaller tower on the destination.",
          "Le premier transfert dégage le grand disque. Le second reconstitue la petite tour sur la tige d’arrivée.",
        ],
        "routine",
      );
    },
  );
}
