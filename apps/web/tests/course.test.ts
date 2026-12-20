import { assess } from "./grade-support.js";
import {
  priceRequest,
  priceCases,
  weekType,
  sum,
} from "../src/features/learn/basics/price-program.js";
import {
  divisorTrace,
  loopRequest,
  validateDemo,
} from "../src/features/learn/basics/loops.js";
import {
  projectCases,
  normalizeOutput,
  type ProjectId,
} from "../src/features/learn/basics/projects.js";
import {
  decisionRequest,
  expected,
  inputs,
  type Challenge,
} from "../src/features/learn/basics/decision-program.js";
import { journal } from "../src/features/learn/journal.js";
import { scoreRequest, rollRequest } from "../src/features/learn/basics/lab.js";
import { expect, it } from "vitest";
import {
  compile,
  run,
  assembleDeclarations,
  splitDeclarations,
  type Edition,
} from "../../../packages/algo-core/src/index.js";
import { problems } from "../src/features/learn/course.js";
import { examples } from "../src/features/learn/library.js";

const repairs: Record<string, [string, string]> = {
  digits: ["n div 10", "n mod 10"],
  gcd: ["r <- 0", "r <- x mod y"],
  "digit-sum": [
    "// ...",
    `tant que n > 0 faire
        r <- r + n mod 10
        n <- n div 10
    fin tant que`,
  ],
  reverse: ["mot[i]", "mot[n-i+1]"],
  palindrome: ["<> mot[i]", "<> mot[n-i+1]"],
  filter: [
    "// ...",
    `resultat <- resultat + mot[1]
    pour i de 2 a n faire
        si mot[i] <> mot[i-1] alors
            resultat <- resultat + mot[i]
        fin si
    fin pour`,
  ],
  maximum: ["x <- 0", "x <- t[1]"],
  window: ["t[i-1]", "t[i-2]"],
  pair: [
    "// ...",
    `x <- t[1] + t[2]
    pour i de 2 a 3 faire
        si t[i] + t[i+1] > x alors
            x <- t[i] + t[i+1]
        fin si
    fin pour`,
  ],
  scan: ["t[i] = x", "t[i] = x et j = 0"],
  boundary: [
    "// ...",
    `j <- 5
    pour i de 1 a 4 faire
        si t[i] >= x et j = 5 alors
            j <- i
        fin si
    fin pour`,
  ],
  swap: ["y <- x", "y <- r"],
  bubble: ["j de 1 a 2", "j de 1 a 3"],
  sort: [
    "// ...",
    `pour i de 1 a 3 faire
        pour j de 1 a 3 faire
            si t[j] > t[j+1] alors
                tmp <- t[j]
                t[j] <- t[j+1]
                t[j+1] <- tmp
            fin si
        fin pour
    fin pour`,
  ],
  stock: ["p.prix +", "p.prix *"],
  copy: ["a.stock <-", "b.stock <-"],
  basket: [
    "// ...",
    `si a.prix * a.stock >= b.prix * b.stock alors
        ecrire("A")
    sinon
        ecrire("B")
    fin si`,
  ],
  walk: ["p <- nil", "p <- p^.suivant"],
  prepend: ["p^.suivant <- nil", "p^.suivant <- tete"],
  "sum-list": [
    "// ...",
    `tant que p <> nil faire
        total <- total + p^.valeur
        p <- p^.suivant
    fin tant que`,
  ],
};
async function execute(
  source: string,
  input: string,
  edition: Edition = "university",
) {
  const result = compile(source, edition);
  if (!result.ok) throw Error(result.diagnostic.message);
  const lines = input.split("\n");
  const output: string[] = [];
  const ran = await run(result.value.program, {
    readLine: async () => lines.shift(),
    writeLine: (line) => output.push(line),
  });
  if (!ran.ok) throw Error(ran.diagnostic.message);
  return output.join("\n");
}
it.each(problems.filter((p) => p.id !== "find9"))(
  "accepts a working solution to $id on every case",
  async (item) => {
    const repair = repairs[item.id]!;
    const solution = item.source.replace(...repair);
    expect(solution).not.toBe(item.source);
    for (const [input, expected] of item.cases)
      expect(await execute(solution, input)).toBe(expected);
  },
);
it.each(examples)("runs guide example $title.0", async (example) => {
  expect(await execute(example.source, example.input ?? "")).not.toBe("");
});
it.each(examples)(
  "runs the Lycée guide example $title.0 with declaration tables",
  async (example) => {
    const split = splitDeclarations(example.schoolSource ?? example.source);
    const assembled = assembleDeclarations(split.source, split.rows);
    expect(assembled.issue).toBeUndefined();
    expect(
      await execute(assembled.source, example.input ?? "", "school"),
    ).not.toBe("");
  },
);

it("runs the assembled score program and the die in Lycée mode", async () => {
  for (const input of ["-4", "0", "20"]) {
    const request = scoreRequest(input);
    const assembled = assembleDeclarations(
      request.source,
      request.declarations!,
    );
    expect(assembled.issue).toBeUndefined();
    expect(await execute(assembled.source, input, "school")).toBe(
      String(Number(input) + 1),
    );
  }
  expect(await execute(rollRequest.source, "", "school")).toMatch(/^[1-6]$/);
});

it("matches the results shown in the data type and function activities", async () => {
  const program = `Algorithme Verification
var
    n: entier
    ch: chaine
Début
    Écrire(17 DIV 5, 17 MOD 5, 17 / 5)
    n ← 24
    Écrire("Score", n, n + 1)
    Écrire(Arrondi(3.8), RacineCarré(16), Ent(3.8), Ent(-3.8))
    Écrire(Ord("B"), Chr(67))
    ch ← "banane"
    Écrire(Long(ch), Pos("an", ch), Sous_chaine(ch, 2, 5))
    Effacer(ch, 2, 5)
    Écrire(ch, Majus("3si"), ConvCh(24), Valeur("24") + 1)
Fin`;
  expect(await execute(program, "", "school")).toBe(
    [
      "3, 2, 3.4",
      "Score, 24, 25",
      "4, 4, 3, -3",
      "66, C",
      "6, 1, nan",
      "bae, 3SI, 24, 25",
    ].join("\n"),
  );
});

async function classify(id: Challenge, conditions: string[], n: number) {
  const request = decisionRequest(id, conditions, n);
  const assembled = assembleDeclarations(request.source, request.declarations!);
  expect(assembled.issue).toBeUndefined();
  return (await execute(assembled.source, request.input, "school"))
    .split("\n")
    .at(-1);
}
it.each(["en", "fr"] as const)(
  "runs the two conditional activities in %s with the course TDO",
  async (language) => {
    const original = journal.language;
    try {
      journal.language = language;
      for (const id of ["parityCode", "signCode"] as const) {
        const conditions =
          id === "parityCode" ? ["n MOD 2 = 0"] : ["n < 0", "n > 0"];
        for (const n of inputs(id)) {
          expect(await classify(id, conditions, n)).toBe(
            n + ", " + expected(id, n),
          );
        }
      }
    } finally {
      journal.language = original;
    }
  },
);
it("exposes incorrect answers for division and inclusive sign checks", async () => {
  expect(await classify("parityCode", ["n DIV 2 = 0"], 8)).toBe("8, Odd");
  expect(await classify("signCode", ["n < 0", "n >= 0"], 0)).toBe(
    "0, Positive",
  );
  expect(await classify("signCode", ["n < 0", "n > 0"], 0)).toBe("0, Zero");
});

it("traces the divisor sum on paper for 5 and 6", () => {
  expect(divisorTrace(5).map((row) => row.sd)).toEqual([1, 1, 1, 1]);
  expect(divisorTrace(6).map((row) => row.sd)).toEqual([1, 3, 6, 6, 6]);
  expect(validateDemo("stopTest", "-1\n0")).toBeTruthy();
  expect(validateDemo("stopTest", "-1\n0\n2")).toBeUndefined();
});
it.each([
  ["perfect", "5", "5, not perfect"],
  ["perfect", "6", "6, perfect"],
  ["perfect", "28", "28, perfect"],
  ["stopTest", "-2\n0\n9\n10", "9"],
  ["stopTest", "2", "2"],
  ["clean", "a  b c", "abc"],
  ["clean", "abc", "abc"],
] as const)("runs the %s course demo with %s", async (id, input, answer) => {
  const request = loopRequest(id, input);
  const assembled = assembleDeclarations(request.source, request.declarations!);
  expect(assembled.issue).toBeUndefined();
  expect(await execute(assembled.source, input, "school")).toBe(answer);
});

const bacSolutions = {
  diagonalSums: `Algorithme Diagonales
var
  M: Tableau de 3 lignes et 3 colonnes d’entiers
  i,j,a,b: entier
Début
  a ← 0
  b ← 0
  Pour i de 0 à 2 Faire
    Pour j de 0 à 2 Faire
      Lire(M[i,j])
    Fin Pour
    a ← a + M[i,i]
    b ← b + M[i,2-i]
  Fin Pour
  Écrire(a)
  Écrire(b)
Fin`,
  honours: `Algorithme Mentions
var
  f: fichier de entier
  i,x,n: entier
Début
  Ouvrir("notes.dat",f,"wb")
  Pour i de 0 à 3 Faire
    Lire(x)
    Écrire(f,x)
  Fin Pour
  Fermer(f)
  Ouvrir("notes.dat",f,"rb")
  n ← 0
  Tant que Non Fin_fichier(f) Faire
    Lire(f,x)
    Si x >= 15 Alors
      n ← n+1
    Fin Si
  Fin Tant que
  Fermer(f)
  Écrire(n)
Fin`,
  insertMark: `Algorithme Insertion
var
 T: Tableau de 5 entiers
 i,j,v: entier
Début
 Pour i de 0 à 3 Faire
   Lire(T[i])
 Fin Pour
 Lire(v)
 j ← 4
 Tant que j > 0 et T[j-1] > v Faire
   T[j] ← T[j-1]
   j ← j-1
 Fin Tant que
 T[j] ← v
 Pour i de 0 à 4 Faire
   Écrire(T[i])
 Fin Pour
Fin`,
  recursiveSum: `Fonction Som(n: entier): entier
Début
 Si n < 10 Alors
   Retourner n
 Sinon
   Retourner n mod 10 + Som(n div 10)
 Fin Si
Fin
Algorithme Chiffres
var
 v: entier
Début
 Lire(v)
 Écrire(Som(v))
Fin`,
  fiboTerm: `Algorithme Suite
var
 a,b,c,i,n: entier
Début
 Lire(n)
 a ← 1
 b ← 1
 Pour i de 3 à n Faire
   c ← a+b
   a ← b
   b ← c
 Fin Pour
 Écrire(b)
Fin`,
  toBinary: `Algorithme Binaire
var
 n: entier
 s: chaîne
Début
 Lire(n)
 s ← ""
 Répéter
   s ← ConvCh(n mod 2) + s
   n ← n div 2
 Jusqu’à n = 0
 Écrire(s)
Fin`,
  areaEstimate: `Algorithme Aire
var
 i,n: entier
 x,y,s,h: réel
Début
 Lire(n)
 h ← 2/n
 s ← 0
 Pour i de 0 à n-1 Faire
   x ← h*i
   y ← h*(i+1)
   s ← s + h*(1/(1+x*x)+1/(1+y*y))/2
 Fin Pour
 Écrire(Arrondi(s*1000))
Fin`,
};
it.each(Object.keys(bacSolutions) as (keyof typeof bacSolutions)[])(
  "solves the Bac project %s with a blank Lycée editor and declaration tables",
  async (id) => {
    const split = splitDeclarations(bacSolutions[id]);
    const assembled = assembleDeclarations(split.source, split.rows);
    expect(assembled.issue).toBeUndefined();
    expect(
      await assess("project", id, assembled.source, projectCases[id], "school"),
    ).toEqual([]);
    for (const [input, answer] of projectCases[id])
      expect(
        normalizeOutput(await execute(assembled.source, input, "school")),
      ).toBe(answer);
  },
);

type ThirdProject = Exclude<
  ProjectId,
  keyof typeof bacSolutions | `fac${string}`
>;
const solutions: Record<ThirdProject, [string, string]> = {
  reduceFraction: [
    "a,b,x,y,r",
    `Lire(a,b)
  x ← a
  y ← b
  Tant que y <> 0 Faire
    r ← x mod y
    x ← y
    y ← r
  Fin Tant que
  Écrire(a div x)
  Écrire(b div x)`,
  ],
  weightedMark: [
    "resultat",
    `Lire(resultat.matiere)
  Lire(resultat.valeur,resultat.coefficient)
  Écrire(resultat.matiere)
  Écrire(resultat.valeur * resultat.coefficient)`,
  ],
  lastEntry: [
    "v,n",
    `Ouvrir("valeurs.FCH", f, "wb")
  Lire(v)
  Tant que v >= 0 Faire
    Écrire(f, v)
    Lire(v)
  Fin Tant que
  Fermer(f)
  Ouvrir("valeurs.FCH", f, "rb")
  n ← Taille_fichier(f)
  Écrire(n)
  Si n > 0 Alors
    Pointer(f, n - 1)
    Lire(f,v)
    Écrire(v)
  Sinon
    Écrire(-1)
  Fin Si
  Fermer(f)`,
  ],
  factorialSum: [
    "a,b",
    `Lire(a)
  Lire(b)
  Écrire(Fact(a) + Fact(b))`,
  ],
  orderFive: [
    "i,j,temp",
    `Pour i de 0 à 4 Faire
    Lire(T[i])
  Fin Pour
  Pour j de 0 à 3 Faire
    Pour i de 0 à 3 Faire
      Si T[i] > T[i+1] Alors
        temp ← T[i]
        T[i] ← T[i+1]
        T[i+1] ← temp
      Fin Si
    Fin Pour
  Fin Pour
  Pour i de 0 à 4 Faire
    Écrire(T[i])
  Fin Pour`,
  ],
  firstMatch: [
    "i,x,posi",
    `Pour i de 0 à 4 Faire
    Lire(T[i])
  Fin Pour
  Lire(x)
  posi ← -1
  Pour i de 0 à 4 Faire
    Si T[i] = x et posi = -1 Alors
      posi ← i
    Fin Si
  Fin Pour
  Écrire(posi)`,
  ],
  reverseWeek: [
    "i",
    `Pour i de 0 à 6 Faire
    Lire(T[i])
  Fin Pour
  Pour i de 6 à 0 Pas -1 Faire
    Écrire(T[i])
  Fin Pour`,
  ],
  duration: [
    "m",
    `Lire(m)
 Écrire(m div 60)
 Écrire(m mod 60)`,
  ],
  ticket: [
    "a",
    `Lire(a)
 Si a < 12 Alors
   Écrire(4)
 Sinon Si a < 60 Alors
   Écrire(8)
 Sinon
   Écrire(5)
 Fin Si`,
  ],
  tally: [
    "n,i,x,s",
    `Lire(n)
 s ← 0
 Pour i de 1 à n Faire
   Lire(x)
   Si x > 0 Alors
     s ← s + 1
   Fin Si
 Fin Pour
 Écrire(s)`,
  ],
};
it.each(Object.keys(solutions) as ThirdProject[])(
  "can solve project %s with a fresh Lycée program",
  async (id) => {
    const [name, body] = solutions[id];
    const prefix =
      id === "factorialSum"
        ? `Fonction Fact(n: entier): entier
var
  i,f: entier
Début
  f ← 1
  Pour i de 1 à n Faire
    f ← f * i
  Fin Pour
  Retourner f
Fin
`
        : "";
    const array =
      id === "reverseWeek"
        ? weekType
        : id === "orderFive" || id === "firstMatch"
          ? "Tableau de 5 entiers"
          : "";
    const declarations =
      id === "weightedMark"
        ? `type
  Note = Enregistrement
    matiere: chaîne
    valeur, coefficient: entier
  Fin Note
var
  resultat: Note`
        : id === "lastEntry"
          ? `var
  f: fichier de entier
  v,n: entier`
          : `var
  ${name}: entier`;
    const split = splitDeclarations(`${prefix}Algorithme Projet
${declarations}${array ? "\n  T: " + array : ""}
Début
 ${body}
Fin`);
    const program = assembleDeclarations(split.source, split.rows);
    expect(program.issue).toBeUndefined();
    expect(
      await assess("project", id, program.source, projectCases[id], "school"),
    ).toEqual([]);
    for (const [input, answer] of projectCases[id]) {
      expect(
        normalizeOutput(await execute(program.source, input, "school")),
      ).toBe(answer);
    }
    expect(
      projectCases[id].some(
        ([, expected]) => expected !== projectCases[id][0]![1],
      ),
    ).toBe(true);
  },
);

it.each([
  ["weekProgram", "T[i]", 81965],
  ["matrixProgram", "T[i,j]", 1190],
] as const)(
  "runs the %s price activity in Lycée mode",
  async (id, cell, total) => {
    const cases = priceCases(id);
    expect(sum(cases[0]!)).toBe(total);
    for (const values of cases) {
      const request = priceRequest(id, [cell, "s + " + cell], values);
      const assembled = assembleDeclarations(
        request.source,
        request.declarations!,
      );
      expect(assembled.issue).toBeUndefined();
      expect(await execute(assembled.source, request.input, "school")).toBe(
        String(sum(values)),
      );
    }
  },
);
