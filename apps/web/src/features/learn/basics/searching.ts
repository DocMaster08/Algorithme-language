import { mission, sequence, type Move } from "./mission.js";
import { frame, searchTrace } from "./traces.js";

const searchCalls = [
  "SaisirX(x)",
  "Afficher(res)",
  "Remplir(T, n)",
  "res ← RechSeq(T, n, x)",
  "Saisir(n)",
];
const shuffled = [7, 2, 9, 4, 6];
export const ordered = [2, 4, 6, 8, 10, 12, 14];
function linear(target: number) {
  const frames = searchTrace(shuffled, target, false);
  const end = frames.at(-1)!;
  const moves: Move[] = frames.slice(0, -1).map((row, i) => ({
    row: frame(shuffled, { low: i, comparisons: i }),
    target,
    coveredFrom: i,
    question: [
      "Reveal the next cell in index order.",
      "Retourne la prochaine case dans l’ordre des indices.",
    ],
    answer: i,
  }));
  const result = { row: end, target, coveredFrom: end.comparisons };
  moves.push({
    ...result,
    row: frames.at(-2)!,
    code: "Jusqu’à res ou i = n",
    question: [
      "What should RechSeq return now?",
      "Que doit renvoyer RechSeq maintenant ?",
    ],
    choices: ["Vrai", "Faux", ["Read again", "Lire encore"]],
    answer: end.found ? 0 : 1,
  });
  return [moves, result] as const;
}
function halves(values: number[], target: number) {
  const frames = searchTrace(values, target, true);
  const moves: Move[] = [];
  const trail: number[] = [];
  for (const row of frames.slice(0, -1)) {
    const mid = row.active[0]!,
      v = values[mid]!;
    moves.push({
      row: { ...row, active: [] },
      target,
      trail: [...trail],
      code: `mil ← (${row.low} + ${row.high}) div 2`,
      question: [
        "Tap the middle cell of the remaining interval.",
        "Touche le milieu de l’intervalle restant.",
      ],
      answer: mid,
      miss: [
        "Use the two active indices. Round their average down.",
        "Utilise les deux indices actifs. Prends la partie entière de leur moyenne.",
      ],
    });
    trail.push(mid);
    moves.push({
      row,
      target,
      trail: [...trail],
      code: `T[${mid}] = ${v}   ·   x = ${target}`,
      question: [
        "Which update follows this comparison?",
        "Quelle mise à jour suit cette comparaison ?",
      ],
      choices: ["f ← mil - 1", "res ← Vrai", "d ← mil + 1"],
      answer: v > target ? 0 : v === target ? 1 : 2,
    });
  }
  const end = frames.at(-1)!;
  const result = { row: end, target, trail };
  if (!end.found)
    moves.push({
      ...result,
      row: frame(values, { low: end.low, high: end.high }),
      code: "Jusqu’à res ou d > f",
      question: [
        "The bounds crossed. What is left to search?",
        "Les bornes se croisent. Que reste-t-il à examiner ?",
      ],
      choices: [
        ["One cell", "Une case"],
        ["Nothing", "Rien"],
        ["Start over", "Recommencer"],
      ],
      answer: 1,
    });
  return [moves, result] as const;
}
const direction = [
  "Compare the middle value to x. A smaller value rules out the whole left side including the middle. A larger one rules out the right.",
  "Compare la valeur centrale à x. Si elle est plus petite, élimine la gauche avec le milieu. Si elle est plus grande, élimine la droite.",
] as const;
export const searching = {
  uncover: mission(
    ["Search behind the cards", "Cherche sous les cartes"],
    [
      "Find 9 in a row with no guaranteed order. Start at index 0 and turn over one card at a time. Stop at the first match.",
      "Trouve 9 dans un tableau sans ordre garanti. Pars de l’indice 0 et retourne une carte à la fois. Arrête-toi au premier succès.",
    ],
    ...linear(9),
    [
      "Sequential search checks every index in order. Keep the later cards hidden once you find 9.",
      "La recherche séquentielle examine chaque indice dans l’ordre. Dès que tu trouves 9, laisse les autres cartes cachées.",
    ],
    [
      "At index 2 the third comparison matched. RechSeq can return Vrai immediately.",
      "À l’indice 2, la troisième comparaison a réussi. RechSeq peut renvoyer Vrai immédiatement.",
    ],
  ),
  searchPlan: mission(
    ["Build Recherche", "Construis Recherche"],
    [
      "Read the size and values, then the target. Connect RechSeq to Afficher.",
      "Lis la taille, les valeurs puis la cible. Relie RechSeq à Afficher.",
    ],
    sequence(
      searchCalls,
      [4, 2, 0, 3, 1],
      ["Which call comes next?", "Quel est le prochain appel ?"],
    ),
    {
      code: "Saisir(n)\nRemplir(T, n)\nSaisirX(x)\nres ← RechSeq(T, n, x)\nAfficher(res)",
    },
    [
      "The search needs T, n and x. Its boolean result goes to Afficher.",
      "La recherche utilise T, n et x. Son résultat booléen est transmis à Afficher.",
    ],
    [
      "SaisirX supplies x. RechSeq returns a boolean so Afficher can display the answer.",
      "SaisirX fournit x. RechSeq renvoie un booléen pour qu’Afficher présente la réponse.",
    ],
  ),
  exhausted: mission(
    ["Prove that 5 is absent", "Prouve que 5 est absent"],
    [
      "Could 5 be hiding at the very end? Inspect the cards until you can prove the answer.",
      "Le 5 se cache-t-il à la fin ? Examine les cartes jusqu’à pouvoir justifier la réponse.",
    ],
    ...linear(5),
    [
      "A value larger than 5 tells you nothing about the next card here. Continue up to index n - 1.",
      "Ici, une valeur supérieure à 5 ne dit rien sur la carte suivante. Continue jusqu’à n - 1.",
    ],
    [
      "All five cards missed. After the last comparison i reaches n. Reading T[n] would go too far.",
      "Aucune des cinq cartes ne convient. Après le dernier test, i atteint n. Lire T[n] dépasserait le tableau.",
    ],
  ),
  firstCell: mission(
    ["Catch a skipped card", "Repère la carte oubliée"],
    [
      "The target is 7. Predict the first probe in this faulty loop, then repair the order of its lines.",
      "La cible est 7. Prévois la première case visitée par cette boucle erronée puis répare l’ordre des lignes.",
    ],
    [
      {
        row: frame(shuffled),
        target: 7,
        code: "i ← 0\nRépéter\n  i ← i + 1\n  res ← T[i] = x",
        question: [
          "Tap the first cell actually tested.",
          "Touche la première case réellement testée.",
        ],
        answer: 1,
      },
      {
        row: frame(shuffled, { active: [1] }),
        target: 7,
        code: "i ← 0\nRépéter\n  …",
        question: [
          "What must happen first inside the loop?",
          "Quelle doit être la première instruction dans la boucle ?",
        ],
        choices: ["res ← T[i] = x", "i ← i + 1"],
        answer: 0,
      },
    ],
    {
      row: frame(shuffled, { active: [0], found: true, comparisons: 1 }),
      target: 7,
      code: "i ← 0\nRépéter\n  res ← T[i] = x\n  i ← i + 1\nJusqu’à res ou i = n",
    },
    [
      "Incrementing 0 gives 1. Test the cell before moving forward.",
      "Incrémenter 0 donne 1. Teste la case avant d’avancer.",
    ],
    [
      "A first-cell test catches this bug. Now a match at T[0] costs just one comparison.",
      "Une cible en première position révèle cette erreur. Il suffit maintenant d’une comparaison pour trouver T[0].",
    ],
  ),
  sortedOnly: mission(
    ["When is it safe to discard half?", "Quand peut-on éliminer une moitié ?"],
    [
      "We want 9. The middle value is 5. Suppose we throw away everything up to and including 5.",
      "On cherche 9. Le milieu vaut 5. Imaginons qu’on élimine toutes les cases jusqu’au 5 inclus.",
    ],
    [
      {
        row: frame([2, 9, 5, 6, 8], { active: [2] }),
        target: 9,
        question: [
          "Tap the target that this move would lose.",
          "Touche la cible que ce choix ferait perdre.",
        ],
        answer: 1,
      },
      {
        row: frame([2, 5, 6, 8, 9], { active: [2] }),
        target: 9,
        question: [
          "What makes this second row safe for binary search?",
          "Pourquoi la recherche dichotomique est-elle sûre ici ?",
        ],
        choices: [
          ["Odd length", "Taille impaire"],
          ["Ascending order", "Ordre croissant"],
          ["Distinct values", "Valeurs distinctes"],
        ],
        answer: 1,
      },
    ],
    { row: frame([2, 5, 6, 8, 9], { low: 3 }), target: 9 },
    [
      "A middle value can rule out earlier values only if their order is guaranteed.",
      "La valeur centrale ne permet d’écarter les précédentes que si leur ordre est garanti.",
    ],
    [
      "In this sorted row, every value to the left of 6 is at most 6. Only two candidates remain.",
      "Dans ce tableau trié, les valeurs à gauche de 6 sont au plus égales à 6. Il reste deux possibilités.",
    ],
  ),
  halve: mission(
    ["Shrink the interval", "Réduis l’intervalle"],
    [
      "Find 10. Tap the middle index between d and f, then decide which bound to move. Watch discarded cells fade.",
      "Trouve 10. Touche le milieu entre d et f puis choisis la borne à déplacer. Observe les cases éliminées.",
    ],
    ...halves(ordered, 10),
    direction,
    [
      "You went right, then left, then found 10. Each update excluded the middle value you had already tested.",
      "Tu es allé à droite puis à gauche avant de trouver 10. Chaque mise à jour a éliminé le milieu déjà testé.",
    ],
  ),
  crossed: mission(
    ["When the bounds cross", "Quand les bornes se croisent"],
    [
      "Look for 7 in the same row. A single cell is still a valid interval. Decide when you have exhausted the possibilities.",
      "Cherche 7 dans le même tableau. Une seule case forme encore un intervalle valide. Décide quand toutes les possibilités sont épuisées.",
    ],
    ...halves(ordered, 7),
    direction,
    [
      "Now d = 3 and f = 2. There is no index between them, so RechDich returns Faux.",
      "Maintenant d = 3 et f = 2. Aucun indice ne reste entre les bornes, donc RechDich renvoie Faux.",
    ],
  ),
  searchRace: mission(
    ["Same target, different paths", "Même cible, chemins différents"],
    [
      "Find 14 in seven sorted cells. Predict who inspects fewer cells, then change the target to 2 or to a missing value.",
      "Cherche 14 dans sept cases triées. Prévois quelle méthode examine le moins de cases puis essaie 2 ou une valeur absente.",
    ],
    [
      {
        row: frame(ordered),
        target: 14,
        question: [
          "Which method needs fewer probes for 14?",
          "Quelle méthode fait le moins de tests pour 14 ?",
        ],
        choices: [
          ["Sequential", "Séquentielle"],
          ["Binary", "Dichotomique"],
          ["Tie", "Égalité"],
        ],
        answer: 1,
      },
    ],
    {},
    [
      "One method starts at index 0. The other starts at 3 and halves the range.",
      "Une méthode commence à 0. L’autre commence à 3 et divise l’intervalle en deux.",
    ],
    [
      "Binary search took 3 probes and sequential search took 7. A target in the first cell changes the winner.",
      "La dichotomie a fait 3 tests et la recherche séquentielle 7. Une cible en première position change le gagnant.",
    ],
  ),
};
