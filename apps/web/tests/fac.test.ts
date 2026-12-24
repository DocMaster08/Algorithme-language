import { assess } from "./grade-support.js";
import { expect, it } from "vitest";
import { compile, run } from "../../../packages/algo-core/src/index.js";
import { lessonRequest } from "../src/features/learn/basics/course-examples.js";
import { facPrograms } from "../src/features/learn/basics/fac/programs.js";
import {
  normalizeOutput,
  projectCases,
  type ProjectId,
} from "../src/features/learn/basics/projects.js";

async function execute(source: string, input: string) {
  const program = compile(source, "university");
  if (!program.ok)
    throw Error(
      program.diagnostic.message + JSON.stringify(program.diagnostic.span),
    );
  const data = input.split("\n"),
    output: string[] = [];
  const result = await run(program.value.program, {
    readLine: async () => data.shift(),
    writeLine: (line) => output.push(line),
  });
  if (!result.ok)
    throw Error(
      result.diagnostic.message + JSON.stringify(result.diagnostic.span),
    );
  return normalizeOutput(output.join("\n"));
}

const demos: Record<keyof typeof facPrograms, [string, string]> = {
  facDeclare: ["5", "10"],
  facPerfect: ["28", "28\nVrai"],
  facSwap: ["3\n8", "8\n3"],
  facText: ["TURBO PASCAL\nPASCAL", "7\nPASCAL"],
  facEdit: ["12", "A12B"],
  facComplex: ["2\n3\n4\n1", "5\n14"],
  facHanoi: ["3", "A → B\nA → C\nB → C\nA → B\nC → A\nC → B\nA → B"],
  facHead: ["3\n4\n8\n5", "5\n8\n4"],
  facLifo: ["3\n4\n8\n5", "5\n8\n4"],
};
it.each(Object.keys(demos) as (keyof typeof demos)[])(
  "executes the inline Faculté example %s",
  async (id) => {
    const [input, expected] = demos[id];
    const request = lessonRequest(id, input);
    expect(request.declarations).toBeUndefined();
    expect(await execute(request.source, request.input)).toBe(expected);
  },
);

const solutions = {
  facMarks: `Algorithme Classe
Const Nmax = 20
Types Notes = Tableau[1..Nmax] de Entier
Var
  T : Notes
  n,i,s,c : Entier
Début
  Lire(n)
  s ← 0
  Pour i De 1 à n Faire
    Lire(T[i])
    s ← s + T[i]
  FinPour
  c ← 0
  Pour i De 1 à n Faire
    Si T[i] * n > s Alors
      c ← c+1
    FinSi
  FinPour
  Écrire(c)
Fin`,
  facPpcm: `Algorithme Multiple
Var x,y : Entier
Fonction PGCD(a,b : Entier) : Entier
Var r : Entier
Début
  TantQue b # 0 Faire
    r ← a MOD b
    a ← b
    b ← r
  FinTQ
  PGCD ← a
Fin
Fonction PPCM(a,b : Entier) : Entier
Var m : Entier
Début
  m ← Max(a,b)
  PPCM ← m
  TantQue PPCM MOD Min(a,b) # 0 Faire
    PPCM ← PPCM + m
  FinTQ
Fin
Début
  Lire(x,y)
  Écrire(PGCD(x,y))
  Écrire(PPCM(x,y))
Fin`,
  facMirror: `Algorithme Miroir
Var
  ch : Chaine
  i,n,ok : Entier
Début
  Lire(ch)
  ok ← 1
  n ← Long(ch)
  Pour i De 1 à n DIV 2 Faire
    Si ch[i] # ch[n+1-i] Alors
      ok ← 0
    FinSi
  FinPour
  Écrire(ok)
Fin`,
  facPay: `Algorithme Salaires
Const nmax = 50
Types
  Employe = Struct
    nom : Chaine[20]
    sal : Entier
  FinStruct
  Tab = Tableau[1..nmax] de Employe
Var
  T : Tab
  n,i : Entier
Fonction Compter(A : Tab, m : Entier) : Entier
Var j : Entier
Début
  Compter ← 0
  Pour j De 1 à m Faire
    Si (A[j].sal >= 500) ET (A[j].sal < 700) Alors
      Compter ← Compter + 1
    FinSi
  FinPour
Fin
Début
  Lire(n)
  Pour i De 1 à n Faire
    Lire(T[i].nom)
    Lire(T[i].sal)
  FinPour
  Écrire(Compter(T,n))
Fin`,
  facFib: `Algorithme Fibonacci
Var n : Entier
Fonction F(k : Entier) : Entier
Début
  Si k <= 1 Alors
    F ← 1
  Sinon
    F ← F(k-1) + F(k-2)
  FinSi
Fin
Début
  Lire(n)
  Écrire(F(n))
Fin`,
  facLength: `Algorithme Taille
Types
  Cellule = Structure
    Elem : Entier
    Suiv : ^Cellule
  Fin Structure
  Liste = ^Cellule
Var
  Tete,p : Liste
  n,i : Entier
Fonction Longueur(L : Liste) : Entier
Début
  Si L = Nil Alors
    Longueur ← 0
  Sinon
    Longueur ← 1 + Longueur(L^.Suiv)
  FinSi
Fin
Procédure Retirer(Var L : Liste)
Var q : Liste
Début
  q ← L
  L ← q^.Suiv
  Libérer(q)
Fin
Début
  Lire(n)
  Tete ← Nil
  Pour i De 1 à n Faire
    Allouer(p)
    Lire(p^.Elem)
    p^.Suiv ← Tete
    Tete ← p
  FinPour
  Si Tete # Nil Alors
    Retirer(Tete)
  FinSi
  Écrire(Longueur(Tete))
  TantQue Tete # Nil Faire
    Retirer(Tete)
  FinTQ
Fin`,
  facPrint: `Algorithme Imprimante
Types
  Cellule = Structure
    Elem : Entier
    Suiv : ^Cellule
  Fin Structure
  Liste = ^Cellule
  File = Structure
    Tete,Queue : Liste
  FinStructure
Var
  f : File
  p : Liste
  n,i,x : Entier
Début
  f.Tete ← Nil
  f.Queue ← Nil
  Lire(n)
  Pour i De 1 à n Faire
    Lire(x)
    Si x > 0 Alors
      Allouer(p)
      p^.Elem ← x
      p^.Suiv ← Nil
      Si f.Tete = Nil Alors
        f.Tete ← p
      Sinon
        f.Queue^.Suiv ← p
      FinSi
      f.Queue ← p
    Sinon
      Si f.Tete = Nil Alors
        Écrire(-1)
      Sinon
        p ← f.Tete
        Écrire(p^.Elem)
        f.Tete ← p^.Suiv
        Si f.Tete = Nil Alors
          f.Queue ← Nil
        FinSi
        Libérer(p)
      FinSi
    FinSi
  FinPour
  TantQue f.Tete # Nil Faire
    p ← f.Tete
    f.Tete ← p^.Suiv
    Libérer(p)
  FinTQ
  f.Queue ← Nil
Fin`,
} satisfies Record<Extract<ProjectId, `fac${string}`>, string>;
it.each(Object.keys(solutions) as (keyof typeof solutions)[])(
  "solves %s with inline declarations",
  async (id) => {
    expect(
      await assess(
        "project",
        id,
        solutions[id],
        projectCases[id],
        "university",
      ),
    ).toEqual([]);
    for (const [input, output] of projectCases[id])
      expect(await execute(solutions[id], input)).toBe(output);
  },
);

it("rejects a spooler that prints correctly but leaks pending jobs", async () => {
  const leaked = solutions.facPrint.split("  TantQue f.Tete")[0] + "Fin";
  expect(
    await assess(
      "project",
      "facPrint",
      leaked,
      projectCases.facPrint,
      "university",
    ),
  ).toEqual(["Release every queue cell, including pending jobs"]);
});
