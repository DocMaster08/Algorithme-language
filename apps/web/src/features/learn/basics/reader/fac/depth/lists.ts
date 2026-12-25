import {
  type Course,
  walk,
  add,
  more,
  run,
  trace,
  lines,
  series,
  code,
  table,
  same,
  note,
  flow,
  input,
  routine,
  grade,
  linked,
  double,
} from "./kit.js";
export function extend(p: Course) {
  const list = `Types
 Cellule = Structure
  Elem : Entier
  Suiv : ^Cellule
 FinStructure
 Liste = ^Cellule`;
  const release = grade(
    "Release every allocated cell",
    "Libérer chaque cellule allouée",
    (runs) => runs.every((x) => x.releases === x.allocations),
  );
  const build = `Lire(n)
 Tete ← Nil
 Pour i de 1 à n Faire
  Allouer(p)
  Lire(p^.Elem)
  p^.Suiv ← Tete
  Tete ← p
 FinPour`;
  const clear = `TantQue Tete # Nil Faire
  p ← Tete
  Tete ← p^.Suiv
  Libérer(p)
 FinTQ`;
  more(
    p,
    "facAlias",
    walk(
      ["One cell, two names", "Une cellule, deux noms"],
      [same("p"), same("q"), ["Heap", "Tas"]],
      [
        same("Allouer(p) · p^ ← 6"),
        ["A", "Nil", "A [6]"],
        [
          "A is an address. 6 is the value there.",
          "A est une adresse. La valeur stockée y est 6.",
        ],
      ],
      [
        same("q ← p"),
        ["A", "A", "A [6]"],
        [
          "Copying the address creates a second path to the same cell.",
          "Copier l’adresse crée un second chemin vers la même cellule.",
        ],
      ],
      [
        same("q^ ← 12"),
        ["A", "A", "A [12]"],
        [
          "Reading p^ now gives 12. No new cell was allocated.",
          "Lire p^ donne maintenant 12. Aucune cellule supplémentaire n’a été allouée.",
        ],
      ],
      [
        same("Libérer(p)"),
        ["Nil", "A ⚠", "∅"],
        [
          "The allocation is gone. Never read q^ or release the same cell twice.",
          "La cellule est libérée. Ne lis jamais q^ et ne libère pas deux fois la même cellule.",
        ],
      ],
      [
        same("q ← Nil"),
        ["Nil", "Nil", "∅"],
        [
          "Clear the remaining stale address. Compare the alternative below.",
          "Efface la dernière adresse périmée. Compare avec l’autre scénario ci-dessous.",
        ],
      ],
    ),
    table(
      [
        ["Alternative after q ← p", "Autre scénario après q ← p"],
        same("p"),
        same("q"),
        ["Heap", "Tas"],
      ],
      [
        same("p ← Nil"),
        "Nil",
        "A",
        ["A still reachable through q", "A reste accessible par q"],
      ],
      [
        same("q ← Nil"),
        "Nil",
        "Nil",
        [
          "A leaked, no address left to free it",
          "Fuite de mémoire, plus aucune adresse pour libérer A",
        ],
      ],
    ),
  );
  add(
    p,
    "facTail",
    ["Preserve both ends", "Conserver les deux extrémités"],
    [
      "Appending to an empty list sets both endpoints. Every later append changes the old tail’s link before the tail variable moves. A stored tail avoids a scan at every insertion.",
      "L’ajout dans une liste vide fixe les deux extrémités. Ensuite modifie le lien de la dernière cellule avant de déplacer la queue. La queue mémorisée évite un parcours à chaque ajout.",
    ],
    [
      walk(
        ["Append 6, then 2", "Ajouter 6 puis 2"],
        [same("Tete"), same("Queue"), ["Links", "Liens"]],
        [
          same("Nil"),
          ["Nil", "Nil", "∅"],
          ["No node exists.", "Aucune cellule."],
        ],
        [
          same("Ajouter(6)"),
          ["A", "A", "A[6] → Nil"],
          ["The head is also the tail.", "La tête est aussi la queue."],
        ],
        [
          same("Queue^.Suiv ← B"),
          ["A", "A", "A[6] → B[2] → Nil"],
          [
            "B is reachable. The tail still names A.",
            "B est accessible. La queue désigne encore A.",
          ],
        ],
        [
          same("Queue ← B"),
          ["A", "B", "A[6] → B[2] → Nil"],
          ["The next append starts at B.", "Le prochain ajout part de B."],
        ],
      ),
    ],
    [
      "Allocate exactly one node per value.",
      "Alloue exactement un maillon par valeur.",
    ],
    [
      "Terminate the new node with Nil. If the list was empty set Tete, otherwise link Queue^.Suiv.",
      "Termine le nouveau maillon par Nil. Si la liste était vide initialise Tete, sinon relie Queue^.Suiv.",
    ],
    (r) =>
      run(
        [
          `Write Ajouter(Var t,f : Liste, x : Entier). Append ${r ? "twice x" : "x"} in constant time. The caller prints the tail then the whole chain before cleanup. n = 0–12.`,
          `Écris Ajouter(Var t,f : Liste, x : Entier). Ajoute ${r ? "le double de x" : "x"} en queue en temps constant. Le cadre affiche la queue puis la chaîne avant libération. n = 0 à 12.`,
        ],
        `Algorithme Ajouts
${list}
Var Tete,Queue,p : Liste
 i,n,v : Entier
□
Début
 Tete ← Nil
 Queue ← Nil
 Lire(n)
 Pour i de 1 à n Faire
  Lire(v)
  Ajouter(Tete,Queue,v)
 FinPour
 Si Queue # Nil Alors
  Écrire(Queue^.Elem)
 FinSi
 TantQue Tete # Nil Faire
  p ← Tete
  Écrire(p^.Elem)
  Tete ← p^.Suiv
  Libérer(p)
 FinTQ
Fin`,
        `Procédure Ajouter(Var t,f : Liste, x : Entier)
Var p : Liste
Début
 Allouer(p)
 p^.Elem ← ${r ? "2*x" : "x"}
 p^.Suiv ← Nil
 Si t=Nil Alors
  t ← p
 Sinon
  f^.Suiv ← p
 FinSi
 f ← p
Fin`,
        [[4, 8, 3], [], [5], [2, 2, -1], series(12)].map((a) => [
          lines([a.length, ...a]),
          a.length ? lines([a.at(-1)!, ...a].map((x) => (r ? 2 * x : x))) : "",
        ]),
        [
          linked,
          release,
          grade(
            "Use one node per input and the stored tail",
            "Utiliser un maillon par entrée et la queue mémorisée",
            (runs) =>
              runs.every(
                (x) =>
                  x.allocations === x.inputs - 1 &&
                  x.iterations <= 2 * x.allocations,
              ),
          ),
        ],
        [
          "Link the old tail first. Reassigning f alone would leave the new cell unreachable from t.",
          "Relie d’abord l’ancienne queue. Modifier seulement f laisserait la nouvelle cellule inaccessible depuis t.",
        ],
        "routine",
      ),
  );
  more(
    p,
    "facHead",
    table(
      [
        ["Input", "Entrée"],
        ["Prepend", "Insérer en tête"],
        ["Append", "Ajouter en fin"],
      ],
      ["2", "2", "2"],
      ["34", "34 → 2", "2 → 34"],
      ["55", "55 → 34 → 2", "2 → 34 → 55"],
      ["−1", "55 → 34 → 2", "2 → 34 → 55"],
    ),
    note(
      "With −1 as an end marker, test it before allocation. With an explicit length, −1 can instead be stored like any other integer.",
      "Si −1 marque la fin, teste-le avant l’allocation. Avec une longueur explicite, −1 peut être stocké comme tout autre entier.",
    ),
  );
  add(
    p,
    "facFind",
    ["Intersection before union", "Intersection avant union"],
    [
      "For two lists without duplicates, search the second list for each value in the first. Stop the intersection test at the first match. Only then build the union, otherwise inserted values can manufacture a match.",
      "Pour deux listes sans doublons, cherche chaque valeur de la première dans la seconde. Arrête le test au premier succès. Construis l’union après ce test, sinon une insertion peut créer un faux résultat.",
    ],
    [
      table(
        [same("L1"), same("L2"), ["Action", "Action"]],
        ["4 → 1 → 8", "1 → 7", "4 ∉ L2"],
        ["1 → 8", "1 → 7", "1 ∈ L2"],
        [
          "4 → 1 → 8",
          "1 → 7 → 4 → 8",
          ["Union after appending", "Union après les ajouts"],
        ],
      ),
      code(
        "Si L1 = Nil Alors\n    Commun ← Faux\nSinon\n    Commun ← Appartient(L1^.Elem,L2) OU Commun(L1^.Suiv,L2)\nFinSi",
      ),
    ],
    [
      "Check membership before allocating.",
      "Vérifie l’appartenance avant d’allouer.",
    ],
    [
      "Keep L2 in order, then append each missing value from L1 in order.",
      "Garde L2 dans son ordre puis ajoute à la fin les valeurs absentes de L1 dans l’ordre.",
    ],
    (r) =>
      trace(
        [
          "Trace Commun on the original lists, then append the missing values from L1 to L2. Count the final Nil call if reached. Enter the resulting sequence with single spaces.",
          "Déroule Commun sur les listes initiales puis ajoute les valeurs manquantes de L1 à la fin de L2. Compte l’appel sur Nil s’il est atteint. Sépare les valeurs finales par une espace.",
        ],
        r ? "L1 = 8 → 9\nL2 = 1 → 5" : "L1 = 5 → 3 → 7\nL2 = 3 → 2",
        [
          [
            "Commun (Vrai / Faux)",
            r ? "Faux" : "Vrai",
            [
              "Is at least one value present in both lists before insertion?",
              "Une valeur appartient-elle aux deux listes avant insertion ?",
            ],
          ],
          [
            ["Commun calls", "Appels de Commun"],
            r ? 3 : 2,
            [
              "Count one call per tested head, plus the empty call if no match occurs.",
              "Compte un appel par tête testée puis l’appel vide en cas d’échec.",
            ],
          ],
          [
            ["New nodes", "Nouveaux maillons"],
            2,
            [
              "Allocate once for each value absent from the destination.",
              "Alloue une cellule par valeur absente de la destination.",
            ],
          ],
          [
            "L2",
            r ? "1 5 8 9" : "3 2 5 7",
            [
              "Keep the existing destination order and append in source order.",
              "Conserve l’ordre initial de la destination puis ajoute dans l’ordre de la source.",
            ],
          ],
        ],
        [
          "Commun stops at the first match or Nil. The union still processes every source node.",
          "Commun s’arrête au premier succès ou à Nil. L’union traite néanmoins chaque maillon source.",
        ],
      ),
  );
  add(
    p,
    "facRemove",
    ["Verify the remaining head", "Vérifier la tête restante"],
    [
      "The length decreases by one whichever end is removed. To verify the order, inspect the surviving head as well as the length. An empty list has no value to read.",
      "La longueur diminue de un quel que soit le bout supprimé. Vérifie l’ordre par la tête restante en plus de la longueur. Une liste vide ne fournit aucune valeur.",
    ],
    [flow(same("8, 3, 6"), same("6 → 3 → 8"), same("3 → 8"), same("3 · 2"))],
    ["Guard Nil on every removal.", "Teste Nil avant chaque retrait."],
    [
      "Store the old address, advance Tete, then release the old address. Use a cursor to count the remaining nodes.",
      "Garde l’ancienne adresse, avance Tete puis libère l’ancienne cellule. Compte le reste avec un curseur.",
    ],
    (r) =>
      run(
        [
          `The caller prepends n integers (0–20). Remove up to ${r ? 2 : 1} head nodes and free each. Print the surviving head or VIDE and then the length on a new line. Leave Tete for cleanup.`,
          `Le programme insère n entiers en tête (0 à 20). Retire au plus ${r ? 2 : 1} maillon${r ? "s" : ""} en tête et libère chaque cellule retirée. Affiche la nouvelle valeur de tête ou VIDE puis la longueur sur une autre ligne. Préserve Tete pour la libération finale.`,
        ],
        `Algorithme Reste
${list}
Var Tete,p,q : Liste
 i,n,k : Entier
Début
 ${build}
 □
 ${clear}
Fin`,
        `Pour i de 1 à ${r ? 2 : 1} Faire
 Si Tete # Nil Alors
  q ← Tete
  Tete ← q^.Suiv
  Libérer(q)
 FinSi
FinPour
Si Tete=Nil Alors
 Écrire("VIDE")
Sinon
 Écrire(Tete^.Elem)
FinSi
k ← 0
q ← Tete
TantQue q # Nil Faire
 k ← k+1
 q ← q^.Suiv
FinTQ
Écrire(k)`,
        [[8, 3, 6], [], [7], [1, 4], [6, 9, -1, 2, 2], series(20)].map((a) => {
          const v = [...a].reverse().slice(r ? 2 : 1);
          return [lines([a.length, ...a]), lines([v[0] ?? "VIDE", v.length])];
        }),
        [linked, release],
        [
          "A saved pointer owns the cell being removed only until Libérer. The second cursor walks the surviving chain without consuming it.",
          "Le pointeur conservé sert jusqu’à Libérer. Le second curseur parcourt la liste restante sans la détruire.",
        ],
      ),
  );

  add(
    p,
    "facRemove",
    [
      "A class with variable subject counts",
      "Des matières différentes selon les étudiants",
    ],
    [
      "Each student points to a separate subject list. Finish the weighted mean inside that list before moving to the next student. Each student then contributes one mean to the class, regardless of the number of subjects.",
      "Chaque étudiant pointe vers sa liste de matières. Termine la moyenne pondérée de cette liste avant de passer au suivant. Chacun apporte ensuite une moyenne à la classe, quel que soit le nombre de matières.",
    ],
    [
      code(
        "A ───────────→ B ───────→ Nil\n↓              ↓\nAlgo 14 × 2    Algo 8 × 1\n↓              ↓\nMath 8 × 1     Nil\n↓\nNil",
      ),
      table(
        [
          ["Student", "Étudiant"],
          ["Weighted sum", "Somme pondérée"],
          ["Mean", "Moyenne"],
        ],
        ["A", "28 + 8", "36 / 3 = 12"],
        ["B", "8", "8 / 1 = 8"],
        [["Class", "Classe"], "12 + 8", "20 / 2 = 10"],
      ),
      note(
        "Freeze the class mean before deleting. Unlink each failing student, release that student’s subjects, then release the student. A mean equal to the threshold fails.",
        "Fixe la moyenne de classe avant toute suppression. Détache chaque étudiant non admis, libère ses matières puis sa fiche. Une moyenne égale au seuil ne suffit pas.",
      ),
    ],
    [
      "Use positive coefficients. Divide by their sum for one student.",
      "Utilise des coefficients positifs. Divise par leur somme pour chaque étudiant.",
    ],
    [
      "Compute the class mean once. Keep only the students strictly above it.",
      "Calcule la moyenne de classe une seule fois. Garde uniquement les étudiants strictement au-dessus.",
    ],
    (r) =>
      trace(
        [
          "Find A’s weighted mean, the class mean, the surviving ID and the number of cells to release (one per removed student and subject).",
          "Trouve la moyenne pondérée de A, la moyenne de classe, l’identifiant restant et le nombre de cellules à libérer (une par étudiant retiré et par matière retirée).",
        ],
        r
          ? "A → 6×2, 12×1\nB → 12×1, 16×1\nC → 11×1"
          : "A → 18×2, 12×1\nB → 8×1\nC → 12×1",
        [
          [
            "A",
            r ? 8 : 16,
            [
              "Divide A’s weighted sum by the sum of A’s coefficients.",
              "Divise la somme pondérée de A par la somme de ses coefficients.",
            ],
          ],
          [
            ["Class", "Classe"],
            r ? 11 : 12,
            [
              "Average the three student means with equal weights.",
              "Calcule la moyenne des trois moyennes avec des poids égaux.",
            ],
          ],
          [
            "ID",
            r ? "B" : "A",
            [
              "Keep only the ID strictly above the original class mean.",
              "Garde uniquement l’identifiant strictement au-dessus de la moyenne initiale de classe.",
            ],
          ],
          [
            ["Releases", "Libérations"],
            r ? 5 : 4,
            [
              "Count each rejected student and every node of their subject list.",
              "Compte chaque étudiant retiré et tous les maillons de sa liste de matières.",
            ],
          ],
        ],
        [
          "The student on the threshold is removed too. Count the subject nodes before their owner.",
          "L’étudiant au seuil est retiré lui aussi. Compte les cellules matières avant leur propriétaire.",
        ],
      ),
  );
  add(
    p,
    "facCircle",
    ["A single lap", "Un seul tour"],
    [
      "Use the starting address as a boundary. Two consecutive cells can hold equal values. Checking the value would stop a traversal too early.",
      "Prends l’adresse de départ comme limite. Deux maillons voisins peuvent contenir la même valeur. Tester la valeur interromprait le parcours trop tôt.",
    ],
    [
      walk(
        ["Return to A", "Retour à A"],
        [
          ["Cursor", "Curseur"],
          ["Values seen", "Valeurs lues"],
        ],
        [
          same("A[5] → B[5] → C[2] → A"),
          ["A", "∅"],
          ["Check for Nil before entering.", "Vérifie Nil avant d’entrer."],
        ],
        [
          same("A → B"),
          ["B", "5"],
          [
            "The next value is also 5, but B differs from A.",
            "La prochaine valeur vaut aussi 5 mais B diffère de A.",
          ],
        ],
        [
          same("B → C"),
          ["C", "5 5"],
          [
            "The repeated value counts twice.",
            "Les deux occurrences comptent.",
          ],
        ],
        [
          same("C → A"),
          ["A", "5 5 2"],
          ["Stop before reading A again.", "Arrête avant de relire A."],
        ],
      ),
    ],
    [
      "Start with a Nil guard, then visit at least once.",
      "Teste Nil puis effectue au moins une visite.",
    ],
    [
      "Advance the cursor before comparing it with the saved head.",
      "Avance le curseur avant de le comparer à la tête conservée.",
    ],
    (r) =>
      run(
        [
          `Write integer function Tour(t : Liste). Sum the ${r ? "absolute values" : "values"} stored in one lap. Return zero for Nil. Leave the links intact.`,
          `Écris la fonction entière Tour(t : Liste). Additionne les valeurs ${r ? "absolues " : ""}sur un seul tour. Renvoie zéro pour Nil. Conserve les liens.`,
        ],
        `Algorithme Anneau
${list}
Var Tete,Queue,p : Liste
 n,i : Entier
□
Début
 Tete ← Nil
 Queue ← Nil
 Lire(n)
 Pour i de 1 à n Faire
  Allouer(p)
  Lire(p^.Elem)
  p^.Suiv ← Tete
  Tete ← p
  Si i=1 Alors
   Queue ← p
  FinSi
 FinPour
 Si Queue # Nil Alors
  Queue^.Suiv ← Tete
 FinSi
 Écrire(Tour(Tete))
 Si Queue # Nil Alors
  Queue^.Suiv ← Nil
 FinSi
 ${clear}
Fin`,
        `Fonction Tour(t : Liste) : Entier
Var q : Liste
 s : Entier
Début
 s ← 0
 Si t # Nil Alors
  q ← t
  Répéter
   s ← s+${r ? "Abs(q^.Elem)" : "q^.Elem"}
   q ← q^.Suiv
  Jusqu'à q=t
 FinSi
 Tour ← s
Fin`,
        [[2, 5, 5], [], [-6], [0, 0, 7, -2], [4, -2, 4]].map((a) => [
          lines([a.length, ...a]),
          String(a.reduce((s, v) => s + (r ? Math.abs(v) : v), 0)),
        ]),
        [linked, routine, release],
        [
          "Nil returns zero without reading a cell. A singleton advances straight back to its starting address.",
          "Nil donne zéro sans lecture de cellule. Un singleton revient directement à son adresse initiale.",
        ],
        "routine",
      ),
  );
  add(
    p,
    "facDouble",
    [
      "Build and shorten a two-way chain",
      "Construire et raccourcir une liste double",
    ],
    [
      "Each appended cell remembers the old tail in Prec. After a deletion, the new head must have no predecessor and the new tail must have no successor. Emptying a singleton clears both ends.",
      "Chaque ajout garde l’ancienne queue dans Prec. Après suppression, la tête n’a plus de prédécesseur et la queue n’a plus de successeur. Retirer un singleton vide les deux extrémités.",
    ],
    [
      walk(
        ["Remove the stored tail", "Retirer la queue mémorisée"],
        [same("Tete"), same("Queue"), ["Chain", "Chaîne"]],
        [
          same("Ajouter(3)"),
          ["A", "A", "Nil ← A → Nil"],
          [
            "Create the singleton with two empty links.",
            "Crée le singleton avec deux liens vides.",
          ],
        ],
        [
          same("Ajouter(8)"),
          ["A", "B", "A ⇄ B"],
          [
            "B.Prec points to A and A.Suiv points to B.",
            "B.Prec pointe vers A et A.Suiv vers B.",
          ],
        ],
        [
          same("q ← Queue · Queue ← q^.Prec"),
          ["A", "A", "A ⇄ B"],
          [
            "Keep q until the old forward link is gone.",
            "Garde q jusqu’à la coupure du lien avant.",
          ],
        ],
        [
          same("Queue^.Suiv ← Nil · Libérer(q)"),
          ["A", "A", "Nil ← A → Nil"],
          [
            "Both walks now visit only A.",
            "Les deux parcours visitent seulement A.",
          ],
        ],
      ),
      note(
        "For an interior deletion connect both neighbours. In the predecessor exercise, mark the original predecessors first. In 6 → 2 → 4 → 4, the predecessors of the two fours are 2 and the first 4.",
        "Pour une suppression intérieure relie les deux voisins. Dans l’exercice sur les prédécesseurs, repère d’abord les prédécesseurs initiaux. Dans 6 → 2 → 4 → 4, ceux des deux 4 sont 2 et le premier 4.",
      ),
    ],
    [
      "The first append must also set the head.",
      "Le premier ajout initialise aussi la tête.",
    ],
    [
      "Save the victim. Move the endpoint, repair the remaining link or clear both endpoints, then free the victim.",
      "Garde le maillon retiré. Déplace l’extrémité, corrige le lien restant ou vide les deux extrémités, puis libère le maillon.",
    ],
    (r) =>
      run(
        [
          `Write Ajouter(Var t,f : Liste, x : Entier) to append x, and Retirer(Var t,f : Liste) to remove and free the ${r ? "head" : "tail"} if present. The caller checks both directions, separated by FIN, then frees the rest.`,
          `Écris Ajouter(Var t,f : Liste, x : Entier) pour ajouter x en queue puis Retirer(Var t,f : Liste) pour supprimer et libérer la ${r ? "tête" : "queue"} si elle existe. Le cadre vérifie les deux sens séparés par FIN puis libère le reste.`,
        ],
        `Algorithme DoubleLien
${list.replace("Suiv :", "Prec,Suiv :")}
Var Tete,Queue,p : Liste
 n,i,x : Entier
□
Début
 Tete ← Nil
 Queue ← Nil
 Lire(n)
 Pour i de 1 à n Faire
  Lire(x)
  Ajouter(Tete,Queue,x)
 FinPour
 Retirer(Tete,Queue)
 p ← Tete
 TantQue p # Nil Faire
  Écrire(p^.Elem)
  p ← p^.Suiv
 FinTQ
 Écrire("FIN")
 p ← Queue
 TantQue p # Nil Faire
  Écrire(p^.Elem)
  p ← p^.Prec
 FinTQ
 ${clear}
Fin`,
        `Procédure Ajouter(Var t,f : Liste, x : Entier)
Var q : Liste
Début
 Allouer(q)
 q^.Elem ← x
 q^.Prec ← f
 q^.Suiv ← Nil
 Si f=Nil Alors
  t ← q
 Sinon
  f^.Suiv ← q
 FinSi
 f ← q
Fin
Procédure Retirer(Var t,f : Liste)
Var q : Liste
Début
 Si t # Nil Alors
  q ← ${r ? "t" : "f"}
  ${r ? "t ← q^.Suiv" : "f ← q^.Prec"}
  Si ${r ? "t" : "f"}=Nil Alors
   ${r ? "f" : "t"} ← Nil
  Sinon
   ${r ? "t^.Prec" : "f^.Suiv"} ← Nil
  FinSi
  Libérer(q)
 FinSi
Fin`,
        [[3, 8, 5], [], [9], [2, 4], [8, 2, 2, 9, 7]].map((a) => {
          const left = r ? a.slice(1) : a.slice(0, -1);
          return [
            lines([a.length, ...a]),
            lines([...left, "FIN", ...left.reverse()]),
          ];
        }),
        [
          linked,
          double,
          release,
          grade(
            "Allocate one cell for each value",
            "Allouer une cellule par valeur",
            (runs) => runs.every((x) => x.allocations === x.inputs - 1),
          ),
        ],
        [
          "Both directions must reach Nil. If the last remaining element is removed, both traversals are empty.",
          "Les deux sens doivent atteindre Nil. Si le dernier élément est retiré, les deux parcours sont vides.",
        ],
        "routine",
      ),
  );
  add(
    p,
    "facDouble",
    ["A list inside each family", "Une liste par famille"],
    [
      "Family count and article counts vary independently. A family stores its code, the next family and the first article. An article stores its code, name, price, quantity and next article. Never use the price to count units.",
      "Le nombre de familles et le nombre d’articles varient séparément. Chaque famille garde son code, la famille suivante et le premier article. Un article contient code, nom, prix, quantité et lien suivant. Le prix ne compte pas les unités.",
    ],
    [
      code(
        "F1 ───────────────→ F2 ─────────→ Nil\n↓                   ↓\nA1 [100]            A3 [60]\n↓                   ↓\nA9 [20]             A4 [90]\n↓                   ↓\nA2 [400]            Nil\n↓\nNil",
      ),
      walk(
        ["Two independent cursors", "Deux curseurs indépendants"],
        [
          ["Family", "Famille"],
          ["Items", "Articles"],
          ["Best so far", "Minimum courant"],
        ],
        [
          same("F1"),
          ["F1", "100 + 20 + 400", "F1 · 520"],
          [
            "Follow article links until Nil. Keep the family pointer.",
            "Suis les liens des articles jusqu’à Nil. Garde le pointeur de famille.",
          ],
        ],
        [
          same("F2"),
          ["F2", "60 + 90", "F2 · 150"],
          [
            "Restart the sum at each new family.",
            "Repars de zéro à chaque famille.",
          ],
        ],
        [
          same("Nil"),
          ["Nil", "—", "F2 · 150"],
          [
            "Return the family code with the smallest total.",
            "Renvoie le code de la famille de stock minimal.",
          ],
        ],
      ),
      note(
        "Locate the family before insertion. Create it only if missing, then link the new article to its own list. For a recursive total, Nil contributes zero and a node contributes quantity plus the rest.",
        "Cherche la famille avant l’ajout. Crée-la seulement si elle manque puis rattache le nouvel article à sa propre liste. Pour la somme récursive Nil vaut zéro et un maillon apporte sa quantité plus le reste.",
      ),
    ],
    [
      "An existing family needs only a new article node.",
      "Une famille existante demande seulement un nouveau maillon article.",
    ],
    [
      "Sum quantities separately. A new family needs its own node and a first article.",
      "Cumule les quantités séparément. Une nouvelle famille demande sa propre cellule et son premier article.",
    ],
    (r) =>
      trace(
        [
          "Insert one new article as shown. Give the number of new nodes, final units in the target family and code of the family with the fewest units.",
          "Ajoute un nouvel article selon l’indication. Donne le nombre de nouvelles cellules, le stock final de la famille visée et le code de la famille qui compte le moins d’unités.",
        ],
        r ? "F1 [4,6]   F2 [9]\n+ F3 [7]" : "F1 [4,6]   F2 [9]\n+ F2 [5]",
        [
          [
            ["New nodes", "Nouvelles cellules"],
            r ? 2 : 1,
            [
              "Create an article every time and a family only if missing.",
              "Crée toujours un article et une famille seulement si elle manque.",
            ],
          ],
          [
            ["Units", "Unités"],
            r ? 7 : 14,
            [
              "Include the new article in the destination family total.",
              "Inclus le nouvel article dans le total de sa famille.",
            ],
          ],
          [
            ["Family code", "Code famille"],
            r ? "F3" : "F1",
            [
              "Compare updated family totals, ignoring individual prices.",
              "Compare les totaux actualisés des familles sans utiliser les prix.",
            ],
          ],
        ],
        [
          "Count family and article allocations separately, then compare whole-family totals.",
          "Compte séparément les allocations famille et article puis compare les stocks complets.",
        ],
      ),
  );
}
