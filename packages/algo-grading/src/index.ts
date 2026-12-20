export { Evidence, type Summary } from "./trace.js";
import type { Summary } from "./trace.js";
type Text = readonly [string, string];
type Check = (run: Summary) => boolean;
export interface Criterion {
  label: Text;
  pass: (runs: Summary[]) => boolean;
}
export function some(en: string, fr: string, check: Check): Criterion {
  return { label: [en, fr], pass: (runs) => runs.some(check) };
}
export function uses(...features: string[]): Check {
  return (r) => features.every((f) => r.used.includes(f));
}
export function feature(en: string, fr: string, ...features: string[]) {
  return some(en, fr, uses(...features));
}
export const array = feature(
  "Use values stored in an array",
  "Utiliser les valeurs d’un tableau",
  "array",
);
export const matrix = feature(
  "Use a two-dimensional matrix",
  "Utiliser une matrice à deux dimensions",
  "matrix",
);
export const record = feature(
  "Use the fields of a record",
  "Utiliser les champs d’un enregistrement",
  "record",
);
export const loop = some(
  "Use a loop to compute the result",
  "Calculer le résultat avec une boucle",
  (r) => r.iterations > 1 && uses("loop")(r),
);
export const branch = feature(
  "Choose the result with a condition",
  "Choisir le résultat avec une condition",
  "branch",
);
export const text = feature(
  "Examine individual characters",
  "Examiner les caractères un par un",
  "character",
);
export const binaryFile = feature(
  "Write and read back a binary file",
  "Écrire puis relire un fichier binaire",
  "binaryFile",
);
export const textFile = feature(
  "Write and read back a text file",
  "Écrire puis relire un fichier texte",
  "textFile",
);
export const recurse = feature(
  "Use the result of a recursive function",
  "Utiliser le résultat d’une fonction récursive",
  "recursiveFunction",
);
export const recursiveProc = feature(
  "Process the data with a recursive procedure",
  "Traiter les données avec une procédure récursive",
  "recursiveProcedure",
);
export const multiplication = feature(
  "Compute the product",
  "Calculer le produit",
  "STAR",
);
export const digits = feature(
  "Use integer division and remainders",
  "Utiliser la division entière et le reste",
  "DIV",
  "MOD",
);
export const routine = feature(
  "Use a function’s returned value",
  "Utiliser la valeur renvoyée par une fonction",
  "function",
);
export const procedure = feature(
  "Use a procedure to produce the result",
  "Produire le résultat avec une procédure",
  "procedure",
);
export const input = feature(
  "Compute from the input values",
  "Calculer à partir des valeurs lues",
  "input",
);
export const linked = some(
  "Allocate, link and traverse nodes",
  "Allouer, relier et parcourir les maillons",
  (r) => r.links > 0 && r.allocations >= 2 && uses("follow", "allocated")(r),
);
export const double = some(
  "Traverse links in both directions",
  "Parcourir les liens dans les deux sens",
  (r) => r.pointerFields >= 2 && uses("follow")(r),
);
export const stack = some(
  "Push and read the newest item first (stack)",
  "Empiler et lire le dernier élément en premier (pile)",
  (r) =>
    (uses("array")(r) && r.actions.includes("pop")) ||
    (uses("grow", "shrink")(r) && !uses("array")(r)) ||
    (r.links > 0 && uses("follow")(r)),
);
export const approximate = feature(
  "Accumulate the areas in a loop and round the result",
  "Cumuler les aires dans une boucle puis arrondir",
  "loop",
  "SLASH",
  "arrondi",
);
export const traversal = some(
  "Use an array or linked nodes",
  "Utiliser un tableau ou des maillons",
  (r) => uses("array")(r) || uses("follow")(r),
);
export function byReference(count: number) {
  return some(
    "Update " + count + " Var parameter" + (count === 1 ? "" : "s"),
    "Modifier " + count + " paramètre" + (count === 1 ? "" : "s") + " Var",
    (r) =>
      r.used.some(
        (k) =>
          k.startsWith("proc:") &&
          Array.from({ length: count }, (_, i) => i + 1).every((i) =>
            r.used.includes("ref:" + k.slice(5) + ":" + i),
          ),
      ),
  );
}
export function distinct(label: Text, prefix: string, n: number): Criterion {
  return {
    label,
    pass: (runs) =>
      new Set(runs.flatMap((r) => r.used.filter((m) => m.startsWith(prefix))))
        .size >= n,
  };
}
export const binarySearch: Criterion = {
  label: [
    "Halve the interval and probe the middle of the array",
    "Diviser l’intervalle en deux et examiner son milieu",
  ],
  pass: (runs) => {
    // The long probes have 31 elements and a size and target. Small arrays
    // cannot distinguish a scan from logarithmic search.
    const probes = runs.filter((r) => r.inputs === 33);
    return (
      probes.length >= 2 &&
      probes.some(uses("array", "half")) &&
      probes.every(
        (r) =>
          r.firstProbe !== undefined &&
          Math.abs(r.firstProbe - 15.5) <= 1.5 &&
          r.probes >= 3 &&
          r.probes <= 8,
      )
    );
  },
};
export const sort = some(
  "Compare and reorder stored values",
  "Comparer et réordonner les valeurs stockées",
  (r) => r.comparisons > 0 && r.moves > 0 && uses("array")(r),
);
export const iterative: Criterion = {
  label: [
    "Use a loop for the search",
    "Effectuer la recherche avec une boucle",
  ],
  pass: (runs) =>
    runs.some(uses("loop", "half")) &&
    runs.every((r) => !r.actions.includes("recursion")),
};
export const reduction = some(
  "Reduce by repeated division or subtraction",
  "Réduire par divisions ou soustractions successives",
  (r) =>
    uses("MOD")(r) || uses("loop", "MINUS")(r) || uses("recursion", "MINUS")(r),
);
export const twice = some(
  "Use two calls to the same function",
  "Utiliser deux appels de la même fonction",
  (r) =>
    r.used.some(
      (k) =>
        k.startsWith("invocation:") &&
        k.endsWith(":2") &&
        r.used.includes(k.slice(0, -1) + "1"),
    ),
);

// Only this allowlist can be selected by data-authored challenges.
// Keep the 31-element legacy binary-search rubric for existing fixtures.
export const methods = {
  array,
  matrix,
  record,
  loop,
  branch,
  input,
  binaryFile,
  textFile,
  character: text,
  recursiveFunction: recurse,
  recursiveProcedure: recursiveProc,
  recursion: feature(
    "Use recursion to produce the result",
    "Utiliser la récursivité pour obtenir le résultat",
    "recursion",
  ),
  function: routine,
  procedure,
  byReference: byReference(1),
  twoReferences: byReference(2),
  digits,
  multiplication,
  sort,
  stack,
  linked,
  traversal,
  iterative: {
    label: [
      "Use a loop without recursion",
      "Utiliser une boucle sans récursivité",
    ],
    pass: (runs: Summary[]) =>
      loop.pass(runs) && runs.every((r) => !r.actions.includes("recursion")),
  },
  linkedTraversal: feature(
    "Follow links in a list",
    "Parcourir les liens d’une liste",
    "follow",
  ),
  allocation: feature(
    "Use allocated storage",
    "Utiliser un espace alloué",
    "allocated",
  ),
  readFile: feature(
    "Compute from a file",
    "Utiliser les données lues dans un fichier",
    "readFile",
  ),
  writeFile: feature("Write a file", "Écrire dans un fichier", "writeFile"),
  binarySearch: {
    label: binarySearch.label,
    pass: (runs: Summary[]) => {
      const probes = runs.filter((r) =>
        r.argumentSizes.length
          ? Math.max(...r.argumentSizes) >= 16
          : r.inputs === 33,
      );
      return (
        probes.length >= 2 &&
        probes.some(uses("array", "half")) &&
        probes.every((r) => {
          const n = r.argumentSizes.length ? Math.max(...r.argumentSizes) : 31;
          return (
            r.firstProbe !== undefined &&
            Math.abs(r.firstProbe - n / 2) <= 1.5 &&
            r.probes >= 3 &&
            r.probes <= Math.ceil(Math.log2(n)) + 3
          );
        })
      );
    },
  },
} satisfies Record<string, Criterion>;
export type Method = keyof typeof methods;
export function requirements(ids: readonly string[]): Criterion[] {
  return ids.map((id) => {
    if (!Object.hasOwn(methods, id))
      throw Error("Unknown grading method: " + id);
    return methods[id as Method];
  });
}
export function assessMethods(rules: readonly Criterion[], runs: Summary[]) {
  return rules.map((rule) => rule.pass(runs));
}
export const normalizeOutput = (value: string) =>
  value
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .join("\n");
