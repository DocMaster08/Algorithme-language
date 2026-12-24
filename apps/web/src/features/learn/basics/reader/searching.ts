import {
  skill,
  unit,
  assessment,
  predict,
  practice,
  ints,
} from "./practice.js";
import { code, flow, note, same, table } from "./model.js";
const linearScan = unit(
  ["Sequential search", "Recherche séquentielle"],
  [
    "Find a value without rearranging an unsorted array.",
    "Cherche une valeur sans réorganiser un tableau non trié.",
  ],
  skill(
    ["Begin at zero", "Commencer à zéro"],
    [
      "Looking for a name in an unsorted list? Any cell might hold it. Check the first cell before advancing. Stop as soon as you find the target.",
      "Dans une liste non triée, le nom cherché peut se trouver dans n’importe quelle case. Examine la première avant d’avancer. Arrête-toi dès que tu trouves la cible.",
    ],
    [
      table(
        [same("i"), same("T[i]"), same("T[i] = 3")],
        ["0", "8", "Faux"],
        ["1", "3", "Vrai"],
        ["2", "5", "—"],
      ),
      note(
        "Two checks find the value at index 1. Index and number of checks differ by one.",
        "Deux tests suffisent pour trouver la valeur à l’indice 1. L’indice et le nombre de tests diffèrent d’une unité.",
      ),
    ],
    ["Count from the first cell.", "Commence par la première case."],
    ["Count the successful test too.", "Compte aussi le test réussi."],
    (v) =>
      predict(
        [
          "Give the first matching index and the number of cells examined.",
          "Donne l’indice de la première occurrence et le nombre de cases examinées.",
        ],
        "T = 8 | 3 | 9 | 1 | 3\nx = " + [8, 9, 1, 3][v],
        ["i", "T[i] = x ? (×)"],
        [[0, 2, 3, 1][v]!, [1, 3, 4, 2][v]!],
        [
          "Stop before any later occurrence.",
          "Arrête-toi avant toute occurrence suivante.",
        ],
      ),
  ),
  skill(
    ["Return a Boolean", "Renvoyer un booléen"],
    [
      "With n ≥ 1, Répéter can inspect one cell before testing the stop condition. After the increment, i counts inspected cells. At i = n, never read T[n].",
      "Pour n ≥ 1, Répéter peut examiner une case avant le test d’arrêt. Après l’incrémentation, i compte les cases examinées. À i = n, ne lis jamais T[n].",
    ],
    [
      code(
        "Fonction RechSeq(T: TAB ; n,x: entier): booléen\nDébut\n    i ← 0\n    Répéter\n        res ← T[i] = x\n        i ← i + 1\n    Jusqu'à res OU i = n\n    Retourner res\nFin",
      ),
      note(
        "In the local TDO, declare i as Entier and res as Booléen.",
        "Dans le TDO local, déclare i entier et res booléen.",
      ),
    ],
    [
      "The two stopping reasons can coincide.",
      "Les deux causes d’arrêt peuvent coïncider.",
    ],
    [
      "If the last cell matches, res is still Vrai.",
      "Si la dernière case convient, res vaut bien Vrai.",
    ],
    (v) =>
      predict(
        [
          "Check T[i] then increment i until a match or i = n. Give final i and res (Vrai/Faux).",
          "Teste T[i] puis incrémente i jusqu’au succès ou à i = n. Donne i et res à la fin (Vrai/Faux).",
        ],
        `T = 5 | 8 | 2 | 6\nx = ${[6, 3, 8, 5][v]}`,
        ["i", "res"],
        [[4, 4, 2, 1][v]!, v === 1 ? "Faux" : "Vrai"],
        [
          "Reaching n alone does not tell you whether the last comparison succeeded.",
          "Atteindre n ne dit pas si la dernière comparaison a réussi.",
        ],
      ),
  ),
);
const firstIndex = unit(
  ["Remember the first match", "Retenir la première occurrence"],
  [
    "Distinguish presence, index and count when values repeat.",
    "Distingue présence, indice et nombre d’occurrences en cas de répétition.",
  ],
  skill(
    ["Reserve a missing value", "Réserver une valeur pour l’absence"],
    [
      "A Boolean answers whether x exists. To say where, return an index. Zero is valid, so use −1 when no cell matches.",
      "Un booléen indique si x existe. Pour dire où, renvoie un indice. Zéro est valable, donc utilise −1 en cas d’absence.",
    ],
    [flow(same("T = 4 | 2 | 4"), same("x = 4"), same("Vrai · i = 0"))],
    ["Mark every matching position.", "Marque les positions qui conviennent."],
    [
      "Use the leftmost mark, or −1 if none.",
      "Garde celle de gauche ou −1 s’il n’y en a pas.",
    ],
    (v) =>
      predict(
        [
          "Give the first index for each target, or -1 if absent.",
          "Donne le premier indice de chaque cible ou -1 si elle est absente.",
        ],
        `T = ${v + 2} | 8 | 7 | 8`,
        ["x = 8", "x = " + (v + 2), "x = " + (v % 2 ? 9 : 7)],
        [1, 0, v % 2 ? -1 : 2],
        [
          "Sorting first would change the original indices.",
          "Trier d’abord modifierait les indices d’origine.",
        ],
      ),
  ),
  skill(
    ["Protect the saved position", "Protéger la position mémorisée"],
    [
      "If you keep scanning after a match, write the position only while it is still −1. Otherwise the last match overwrites the first.",
      "Si tu poursuis le parcours après un succès, écris la position uniquement tant qu’elle vaut −1. Sinon la dernière occurrence écrase la première.",
    ],
    [code("Si (T[i] = x) ET (pos = -1) Alors\n    pos ← i\nFin Si")],
    [
      "Test the value and the current position.",
      "Teste la valeur et la position actuelle.",
    ],
    [
      "Replace the initial −1 only once.",
      "Remplace le −1 initial une seule fois.",
    ],
    (v) => {
      const x = v + 2;
      return practice(
        "Si",
        [
          `Write one Si inside the loop. Store the first index of ${x} in pos. All variables are integers.`,
          `Écris un Si dans la boucle. Mémorise dans pos le premier indice de ${x}. Toutes les variables sont entières.`,
        ],
        ints(
          "pos,i,a",
          "pos ← -1\nPour i de 0 à 3 Faire\n    Lire(a)\n    □\nFin Pour\nÉcrire(pos)",
        ),
        `Si (a = ${x}) ET (pos = -1) Alors\n    pos ← i\nFin Si`,
        [
          [`0\n${x}\n0\n${x}`, "1"],
          ["0\n0\n0\n0", "-1"],
          [`${x}\n0\n0\n0`, "0"],
        ],
        [
          "The position stays unchanged on subsequent matches.",
          "Les occurrences suivantes ne modifient plus la position.",
        ],
      );
    },
  ),
);
const sortedInput = unit(
  ["When can we discard half?", "Quand éliminer une moitié ?"],
  [
    "Explain why binary search requires an ordered array.",
    "Explique pourquoi la recherche dichotomique exige un tableau trié.",
  ],
  skill(
    [
      "A guarantee about the unseen cells",
      "Une garantie sur les cases non lues",
    ],
    [
      "If the middle value is 6 in ascending order, every value to its left is at most 6. A target of 9 must be to the right if it exists. Without order, that reasoning fails.",
      "Si la valeur centrale est 6 dans un tableau croissant, toutes les valeurs à gauche valent au plus 6. Si 9 existe, il est à droite. Sans ordre ce raisonnement échoue.",
    ],
    [
      table(
        [same("T"), ["Where is 9?", "Où est 9 ?"]],
        ["2 4 6 8 9", ["Right", "À droite"]],
        ["9 2 6 4 8", ["Left", "À gauche"]],
      ),
    ],
    ["Check every adjacent pair.", "Vérifie chaque paire voisine."],
    [
      "A decrease breaks ascending order. Equality is allowed.",
      "Une baisse rompt l’ordre croissant. L’égalité est permise.",
    ],
    (v) =>
      predict(
        [
          "For each array, can you safely use ascending binary search? Enter Vrai or Faux.",
          "Peut-on appliquer la recherche dichotomique croissante à chaque tableau ? Écris Vrai ou Faux.",
        ],
        "T",
        [
          "1  " + (v + 1) + "  4",
          "3  " + v + "  5",
          "2  2  " + (v === 1 ? 2 : v),
        ],
        ["Vrai", v === 3 ? "Vrai" : "Faux", v >= 1 ? "Vrai" : "Faux"],
        [
          "No adjacent value may decrease.",
          "Aucune valeur ne doit diminuer par rapport à la précédente.",
        ],
      ),
  ),
  skill(
    ["Choose the middle index", "Choisir l’indice du milieu"],
    [
      "The inclusive interval starts at d and ends at f. Integer division takes the lower middle index when the number of cells is even. Always compare x with T[mil], not with mil.",
      "L’intervalle inclut ses bornes d et f. Pour un nombre pair de cases, la division entière choisit le milieu de gauche. Compare x à T[mil] et non à mil.",
    ],
    [flow(same("d = 2, f = 5"), same("(2 + 5) DIV 2"), same("mil = 3"))],
    ["Add the two indices.", "Additionne les deux indices."],
    ["Discard the fractional part.", "Ignore la partie fractionnaire."],
    (v) =>
      predict(
        [
          "Give mil and the value read at that index.",
          "Donne mil et la valeur lue à cet indice.",
        ],
        `T = 2 | 5 | 6 | 8 | 10 | 15 | 20\nd = ${v}   f = ${v + 3}`,
        ["mil", "T[mil]"],
        [v + 1, [5, 6, 8, 10][v]!],
        [
          "mil is a position starting at 0.",
          "mil est une position comptée depuis 0.",
        ],
      ),
  ),
);
const narrowRange = unit(
  ["Shrink the interval", "Réduire l’intervalle"],
  [
    "Remove the tested cell every time the middle value misses.",
    "Élimine la case testée après chaque échec.",
  ],
  skill(
    ["Move the correct bound", "Déplacer la bonne borne"],
    [
      "A middle value below x rules out the middle and everything to its left. Above x it rules out the middle and everything to its right.",
      "Une valeur centrale inférieure à x élimine le milieu et toute la partie gauche. Si elle dépasse x, on élimine le milieu et toute la partie droite.",
    ],
    [
      code(
        "Si T[mil] = x Alors\n    res ← Vrai\nSinon Si T[mil] > x Alors\n    f ← mil - 1\nSinon\n    d ← mil + 1\nFin Si",
      ),
    ],
    [
      "Decide which half can still contain x.",
      "Choisis la moitié qui peut encore contenir x.",
    ],
    [
      "Keep the far bound and exclude mil.",
      "Conserve la borne éloignée et exclus mil.",
    ],
    (v) =>
      predict(
        [
          "Give d and f after one binary search comparison.",
          "Donne d et f après une comparaison dichotomique.",
        ],
        `T = 1 | 3 | 5 | 7 | 9 | 11 | 13\nd = 0   f = 6   x = ${[3, 11, 2, 10][v]}`,
        ["d", "f"],
        v % 2 ? [4, 6] : [0, 2],
        [
          "Index 3 is eliminated on either miss.",
          "Dans les deux cas l’indice 3 est éliminé.",
        ],
      ),
  ),
  skill(
    ["Avoid repeating a pair", "Éviter de répéter une paire"],
    [
      "With d = 0 and f = 1 the middle is 0. Setting d to mil again changes nothing. Adding 1 leaves exactly the last cell to inspect.",
      "Si d = 0 et f = 1, le milieu est 0. Affecter mil à d ne change rien. Ajouter 1 laisse la dernière case à examiner.",
    ],
    [flow(same("[0,1]"), same("mil = 0"), same("[1,1]"))],
    ["Which index was just tested?", "Quel indice vient d’être testé ?"],
    ["Step past it by one.", "Dépasse-le d’une case."],
    (v) => {
      if (v >= 2) {
        const right = v === 2;
        const bound = right ? "bas" : "haut";
        return practice(
          "←",
          [
            right
              ? "Only T[4] = 7 and T[5] = 12 remain. For x = 12, bas ← centre repeats the same comparison. Repair the update to bas using centre for any such pair."
              : "Only T[6] = 8 and T[7] = 13 remain. For x = 5, haut ← centre keeps a rejected cell. Repair the update to haut using centre for any such pair.",
            right
              ? "Il reste T[4] = 7 et T[5] = 12. Pour x = 12, bas ← centre répète la même comparaison. Corrige la mise à jour de bas à partir de centre pour toute paire de ce type."
              : "Il reste T[6] = 8 et T[7] = 13. Pour x = 5, haut ← centre garde une case éliminée. Corrige la mise à jour de haut à partir de centre pour toute paire de ce type.",
          ],
          ints(
            "bas,haut,centre",
            "Lire(bas)\nhaut ← bas + 1\ncentre ← (bas + haut) DIV 2\n□\nÉcrire(bas)\nÉcrire(haut)",
          ),
          bound + " ← centre " + (right ? "+" : "-") + " 1",
          [right ? 4 : 6, 0, 9].map((d) => [
            String(d),
            right ? d + 1 + "\n" + (d + 1) : d + "\n" + (d - 1),
          ]),
          right
            ? [
                "Skip the tested left cell. Only the right cell remains.",
                "Écarte la case gauche déjà testée. Seule la case droite reste.",
              ]
            : [
                "Both values exceed the target. Moving haut below bas ends the search.",
                "Les deux valeurs dépassent la cible. Quand haut passe sous bas, la recherche se termine.",
              ],
        );
      }
      const lower = v % 2 === 0,
        b = lower ? "d" : "f";
      return practice(
        "←",
        [
          `T[mil] is ${lower ? "below" : "above"} x. Write the assignment to ${b}. The program reads mil as an integer.`,
          `T[mil] est ${lower ? "inférieur" : "supérieur"} à x. Écris l’affectation de ${b}. Le programme lit l’entier mil.`,
        ],
        ints("mil," + b, `Lire(mil)\n□\nÉcrire(${b})`),
        b + " ← mil " + (lower ? "+" : "-") + " 1",
        [0, 3 + v, 8].map((n) => [String(n), String(n + (lower ? 1 : -1))]),
        [
          "Every failed comparison must shrink the interval.",
          "Chaque échec doit réduire l’intervalle.",
        ],
      );
    },
  ),
);
const searchRace = unit(
  ["Found or exhausted?", "Trouvé ou épuisé ?"],
  [
    "Trace a full search and explain its stopping rule.",
    "Déroule une recherche complète et explique son arrêt.",
  ],
  skill(
    ["One cell is still a candidate", "Une case reste candidate"],
    [
      "When d = f one candidate remains. Only d > f proves the interval empty. For a nonempty sorted array, initialise d to 0, f to n − 1 and res to Faux.",
      "Quand d = f, il reste une case. Seul d > f prouve que l’intervalle est vide. Pour un tableau trié non vide initialise d à 0, f à n − 1 et res à Faux.",
    ],
    [
      code(
        "Répéter\n    mil ← (d + f) DIV 2\n    Si T[mil] = x Alors\n        res ← Vrai\n    Sinon Si T[mil] > x Alors\n        f ← mil - 1\n    Sinon\n        d ← mil + 1\n    Fin Si\nJusqu'à res OU d > f\nRetourner res",
      ),
    ],
    ["Compute f − d + 1.", "Calcule f − d + 1."],
    [
      "A crossed interval has zero candidates.",
      "Des bornes croisées ne laissent aucune case.",
    ],
    (v) =>
      predict(
        [
          "With res = Faux, count remaining candidates in each interval.",
          "Avec res = Faux, compte les cases encore possibles dans chaque intervalle.",
        ],
        "[d,f]",
        [`[${v},${v}]`, `[${v + 1},${v}]`, `[${v},${2 * v + 2}]`],
        [1, 0, v + 3],
        [
          "Both endpoints count until the bounds cross.",
          "Les deux bornes comptent tant qu’elles ne se croisent pas.",
        ],
      ),
  ),
  skill(
    ["Compare the work", "Comparer le travail"],
    [
      "Sequential search can win on the first cell. Binary search can skip many cells for a distant target. Count probes on the same data before comparing the methods.",
      "La recherche séquentielle peut gagner dès la première case. La dichotomie peut éviter de nombreuses lectures pour une cible éloignée. Compare le nombre de cases examinées sur les mêmes données.",
    ],
    [
      table(
        [same("T = 1 3 5 7 9"), ["Indices in order", "Indices dans l’ordre"]],
        ["x = 9 · RechSeq", "0 → 1 → 2 → 3 → 4"],
        ["x = 9 · RechDich", "2 → 3 → 4"],
      ),
    ],
    [
      "Trace the middle indices starting at 3.",
      "Suis les indices du milieu à partir de 3.",
    ],
    [
      "An unsuccessful sequential search checks all seven cells.",
      "Une recherche séquentielle sans succès lit les sept cases.",
    ],
    (v) =>
      predict(
        [
          "Give the number of probes for each search and the Boolean result.",
          "Donne le nombre de cases examinées par recherche et le résultat booléen.",
        ],
        "T = 2 4 6 8 10 12 14\nx = " + [2, 12, 9, 6][v],
        ["RechSeq", "RechDich", "res"],
        [[1, 6, 7, 3][v]!, v === 1 ? 2 : 3, v === 2 ? "Faux" : "Vrai"],
        [
          "Binary search begins at value 8. Each miss eliminates the tested middle.",
          "La dichotomie commence à la valeur 8. Chaque échec élimine le milieu testé.",
        ],
      ),
  ),
);
const topics = { linearScan, firstIndex, sortedInput, narrowRange, searchRace };
export const searchPages = { ...topics, searchReview: assessment(topics) };
