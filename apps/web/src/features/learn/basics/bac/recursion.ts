import { choose, enter, tape, unit } from "./activities.js";

const stack = (n: number) => ({
  stack: Array.from({ length: 5 - n }, (_, i) =>
    i === 4 - n ? `Som(${n})` : `${4 - i} + Som(${3 - i})`,
  ),
});
const fibHint = [
  "F(0) = 0, F(1) = 1. Add the two preceding terms.",
  "F(0) = 0, F(1) = 1. Additionne les deux termes précédents.",
] as const;
export const recursion = {
  calls: unit(
    ["Recursive calls", "Appels récursifs"],
    [
      "How does a function call itself and finish?",
      "Comment une fonction peut-elle s’appeler et terminer ?",
    ],
    [
      "Each call has its own parameters. A base case returns immediately. Every other call must approach that case. The caller waits on the stack until the smaller call returns.",
      "Chaque appel possède ses paramètres. Un cas de base renvoie directement un résultat. Tout autre appel doit s’en rapprocher. L’appelant attend dans la pile le résultat du sous-problème.",
    ],
    [
      "A loop multiplies 1, 2, 3. Recursively, Fact(3) waits for Fact(2), then multiplies by 3. Fact(0) returns 1.",
      "Une boucle multiplie 1, 2, 3. En récursif, Fact(3) attend Fact(2), puis multiplie par 3. Fact(0) renvoie 1.",
    ],
    {
      title: ["Unwind Som(4)", "Dépiler Som(4)"],
      prompt: [
        "Som(n) adds 1 through n. Choose the smaller call, then supply the return values from the deepest call back to the top.",
        "Som(n) additionne les entiers de 1 à n. Choisis l’appel réduit puis saisis les résultats en remontant depuis l’appel le plus profond.",
      ],
      moves: [
        choose(
          { code: "Si n = 0 Alors Retourner 0\nSinon Retourner n + …" },
          [
            "Which call shrinks a positive n by one?",
            "Quel appel réduit n positif d’une unité ?",
          ],
          ["Som(n)", "Som(n−1)", "Som(n+1)"],
          1,
        ),
        ...[0, 1, 2, 3, 4].map((n) =>
          enter(
            {
              ...stack(n),
              code: n
                ? `Retourner ${n} + ${(n * (n - 1)) / 2}`
                : "Si n = 0 Alors Retourner 0",
            },
            [`What does Som(${n}) return?`, `Que renvoie Som(${n}) ?`],
            (n * (n + 1)) / 2,
            [
              "Evaluate only the active call.",
              "Évalue uniquement l’appel actif.",
            ],
          ),
        ),
        enter(
          { code: "Som(6) = 6 + 5 + Som(4)" },
          ["Extend your result to Som(6).", "Prolonge ton calcul pour Som(6)."],
          21,
          ["Add 5 and 6 to 10.", "Ajoute 5 et 6 à 10."],
        ),
      ],
      result: { code: "Som(0) → 0 → 1 → 3 → 6 → 10 → 15 → 21" },
      hint: [
        "The empty sum is 0. Return one sum to the waiting call at a time.",
        "La somme vide vaut 0. Renvoie chaque somme à l’appel en attente.",
      ],
      success: [
        "Calls shrink the problem. Returns build the answer.",
        "Les appels réduisent le problème. Les retours construisent le résultat.",
      ],
    },
  ),
  digitText: unit(
    ["Recursion on text", "Récursivité sur les chaînes"],
    [
      "How can a letter contribute to a sum?",
      "Que vaut une lettre dans une somme ?",
    ],
    [
      "Read one character and recurse on the remaining text. A digit contributes its numeric value. Other characters contribute zero. The empty string ends the recursion.",
      "Lis un caractère puis traite récursivement le reste de la chaîne. Un chiffre apporte sa valeur numérique. Tout autre caractère apporte zéro. La chaîne vide termine les appels.",
    ],
    [
      "SomChif(“A5B”) gives 0 + 5 + 0 + SomChif(“”) = 5.",
      "SomChif(« A5B ») donne 0 + 5 + 0 + SomChif(« ») = 5.",
    ],
    {
      title: ["Inspect Bac2023", "Analyser Bac2023"],
      prompt: [
        "Follow the recursion on Bac2023. Choose the remaining text and the numeric conversion, then calculate the returned sum.",
        "Suis les appels sur Bac2023. Choisis le texte restant puis la conversion numérique et calcule la somme renvoyée.",
      ],
      moves: [
        choose(
          tape("ch", [..."Bac2023"], [0]),
          [
            "After B, which string goes to the next call?",
            "Après B, quelle chaîne passe à l’appel suivant ?",
          ],
          ["Bac202", "2023", "ac2023"],
          2,
        ),
        choose(
          { code: 'c = "2"\nSi EstNum(c) Alors …' },
          [
            "Which call returns the number 2?",
            "Quel appel renvoie le nombre 2 ?",
          ],
          ["Ord(c)", "Valeur(c)", "Long(c)"],
          1,
        ),
        enter(
          tape("ch", [..."Bac2023"], [3, 4, 5, 6]),
          ["What does SomChif return?", "Que renvoie SomChif ?"],
          7,
          [
            "Add the four digits separately.",
            "Additionne les quatre chiffres séparément.",
          ],
        ),
      ],
      result: { code: "SomChif(Bac2023) = 0 + 0 + 0 + 2 + 0 + 2 + 3" },
      hint: [
        "Remove one character even when it is a letter.",
        "Retire un caractère même si c’est une lettre.",
      ],
      success: [
        "The remaining length decreases on every call.",
        "La longueur restante diminue à chaque appel.",
      ],
    },
  ),
  smaller: unit(
    ["Powers and array sums", "Puissances et sommes de tableaux"],
    [
      "What stays unchanged in a smaller problem?",
      "Que garde-t-on en réduisant le problème ?",
    ],
    [
      "For x to the power y, keep x and reduce y. For an array sum, keep T and shorten the active prefix. A product starts at 1, a sum at 0.",
      "Pour x puissance y, conserve x et réduis y. Pour une somme, conserve T et raccourcis la partie à traiter. Un produit démarre à 1, une somme à 0.",
    ],
    [
      "Puis(3,2) = 3 × Puis(3,1) = 3 × 3 × Puis(3,0) = 9. A loop would multiply its accumulator twice.",
      "Puis(3,2) = 3 × Puis(3,1) = 3 × 3 × Puis(3,0) = 9. Une boucle multiplierait deux fois son accumulateur.",
    ],
    {
      title: ["Shrink the parameter", "Réduire le paramètre"],
      prompt: [
        "Build the recursive power, then split an array sum into the last cell and the sum of the preceding cells.",
        "Construis la puissance récursive puis sépare la somme du tableau en dernière case et somme des cases précédentes.",
      ],
      moves: [
        choose(
          { code: "Puis(x,0) = 1\nPuis(x,y) = …" },
          [
            "Which expression reduces the exponent?",
            "Quelle expression réduit l’exposant ?",
          ],
          ["x * Puis(x,y−1)", "y * Puis(x−1,y)", "x + Puis(x,y−1)"],
          0,
        ),
        enter(
          { code: "Puis(2,4) = 2 * Puis(2,3)" },
          ["Result?", "Résultat ?"],
          16,
          ["Multiply 2 four times.", "Multiplie quatre facteurs 2."],
        ),
        {
          ...tape("T", [12, 10, 11, 3, 4, 32]),
          question: [
            "Tap the cell added to SomTab(T,5) to obtain SomTab(T,6).",
            "Touche la case à ajouter à SomTab(T,5) pour obtenir SomTab(T,6).",
          ],
          answer: 5,
        },
        enter(
          { code: "SomTab(T,5) = 40\nT[5] = 32" },
          ["Return the full sum.", "Renvoie la somme totale."],
          72,
          ["Add the last value to 40.", "Ajoute la dernière valeur à 40."],
        ),
      ],
      result: { code: "SomTab(T,n) = SomTab(T,n−1) + T[n−1]" },
      hint: [
        "A prefix of n items ends at n − 1.",
        "Une partie de n cases se termine à n − 1.",
      ],
      success: [
        "The base case depends on the operation you are accumulating.",
        "Le cas de base dépend de l’opération accumulée.",
      ],
    },
  ),
  fibCalls: unit(
    ["Branching calls", "Appels multiples"],
    [
      "What if one call needs two results?",
      "Et si un appel attend deux résultats ?",
    ],
    [
      "F(0) returns 0 and F(1) returns 1. For n ≥ 2, add F(n−1) and F(n−2). Each branch stops at one of the two base cases.",
      "F(0) renvoie 0 et F(1) renvoie 1. Pour n ≥ 2, additionne F(n−1) et F(n−2). Chaque branche finit sur un des deux cas de base.",
    ],
    [
      "F(3) = F(2) + F(1). Expanding F(2) calls F(1) again.",
      "F(3) = F(2) + F(1). Développer F(2) appelle de nouveau F(1).",
    ],
    {
      title: ["Spot the repeated call", "Repérer l’appel répété"],
      prompt: [
        "Expand F(5) one level at a time. Look for a subproblem shared by its two branches, then combine their values.",
        "Développe F(5) niveau par niveau. Repère le sous-problème commun aux deux branches puis combine leurs valeurs.",
      ],
      moves: [
        choose(
          { code: "F(5) = F(4) + ?" },
          ["Which call is missing?", "Quel appel manque ?"],
          ["F(1)", "F(5)", "F(3)"],
          2,
        ),
        choose(
          { code: "F(4) → F(3) + F(2)\nF(3) → F(2) + F(1)" },
          [
            "Which call appears on both right sides?",
            "Quel appel apparaît dans les deux membres de droite ?",
          ],
          ["F(1)", "F(2)", "F(3)"],
          1,
        ),
        enter(
          { code: "F(4) = 3    F(3) = 2" },
          ["What is F(5)?", "Que vaut F(5) ?"],
          5,
          fibHint,
        ),
      ],
      result: { code: "F(5) = 3 + 2 = 5" },
      hint: fibHint,
      success: [
        "The direct recursion repeats work. Keeping the last two values avoids it.",
        "La récursion directe refait des calculs. Garder les deux dernières valeurs évite ces répétitions.",
      ],
    },
  ),
  ends: unit(
    ["Cleaning and comparing text", "Nettoyage et comparaison"],
    [
      "How many characters can one call remove?",
      "Combien de caractères retirer par appel ?",
    ],
    [
      "To collapse repeated spaces, remove one space from a double space and repeat. To test a palindrome, compare the ends and recurse on the interior if they match. Zero or one character is always a palindrome.",
      "Pour réduire les espaces répétés, retire un espace de chaque double espace puis recommence. Pour un palindrome, compare les extrémités puis traite l’intérieur si elles coïncident. Une chaîne vide ou d’un caractère est un palindrome.",
    ],
    [
      "“L··M” becomes “L·M” when the two spaces merge. For KAYAK, compare K with K, then A with A. Y is the base case.",
      "« L··M » devient « L·M » après suppression du doublon. Pour KAYAK, compare K à K, puis A à A. Y est le cas de base.",
    ],
    {
      title: ["One space, two ends", "Un espace, deux extrémités"],
      prompt: [
        "A dot represents one space. Keep a single space between words, then peel off matching ends of RADAR.",
        "Un point représente un espace. Garde un seul espace entre les mots puis retire les extrémités identiques de RADAR.",
      ],
      moves: [
        choose(
          { code: "Anis···ELBAHI" },
          [
            "After a single deletion, what remains?",
            "Après une seule suppression, que reste-t-il ?",
          ],
          ["AnisELBAHI", "Anis··ELBAHI", "Anis·ELBAHI"],
          1,
        ),
        choose(
          { code: "Anis·ELBAHI" },
          ["Should cleanup stop here?", "Le nettoyage doit-il s’arrêter ici ?"],
          ["Vrai", "Faux"],
          0,
        ),
        ...["RADAR", "ADA"].map((s) =>
          enter(
            tape("ch", [...s], [0, s.length - 1]),
            [
              "Type the interior in capitals.",
              "Saisis l’intérieur en majuscules.",
            ],
            s.slice(1, -1),
            [
              "Remove exactly the two marked letters.",
              "Retire seulement les deux lettres marquées.",
            ],
          ),
        ),
        choose(
          { code: "Pal(D)" },
          ["What does the base case return?", "Que renvoie le cas de base ?"],
          ["Faux", "Vrai"],
          1,
        ),
      ],
      result: { code: "RADAR → ADA → D → Vrai" },
      hint: [
        "Stop on the first mismatch or when at most one character remains.",
        "Arrête-toi au premier désaccord ou quand il reste au plus un caractère.",
      ],
      success: [
        "Both methods terminate because the text gets shorter.",
        "Les deux méthodes se terminent car le texte raccourcit.",
      ],
    },
  ),
};
