import type { Text } from "../features/learn/course.js";
import type { ProjectId } from "../features/learn/basics/projects.js";
import {
  type Criterion,
  some,
  uses,
  feature,
  array,
  matrix,
  record,
  loop,
  branch,
  text,
  binaryFile,
  textFile,
  recurse,
  recursiveProc,
  multiplication,
  digits,
  routine,
  procedure,
  input,
  linked,
  double,
  stack,
  approximate,
  traversal,
  byReference,
  distinct,
  binarySearch,
  sort,
  iterative,
  reduction,
  twice,
} from "@algo/grading";
export type { Criterion } from "@algo/grading";
const projects: Record<ProjectId, Criterion[]> = {
  duration: [digits],
  ticket: [branch],
  tally: [loop, branch],
  reverseWeek: [array],
  factorialSum: [twice, multiplication],
  orderFive: [
    some(
      "Exchange elements using bubble or selection sort",
      "Échanger les éléments par tri à bulles ou par sélection",
      (r) =>
        r.comparisons >= 4 &&
        r.swaps >= 2 &&
        r.swaps === r.moves &&
        uses("array", "loop", "swap")(r),
    ),
  ],
  firstMatch: [
    array,
    some(
      "Compare the target with stored values",
      "Comparer la cible aux valeurs stockées",
      (r) => r.probes >= 3 && uses("array", "branch")(r),
    ),
  ],
  reduceFraction: [reduction],
  weightedMark: [record, multiplication],
  lastEntry: [binaryFile],
  diagonalSums: [
    matrix,
    feature(
      "Sum the diagonal entries",
      "Additionner les cases des diagonales",
      "matrix",
      "PLUS",
    ),
  ],
  honours: [
    some(
      "Read all four marks back from the binary file",
      "Relire les quatre notes du fichier binaire",
      (r) => r.fileReads >= 4 && uses("binaryFile")(r),
    ),
    branch,
  ],
  insertMark: [
    some(
      "Shift larger elements to the right before inserting",
      "Décaler les éléments plus grands à droite avant d’insérer",
      (r) => r.moves >= 2 && r.swaps === 0 && uses("shift", "compare")(r),
    ),
  ],
  recursiveSum: [recurse],
  fiboTerm: [
    feature(
      "Add previous terms inside a loop",
      "Additionner les termes précédents dans une boucle",
      "loop",
      "PLUS",
    ),
  ],
  toBinary: [digits],
  areaEstimate: [
    approximate,
    some(
      "Combine the endpoint heights of the trapezoids",
      "Combiner les hauteurs aux extrémités des trapèzes",
      (r) => r.iterations >= 99 && uses("PLUS", "STAR", "SLASH")(r),
    ),
  ],
  facMarks: [
    some(
      "Use a one-based array",
      "Utiliser un tableau commençant à 1",
      (r) => r.probes >= 4 && uses("array", "oneBased")(r),
    ),
  ],
  facPpcm: [
    feature(
      "Call PGCD and PPCM and use both results",
      "Appeler PGCD et PPCM et utiliser leurs résultats",
      "fn:pgcd",
      "fn:ppcm",
    ),
    feature(
      "Reduce the pair inside PGCD using Euclid’s algorithm",
      "Réduire le couple dans PGCD avec l’algorithme d’Euclide",
      "reduce:pgcd",
    ),
  ],
  facMirror: [text],
  facPay: [
    array,
    record,
    feature(
      "Use the result of Compter",
      "Utiliser le résultat de Compter",
      "fn:compter",
    ),
  ],
  facFib: [
    some(
      "Compute F recursively",
      "Calculer F récursivement",
      (r) =>
        r.depth >= 3 && uses("recursive:f", "recursiveFunction", "PLUS")(r),
    ),
  ],
  facLength: [
    linked,
    {
      label: [
        "Release the head before recursively counting the remaining nodes",
        "Libérer la tête avant de compter les maillons restants récursivement",
      ],
      pass: (runs) =>
        runs.some((r) => r.inputs >= 4) &&
        runs.every(
          (r) =>
            r.inputs < 4 ||
            uses("recursiveFunction", "follow", "afterRelease")(r),
        ),
    },
    {
      label: ["Release every allocated cell", "Libérer chaque cellule allouée"],
      pass: (runs) =>
        runs.some((r) => r.allocations > 0) &&
        runs.every(
          (r) => r.allocations >= r.inputs - 1 && r.allocations === r.releases,
        ),
    },
  ],
  facPrint: [
    linked,
    {
      label: [
        "Release every queue cell, including pending jobs",
        "Libérer toutes les cellules, y compris celles des tâches restantes",
      ],
      pass: (runs) => runs.every((r) => r.allocations === r.releases),
    },
    some(
      "Enqueue the jobs in linked cells",
      "Enfiler les tâches dans des cellules chaînées",
      (r) =>
        r.allocations >= 3 && r.links >= 2 && uses("record", "allocated")(r),
    ),
  ],
};
const challenges: Record<string, Criterion[]> = {
  rotate: [input],
  rental: [
    feature(
      "Calculate the rental costs",
      "Calculer les frais de location",
      "STAR",
    ),
  ],
  longest: [text, loop],
  sentence: [text, loop],
  hilbert: [matrix],
  subsequence: [array, loop],
  consecutive: [array],
  mergeRuns: [array, loop],
  survey: [loop],
  flocks: [record],
  classify: [
    distinct(
      ["Use three Boolean functions", "Utiliser trois fonctions booléennes"],
      "predicate:",
      3,
    ),
  ],
  positions: [array, byReference(2)],
  halves: [byReference(1), binarySearch, iterative],
  locate: [array, byReference(2)],
  removeFirst: [array, byReference(1)],
  removeAll: [array, byReference(1)],
  joinArrays: [array, byReference(1)],
  occur: [
    feature("Count using Occur", "Compter avec Occur", "fn:occur", "array"),
  ],
  anagram: [byReference(1)],
  hotel: [
    record,
    distinct(["Use three functions", "Utiliser trois fonctions"], "fn:", 3),
    procedure,
  ],
  ackermann: [recurse],
  powerPair: [
    distinct(
      ["Use two recursive functions", "Utiliser deux fonctions récursives"],
      "recursive:",
      2,
    ),
    feature("Halve the exponent", "Diviser l’exposant par deux", "half"),
  ],
  fibZero: [
    recurse,
    some(
      "Combine the previous Fibonacci terms",
      "Additionner les termes de Fibonacci précédents",
      (r) => r.depth >= 3 && uses("recursiveFunction", "PLUS")(r),
    ),
  ],
  mirrors: [recurse, text],
  reverse: [recursiveProc, array, byReference(1)],
  sumReal: [array, recurse],
  recursiveCount: [array, recurse],
  sequences: [
    distinct(
      ["Use three recursive tests", "Utiliser trois tests récursifs"],
      "recursive:",
      3,
    ),
  ],
  displayList: [linked, procedure],
  totalList: [linked, procedure],
  memberList: [linked, routine],
  lengthList: [
    linked,
    feature(
      "Pass only the head to a function",
      "Passer uniquement la tête à une fonction",
      "headOnly",
    ),
  ],
  admitted: [linked, record],
  buildList: [
    some(
      "Allocate and link cells",
      "Allouer et relier les cellules",
      (r) => r.links > 0 && uses("allocated")(r),
    ),
    byReference(2),
  ],
  listUnion: [
    linked,
    recurse,
    recursiveProc,
    some(
      "Return an insertion flag by reference",
      "Renvoyer un indicateur d’insertion par référence",
      uses("booleanRef"),
    ),
  ],
  twoOrders: [
    linked,
    some("Build both lists", "Construire les deux listes", (r) => r.links >= 4),
  ],
  unlink: [
    linked,
    some(
      "Release the removed cells",
      "Libérer les cellules retirées",
      (r) => r.releases >= 2,
    ),
  ],
  detach: [linked, double],
  predecessors: [linked, double],
  inventory: [
    linked,
    recurse,
    some(
      "Link both families and items",
      "Chaîner les familles et les articles",
      (r) => r.pointerFields >= 2,
    ),
  ],
  promotion: [linked, record, multiplication],
  star: [stack],
  stackWord: [stack],
  cursor: [stack],
  eraseKeys: [stack],
  postfix: [stack],
  evalPost: [stack],
  evalPre: [stack],
  ticketQueue: [
    traversal,
    some(
      "Remove the oldest item first (queue)",
      "Retirer le plus ancien élément en premier (file)",
      (r) => uses("fifo")(r) || (r.links > 0 && uses("follow")(r)),
    ),
  ],
  stopwatch: [digits],
  postage: [branch],
  warm: [loop, branch],
  peaks: [array],
  ticket: [twice],
  median: [sort],
  threshold: [binarySearch],
  bells: [reduction],
  relay: [record],
  ledger: [binaryFile],
  transpose: [matrix],
  product: [matrix, multiplication],
  duel: [
    binaryFile,
    some(
      "Use direct access with Pointer",
      "Accéder directement avec Pointer",
      (r) => r.actions.includes("seek"),
    ),
  ],
  calendar: [record, sort],
  swapmax: [
    feature(
      "Call Quoi recursively",
      "Appeler Quoi récursivement",
      "recursive:quoi",
    ),
  ],
  hanoi: [binaryFile, recursiveProc, record],
  alternating: [
    feature(
      "Compute the terms with Suite",
      "Calculer les termes avec Suite",
      "fn:suite",
      "SLASH",
    ),
  ],
  octal: [array],
  squares: [loop],
  surface: [approximate],
  fractions: [binaryFile, record, reduction],
  tidy: [textFile],
  saddles: [textFile, matrix],
  halve: [recurse, binarySearch],
  thue: [textFile],
  triangle: [loop],
};
export function criteria(
  kind: "project" | "challenge",
  id: string,
): Criterion[] {
  const rules = kind === "project" ? projects[id as ProjectId] : challenges[id];
  if (!rules) throw new Error("Missing assessment for " + id);
  return rules;
}
