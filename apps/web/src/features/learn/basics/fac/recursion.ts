import { lesson, choose, enter } from "./activity.js";
import type { Move, Scene } from "../mission.js";

// Peg contents are stored bottom first. Snapshot each move so a saved step is replayable.
function hanoi() {
  const rods: number[][] = [[3, 2, 1], [], []];
  const moves: Move[] = [];
  const scene = (): Scene => ({ pegs: rods.map((r) => r.slice()) });
  const names = ["A", "B", "C"];
  const choices = names.flatMap((from) =>
    names.filter((to) => to !== from).map((to) => from + " → " + to),
  );
  function transfer(n: number, from: number, to: number, spare: number) {
    if (!n) return;
    transfer(n - 1, from, spare, to);
    const hint: [string, string] =
      moves.length < 3
        ? [
            "Clear A’s largest disc by moving the two smaller discs to C. Use B as temporary storage.",
            "Libère le grand disque de A en déplaçant les deux petits vers C. Utilise B comme relais.",
          ]
        : moves.length === 3
          ? [
              "The largest disc is free. Send it to its final peg.",
              "Le grand disque est libre. Place-le sur sa tige finale.",
            ]
          : [
              "Move the two small discs from C onto B, using A as the spare peg.",
              "Déplace les deux petits disques de C sur B en passant par A.",
            ];
    moves.push(
      choose(
        scene(),
        [
          "Move disc " + n + " next. Which way?",
          "Déplace maintenant le disque " + n + ". Quel trajet ?",
        ],
        choices,
        choices.indexOf(names[from] + " → " + names[to]),
        hint,
      ),
    );
    rods[to]!.push(rods[from]!.pop()!);
    transfer(n - 1, spare, to, from);
  }
  transfer(3, 0, 1, 2);
  return { moves, result: scene() };
}
const puzzle = hanoi();
export const calls = {
  facFrames: lesson(
    ["Pending calls", "Appels en attente"],
    [
      "What waits while a recursive call runs?",
      "Que reste-t-il en attente pendant un appel récursif ?",
    ],
    [
      "Each call has its own parameters and local variables. A base case gives a direct answer. Every recursive call must get closer to that case. For n ≥ 0, Fact(0) = 1 and Fact(n) = n × Fact(n − 1) for positive n. Multiplications finish as the calls return.",
      "Chaque appel possède ses paramètres et variables locales. Un cas de base donne une réponse directe. Chaque appel récursif doit s’en rapprocher. Pour n ≥ 0, Fact(0) = 1 et Fact(n) = n × Fact(n − 1) si n est positif. Les multiplications se terminent au retour des appels.",
    ],
    [
      "Fact(2) waits for Fact(1), which waits for Fact(0). The answers come back as 1, 1 and 2.",
      "Fact(2) attend Fact(1), qui attend Fact(0). Les réponses remontent dans l’ordre 1, 1 puis 2.",
    ],
    ["Unwind the stack", "Remonte la pile"],
    [
      "Resolve the smallest call first. Enter the partial products as each waiting call resumes.",
      "Résous le plus petit appel en premier. Saisis les produits partiels à la reprise de chaque appel.",
    ],
    [
      enter(
        { stack: ["4 × ?", "3 × ?", "2 × ?", "1 × ?", "Fact(0)"] },
        ["What does the base case return?", "Que renvoie le cas de base ?"],
        1,
        ["An empty product equals 1.", "Un produit vide vaut 1."],
      ),
      enter(
        { stack: ["4 × ?", "3 × ?", "2 × 1"] },
        ["What does Fact(2) return?", "Que renvoie Fact(2) ?"],
        2,
        ["Multiply 2 by Fact(1).", "Multiplie 2 par Fact(1)."],
      ),
      enter(
        { stack: ["4 × ?", "3 × 2"] },
        ["What comes back to Fact(4)?", "Quelle valeur reçoit Fact(4) ?"],
        6,
        [
          "The waiting caller needs Fact(3).",
          "L’appel en attente a besoin de Fact(3).",
        ],
      ),
      enter({ stack: ["4 × 6"] }, ["Final product?", "Produit final ?"], 24, [
        "Multiply once more by 4.",
        "Multiplie encore par 4.",
      ]),
    ],
    { code: "Fact(4) = 4 × 3 × 2 × 1 × 1 = 24" },
    [
      "Start with one and multiply on the way back.",
      "Pars de un et multiplie au retour.",
    ],
    [
      "Five calls were active at the deepest point. Only one result reaches the caller.",
      "Cinq appels étaient actifs au point le plus profond. Un seul résultat revient à l’appelant.",
    ],
  ),
  facTree: lesson(
    ["Fibonacci and repeated work", "Fibonacci et calculs répétés"],
    [
      "Why does the call count grow so fast?",
      "Pourquoi le nombre d’appels augmente-t-il si vite ?",
    ],
    [
      "Here F(0) = F(1) = 1. Each larger term adds the two preceding terms. Direct recursion recalculates shared branches. An iterative version keeps the latest pair (a,b) and replaces it by (b,a+b). It uses constant storage and a linear number of updates.",
      "Ici F(0) = F(1) = 1. Chaque terme suivant additionne les deux précédents. La récursion directe recalcule des branches communes. Une version itérative garde les deux derniers termes (a,b) et passe à (b,a+b). Elle utilise un espace constant et un nombre linéaire de mises à jour.",
    ],
    [
      "F(2) needs three calls including itself. F(3) needs five, counting F(3), the three calls for F(2) and one F(1).",
      "F(2) demande trois appels en se comptant. F(3) en demande cinq en comptant F(3), les trois appels de F(2) et un appel de F(1).",
    ],
    ["Count the work behind F(4)", "Compte le travail derrière F(4)"],
    [
      "Spot a repeated branch. Calculate the returned value and the total number of calls separately.",
      "Repère une branche répétée. Calcule séparément la valeur renvoyée et le nombre total d’appels.",
    ],
    [
      choose(
        {
          code: "       F(4)\n     /      \\\n   F(3)     F(2)\n  /    \\\nF(2)  F(1)",
        },
        [
          "Which non-base call occurs twice?",
          "Quel appel hors cas de base apparaît deux fois ?",
        ],
        ["F(4)", "F(2)", "F(3)"],
        1,
      ),
      enter(
        {
          slots: [
            ["F(3)", "3"],
            ["F(2)", "2"],
          ],
        },
        ["What value does F(4) return?", "Quelle valeur renvoie F(4) ?"],
        5,
        ["Add the two returned values.", "Additionne les deux résultats."],
      ),
      enter(
        { code: "C(4) = 1 + C(3) + C(2)\nC(3) = 5    C(2) = 3" },
        [
          "How many calls, including F(4)?",
          "Combien d’appels en comptant F(4) ?",
        ],
        9,
        [
          "Include the root as well as both branches.",
          "Compte aussi la racine en plus des deux branches.",
        ],
      ),
    ],
    { code: "(1,1) → (1,2) → (2,3) → (3,5)" },
    [
      "Count every call even if it returns a value you already saw.",
      "Compte chaque appel même si sa valeur est déjà connue.",
    ],
    [
      "Nine calls return 5. Three pair updates reach the same term from the initial pair.",
      "Neuf appels donnent 5. Trois mises à jour du couple initial suffisent pour atteindre ce terme.",
    ],
  ),
  facMutual: lesson(
    ["Indirect recursion", "Récursivité indirecte"],
    [
      "Can a function call itself through another function?",
      "Une fonction peut-elle se rappeler via une autre ?",
    ],
    [
      "Pair(n) asks Impair(n − 1), and Impair(n) asks Pair(n − 1). The two functions form a cycle. For nonnegative inputs the argument decreases until zero, where Pair returns Vrai and Impair returns Faux.",
      "Pair(n) appelle Impair(n − 1), et Impair(n) appelle Pair(n − 1). Les deux fonctions forment un cycle. Pour une entrée positive ou nulle, l’argument diminue jusqu’à zéro où Pair renvoie Vrai et Impair renvoie Faux.",
    ],
    [
      "Pair(2) asks Impair(1), which asks Pair(0). The answer Vrai travels back unchanged.",
      "Pair(2) appelle Impair(1), qui appelle Pair(0). La réponse Vrai remonte sans changement.",
    ],
    ["Follow the alternating calls", "Suis les appels alternés"],
    [
      "Start with Pair(3). Switch functions and decrease the argument until a base case answers.",
      "Pars de Pair(3). Change de fonction et diminue l’argument jusqu’au cas de base.",
    ],
    [
      choose(
        { stack: ["Pair(3)"] },
        ["Which call comes next?", "Quel appel suit ?"],
        ["Pair(2)", "Impair(3)", "Impair(2)"],
        2,
      ),
      choose(
        { stack: ["Pair(3)", "Impair(2)", "Pair(1)"] },
        ["Which call ends the chain?", "Quel appel termine la chaîne ?"],
        ["Impair(0)", "Pair(0)"],
        0,
      ),
      choose(
        { code: "Pair(3) → Impair(2) → Pair(1) → Impair(0)" },
        ["What does Pair(3) return?", "Que renvoie Pair(3) ?"],
        ["Vrai", "Faux"],
        1,
      ),
    ],
    { code: "Pair(3) = Impair(0) = Faux" },
    [
      "Zero is even. Each call returns the answer of the following one.",
      "Zéro est pair. Chaque appel renvoie la réponse du suivant.",
    ],
    [
      "The function names alternate. The decreasing argument guarantees termination.",
      "Les noms alternent. La décroissance de l’argument garantit l’arrêt.",
    ],
  ),
  facHanoi: lesson(
    ["Towers of Hanoi", "Tours de Hanoï"],
    [
      "How do you move a tower using one spare peg?",
      "Comment déplacer une tour avec une tige auxiliaire ?",
    ],
    [
      "Move only a top disc. A larger disc can never rest on a smaller one. To move n discs, first move the top n − 1 to the spare peg. Move disc n to the destination. Finally transfer the smaller tower onto it. With zero discs, stop.",
      "Déplace uniquement un disque du sommet. Un grand disque ne peut jamais reposer sur un plus petit. Pour déplacer n disques, transfère les n − 1 du dessus vers la tige auxiliaire. Déplace le disque n à destination. Transfère enfin la petite tour dessus. À zéro disque, arrête.",
    ],
    [
      "Two discs from A to B need three moves. Move the small one to C, the large one to B, then the small one onto B.",
      "Deux disques de A à B exigent trois coups. Déplace le petit vers C, le grand vers B puis le petit sur B.",
    ],
    ["Move three discs to B", "Déplace trois disques vers B"],
    [
      "Choose a route for each disc in the shortest solution. First park discs 1 and 2 on C, then move disc 3 to B and rebuild on B.",
      "Choisis le trajet de chaque disque dans la solution minimale. Place d’abord 1 et 2 sur C, déplace 3 vers B puis reconstruis la tour sur B.",
    ],
    puzzle.moves,
    puzzle.result,
    [
      "To park two discs on C, first put disc 1 on B. The spare peg changes at each level.",
      "Pour placer deux disques sur C, pose d’abord le disque 1 sur B. La tige auxiliaire change à chaque niveau.",
    ],
    [
      "Three moves clear disc 3, one transfers it and three finish the tower. T(n) = 2 × T(n − 1) + 1.",
      "Trois coups libèrent le disque 3, un le transfère et trois terminent la tour. T(n) = 2 × T(n − 1) + 1.",
    ],
  ),
};
