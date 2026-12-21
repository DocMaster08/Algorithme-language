import type { Definition } from "@algo/challenge-engine";

export function example(track: Definition["track"], name: string) {
  const base = {
    schemaVersion: 1,
    revision: 1,
    track,
    part: track === "course" ? 5 : track === "fac" ? 2 : 1,
    difficulty: 1,
  } as const;
  const square =
    "Fonction Carre(n: Entier): Entier\nDébut\n    Retourner n * n\nFin";
  const next =
    "Fonction Suivant(n: Entier): Entier\nDébut\n    Retourner n + 1\nFin";
  const inputs = [0, 4, -3, 10];
  const definitions: Definition[] = [
    {
      ...base,
      id: "square",
      title: ["Square an integer", "Le carré d’un entier"],
      prompt: [
        "Write Carre(n) to return n squared. Try a negative input too.",
        "Écris Carre(n) pour retourner le carré de n. Essaie aussi un entier négatif.",
      ],
      explanation: ["Multiply n by itself.", "Multiplie n par lui-même."],
      mode: "routine",
      routine: "Carre",
      solution: square,
      methods: [],
      cases: inputs.map((n) => ({
        input: "Carre(" + n + ")",
        expect: { returns: String(n * n) },
      })),
    },
    {
      ...base,
      id: "next",
      title: ["The next integer", "L’entier suivant"],
      prompt: [
        "Write Suivant(n) to return the integer immediately after n.",
        "Écris Suivant(n) pour retourner l’entier qui suit n.",
      ],
      explanation: ["Add one to n.", "Ajoute un à n."],
      mode: "routine",
      routine: "Suivant",
      solution: next,
      methods: [],
      cases: inputs.map((n) => ({
        input: "Suivant(" + n + ")",
        expect: { returns: String(n + 1) },
      })),
    },
    {
      ...base,
      id: "difference",
      title: ["A gap between squares", "Un écart entre deux carrés"],
      prompt: [
        "Read an integer n. Print the square of the next integer minus the square of n. Use both Carre and Suivant. For 4 the gap is 25 − 16 = 9.",
        "Lis un entier n. Affiche le carré de l’entier suivant moins celui de n. Utilise Carre et Suivant. Pour 4, l’écart vaut 25 − 16 = 9.",
      ],
      explanation: [
        "Call Suivant before squaring, then subtract Carre(n).",
        "Appelle Suivant avant de calculer le carré, puis soustrais Carre(n).",
      ],
      mode: "program",
      solution: [
        square,
        next,
        "Algorithme Ecart\nVar\n    n: Entier\nDébut\n    Lire(n)\n    Écrire(Carre(Suivant(n)) - Carre(n))\nFin",
      ].join("\n"),
      methods: [],
      cases: inputs.map((n) => ({
        input: String(n),
        expect: { output: String(2 * n + 1) },
      })),
    },
  ];
  return {
    kind: "algo-collection",
    version: 1,
    name,
    questions: definitions.map((definition, i) => ({
      definition,
      needs: i === 2 ? [0, 1] : [],
    })),
  };
}
