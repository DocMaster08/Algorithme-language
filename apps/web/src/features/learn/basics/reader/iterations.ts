import { code, table, note, flow, same, tdo } from "./model.js";
import {
  assessment,
  unit,
  skill,
  seq,
  predict,
  practice,
  ints,
  body,
} from "./practice.js";
import { divisorTrace } from "./divisors.js";
const counted = unit(
  ["Counting with Pour", "Compter avec Pour"],
  [
    "Choose a start, a limit and a step when you know the number of visits.",
    "Choisis un départ, une limite et un pas quand le nombre de passages est connu.",
  ],
  skill(
    ["One pass per value", "Un passage par valeur"],
    [
      "To number four seats, write one instruction and let i change automatically. Pour includes the last value when the step reaches it. Without Pas, the step is 1.",
      "Pour numéroter quatre places, écris une instruction et laisse i changer automatiquement. Pour inclut la dernière valeur si le pas permet de l’atteindre. Sans Pas, le pas vaut 1.",
    ],
    [
      code("Pour i de 1 à 4 Faire\n    Écrire(i)\nFin Pour"),
      flow(...seq(4, 1).map((i) => same("i = " + i))),
      note(
        "Starting at 0 instead would print five lines, including 0.",
        "En commençant à 0, on afficherait cinq lignes, dont celle de 0.",
      ),
    ],
    ["Write out the counter values.", "Énumère les valeurs du compteur."],
    ["Count both endpoints.", "Compte les deux bornes."],
    (v) => {
      const a = v + 2,
        b = a + v + 3;
      return predict(
        [
          "Give the first output, the last and the number of lines.",
          "Donne la première sortie, la dernière et le nombre de lignes.",
        ],
        `Pour i de ${a} à ${b} Faire\n    Écrire(i)\nFin Pour`,
        ["i min", "i max", ["Lines printed", "Lignes affichées"]],
        [a, b, b - a + 1],
        [
          "With step 1, count end − start + 1.",
          "Avec un pas de 1, compte fin − début + 1.",
        ],
      );
    },
  ),
  skill(
    ["Going backwards", "Compter à rebours"],
    [
      "Pas -2 moves down two places each time. The loop stops before crossing the limit. It does not force the counter to land on it.",
      "Pas -2 fait reculer de deux à chaque tour. La boucle s’arrête avant de dépasser la borne, même si le compteur ne tombe pas dessus.",
    ],
    [
      code("Pour i de 8 à 1 Pas -2 Faire\n    Écrire(i)\nFin Pour"),
      flow(...["8", "6", "4", "2"].map(same)),
    ],
    ["Read the sign of Pas.", "Observe le signe du pas."],
    [
      "Subtract the step size three times.",
      "Soustrais trois fois la taille du pas.",
    ],
    (v) => {
      const a = 9 + v * 4,
        d = 2 + v;
      return predict(
        [
          "Predict the four lines in order.",
          "Prévois les quatre lignes dans l’ordre.",
        ],
        `Pour i de ${a} à ${a - 3 * d - 1} Pas -${d} Faire\n    Écrire(i)\nFin Pour`,
        ["1", "2", "3", "4"],
        seq(4).map((i) => a - i * d),
        [
          "A further step would cross the lower limit.",
          "Un pas de plus dépasserait la borne inférieure.",
        ],
      );
    },
  ),
);
const divisorSum = unit(
  ["Building a divisor sum", "Construire une somme de diviseurs"],
  [
    "Use a test inside a loop to select the values to add.",
    "Utilise un test dans une boucle pour sélectionner les valeurs à additionner.",
  ],
  skill(
    ["Keep the exact divisors", "Repérer les diviseurs"],
    [
      "A proper divisor of a positive integer n divides n exactly and is smaller than n. Start at 1 because division by 0 is undefined. End at n − 1 to exclude n itself.",
      "Un diviseur propre d’un entier positif n divise n sans reste et est inférieur à n. Commence à 1 car on ne peut pas diviser par 0. Termine à n − 1 pour exclure n.",
    ],
    [
      table(
        [same("i"), same("8 MOD i"), ["Add i?", "Ajouter i ?"]],
        ["1", "0", "Vrai"],
        ["2", "0", "Vrai"],
        ["3", "2", "Faux"],
        ["4", "0", "Vrai"],
      ),
    ],
    ["Compute the remainder.", "Calcule le reste."],
    [
      "Both the remainder and the upper limit matter.",
      "Vérifie le reste et la borne supérieure.",
    ],
    (v) => {
      const n = [10, 9, 12, 15][v]!,
        a = [2, 3, 4, n];
      return predict(
        [
          "Enter Vrai for each proper divisor, Faux otherwise.",
          "Écris Vrai pour chaque diviseur propre, Faux sinon.",
        ],
        "n = " + n,
        a.map((i) => "i = " + i),
        a.map((i) => (n % i === 0 && i < n ? "Vrai" : "Faux")),
        [
          "Even though n divides itself, the loop never visits n.",
          "Même si n se divise lui-même, la boucle ne visite jamais n.",
        ],
      );
    },
  ),
  skill(
    ["Remember the running sum", "Mémoriser la somme partielle"],
    [
      "An accumulator keeps the result so far. Initialise sd once before the loop. On a match add i, not the zero remainder. Otherwise keep sd unchanged.",
      "Un accumulateur garde le résultat obtenu jusque-là. Initialise sd une seule fois avant la boucle. En cas de réussite, ajoute i et non le reste nul. Sinon sd garde sa valeur.",
    ],
    [
      code(
        "sd ← 0\nPour i de 1 à n - 1 Faire\n    Si n MOD i = 0 Alors\n        sd ← sd + i\n    Fin Si\nFin Pour",
      ),
      note(
        "For 8, the additions give 1, then 3, then 7.",
        "Pour 8, les additions donnent 1, puis 3, puis 7.",
      ),
    ],
    ["Start from the previous total.", "Pars du total précédent."],
    ["A failed comparison adds nothing.", "Un test faux ne change rien."],
    (v) => {
      const n = [10, 15, 12, 14][v]!;
      return predict(
        [
          "Give sd after each of the first four passes.",
          "Donne sd après chacun des quatre premiers tours.",
        ],
        `n ← ${n}\nsd ← 0\nPour i de 1 à 4 Faire\n    Si n MOD i = 0 Alors\n        sd ← sd + i\n    Fin Si\nFin Pour`,
        seq(4, 1).map((i) => "i = " + i),
        divisorTrace(n)
          .slice(0, 4)
          .map((x) => x.sd),
        [
          "Only exact divisors increase sd.",
          "Seuls les diviseurs exacts augmentent sd.",
        ],
      );
    },
  ),
);
const perfectTrace = unit(
  ["Activity 1 · Perfect numbers", "Activité 1 · Nombres parfaits"],
  [
    "Trace 5 and 6 by hand, then decide whether a number equals its divisor sum.",
    "Déroule la boucle à la main pour 5 et 6, puis compare un nombre à la somme de ses diviseurs propres.",
  ],
  skill(
    ["Trace before deciding", "Dérouler avant de décider"],
    [
      "A number is perfect when the final sum equals that number. For 4, the table shows why the last pass can leave the sum unchanged.",
      "Un nombre est parfait si la somme finale est égale à ce nombre. Pour 4, le tableau montre pourquoi le dernier tour peut laisser la somme inchangée.",
    ],
    [
      table(
        [same("i"), same("4 MOD i"), ["New sd", "Nouveau sd"]],
        ["1", "0", "0 + 1 = 1"],
        ["2", "0", "1 + 2 = 3"],
        ["3", "1", "3"],
      ),
      note(
        "3 differs from 4. So 4 is not perfect.",
        "3 est différent de 4. Donc 4 n’est pas parfait.",
      ),
    ],
    [
      "Begin with sd = 0 for each number.",
      "Repars de sd = 0 pour chaque nombre.",
    ],
    [
      "Add i only for a zero remainder.",
      "Ajoute i seulement si le reste est nul.",
    ],
    (v) => {
      const n = [5, 4, 7, 6][v]!;
      return predict(
        [
          "Record sd after every pass, including passes when it stays the same.",
          "Note sd après chaque tour, même si la somme ne change pas.",
        ],
        `n ← ${n}\nsd ← 0\nPour i de 1 à n - 1 Faire\n    Si n MOD i = 0 Alors\n        sd ← sd + i\n    Fin Si\nFin Pour`,
        seq(n - 1, 1).map((i) => "i = " + i),
        divisorTrace(n).map((x) => x.sd),
        [
          "Only 1 contributes when n is prime. Include every divisor smaller than n.",
          "Pour un nombre premier, seul 1 contribue. Ajoute tous les diviseurs strictement inférieurs à n.",
        ],
      );
    },
  ),
  skill(
    ["Compare after Fin Pour", "Comparer après Fin Pour"],
    [
      "For 5, the four totals are 1, 1, 1, 1. For 6 the exact divisors are 1, 2 and 3. Even after reaching 6 we must finish checking every candidate.",
      "Pour 5, les quatre sommes valent 1, 1, 1, 1. Pour 6, les diviseurs propres sont 1, 2 et 3. Même après avoir atteint 6, on termine la vérification de tous les candidats.",
    ],
    [
      tdo(["n, i, sd", "Entier"]),
      code(
        'Si sd = n Alors\n    Écrire(n, "parfait")\nSinon\n    Écrire(n, "non parfait")\nFin Si',
      ),
    ],
    [
      "Keep the running total between tests.",
      "Conserve la somme entre deux tests.",
    ],
    [
      "If i divides n, add i exactly once.",
      "Si i divise n, ajoute i exactement une fois.",
    ],
    (v) => {
      const n = [6, 8, 9, 10][v]!;
      return predict(
        [
          "Enter sd after each indicated pass, then Vrai or Faux for the final comparison.",
          "Écris sd après chaque tour indiqué puis Vrai ou Faux pour la comparaison finale.",
        ],
        `n ← ${n}\nsd ← 0\nPour i de 1 à n - 1 Faire\n    Si n MOD i = 0 Alors\n        sd ← sd + i\n    Fin Si\nFin Pour`,
        seq(5, 1)
          .map((i) => "i = " + i)
          .concat("sd = n ?"),
        [
          ...divisorTrace(n)
            .slice(0, 5)
            .map((x) => x.sd),
          n === 6 ? "Vrai" : "Faux",
        ],
        [
          "Only 6 equals its sum here. Try 28 in the lab.",
          "Ici, seul 6 vaut sa somme. Essaie 28 dans le simulateur.",
        ],
      );
    },
  ),
);
const positiveInput = unit(
  ["Activity 2 · Ask until valid", "Activité 2 · Saisir un entier positif"],
  [
    "Use Répéter when the first read must always happen.",
    "Utilise Répéter lorsque la première lecture est obligatoire.",
  ],
  skill(
    ["A true test stops the loop", "Un test vrai arrête la boucle"],
    [
      "We cannot test a value before reading it. Répéter runs its body first. Jusqu’à describes success. Once the condition becomes true, later inputs remain unread.",
      "Impossible de tester une valeur avant sa lecture. Répéter exécute d’abord son corps. Jusqu’à décrit la réussite. Dès que la condition est vraie, les saisies suivantes restent disponibles.",
    ],
    [
      code("Répéter\n    Lire(n)\nJusqu'à n > 0"),
      flow(same("−2 → Faux"), same("0 → Faux"), same("4 → Vrai")),
    ],
    [
      "Stop at the first accepted number.",
      "Arrête-toi au premier nombre accepté.",
    ],
    ["Count the successful read too.", "Compte aussi la lecture réussie."],
    (v) => {
      const a = [
          [-1, 0, 5, 8],
          [3, 5, 6],
          [-7, 2, 9],
          [0, -1, 0, 3, 5],
        ][v]!,
        i = a.findIndex((n) => n > 0);
      return predict(
        [
          "How many reads occur and which value is accepted?",
          "Combien de lectures effectue-t-on et quelle valeur est acceptée ?",
        ],
        "Répéter\n    Lire(n)\nJusqu'à n > 0\n\n→ " + a.join(" · "),
        ["Lire", "n"],
        [i + 1, a[i]!],
        ["Zero fails the strict test.", "Zéro échoue au test strict."],
      );
    },
  ),
  skill(
    ["Write the validation loop", "Écrire la boucle de contrôle"],
    [
      "For a minimum age of 12, use an inclusive comparison. For strictly positive input, the lower limit is excluded. Write the accepted value only after leaving the loop.",
      "Pour un âge minimum de 12 ans, la comparaison inclut 12. Pour un entier strictement positif, la borne 0 est exclue. Affiche la valeur acceptée après la boucle.",
    ],
    [code("Répéter\n    Lire(age)\nJusqu'à age >= 12\nÉcrire(age)")],
    ["Read inside Répéter.", "Lis à l’intérieur de Répéter."],
    [
      "The test says when to stop, not when to continue.",
      "Le test indique quand arrêter la saisie.",
    ],
    (v) => {
      const n = [0, 4, 9, 2][v]!;
      return practice(
        "Répéter",
        [
          `Replace … with a Répéter loop that reads the integer n until it is strictly greater than ${n}.`,
          `Remplace … par une boucle Répéter qui lit l’entier n jusqu’à ce qu’il dépasse strictement ${n}.`,
        ],
        ints("n", "□\nÉcrire(n)"),
        `Répéter\n    Lire(n)\nJusqu'à n > ${n}`,
        [
          [`-1\n${n}\n${n + 1}`, String(n + 1)],
          ["17", "17"],
          ["0\n0\n11", "11"],
        ],
        [
          "Every failed test triggers a new read.",
          "Chaque échec entraîne une nouvelle lecture.",
        ],
      );
    },
  ),
);
const removeSpaces = unit(
  ["Activity 3 · Remove spaces", "Activité 3 · Supprimer les espaces"],
  [
    "Use Tant que to clean a string that may already be clean.",
    "Utilise Tant que pour nettoyer une chaîne parfois déjà sans espaces.",
  ],
  skill(
    ["Test before entering", "Tester avant d’entrer"],
    [
      "Pos gives the first matching index or −1 when absent. Tant que continues while the test is true. With no spaces, the body runs zero times. Effacer excludes its end index.",
      "Pos donne le premier indice trouvé ou −1 en cas d’absence. Tant que continue si le test est vrai. Sans espace, on effectue zéro tour. Effacer exclut l’indice final.",
    ],
    [
      code(
        'Tant que Pos(" ", ch) <> -1 Faire\n    k ← Pos(" ", ch)\n    Effacer(ch, k, k + 1)\nFin Tant Que',
      ),
      table(
        [same("ch"), same("k"), ["After", "Après"]],
        ['"A  B"', "1", '"A B"'],
        ['"A B"', "1", '"AB"'],
        ['"AB"', "-1", "—"],
      ),
    ],
    [
      "Count every space, even adjacent ones.",
      "Compte chaque espace, même deux espaces consécutifs.",
    ],
    [
      "One pass deletes exactly one space.",
      "Chaque tour supprime un seul espace.",
    ],
    (v) => {
      const a = ["AB C D", "ABCD", "A   BC", "Z XY"][v]!;
      return predict(
        [
          "For the loop removing all spaces, give the first Pos, number of deletions and final text without quotes.",
          "Pour la boucle supprimant tous les espaces, donne le premier Pos, le nombre de suppressions et le texte final sans guillemets.",
        ],
        `ch ← "${a}"`,
        ['Pos(" ", ch)', "Effacer", "ch"],
        [a.indexOf(" "), a.split(" ").length - 1, a.replaceAll(" ", "")],
        [
          "Recompute the position after each deletion because later characters shift left.",
          "Recalcule la position à chaque suppression car les caractères suivants se décalent à gauche.",
        ],
      );
    },
  ),
  skill(
    ["Make progress each time", "Avancer à chaque tour"],
    [
      "Deleting one character shortens the string. Forgetting to change ch would keep the same test true forever. Repeating the search also handles consecutive matches.",
      "Une suppression raccourcit la chaîne. Sans modification de ch, le même test resterait vrai indéfiniment. Relancer la recherche permet aussi de traiter deux occurrences consécutives.",
    ],
    [
      code(
        'Tant que Pos(".", ch) <> -1 Faire\n    k ← Pos(".", ch)\n    Effacer(ch, k, k + 1)\nFin Tant Que',
      ),
    ],
    ["Search for the character in ch.", "Cherche le caractère dans ch."],
    [
      "Store the current index in k. Delete from k up to k + 1.",
      "Stocke l’indice courant dans k. Supprime de k à k + 1 exclu.",
    ],
    (v) => {
      const c = [" ", "-", "!", "_"][v]!;
      return practice(
        "Tant que",
        [
          `Write the Tant que loop at … to remove every "${c}" from ch. Use the integer k for its position.`,
          `Écris à la place de … une boucle Tant que supprimant chaque « ${c} » de ch. Utilise l’entier k pour sa position.`,
        ],
        body("ch: chaîne\nk: entier", "Lire(ch)\n□\nÉcrire(ch)"),
        `Tant que Pos("${c}", ch) <> -1 Faire\n    k ← Pos("${c}", ch)\n    Effacer(ch, k, k + 1)\nFin Tant Que`,
        [
          [`A${c}${c}B${c}C`, "ABC"],
          ["xyz", "xyz"],
          [`${c}DE${c}F`, "DEF"],
        ],
        [
          "Stop as soon as Pos returns −1.",
          "Arrête-toi dès que Pos renvoie −1.",
        ],
      );
    },
  ),
);
const topics = {
  counted,
  divisorSum,
  perfectTrace,
  positiveInput,
  removeSpaces,
};
export const loopPages = { ...topics, loopReview: assessment(topics) };
