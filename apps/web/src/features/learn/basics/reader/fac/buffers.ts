import { topic, trace } from "../topic.js";
import { skill, unit, assessment } from "../practice.js";
import { code, flow, same } from "../model.js";
import { v2, frame } from "./v2.js";
import { buffers as a } from "../../fac/links.js";
const facLifo = topic(
  a.facLifo,
  [code("Allouer(p)\np^.Elem ← x\np^.Suiv ← Sommet\nSommet ← p")],
  [
    "Draw the newest value on top.",
    "Dessine la valeur la plus récente en haut.",
  ],
  ["Remove only that value.", "Retire uniquement cette valeur."],
  trace(
    [
      "Push these values in order, then pop once. Give the popped value and the new top.",
      "Empile ces valeurs dans l’ordre puis dépile une fois. Donne la valeur retirée et le nouveau sommet.",
    ],
    [
      ["Popped", "Retirée"],
      ["Top", "Sommet"],
    ],
    [
      ["4 7 1", 1, 7],
      ["9 0", 0, 9],
      ["3 1 8 2", 2, 8],
      ["7 5 6", 6, 5],
    ],
    [
      "Both operations use the same end.",
      "Les deux opérations utilisent la même extrémité.",
    ],
  ),
  skill(
    ["Undo a text edit", "Annuler une modification"],
    [
      "Before each edit, push the previous text. Undo restores the top snapshot and removes it. The first edit saves the empty string.",
      "Avant chaque modification empile le texte précédent. Annuler restaure et retire la version au sommet. La première modification enregistre la chaîne vide.",
    ],
    [flow(same("A → AB → ABC"), same("↶ AB"), same("↶ A"))],
    [
      "Each letter appends one character.",
      "Chaque lettre ajoute un caractère.",
    ],
    [
      "Each arrow restores one snapshot.",
      "Chaque flèche restaure une version.",
    ],
    trace(
      [
        "Start empty. Append letters and undo at each ↶. Give the final text and number of saved versions.",
        "Pars du texte vide. Ajoute les lettres et annule à chaque ↶. Donne le texte final et le nombre de versions conservées.",
      ],
      [["Text", "Texte"], "Versions"],
      [
        ["A B C ↶ D", "ABD", 3],
        ["T U N ↶ ↶", "T", 1],
        ["R O ↶ I", "RI", 2],
        ["S A C ↶ ↶ I", "SI", 2],
      ],
      [
        "An undo consumes one saved version.",
        "Une annulation consomme une version.",
      ],
    ),
  ),
);
const facStackWords = unit(
  ["Recognize mirrored text", "Reconnaître un texte miroir"],
  [
    "Can a stack verify a word in reverse order?",
    "Une pile peut-elle vérifier un mot en ordre inverse ?",
  ],
  skill(
    ["Replay the first part", "Relire la première partie"],
    [
      "Push the characters before the star. Each later character must match one pop. Success requires an empty stack exactly when the text ends.",
      "Empile les caractères avant l’étoile. Chaque caractère suivant doit correspondre à un dépilement. La pile doit se vider exactement à la fin du texte.",
    ],
    [flow(same("ABC*"), same("C → B → A"), same("ABC*CBA"))],
    ["Exclude the star.", "Exclus l’étoile."],
    [
      "Start with the last letter pushed.",
      "Commence par la dernière lettre empilée.",
    ],
    trace(
      [
        "Give the first two characters required after the star, in separate fields.",
        "Donne les deux premiers caractères attendus après l’étoile dans deux champs séparés.",
      ],
      ["1", "2"],
      [
        ["ALGO*", "O", "G"],
        ["BAC*", "C", "A"],
        ["TUNIS*", "S", "I"],
        ["SI*", "I", "S"],
      ],
      ["Popping reverses the prefix.", "Le dépilement inverse le préfixe."],
    ),
  ),
  skill(
    ["Skip an odd center", "Sauter le centre impair"],
    [
      "For an unmarked palindrome push the first half, skip the middle character if needed and compare the rest to successive pops. An even length has no center to skip.",
      "Pour un palindrome sans marqueur, empile la première moitié, saute le caractère central si nécessaire et compare le reste aux dépilements. Une longueur paire ne comporte aucun centre à sauter.",
    ],
    [flow(same("RADAR"), same("R A | D | A R"), same("A → R"))],
    ["Push n DIV 2 letters.", "Empile n DIV 2 lettres."],
    [
      "Compare from the center outward.",
      "Compare depuis le centre vers les bords.",
    ],
    trace(
      [
        "Give the number of letters pushed from the first half and 1 for a palindrome or 0 otherwise.",
        "Donne le nombre de lettres empilées depuis la première moitié puis 1 pour un palindrome ou 0 sinon.",
      ],
      [["Pushes", "Empilements"], "Verdict"],
      [
        ["ELLE", 2, 1],
        ["AVION", 2, 0],
        ["RESSER", 3, 1],
        ["ABCDAA", 3, 0],
      ],
      [
        "Every popped letter must agree with its partner.",
        "Chaque lettre dépilée doit correspondre à sa partenaire.",
      ],
    ),
  ),
);
const facPostfix = unit(
  [
    "Evaluate expressions with a stack",
    "Évaluer des expressions avec une pile",
  ],
  [
    "Which operand is on top when a subtraction arrives?",
    "Quel opérande est au sommet quand une soustraction arrive ?",
  ],
  skill(
    ["Postfix evaluation", "Évaluation postfixée"],
    [
      "Read left to right. Push numbers. For an operator pop the right operand, then the left, and push the result. A complete expression leaves one value.",
      "Lis de gauche à droite. Empile les nombres. Pour un opérateur dépile l’opérande droit, puis le gauche, et empile le résultat. Une expression complète laisse une valeur.",
    ],
    [flow(same("9 4 − 2 ×"), same("5 2 ×"), same("10"))],
    [
      "Apply the first operator to the first pair.",
      "Applique le premier opérateur au premier couple.",
    ],
    [
      "For subtraction the top value is subtracted.",
      "Pour la soustraction on retire la valeur du sommet.",
    ],
    trace(
      [
        "Evaluate this postfix expression. Give the first operation result and the final value.",
        "Évalue cette expression postfixée. Donne le résultat de la première opération et la valeur finale.",
      ],
      [["First", "Premier"], "Final"],
      [
        ["8 3 − 2 ×", 5, 10],
        ["3 7 × 4 −", 21, 17],
        ["9 2 + 5 −", 11, 6],
        ["2 7 − 3 +", -5, -2],
      ],
      [
        "Each binary operator replaces two stack items with one.",
        "Chaque opérateur binaire remplace deux éléments par un.",
      ],
    ),
  ),
  skill(
    ["Reverse the reading direction", "Inverser le sens de lecture"],
    [
      "In prefix form the operator comes first. Scan from right to left. The first pop now gives the left operand. Compare (8−2)×3, postfix 8 2 − 3 × and prefix × − 8 2 3.",
      "En forme préfixée l’opérateur vient avant. Lis de droite à gauche. Le premier dépilement donne maintenant l’opérande gauche. Compare (8−2)×3, postfixée 8 2 − 3 × et préfixée × − 8 2 3.",
    ],
    [flow(same("− 9 × 2 3"), same("− 9 6"), same("3"))],
    ["Read from the right.", "Pars de la droite."],
    ["Evaluate the inner pair first.", "Évalue d’abord le couple intérieur."],
    trace(
      [
        "Evaluate this prefix expression from right to left. Give the inner result and final value.",
        "Évalue cette expression préfixée de droite à gauche. Donne le résultat intérieur puis la valeur finale.",
      ],
      [["Inner", "Intérieur"], "Final"],
      [
        ["− 12 × 2 4", 8, 4],
        ["+ 7 − 3 5", -2, 5],
        ["× 3 − 8 2", 6, 18],
        ["− 9 + 6 7", 13, -4],
      ],
      [
        "The left operand leaves the stack first in this direction.",
        "Dans ce sens l’opérande gauche quitte la pile en premier.",
      ],
    ),
  ),
);
const facFifo = topic(
  a.facFifo,
  [
    code(
      "Si f.Tete = Nil Alors\n    f.Tete ← p\nSinon\n    f.Queue^.Suiv ← p\nFinSi\nf.Queue ← p",
    ),
  ],
  ["Read jobs from the oldest end.", "Lis les tâches depuis la plus ancienne."],
  ["A zero removes one waiting job.", "Un zéro retire une tâche en attente."],
  trace(
    [
      "Starting empty, enqueue positive numbers and print the oldest job at each zero, or −1 if empty. Give the two outputs.",
      "Pars d’une file vide, enfile les positifs et affiche la plus ancienne tâche à chaque zéro, ou −1 si la file est vide. Donne les deux sorties.",
    ],
    ["1", "2"],
    [
      ["7 4 0 6 0", 7, 4],
      ["0 5 8 0", -1, 5],
      ["3 0 9 0", 3, 9],
      ["8 0 0", 8, -1],
    ],
    [
      "The oldest waiting job leaves first.",
      "La plus ancienne tâche en attente sort en premier.",
    ],
  ),
  skill(
    ["Restore the empty queue", "Rétablir la file vide"],
    [
      "After removing the last node, set both ends to Nil. When the next job arrives it becomes both head and tail. Never read a released node.",
      "Après retrait du dernier maillon, mets les deux extrémités à Nil. La prochaine tâche devient à la fois tête et queue. Ne lis jamais un maillon libéré.",
    ],
    [
      code(
        "p ← f.Tete\nf.Tete ← p^.Suiv\nSi f.Tete = Nil Alors\n    f.Queue ← Nil\nFinSi\nLibérer(p)",
      ),
    ],
    [
      "Cross out one job per zero if possible.",
      "Barre une tâche par zéro si possible.",
    ],
    ["Use Nil for both empty ends.", "Utilise Nil aux deux extrémités vides."],
    trace(
      [
        "Start empty. Positive numbers join the queue and zero removes the oldest if present. Give final head and tail job numbers or Nil.",
        "Pars d’une file vide. Les positifs entrent et zéro retire la plus ancienne tâche si possible. Donne les numéros en tête et en queue à la fin ou Nil.",
      ],
      ["Tete", "Queue"],
      [
        ["4 0 7", 7, 7],
        ["9 2 0 0", "Nil", "Nil"],
        ["8 0 0 3 5", 3, 5],
        ["1 2 0 6", 2, 6],
      ],
      [
        "A singleton has two pointers to the same node.",
        "Avec un seul maillon les deux pointeurs le désignent.",
      ],
    ),
  ),
);
const facIndices = topic(
  a.facIndices,
  [
    code(
      "i ← Tete\nTantQue i # 0 Faire\n    Écrire(T[i].Elem)\n    i ← T[i].Suiv\nFinTQ",
    ),
  ],
  ["Read Suiv at the head index.", "Lis Suiv à l’indice de tête."],
  [
    "Use its value as the next index.",
    "Prends sa valeur comme indice suivant.",
  ],
  trace(
    [
      "Suiv is shown for rows 1,2,3. Give the second and third visited indices from Tete.",
      "Suiv est donné pour les lignes 1,2,3. Donne les deuxième et troisième indices visités depuis Tete.",
    ],
    ["2", "3"],
    [
      ["Tete=2  Suiv=[0,3,1]", 3, 1],
      ["Tete=3  Suiv=[2,0,1]", 1, 2],
      ["Tete=1  Suiv=[3,0,2]", 3, 2],
      ["Tete=2  Suiv=[3,1,0]", 1, 3],
    ],
    [
      "The zero link terminates the traversal.",
      "Le lien nul termine le parcours.",
    ],
  ),
  skill(
    ["Follow a stored index", "Suivre un indice enregistré"],
    [
      "For an array of links, the successor of index i is lien[i]. To skip one node follow two links. Only use a nonzero index to read the array.",
      "Dans un tableau de liens, le successeur de i est lien[i]. Pour sauter un maillon suis deux liens. Utilise uniquement un indice non nul pour lire le tableau.",
    ],
    [code("i ← lien[i]\ni ← lien[i]")],
    ["Read from the current index.", "Lis à partir de l’indice courant."],
    [
      "Nest two lookups for two steps.",
      "Imbrique deux lectures pour deux pas.",
    ],
    (v) => {
      const k = (v % 2) + 1,
        h = v < 2 ? 1 : 2;
      return v2(
        "←",
        [
          `From i=${h} advance i by ${k} ${k === 1 ? "link" : "links"} in one assignment. Zero marks the end.`,
          `Depuis i=${h} avance i de ${k} ${k === 1 ? "lien" : "liens"} en une affectation. Zéro marque la fin.`,
        ],
        frame(
          "Var lien : Tableau[1..4] de Entier\n    i : Entier",
          `Lire(lien[1],lien[2],lien[3],lien[4])\ni ← ${h}\n□\nÉcrire(i)`,
        ),
        k === 1 ? "i ← lien[i]" : "i ← lien[lien[i]]",
        [
          [2, 3, 4, 0],
          [3, 1, 4, 0],
          [4, 1, 0, 3],
        ].map((t) => {
          const j = t[h - 1]!;
          return [t.join("\n"), String(k === 1 ? j : t[j - 1])];
        }),
        [
          "The stored index determines the next row.",
          "L’indice mémorisé détermine la ligne suivante.",
        ],
      );
    },
  ),
);
const topics = { facLifo, facStackWords, facPostfix, facFifo, facIndices };
export const book = { ...topics, facBuffersReview: assessment(topics) };
