import { topic, trace } from "../topic.js";
import { skill, unit, assessment } from "../practice.js";
import { code, flow, same } from "../model.js";
import { v2, frame } from "./v2.js";
import { calls as a } from "../../fac/recursion.js";
const facFrames = topic(
  a.facFrames,
  [flow(same("Fact(3)"), same("3 × 2 × 1 × Fact(0)"), same("6"))],
  ["Include the initial call.", "Inclus l’appel initial."],
  ["Count Fact(0) too.", "Compte aussi Fact(0)."],
  trace(
    [
      "With Fact(0)=1 and Fact(n)=n×Fact(n−1), give the number of calls including the initial one and the result.",
      "Avec Fact(0)=1 et Fact(n)=n×Fact(n−1), donne le nombre d’appels incluant le premier puis le résultat.",
    ],
    [["Calls", "Appels"], "Fact"],
    [
      ["Fact(4)", 5, 24],
      ["Fact(2)", 3, 2],
      ["Fact(0)", 1, 1],
      ["Fact(5)", 6, 120],
    ],
    [
      "Each decrease leaves one multiplication pending.",
      "Chaque diminution laisse une multiplication en attente.",
    ],
  ),
  skill(
    ["Complete a recursive definition", "Compléter une définition récursive"],
    [
      "For S(n)=n+S(n−1), the base S(0)=0 ends the descent. At each return the saved n is added once.",
      "Pour S(n)=n+S(n−1), la base S(0)=0 termine la descente. À chaque retour le n conservé est ajouté une fois.",
    ],
    [flow(same("S(2)"), same("2 + S(1)"), same("2 + 1 + S(0)"), same("3"))],
    ["Leave the supplied base unchanged.", "Garde la base fournie."],
    ["Call S with one less.", "Appelle S avec une unité de moins."],
    (v) => {
      const k = v + 2;
      return v2(
        "recursiveSum",
        [
          `Complete the recursive case of S(n)=${k}×n+S(n−1) by assigning to S.`,
          `Complète le cas récursif de S(n)=${k}×n+S(n−1) par affectation à S.`,
        ],
        frame(
          "Var x : Entier\nFonction S(n : Entier) : Entier\nDébut\n    Si n = 0 Alors\n        Retourner 0\n    FinSi\n    □\nFin",
          "Lire(x)\nÉcrire(S(x))",
        ),
        `S ← ${k}*n+S(n-1)`,
        [
          ["0", "0"],
          ["2", String(3 * k)],
          ["4", String(10 * k)],
        ],
        [
          "The argument decreases to zero before the additions finish.",
          "L’argument descend jusqu’à zéro avant la fin des additions.",
        ],
      );
    },
  ),
);
const facTree = topic(
  a.facTree,
  [flow(same("F(3)"), same("F(2) + F(1)"), same("(F(1) + F(0)) + F(1)"))],
  ["Use 1 for either base value.", "Utilise 1 pour les deux valeurs de base."],
  [
    "A node counts itself and both subtrees.",
    "Un nœud compte pour un en plus de ses deux sous-arbres.",
  ],
  trace(
    [
      "F starts with 1,1 and adds the previous two values. Give F(n) and the number of calls in direct recursion including the root.",
      "F part de 1,1 et additionne les deux valeurs précédentes. Donne F(n) et le nombre d’appels en récursion directe, racine comprise.",
    ],
    ["F(n)", ["Calls", "Appels"]],
    [
      ["n=4", 5, 9],
      ["n=2", 2, 3],
      ["n=5", 8, 15],
      ["n=3", 3, 5],
    ],
    [
      "The call count starts at 1,1 and adds one extra per branching node.",
      "Le nombre d’appels part de 1,1 et ajoute une unité par nœud qui se ramifie.",
    ],
  ),
  skill(
    ["Locate duplicate work", "Repérer le travail répété"],
    [
      "Two branches may reach the same argument. Direct recursion expands each occurrence anew. Stop drawing each branch at 0 or 1.",
      "Deux branches peuvent atteindre le même argument. La récursion directe développe chaque occurrence séparément. Arrête chaque branche à 0 ou 1.",
    ],
    [flow(same("F(4)"), same("F(3) + F(2)"), same("F(2) + F(1) + F(2)"))],
    [
      "Draw both children of each n ≥ 2.",
      "Dessine les deux enfants de chaque n ≥ 2.",
    ],
    [
      "Count leaves separately by label.",
      "Compte séparément les feuilles selon leur étiquette.",
    ],
    trace(
      [
        "Expand F(n)=F(n−1)+F(n−2) down to 0 or 1. How often is each base called?",
        "Développe F(n)=F(n−1)+F(n−2) jusqu’à 0 ou 1. Combien de fois chaque base est-elle appelée ?",
      ],
      ["F(0)", "F(1)"],
      [
        ["F(3)", 1, 2],
        ["F(4)", 2, 3],
        ["F(5)", 3, 5],
        ["F(6)", 5, 8],
      ],
      [
        "Each F(2) produces exactly one F(0).",
        "Chaque F(2) engendre exactement un F(0).",
      ],
    ),
  ),
);
const facIteration = unit(
  ["Iteration and memory", "Itération et mémoire"],
  [
    "How can the same recurrence run with fixed storage?",
    "Comment calculer la même récurrence avec une mémoire fixe ?",
  ],
  skill(
    ["Keep the latest pair", "Conserver le dernier couple"],
    [
      "Start with two consecutive terms. Save their sum before replacing the first term, or the second update may use a new value twice.",
      "Pars de deux termes consécutifs. Conserve leur somme avant de remplacer le premier, sinon la seconde mise à jour risque d’utiliser deux fois la nouvelle valeur.",
    ],
    [code("t ← a+b\na ← b\nb ← t")],
    ["Calculate t first.", "Calcule t en premier."],
    ["The old b becomes a.", "L’ancien b devient a."],
    trace(
      [
        "Apply (a,b) ← (b,a+b) twice to the starting pair. Give the final values.",
        "Applique deux fois (a,b) ← (b,a+b) au couple initial. Donne les valeurs finales.",
      ],
      ["a", "b"],
      [
        ["1 1", 2, 3],
        ["2 3", 5, 8],
        ["0 1", 1, 2],
        ["3 5", 8, 13],
      ],
      [
        "Three variables suffice at every iteration.",
        "Trois variables suffisent à chaque itération.",
      ],
    ),
  ),
  skill(
    [
      "Compare factorial implementations",
      "Comparer deux calculs de factorielle",
    ],
    [
      "A loop multiplying by 1 through n keeps a single accumulator. Recursive factorial keeps every unfinished call alive until Fact(0). Both multiply n times.",
      "Une boucle multipliant par 1 à n garde un seul accumulateur. La factorielle récursive conserve chaque appel inachevé jusqu’à Fact(0). Les deux font n multiplications.",
    ],
    [code("p ← 1\nPour i de 1 à n Faire\n    p ← p*i\nFinPour")],
    ["Count loop iterations.", "Compte les tours de boucle."],
    [
      "Include the base in peak depth.",
      "Inclus la base dans la profondeur maximale.",
    ],
    trace(
      [
        "For n!, give the loop multiplications from 1 to n and peak active Fact calls descending to 0.",
        "Pour n!, donne le nombre de multiplications de 1 à n et le maximum d’appels Fact actifs en descendant à 0.",
      ],
      [
        ["Products", "Produits"],
        ["Depth", "Profondeur"],
      ],
      [
        ["n=6", 6, 7],
        ["n=0", 0, 1],
        ["n=8", 8, 9],
        ["n=3", 3, 4],
      ],
      [
        "The base uses a call but performs no multiplication.",
        "La base occupe un appel sans multiplication.",
      ],
    ),
  ),
);
const facMutual = topic(
  a.facMutual,
  [flow(same("Pair(2)"), same("Impair(1)"), same("Pair(0) = Vrai"))],
  ["Change function at each step.", "Change de fonction à chaque étape."],
  ["Subtract one at each change.", "Retire un à chaque changement."],
  trace(
    [
      "Pair and Impair call each other with n−1 until zero. Give the next function name and its argument.",
      "Pair et Impair s’appellent avec n−1 jusqu’à zéro. Donne le nom de la prochaine fonction et son argument.",
    ],
    [["Function", "Fonction"], "n"],
    [
      ["Pair(3)", "Impair", 2],
      ["Impair(5)", "Pair", 4],
      ["Impair(1)", "Pair", 0],
      ["Pair(8)", "Impair", 7],
    ],
    [
      "The argument measures the distance to termination.",
      "L’argument mesure la distance à l’arrêt.",
    ],
  ),
  skill(
    ["Identify the terminal call", "Identifier l’appel terminal"],
    [
      "The last function supplies the answer directly. No negation is needed on return because the change of function already switches parity.",
      "La dernière fonction fournit directement la réponse. Aucune négation au retour car le changement de fonction alterne déjà la parité.",
    ],
    [flow(same("Impair(2)"), same("Pair(1)"), same("Impair(0) = Faux"))],
    ["Alternate until n is zero.", "Alterne jusqu’à n nul."],
    ["Pair(0) is true.", "Pair(0) est vrai."],
    trace(
      [
        "Alternate Pair and Impair while decrementing to zero. Give the final function name and verdict (1 true, 0 false).",
        "Alterne Pair et Impair en décrémentant jusqu’à zéro. Donne le nom de la fonction finale et le verdict (1 vrai, 0 faux).",
      ],
      [["Function", "Fonction"], "Verdict"],
      [
        ["Pair(5)", "Impair", 0],
        ["Impair(3)", "Pair", 1],
        ["Impair(4)", "Impair", 0],
        ["Pair(6)", "Pair", 1],
      ],
      [
        "Parity follows the terminal function.",
        "La parité dépend de la fonction terminale.",
      ],
    ),
  ),
);
const facHanoi = topic(
  a.facHanoi,
  [flow(same("A → C"), same("A → B"), same("C → B"))],
  ["Transfer n−1 discs twice.", "Transfère deux fois n−1 disques."],
  [
    "Between transfers move the largest once.",
    "Entre les transferts déplace une fois le plus grand.",
  ],
  trace(
    [
      "For Hanoi with M(0)=0 and M(n)=2M(n−1)+1, give the moves before moving the largest disc and the total.",
      "Pour Hanoï avec M(0)=0 et M(n)=2M(n−1)+1, donne le nombre de coups avant le déplacement du grand disque puis le total.",
    ],
    [["Before", "Avant"], "Total"],
    [
      ["n=3", 3, 7],
      ["n=1", 0, 1],
      ["n=4", 7, 15],
      ["n=5", 15, 31],
    ],
    [
      "Both transfers of the small tower cost the same.",
      "Les deux transferts de la petite tour ont le même coût.",
    ],
  ),
  skill(
    ["Rotate peg roles", "Permuter les rôles des tiges"],
    [
      "The first subproblem uses the original destination as temporary storage. After moving the largest disc the spare becomes the new source.",
      "Le premier sous-problème utilise la destination initiale comme stockage provisoire. Après le déplacement du grand disque, la tige auxiliaire devient le nouveau départ.",
    ],
    [
      code(
        'Deplacer(k-1,depart,aux,arrivee)\nÉcrire(depart+" → "+arrivee)\nDeplacer(k-1,aux,arrivee,depart)',
      ),
    ],
    ["Read source, destination, spare.", "Lis départ, arrivée, auxiliaire."],
    ["Exchange the last two roles.", "Échange les deux derniers rôles."],
    trace(
      [
        "For Deplacer(n,source,destination,spare), give destination and spare of the first recursive call.",
        "Pour Deplacer(n,départ,arrivée,auxiliaire), donne l’arrivée et l’auxiliaire du premier appel récursif.",
      ],
      [
        ["Destination", "Arrivée"],
        ["Spare", "Auxiliaire"],
      ],
      [
        ["Deplacer(3,A,B,C)", "C", "B"],
        ["Deplacer(4,B,C,A)", "A", "C"],
        ["Deplacer(2,C,A,B)", "B", "A"],
        ["Deplacer(5,B,A,C)", "C", "A"],
      ],
      [
        "Free the destination before moving the largest disc.",
        "Libère la destination avant de déplacer le grand disque.",
      ],
    ),
  ),
);
const topics = { facFrames, facTree, facIteration, facMutual, facHanoi };
export const book = { ...topics, facCallsReview: assessment(topics) };
