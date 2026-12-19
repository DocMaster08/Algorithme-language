import { lesson, choose, enter, cells, pick } from "./activity.js";
import type { Scene } from "../mission.js";
function chain(values: number[], labels: string[], code?: string): Scene {
  return {
    links: values.map((value, i) => ({ value, label: labels[i] ?? "" })),
    ...(code ? { code } : {}),
  };
}
const list = [8, 3, 6];
export const lists = {
  facAlias: lesson(
    ["Addresses and values", "Adresses et valeurs"],
    [
      "What changes when two pointers share a cell?",
      "Que se passe-t-il quand deux pointeurs partagent une cellule ?",
    ],
    [
      "Var p : ^Entier declares a pointer. Nil means no cell. Allouer(p) creates a cell and stores its address in p. The expression p^ accesses its contents. q ← p copies the address. With two allocated cells, q^ ← p^ copies only the stored integer.",
      "Var p : ^Entier déclare un pointeur. Nil signifie qu’il ne désigne aucune cellule. Allouer(p) crée une cellule et place son adresse dans p. L’expression p^ accède au contenu. q ← p copie l’adresse. Avec deux cellules allouées, q^ ← p^ copie seulement l’entier stocké.",
    ],
    [
      "If p^ contains 4, q ← p followed by q^ ← 9 makes p^ read 9. Setting q ← Nil then leaves p pointing to 9.",
      "Si p^ vaut 4, q ← p puis q^ ← 9 donne aussi 9 dans p^. Après q ← Nil, p désigne toujours 9.",
    ],
    ["Predict the shared write", "Prévois l’écriture partagée"],
    [
      "Allocate one integer, share its address and predict what each name can still access.",
      "Alloue un entier, partage son adresse puis prévois ce que chaque nom permet encore de lire.",
    ],
    [
      choose(
        { code: "Var p,q : ^Entier\nDébut\n  …\n  p^ ← 8" },
        ["Which line creates the cell?", "Quelle ligne crée la cellule ?"],
        ["p ← Nil", "Allouer(p)", "p ← 8"],
        1,
      ),
      enter(
        {
          slots: [
            ["p", "@1"],
            ["q", "@1"],
            ["@1", "8"],
          ],
          code: "q ← p\nq^ ← 15",
        },
        ["What does p^ contain now?", "Que contient p^ maintenant ?"],
        15,
        ["Both addresses are @1.", "Les deux adresses valent @1."],
      ),
      choose(
        { code: "q ← Nil" },
        [
          "Which expression still reads 15?",
          "Quelle expression lit encore 15 ?",
        ],
        ["p^", "q^"],
        0,
      ),
    ],
    {
      slots: [
        ["p", "@1"],
        ["q", "Nil"],
        ["@1", "15"],
      ],
    },
    [
      "The arrow changes the item on its left. A caret selects the stored value.",
      "La flèche modifie ce qui est à gauche. L’accent circonflexe sélectionne le contenu.",
    ],
    [
      "Detaching q leaves p valid. Releasing the shared cell would invalidate every alias.",
      "Détacher q laisse p valide. Libérer la cellule partagée invaliderait tous ses alias.",
    ],
  ),
  facTail: lesson(
    ["Building a list", "Construire une liste"],
    [
      "How do you append without losing the beginning?",
      "Comment ajouter à la fin sans perdre le début ?",
    ],
    [
      "A Cellule holds Elem and Suiv, a pointer to another Cellule. The last Suiv is Nil. Keep Tete for the first node and FinListe for the last. For the first insertion both point to the new node. After that, link the old last node to the new one before moving FinListe.",
      "Une Cellule contient Elem et Suiv, un pointeur vers une autre Cellule. Le dernier Suiv vaut Nil. Garde Tete pour le premier maillon et FinListe pour le dernier. À la première insertion, les deux désignent le nouveau maillon. Ensuite relie l’ancien dernier au nouveau avant d’avancer FinListe.",
    ],
    [
      "Appending 3 to [8] sets the successor of 8 to the cell containing 3. Tete still points to 8.",
      "Ajouter 3 après [8] fait pointer le suivant de 8 vers la cellule contenant 3. Tete désigne toujours 8.",
    ],
    ["Attach the last node", "Relie le dernier maillon"],
    [
      "A new cell p contains 6. Terminate it, connect it after 3 and update the tail in that order.",
      "Une nouvelle cellule p contient 6. Termine-la, relie-la après 3 puis actualise la fin dans cet ordre.",
    ],
    [
      choose(
        chain([8, 3], ["Tete", "FinListe"], "Allouer(p)\np^.Elem ← 6"),
        [
          "How should the new node end?",
          "Comment terminer le nouveau maillon ?",
        ],
        ["p^.Suiv ← Tete", "p^.Suiv ← p", "p^.Suiv ← Nil"],
        2,
      ),
      choose(
        chain([8, 3], ["Tete", "FinListe"], "p → 6 → Nil"),
        ["Which write connects 3 to 6?", "Quelle écriture relie 3 à 6 ?"],
        ["FinListe^.Suiv ← p", "FinListe ← p"],
        0,
      ),
      choose(
        chain(list, ["Tete", "FinListe", "p"]),
        ["Move the tail marker.", "Déplace le repère de fin."],
        ["Tete ← p", "FinListe ← p"],
        1,
      ),
    ],
    chain(list, ["Tete", "", "FinListe"]),
    [
      "Changing FinListe alone cannot change the previous node’s Suiv.",
      "Changer seulement FinListe ne modifie pas le Suiv du maillon précédent.",
    ],
    [
      "Following Suiv from Tete now visits 8, 3 and 6 in arrival order.",
      "Depuis Tete, les liens Suiv donnent 8, 3 et 6 dans l’ordre d’arrivée.",
    ],
  ),
  facHead: lesson(
    ["Prepending and traversal", "Insertion en tête et parcours"],
    [
      "How do you keep a path to every node?",
      "Comment garder un chemin vers chaque maillon ?",
    ],
    [
      "For insertion at the front, set the new node’s Suiv to the old head, then replace Tete. To traverse, copy Tete into a cursor p. While p differs from Nil, read p^.Elem and advance p ← p^.Suiv. This keeps Tete available for a second pass.",
      "Pour insérer au début, affecte l’ancienne tête au Suiv du nouveau maillon, puis remplace Tete. Pour parcourir, copie Tete dans un curseur p. Tant que p diffère de Nil, lis p^.Elem puis avance avec p ← p^.Suiv. Tete reste disponible pour un second parcours.",
    ],
    [
      "Prepending 4 to an empty list works too. Its Suiv receives Nil and Tete becomes the address of 4.",
      "Insérer 4 en tête d’une liste vide fonctionne aussi. Son Suiv reçoit Nil et Tete devient l’adresse de 4.",
    ],
    ["Add a new first cell", "Ajoute une première cellule"],
    [
      "Put 5 before 8, then follow the cursor twice without changing Tete.",
      "Place 5 avant 8 puis avance le curseur deux fois sans changer Tete.",
    ],
    [
      choose(
        chain(list, ["Tete"], "q^.Elem ← 5"),
        [
          "Which line comes before Tete ← q?",
          "Quelle ligne précède Tete ← q ?",
        ],
        ["q^.Suiv ← Tete", "Tete^.Suiv ← q"],
        0,
      ),
      enter(
        chain([5, ...list], ["Tete, p"], "p ← p^.Suiv"),
        [
          "Which value does p now point to?",
          "Quelle valeur p désigne-t-il maintenant ?",
        ],
        8,
        ["Follow one link from 5.", "Suis un lien depuis 5."],
      ),
      enter(
        chain([5, ...list], ["Tete", "p"], "p ← p^.Suiv"),
        ["And after one more link?", "Et après un lien de plus ?"],
        3,
        ["Move from 8 to its successor.", "Passe de 8 à son suivant."],
      ),
    ],
    chain([5, ...list], ["Tete", "", "p"]),
    [
      "Connect q to the old list first. Advance the cursor only.",
      "Relie d’abord q à l’ancienne liste. Avance uniquement le curseur.",
    ],
    [
      "The cursor reached 3 while the head stayed at 5.",
      "Le curseur a atteint 3 et la tête est restée sur 5.",
    ],
  ),
  facFind: lesson(
    ["Search and recursive traversal", "Recherche et parcours récursif"],
    [
      "What ends a search in a list?",
      "Quand la recherche dans une liste se termine-t-elle ?",
    ],
    [
      "Check for Nil before reading a field. Stop on a match. Otherwise continue with Suiv. A loop moves a cursor, while a recursive function passes the remaining list into the next call. For length, the empty list contributes zero and each visited node adds one.",
      "Teste Nil avant de lire un champ. Arrête-toi en cas de succès. Sinon continue avec Suiv. Une boucle avance un curseur, une fonction récursive passe le reste de la liste à l’appel suivant. Pour la longueur, la liste vide vaut zéro et chaque maillon ajoute un.",
    ],
    [
      "Looking for 3 in 8 → 3 → 6 takes two comparisons. Looking for 9 reaches Nil after three.",
      "Chercher 3 dans 8 → 3 → 6 demande deux comparaisons. Chercher 9 atteint Nil après trois comparaisons.",
    ],
    ["Find the stopping point", "Repère l’arrêt"],
    [
      "Search for 6. Follow the remaining list, count comparisons and handle a missing value safely.",
      "Cherche 6. Suis le reste de la liste, compte les comparaisons puis traite une valeur absente sans risque.",
    ],
    [
      choose(
        chain(list, ["p"], "p^.Elem # 6"),
        ["What becomes the next argument?", "Quel est l’argument suivant ?"],
        ["p", "p^.Elem", "p^.Suiv"],
        2,
      ),
      enter(
        chain(list, ["", "", "p"]),
        [
          "Comparisons including the match?",
          "Combien de comparaisons en incluant le succès ?",
        ],
        3,
        ["Visit 8, 3, then 6.", "Visite 8, 3 puis 6."],
      ),
      choose(
        { code: "p = Nil" },
        [
          "If 9 was missing, what is safe now?",
          "Si 9 était absent, que peut-on faire ici ?",
        ],
        ["Retourner Faux", "Retourner p^.Elem = 9"],
        0,
      ),
    ],
    { code: "Longueur(Nil) = 0\nLongueur(Tete) = 1 + 1 + 1 + 0" },
    [
      "A Nil pointer has no Elem or Suiv to inspect.",
      "Un pointeur Nil ne donne accès ni à Elem ni à Suiv.",
    ],
    [
      "A match ends the search early. Nil ends a failed search and the length recursion.",
      "Un succès arrête la recherche. Nil termine une recherche infructueuse et la récursion de longueur.",
    ],
  ),
  facRemove: lesson(
    ["Unlink and release", "Détacher et libérer"],
    [
      "What must survive a deletion?",
      "Que faut-il conserver lors d’une suppression ?",
    ],
    [
      "To remove q, first reconnect the list around it. If q is the head, move Tete to q^.Suiv. Otherwise redirect the previous node’s Suiv. Update a stored tail if necessary. Libérer(q) releases the cell and resets q to Nil here. Other pointers to that cell must never be dereferenced again.",
      "Pour supprimer q, reconnecte d’abord la liste. Si q est en tête, avance Tete à q^.Suiv. Sinon modifie le Suiv du prédécesseur. Actualise la fin si nécessaire. Ici Libérer(q) libère la cellule et remet q à Nil. Ne déréférence plus aucun autre pointeur vers cette cellule.",
    ],
    [
      "For a single node, its successor is Nil. Removing it empties the list.",
      "Pour un seul maillon, son suivant vaut Nil. Sa suppression vide la liste.",
    ],
    ["Remove the middle cell", "Supprime la cellule centrale"],
    [
      "Bypass 3 without losing 6, release the detached cell, then decide how to remove 8.",
      "Contourne 3 sans perdre 6, libère la cellule détachée puis décide comment retirer 8.",
    ],
    [
      choose(
        chain(list, ["p", "q"]),
        ["Which link keeps 6 reachable?", "Quel lien garde 6 accessible ?"],
        ["p^.Suiv ← Nil", "p^.Suiv ← q^.Suiv", "Libérer(q)"],
        1,
      ),
      choose(
        chain([8, 6], ["p"], "q → 3"),
        ["Which cell is detached?", "Quelle cellule est détachée ?"],
        ["Libérer(q)", "Libérer(p)"],
        0,
      ),
      choose(
        chain([8, 6], ["Tete, q"]),
        [
          "Before freeing the head, which pointer must move?",
          "Avant de libérer la tête, quel pointeur doit avancer ?",
        ],
        ["q ← Nil", "Tete ← q^.Suiv"],
        1,
      ),
    ],
    chain([6], ["Tete"], "Libérer(q)"),
    [
      "Read q^.Suiv while the cell still exists.",
      "Lis q^.Suiv pendant que la cellule existe encore.",
    ],
    [
      "Reconnecting before releasing keeps 6 reachable throughout.",
      "Reconnecter avant de libérer garde 6 accessible à chaque étape.",
    ],
  ),
};
export const buffers = {
  facLifo: lesson(
    ["A linked stack", "Une pile chaînée"],
    ["Which element leaves first?", "Quel élément sort en premier ?"],
    [
      "A stack is last in, first out (LIFO). Initialise Sommet to Nil. Empiler adds a node at the head. Dépiler first checks for an empty stack, saves the top value, advances Sommet and releases the old node. Both operations take constant time.",
      "Une pile suit la règle dernier entré, premier sorti (LIFO). Initialise Sommet à Nil. Empiler ajoute en tête. Dépiler teste d’abord si la pile est vide, conserve la valeur du sommet, avance Sommet et libère l’ancien maillon. Les deux opérations prennent un temps constant.",
    ],
    [
      "Push 2 then 7. One pop gives 7 and leaves 2 on top.",
      "Empile 2 puis 7. Un dépilement donne 7 et laisse 2 au sommet.",
    ],
    ["Undo the latest edit", "Annule la dernière modification"],
    [
      "Edits 4, 8 and 5 arrive in order. Undo twice, then choose a guard for an empty stack.",
      "Les modifications 4, 8 et 5 arrivent dans cet ordre. Annule deux fois puis choisis un test de pile vide.",
    ],
    [
      enter(
        chain([5, 8, 4], ["Sommet"]),
        ["First value popped?", "Première valeur dépilée ?"],
        5,
        [
          "The newest edit is at Sommet.",
          "La dernière modification est au sommet.",
        ],
      ),
      enter(
        chain([8, 4], ["Sommet"]),
        ["Which edit is undone next?", "Quelle modification annuler ensuite ?"],
        8,
        ["Read the new top.", "Lis le nouveau sommet."],
      ),
      choose(
        chain([4], ["Sommet"]),
        [
          "Which condition permits another pop?",
          "Quelle condition autorise un autre dépilement ?",
        ],
        ["Sommet = Nil", "Sommet # Nil"],
        1,
      ),
    ],
    chain([4], ["Sommet"]),
    [
      "Undo works backwards through the history.",
      "L’annulation remonte l’historique en sens inverse.",
    ],
    [
      "The stack returned 5 then 8. Edit 4 remains.",
      "La pile a renvoyé 5 puis 8. La modification 4 reste.",
    ],
  ),
  facFifo: lesson(
    ["A two-ended queue", "Une file à deux extrémités"],
    [
      "How can arrival order be preserved?",
      "Comment préserver l’ordre d’arrivée ?",
    ],
    [
      "A queue is first in, first out (FIFO). Add after Queue and remove from Tete. On the first insertion both pointers select the same cell. After removing the last cell, set both to Nil so the next insertion starts from a valid empty queue.",
      "Une file suit la règle premier entré, premier sorti (FIFO). Ajoute après Queue et retire en Tete. À la première insertion les deux pointeurs désignent la même cellule. Après la dernière extraction, remets les deux à Nil pour que la prochaine insertion reparte d’une file vide valide.",
    ],
    [
      "If jobs 9 and 2 arrive in that order, job 9 prints first. Job 2 then has both labels.",
      "Si les tâches 9 puis 2 arrivent, 9 s’imprime en premier. La tâche 2 porte alors les deux repères.",
    ],
    ["Drain the printer queue", "Vide la file d’impression"],
    [
      "Job 7 arrives before job 3. Attach it to an empty queue, serve both jobs and repair the empty state.",
      "La tâche 7 arrive avant la tâche 3. Insère-la dans une file vide, traite les deux tâches puis rétablis l’état vide.",
    ],
    [
      choose(
        { code: "Tete = Nil     Queue = Nil\np → 7 → Nil" },
        [
          "Which pointers must receive p?",
          "Quels pointeurs doivent recevoir p ?",
        ],
        ["Tete", "Queue", "Tete + Queue"],
        2,
      ),
      enter(
        chain([7, 3], ["Tete", "Queue"]),
        ["Which job prints first?", "Quelle tâche s’imprime en premier ?"],
        7,
        ["Remove from the head.", "Retire en tête."],
      ),
      choose(
        chain([3], ["Tete, Queue"], "Tete ← Tete^.Suiv"),
        [
          "Tete is now Nil. What remains to do with the tail?",
          "Tete vaut maintenant Nil. Que faire de la fin ?",
        ],
        ["Queue ← Nil", "Queue ← Queue^.Suiv^.Suiv"],
        0,
      ),
    ],
    {
      slots: [
        ["Tete", "Nil"],
        ["Queue", "Nil"],
      ],
    },
    [
      "When no nodes remain, neither end can point to a node.",
      "Sans maillon, aucune des deux extrémités ne peut désigner une cellule.",
    ],
    [
      "Resetting both ends lets a new job enter without touching a released cell.",
      "Réinitialiser les deux extrémités permet un nouvel ajout sans toucher une cellule libérée.",
    ],
  ),
  facIndices: lesson(
    ["Links stored as indices", "Liens par indices"],
    [
      "How can an array represent a list?",
      "Comment représenter une liste par un tableau ?",
    ],
    [
      "Replace a pointer with the index of a record. Each Suiv holds another valid index or a sentinel. For an array starting at 1, reserve 0 for the end. Follow indices from Tete. The physical order of the rows can differ from their logical order.",
      "Remplace un pointeur par l’indice d’une structure. Chaque Suiv contient un indice valide ou une sentinelle. Pour un tableau à partir de 1, réserve 0 pour la fin. Suis les indices depuis Tete. L’ordre physique des lignes peut différer de l’ordre logique.",
    ],
    [
      "With Tete = 2 and T[2].Suiv = 1, visit row 2 before row 1.",
      "Avec Tete = 2 et T[2].Suiv = 1, visite la ligne 2 avant la ligne 1.",
    ],
    ["Follow the index chain", "Suis la chaîne d’indices"],
    [
      "The cells show Suiv values. Start at index 3. Select the next cell twice, then enter the stop marker.",
      "Les cases montrent les valeurs de Suiv. Pars de l’indice 3. Sélectionne deux fois la case suivante puis saisis la sentinelle.",
    ],
    [
      pick(
        cells("Suiv", [2, 0, 1], [2]),
        ["Where does row 3 lead?", "Où mène la ligne 3 ?"],
        0,
        [
          "The value 1 names the next index.",
          "La valeur 1 désigne le prochain indice.",
        ],
      ),
      pick(
        cells("Suiv", [2, 0, 1], [0]),
        ["Where does row 1 lead?", "Où mène la ligne 1 ?"],
        1,
        ["Read the 2 stored in row 1.", "Lis le 2 de la ligne 1."],
      ),
      enter(
        cells("Suiv", [2, 0, 1], [1]),
        ["Which value ends the chain?", "Quelle valeur termine la chaîne ?"],
        0,
        [
          "Zero is outside the valid range.",
          "Zéro est hors de la plage valide.",
        ],
      ),
    ],
    { code: "3 → 1 → 2 → 0" },
    [
      "Read the value in the highlighted cell as an index.",
      "Lis la valeur de la case colorée comme un indice.",
    ],
    [
      "The chain visits rows 3, 1 and 2. Stop before indexing at 0.",
      "La chaîne visite les lignes 3, 1 et 2. Arrête-toi avant d’accéder à l’indice 0.",
    ],
  ),
};
