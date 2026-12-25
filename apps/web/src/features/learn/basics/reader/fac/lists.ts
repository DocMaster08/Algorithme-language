import { topic, trace } from "../topic.js";
import { skill, unit, assessment } from "../practice.js";
import { code, flow, same } from "../model.js";
import { v2, frame } from "./v2.js";
import { lists as a } from "../../fac/links.js";
const facAlias = topic(
  a.facAlias,
  [code("Allouer(p)\np^ ← 5\nq ← p\nq^ ← 7")],
  ["Count allocations.", "Compte les allocations."],
  [
    "An address copy shares the cell.",
    "Une copie d’adresse partage la cellule.",
  ],
  trace(
    [
      "Start with allocated p and p^=4. Give the final contents of both pointed cells.",
      "Pars de p alloué et de p^=4. Donne les contenus finaux des cellules pointées.",
    ],
    ["p^", "q^"],
    [
      ["q ← p\nq^ ← 9", 9, 9],
      ["Allouer(q)\nq^ ← p^\np^ ← 7", 7, 4],
      ["q ← p\np^ ← 3", 3, 3],
      ["Allouer(q)\nq^ ← p^\nq^ ← 0", 4, 0],
    ],
    [
      "Copying p^ into a distinct allocated cell keeps the values independent.",
      "Copier p^ dans une autre cellule allouée garde les valeurs indépendantes.",
    ],
  ),
  skill(
    ["Write through an alias", "Écrire via un alias"],
    [
      "After q receives the address in p, writing through q changes what p reads. Release the shared cell once and clear the other pointer.",
      "Après réception par q de l’adresse dans p, écrire via q change ce que lit p. Libère la cellule partagée une seule fois puis remets l’autre pointeur à Nil.",
    ],
    [code("q ← p\nq^ ← q^+1\nÉcrire(p^)\nLibérer(q)\np ← Nil")],
    ["Use the pointed value.", "Utilise la valeur pointée."],
    ["Assign to q^.", "Affecte à q^."],
    (v) => {
      const k = v + 2;
      return v2(
        "writeThroughQ",
        [
          `Increase the shared integer by ${k} using q^.`,
          `Augmente l’entier partagé de ${k} via q^.`,
        ],
        frame(
          "Var p,q : ^Entier",
          "Allouer(p)\nLire(p^)\nq ← p\n□\nÉcrire(p^)\nLibérer(q)\np ← Nil",
        ),
        `q^ ← q^+${k}`,
        [
          ["1", String(1 + k)],
          ["0", String(k)],
          ["-8", String(k - 8)],
        ],
        [
          "The output reads the same cell via p.",
          "La sortie lit la même cellule via p.",
        ],
      );
    },
  ),
);
const facTail = topic(
  a.facTail,
  [
    code(
      "p^.Suiv ← Nil\nSi Tete = Nil Alors\n    Tete ← p\nSinon\n    FinListe^.Suiv ← p\nFinSi\nFinListe ← p",
    ),
  ],
  ["The first value fixes the head.", "La première valeur fixe la tête."],
  ["Ignore the final marker.", "Ignore le marqueur final."],
  trace(
    [
      "Append until −1, excluded. Give the first and last stored values.",
      "Ajoute en fin jusqu’à −1 exclu. Donne la première et la dernière valeur stockées.",
    ],
    ["Tete^.Elem", "FinListe^.Elem"],
    [
      ["2 34 55 -1", 2, 55],
      ["7 -1", 7, 7],
      ["9 0 3 -1", 9, 3],
      ["5 2 -1", 5, 2],
    ],
    [
      "Appending preserves arrival order.",
      "L’ajout en fin conserve l’ordre d’arrivée.",
    ],
  ),
  skill(
    ["Reject duplicate insertions", "Refuser les doublons"],
    [
      "To keep distinct integers, search before allocating. On a match leave the list unchanged. Otherwise append one new node.",
      "Pour garder des entiers distincts, cherche avant d’allouer. En cas de succès laisse la liste intacte. Sinon ajoute un maillon en fin.",
    ],
    [flow(same("2 → 5"), same("+ 5 → 2 → 5"), same("+ 4 → 2 → 5 → 4"))],
    ["Begin with an empty list.", "Pars d’une liste vide."],
    [
      "Keep each first occurrence.",
      "Garde la première occurrence de chaque valeur.",
    ],
    trace(
      [
        "Append only unseen integers to an empty list. Give the allocation count and final tail value.",
        "Ajoute seulement les entiers inédits à une liste vide. Donne le nombre d’allocations et la valeur finale en queue.",
      ],
      ["Allocations", "FinListe^.Elem"],
      [
        ["2 2 4 2", 2, 4],
        ["5 7 9 7", 3, 9],
        ["8 8 8", 1, 8],
        ["1 3 1 0 3", 3, 0],
      ],
      [
        "A refused insertion leaves the tail unchanged.",
        "Une insertion refusée conserve la queue.",
      ],
    ),
  ),
);
const facHead = topic(
  a.facHead,
  [code("p^.Suiv ← Tete\nTete ← p")],
  ["Draw the old head first.", "Dessine d’abord l’ancienne tête."],
  ["Each input goes on the left.", "Place chaque entrée à gauche."],
  trace(
    [
      "Prepend these numbers to an empty list. Give the first two values reached from the head.",
      "Insère ces nombres en tête d’une liste vide. Donne les deux premières valeurs atteintes depuis la tête.",
    ],
    ["1", "2"],
    [
      ["2 34 55", 55, 34],
      ["1 7", 7, 1],
      ["4 8 0 6", 6, 0],
      ["6 5 4", 4, 5],
    ],
    [
      "The most recent input comes first.",
      "La dernière entrée arrive en premier.",
    ],
  ),
  skill(
    ["Accumulate during traversal", "Cumuler pendant le parcours"],
    [
      "Use a cursor to keep the original head. Add the current value before advancing. The sum starts at zero even if all values are negative.",
      "Utilise un curseur pour garder la tête initiale. Ajoute la valeur courante avant d’avancer. La somme démarre à zéro même si tout est négatif.",
    ],
    [
      code(
        "p ← Tete\ns ← 0\nTantQue p # Nil Faire\n    s ← s+p^.Elem\n    p ← p^.Suiv\nFinTQ",
      ),
    ],
    ["Follow each link once.", "Suis chaque lien une fois."],
    ["Only the cursor moves.", "Seul le curseur avance."],
    trace(
      [
        "Sum all values using a cursor. Give the sum and the head value after traversal.",
        "Additionne les valeurs avec un curseur. Donne la somme et la valeur de tête après le parcours.",
      ],
      ["s", "Tete^.Elem"],
      [
        ["3 → 2 → 8", 13, 3],
        ["7 → -7", 0, 7],
        ["-2 → 5 → 1", 4, -2],
        ["9 → 0 → 8", 17, 9],
      ],
      [
        "The cursor ends at Nil and the head stays put.",
        "Le curseur finit à Nil et la tête reste en place.",
      ],
    ),
  ),
);
const facFind = topic(
  a.facFind,
  [
    code(
      "Si L = Nil Alors\n    Retourner Faux\nFinSi\nSi L^.Elem = x Alors\n    Retourner Vrai\nFinSi\nRetourner Chercher(x,L^.Suiv)",
    ),
  ],
  ["Start counting at the head.", "Commence à compter en tête."],
  ["Stop at the first match.", "Arrête-toi à la première occurrence."],
  trace(
    [
      "Search for x. Give the number of values compared and the first position from 1, or 0 if absent.",
      "Cherche x. Donne le nombre de valeurs comparées puis la première position à partir de 1, ou 0 si absent.",
    ],
    [["Comparisons", "Comparaisons"], "Position"],
    [
      ["x=3\n8 → 3 → 3", 2, 2],
      ["x=6\n2 → 7", 2, 0],
      ["x=0\n0 → 2 → 0", 1, 1],
      ["x=4\n3 → 5 → 4", 3, 3],
    ],
    [
      "Nil ends an unsuccessful search without another value comparison.",
      "Nil termine une recherche infructueuse sans comparer de valeur supplémentaire.",
    ],
  ),
  skill(
    ["Count recursively", "Compter récursivement"],
    [
      "Longueur(Nil) is zero. A live node contributes one plus the length of its successor. Every call advances along an acyclic list.",
      "Longueur(Nil) vaut zéro. Un maillon vivant ajoute un à la longueur de son successeur. Chaque appel avance dans une liste sans cycle.",
    ],
    [
      code(
        "Si L = Nil Alors\n    Retourner 0\nFinSi\nLongueur ← 1+Longueur(L^.Suiv)",
      ),
    ],
    [
      "Count nodes, regardless of value.",
      "Compte les maillons quelle que soit leur valeur.",
    ],
    ["Add one call for Nil.", "Ajoute un appel pour Nil."],
    trace(
      [
        "For recursive length down to Nil, give the length and total calls including the first.",
        "Pour la longueur récursive jusqu’à Nil, donne la longueur et le nombre total d’appels incluant le premier.",
      ],
      [
        ["Length", "Longueur"],
        ["Calls", "Appels"],
      ],
      [
        ["8 → 8 → Nil", 2, 3],
        ["Nil", 0, 1],
        ["0 → Nil", 1, 2],
        ["7 → 1 → 5 → Nil", 3, 4],
      ],
      [
        "The terminal call adds no node.",
        "L’appel terminal n’ajoute aucun maillon.",
      ],
    ),
  ),
);
const facRemove = topic(
  a.facRemove,
  [
    code(
      "Si Tete # Nil Alors\n    q ← Tete\n    Tete ← q^.Suiv\n    Libérer(q)\nFinSi",
    ),
  ],
  ["Save the successor first.", "Garde d’abord le successeur."],
  [
    "Each successful removal releases one cell.",
    "Chaque retrait réussi libère une cellule.",
  ],
  trace(
    [
      "Try removing the head twice. Give releases and remaining nodes.",
      "Tente deux retraits en tête. Donne le nombre de libérations et de maillons restants.",
    ],
    [
      ["Releases", "Libérations"],
      ["Remaining", "Restants"],
    ],
    [
      ["4 → 6 → 9", 2, 1],
      ["5 → Nil", 1, 0],
      ["Nil", 0, 0],
      ["1 → 3 → 2 → 7", 2, 2],
    ],
    ["Check for Nil before each removal.", "Teste Nil avant chaque retrait."],
  ),
  skill(
    ["Bypass the first match", "Contourner la première occurrence"],
    [
      "For an interior match q with predecessor p, copy q’s successor into p’s link before releasing q. Leave later matches alone.",
      "Pour une occurrence intérieure q de prédécesseur p, copie le successeur de q dans le lien de p avant de libérer q. Conserve les occurrences suivantes.",
    ],
    [code("p^.Suiv ← q^.Suiv\nLibérer(q)")],
    ["Find the first x.", "Trouve le premier x."],
    [
      "Read the neighbors of that occurrence.",
      "Lis les voisins de cette occurrence.",
    ],
    trace(
      [
        "Remove the first x. Give the values directly linked across the gap in traversal order.",
        "Supprime le premier x. Donne les valeurs reliées directement de part et d’autre du retrait dans l’ordre du parcours.",
      ],
      ["p^.Elem", "p^.Suiv^.Elem"],
      [
        ["x=5\n4 → 5 → 7 → 5", 4, 7],
        ["x=8\n1 → 6 → 8 → 9", 6, 9],
        ["x=2\n7 → 2 → 2 → 3", 7, 2],
        ["x=0\n3 → 4 → 0 → 5", 4, 5],
      ],
      [
        "No field of q may be read after release.",
        "Aucun champ de q ne peut être lu après libération.",
      ],
    ),
  ),
);
const facCircle = unit(
  ["Circular lists", "Listes circulaires"],
  [
    "How can a traversal finish without reaching Nil?",
    "Comment terminer un parcours sans atteindre Nil ?",
  ],
  skill(
    ["Close the ring", "Fermer le cycle"],
    [
      "In a nonempty circular list the last link points to the head. From a single node the next step returns to that same node.",
      "Dans une liste circulaire non vide le dernier lien pointe vers la tête. Avec un seul maillon, le pas suivant ramène à ce même maillon.",
    ],
    [flow(same("A → B → C"), same("C.Suiv → A"))],
    ["Begin at the first value.", "Pars de la première valeur."],
    [
      "After the last value return to the first.",
      "Après la dernière valeur reviens à la première.",
    ],
    trace(
      [
        "These lists close back to the first node. Give the value after the tail and the next value after that.",
        "Ces listes reviennent au premier maillon. Donne la valeur qui suit la queue puis la suivante.",
      ],
      ["1", "2"],
      [
        ["4 → 8 → 3 ↺", 4, 8],
        ["7 ↺", 7, 7],
        ["9 → 1 ↺", 9, 1],
        ["5 → 3 → 2 → 6 ↺", 5, 3],
      ],
      ["The tail link closes the cycle.", "Le lien de queue ferme le cycle."],
    ),
  ),
  skill(
    ["Stop after one lap", "S’arrêter après un tour"],
    [
      "Guard the empty list first. Process the head before testing for its return. Compare addresses since two nodes may store equal values.",
      "Teste d’abord la liste vide. Traite la tête avant de tester son retour. Compare les adresses car deux maillons peuvent contenir la même valeur.",
    ],
    [
      code(
        "Si Tete # Nil Alors\n    p ← Tete\n    Répéter\n        Écrire(p^.Elem)\n        p ← p^.Suiv\n    Jusqu'à p = Tete\nFinSi",
      ),
    ],
    ["Visit each address once.", "Visite chaque adresse une fois."],
    ["Repeated values still count.", "Compte aussi les valeurs répétées."],
    trace(
      [
        "For one lap from the first node give the number of visits and sum of values.",
        "Pour un tour depuis le premier maillon donne le nombre de visites et la somme des valeurs.",
      ],
      [
        ["Visits", "Visites"],
        ["Sum", "Somme"],
      ],
      [
        ["2 → 2 → 4 ↺", 3, 8],
        ["5 ↺", 1, 5],
        ["1 → 1 ↺", 2, 2],
        ["0 → 3 → 0 → 7 ↺", 4, 10],
      ],
      [
        "The first repeated address ends the lap.",
        "La première adresse répétée termine le tour.",
      ],
    ),
  ),
);
const facDouble = unit(
  ["Doubly linked lists", "Listes doublement chaînées"],
  [
    "Which links allow movement in both directions?",
    "Quels liens permettent de circuler dans les deux sens ?",
  ],
  skill(
    ["Move back from the tail", "Reculer depuis la queue"],
    [
      "Each node stores Suiv and Prec. In a linear list the first Prec and last Suiv are Nil. A reverse scan starts at the tail and follows Prec.",
      "Chaque maillon stocke Suiv et Prec. Dans une liste linéaire le premier Prec et le dernier Suiv valent Nil. Un parcours inverse part de la queue et suit Prec.",
    ],
    [
      code(
        "p ← Queue\nTantQue p # Nil Faire\n    Écrire(p^.Elem)\n    p ← p^.Prec\nFinTQ",
      ),
    ],
    ["Start on the right.", "Pars de la droite."],
    ["Follow Prec to the left.", "Suis Prec vers la gauche."],
    trace(
      [
        "Give the first two values printed when scanning backward from the tail.",
        "Donne les deux premières valeurs affichées en remontant depuis la queue.",
      ],
      ["1", "2"],
      [
        ["4 ↔ 6 ↔ 2", 2, 6],
        ["1 ↔ 5", 5, 1],
        ["9 ↔ 7 ↔ 0", 0, 7],
        ["3 ↔ 2 ↔ 1 ↔ 8", 8, 1],
      ],
      ["Prec leads to the previous node.", "Prec mène au maillon précédent."],
    ),
  ),
  skill(
    ["Repair both directions", "Réparer les deux sens"],
    [
      "Removing an interior node requires two writes. The left neighbor skips forward and the right neighbor skips backward. Then release the removed node.",
      "Supprimer un maillon intérieur exige deux écritures. Le voisin gauche avance au suivant et le voisin droit recule au précédent. Libère ensuite le maillon retiré.",
    ],
    [code("g ← q^.Prec\nd ← q^.Suiv\ng^.Suiv ← d\nd^.Prec ← g\nLibérer(q)")],
    ["Locate the middle node.", "Repère le maillon du milieu."],
    [
      "Read the new links from both sides.",
      "Lis les nouveaux liens depuis les deux côtés.",
    ],
    trace(
      [
        "Delete the middle of g ↔ q ↔ d. Give the values now reached via g.Suiv and d.Prec.",
        "Supprime le milieu de g ↔ q ↔ d. Donne les valeurs atteintes ensuite via g.Suiv et d.Prec.",
      ],
      ["g^.Suiv^.Elem", "d^.Prec^.Elem"],
      [
        ["2 ↔ 8 ↔ 3", 3, 2],
        ["5 ↔ 1 ↔ 9", 9, 5],
        ["0 ↔ 2 ↔ 7", 7, 0],
        ["6 ↔ 4 ↔ 1", 1, 6],
      ],
      [
        "The surviving neighbors now point to one another.",
        "Les voisins restants pointent maintenant l’un vers l’autre.",
      ],
    ),
  ),
);
const topics = {
  facAlias,
  facTail,
  facHead,
  facFind,
  facRemove,
  facCircle,
  facDouble,
};
export const book = {
  ...topics,
  facListsReview: assessment(
    topics,
    (id, i) => i === 0 || ["facAlias", "facFind", "facRemove"].includes(id),
  ),
};
