import { same, table } from "./model.js";
import type { Guides } from "./teaching.js";
export const linkGuides = {
  facAlias: {
    intro: [
      "A pointer stores an address. Draw p as a name on the left and its cell as a box on the right. Give the box a short address A so you can follow it even when the contents change.",
      "Un pointeur contient une adresse. Dessine le nom p à gauche et sa cellule à droite. Donne à la cellule une adresse courte A pour la suivre même quand son contenu change.",
    ],
    example: table(
      [same("Instruction"), same("p"), same("q"), ["Cell A", "Cellule A"]],
      ["Var p,q : ^Entier", "Nil", "Nil", "—"],
      ["Allouer(p)", "A", "Nil", "?"],
      ["p^ ← 5", "A", "Nil", "5"],
      ["q ← p", "A", "A", "5"],
      ["q^ ← 7", "A", "A", "7"],
    ),
    conclusion: [
      "The caret in ^Entier declares the kind of address. After a name, as in p^, it follows that address. q ← p copies an address, so writing through q also changes what p reads.",
      "Dans ^Entier, le signe ^ indique le type de l’adresse. Après un nom, comme dans p^, il suit cette adresse. q ← p copie l’adresse. Une écriture via q modifie donc aussi ce que lit p.",
    ],
  },
  facTail: {
    intro: [
      "A node has two fields. Elem stores a value and Suiv stores the address of the next node. Tete gives access to the first node. FinListe gives direct access to the last.",
      "Un maillon possède deux champs. Elem conserve une valeur et Suiv contient l’adresse du maillon suivant. Tete donne accès au premier maillon et FinListe au dernier.",
    ],
    example: table(
      [["Input", "Entrée"], same("Tete"), ["Links", "Liens"], same("FinListe")],
      ["—", "Nil", "—", "Nil"],
      ["4", "A", "A(4) → Nil", "A"],
      ["9", "A", "A(4) → B(9) → Nil", "B"],
      ["−1", "A", "A(4) → B(9) → Nil", "B"],
    ),
    conclusion: [
      "An empty list needs both pointers set to the new node. Otherwise connect the old tail to the new node before moving FinListe. The sentinel −1 stops input and consumes no cell.",
      "Dans une liste vide, les deux pointeurs reçoivent l’adresse du nouveau maillon. Sinon, relie l’ancienne queue au nouveau maillon avant de déplacer FinListe. La sentinelle −1 arrête la saisie sans occuper de cellule.",
    ],
  },
  facHead: {
    intro: [
      "Start with 4 followed by 9. To add 7 at the front, keep the old entry point until the new node has a link to it.",
      "Pars de 4 suivi de 9. Pour ajouter 7 en tête, conserve l’ancien point d’entrée jusqu’à ce que le nouveau maillon le référence.",
    ],
    example: table(
      [same("Instruction"), same("Tete"), same("p")],
      ["Allouer(p)", "4 → 9 → Nil", "?"],
      ["p^.Elem ← 7", "4 → 9 → Nil", "7"],
      ["p^.Suiv ← Tete", "4 → 9 → Nil", "7 → 4 → 9 → Nil"],
      ["Tete ← p", "7 → 4 → 9 → Nil", "7 → 4 → 9 → Nil"],
    ),
    conclusion: [
      "Tete and p now point to the same node. Use a separate cursor for traversal so the head remains available. Repeated insertion at the front reverses arrival order.",
      "Tete et p désignent maintenant le même maillon. Utilise un curseur pour le parcours afin de conserver la tête. Des insertions successives en tête inversent l’ordre d’arrivée.",
    ],
  },
  facFind: {
    intro: [
      "Look for 6 in the list 4 → 6 → 9. Check that a node exists before inspecting its value. Stop as soon as the value matches.",
      "Cherche 6 dans la liste 4 → 6 → 9. Vérifie l’existence d’un maillon avant de lire sa valeur. Arrête-toi dès la première égalité.",
    ],
    example: table(
      [
        ["Cursor", "Curseur"],
        ["Target 6", "Cible 6"],
        ["Target 8", "Cible 8"],
      ],
      ["4", ["Continue", "Avancer"], ["Continue", "Avancer"]],
      ["6", ["Found", "Trouvé"], ["Continue", "Avancer"]],
      ["9", "—", ["Continue", "Avancer"]],
      ["Nil", "—", ["Absent", "Absent"]],
    ),
    conclusion: [
      "The failed search compares three values. Reaching Nil ends the scan without another comparison. A recursive call on Nil still counts as a call.",
      "La recherche infructueuse compare trois valeurs. Nil termine le parcours sans comparaison supplémentaire. Un appel récursif sur Nil compte tout de même comme appel.",
    ],
  },
  facRemove: {
    intro: [
      "Erase the middle value 5 from 2 → 5 → 8. Keep p at 2 and q at 5. Save the path to 8 while q is still valid.",
      "Supprime la valeur centrale 5 de 2 → 5 → 8. Garde p sur 2 et q sur 5. Sauvegarde le chemin vers 8 tant que q est valide.",
    ],
    example: table(
      [same("Instruction"), ["From the head", "Depuis la tête"], same("q")],
      ["r ← q^.Suiv", "2 → 5 → 8", "5"],
      ["p^.Suiv ← r", "2 → 8", "5"],
      ["Libérer(q)", "2 → 8", "Nil"],
    ),
    conclusion: [
      "For a head deletion, change Tete instead of a predecessor. For a tail deletion, move the stored tail back to p. Releasing first would make q^.Suiv inaccessible.",
      "Pour supprimer la tête, modifie Tete car il n’y a pas de prédécesseur. Pour la queue, replace le pointeur de fin sur p. Libérer q trop tôt rendrait q^.Suiv inaccessible.",
    ],
  },
  facCircle: {
    intro: [
      "In a circular list, the last node leads back to the first. A loop waiting for Nil would keep going. Remember the address at which the walk started.",
      "Dans une liste circulaire, le dernier maillon ramène au premier. Une boucle qui attend Nil tournerait sans fin. Mémorise l’adresse de départ.",
    ],
    example: table(
      [["Address", "Adresse"], same("Elem"), same("Suiv"), same("Action")],
      ["A", "7", "B", ["Read 7", "Lire 7"]],
      ["B", "7", "C", ["Read 7", "Lire 7"]],
      ["C", "2", "A", ["Read 2", "Lire 2"]],
      ["A", "7", "B", ["Stop", "Arrêt"]],
    ),
    conclusion: [
      "Equal values at A and B belong to different nodes. Compare addresses after moving. Check for an empty list before the first visit.",
      "Les deux 7 en A et B appartiennent à des maillons différents. Compare les adresses après chaque déplacement. Vérifie que la liste est non vide avant la première visite.",
    ],
  },
  facDouble: {
    intro: [
      "A doubly linked list lets you move in either direction. Each forward link must agree with the backward link of its neighbour.",
      "Une liste doublement chaînée se parcourt dans les deux sens. Chaque lien avant doit correspondre au lien arrière du voisin.",
    ],
    example: table(
      [["Node", "Maillon"], same("Prec"), same("Elem"), same("Suiv")],
      ["A", "Nil", "3", "B"],
      ["B", "A", "8", "C"],
      ["C", "B", "5", "Nil"],
    ),
    conclusion: [
      "From Tete, follow Suiv to read 3, 8, 5. From FinListe, follow Prec to read 5, 8, 3. A single node has Nil in both fields.",
      "Depuis Tete, suis Suiv pour lire 3, 8, 5. Depuis FinListe, suis Prec pour lire 5, 8, 3. Un maillon unique possède deux liens Nil.",
    ],
  },
  facLifo: {
    intro: [
      "Only the top of a stack is accessible. Put down 3, then 8. To get 3 back, you must remove 8 first. This is last in, first out (LIFO).",
      "Seul le sommet d’une pile est accessible. Pose 3 puis 8. Pour retrouver 3, enlève d’abord 8. C’est le principe du dernier entré, premier sorti (LIFO).",
    ],
    example: table(
      [
        same("Action"),
        ["Bottom → top", "Fond → sommet"],
        ["Returned", "Valeur extraite"],
      ],
      ["Empiler(3)", "3", "—"],
      ["Empiler(8)", "3 · 8", "—"],
      ["Dépiler", "3", "8"],
      ["Dépiler", "∅", "3"],
    ),
    conclusion: [
      "Check Sommet against Nil before popping. Save the value, advance Sommet to the next node, then free the old node.",
      "Vérifie que Sommet diffère de Nil avant de dépiler. Sauvegarde la valeur, déplace Sommet vers le suivant, puis libère l’ancien maillon.",
    ],
  },
  facStackWords: {
    intro: [
      "A stack remembers letters in reverse order. For AB*BA, read up to the star while pushing. After the star, each letter must match the top.",
      "Une pile restitue les lettres en ordre inverse. Pour AB*BA, empile jusqu’à l’étoile. Après l’étoile, chaque lettre doit correspondre au sommet.",
    ],
    example: table(
      [["Read", "Lecture"], same("Action"), ["Bottom → top", "Fond → sommet"]],
      ["A", ["Push A", "Empiler A"], "A"],
      ["B", ["Push B", "Empiler B"], "A · B"],
      ["*", ["Switch to comparison", "Passer aux comparaisons"], "A · B"],
      ["B", ["Pop B", "Dépiler B"], "A"],
      ["A", ["Pop A", "Dépiler A"], "∅"],
    ),
    conclusion: [
      "An early empty stack means the second part is too long. Leftover letters mean it is too short. The separator must occur exactly once.",
      "Une pile vide trop tôt signale une deuxième partie trop longue. Des lettres restantes signalent une deuxième partie trop courte. Le séparateur doit apparaître exactement une fois.",
    ],
  },
  facPostfix: {
    intro: [
      "In postfix notation the operator comes after its operands. Read 8 3 − 2 × from left to right. Push each number. When an operator appears, take two numbers off the stack.",
      "En notation postfixée, l’opérateur suit ses opérandes. Lis 8 3 − 2 × de gauche à droite. Empile chaque nombre. À chaque opérateur, dépile deux nombres.",
    ],
    example: table(
      [
        ["Read", "Lecture"],
        ["Calculation", "Calcul"],
        ["Bottom → top", "Fond → sommet"],
      ],
      ["8 3", "—", "8 · 3"],
      ["−", "8 − 3", "5"],
      ["2", "—", "5 · 2"],
      ["×", "5 × 2", "10"],
    ),
    conclusion: [
      "The first pop gives the right operand. Reversing the order would give 3−8. A valid expression finishes with exactly one value.",
      "La première valeur dépilée est l’opérande droit. Inverser les rôles donnerait 3−8. Une expression valide laisse exactement une valeur.",
    ],
  },
  facFifo: {
    intro: [
      "A printer serves jobs in arrival order. Add a new job at the rear and serve the oldest at the front. This is first in, first out (FIFO).",
      "Une imprimante traite les travaux dans leur ordre d’arrivée. Ajoute une tâche en queue et sers la plus ancienne en tête. C’est le principe du premier entré, premier sorti (FIFO).",
    ],
    example: table(
      [same("Action"), same("Tete → Queue"), ["Printed", "Imprimé"]],
      ["+3", "3", "—"],
      ["+8", "3 → 8", "—"],
      ["0", "8", "3"],
      ["0", "∅", "8"],
      ["0", "∅", "−1"],
    ),
    conclusion: [
      "A single job is both head and tail. After serving it, set both pointers to Nil. The next arrival must recreate both ends.",
      "Une tâche unique est à la fois tête et queue. Après son traitement, remets les deux pointeurs à Nil. La prochaine arrivée recrée les deux extrémités.",
    ],
  },
  facIndices: {
    intro: [
      "Use an array index as an address. Each row holds a value and the index of the following row. For an array starting at 1, reserve 0 to mean the end.",
      "Utilise un indice de tableau comme adresse. Chaque ligne contient une valeur et l’indice de la ligne suivante. Dans un tableau commençant à 1, réserve 0 pour marquer la fin.",
    ],
    example: table(
      [same("i"), same("T[i].Elem"), same("T[i].Suiv")],
      ["1", "B", "3"],
      ["2", "A", "1"],
      ["3", "C", "0"],
    ),
    conclusion: [
      "Start at Tete = 2. The indices are 2 → 1 → 3 → 0, so the values read A, B, C. Stop before trying to read T[0].",
      "Pars de Tete = 2. Les indices sont 2 → 1 → 3 → 0. On lit donc A, B, C. Arrête-toi avant toute lecture de T[0].",
    ],
  },
} satisfies Guides;
