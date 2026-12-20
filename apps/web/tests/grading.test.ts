import { it, expect } from "vitest";
import { catalog } from "../src/features/challenges/catalog.js";
import {
  activeWork,
  restore,
  state,
} from "../src/features/challenges/progress.js";
import { projectCases } from "../src/features/learn/basics/projects.js";
import { criteria } from "../src/grading/rubrics.js";
import { routinePlan, wrapRoutines } from "../src/grading/routines.js";
import { assess } from "./grade-support.js";

const challenge = (id: string) => catalog.find((p) => p.id === id)!;
const iterative = `Algorithme Serie
Var n,i,a,b,c,junk : Entier
Fonction F(k:Entier):Entier
Début
  Si k<=1 Alors
    Retourner 1
  FinSi
  Retourner F(k-1)+F(k-2)
Fin
Début
  Lire(n)
  // F(n) should not get credit for a comment
  a ← 1
  b ← 1
  Pour i De 2 à n Faire
    c ← a+b
    a ← b
    b ← c
  FinPour
  Écrire(b)
Fin`;
it.each(["", "Si Faux Alors\n junk ← F(n)\nFinSi", "junk ← F(n)"])(
  "rejects correct Fibonacci outputs with unused recursion %s",
  async (extra) => {
    const source = iterative.replace("  a ← 1", extra + "\n  a ← 1");
    expect(
      await assess(
        "project",
        "facFib",
        source,
        projectCases.facFib,
        "university",
      ),
    ).toHaveLength(1);
  },
);

it("rejects a record that is only declared", async () => {
  const source = `Algorithme Notes
Type
  Note = Enregistrement
    coeff,score : Entier
    nom : Chaîne
  Fin Note
Var
  v : Note
  x,y : Entier
  nom : Chaîne
Début
  Lire(nom)
  Lire(x,y)
  Écrire(nom)
  Écrire(x*y)
Fin`;
  expect(
    await assess(
      "project",
      "weightedMark",
      source,
      projectCases.weightedMark,
      "school",
    ),
  ).toEqual(["Use the fields of a record"]);
});

it("requires the file to contribute to the computed answer", async () => {
  const source = `Algorithme Notes
Var
  f: Fichier de Entier
  i,x,n,junk: entier
Début
  n ← 0
  Ouvrir("notes.dat",f,"wb")
  Pour i de 0 à 3 Faire
    Lire(x)
    Écrire(f,x)
    Si x>=15 Alors
      n ← n+1
    FinSi
  FinPour
  Fermer(f)
  Ouvrir("notes.dat",f,"rb")
  Pour i de 0 à 3 Faire
    Lire(f,junk)
  FinPour
  Fermer(f)
  Écrire(n)
Fin`;
  expect(
    await assess("project", "honours", source, projectCases.honours, "school"),
  ).toContain("Read all four marks back from the binary file");
});

it("distinguishes insertion sort from bubble or selection", async () => {
  const source = `Algorithme Tri
Var
 a : Tableau[0..4] de Entier
 i,j,x : Entier
Début
 Pour i De 0 à 4 Faire
   Lire(x)
   j ← i
   TantQue j>0 Et a[j-1]>x Faire
     a[j] ← a[j-1]
     j ← j-1
   Fin Tant que
   a[j] ← x
 FinPour
 Pour i De 0 à 4 Faire
   Écrire(a[i])
 FinPour
Fin`;
  expect(
    await assess(
      "project",
      "orderFive",
      source,
      projectCases.orderFive,
      "school",
    ),
  ).toHaveLength(1);
});
it("accepts selection sort with arbitrary variable names", async () => {
  const source = `Algorithme Choix
Var
 a : Tableau[0..4] de Entier
 i,j,k,tmp : Entier
Début
 Pour i De 0 à 4 Faire
   Lire(a[i])
 FinPour
 Pour i De 0 à 3 Faire
   k ← i
   Pour j De i+1 à 4 Faire
     Si a[k]>a[j] Alors
       k ← j
     FinSi
   FinPour
   tmp ← a[i]
   a[i] ← a[k]
   a[k] ← tmp
 FinPour
 Pour i De 0 à 4 Faire
   Écrire(a[i])
 FinPour
Fin`;
  expect(
    await assess(
      "project",
      "orderFive",
      source,
      projectCases.orderFive,
      "school",
    ),
  ).toEqual([]);
});
it("rejects linear scans with a decoy midpoint even for a correct Var result", async () => {
  const p = challenge("halves");
  const { driver } = routinePlan(p)!;
  const source = `Procédure Chercher(a:Tab, n:Entier, x:Réel, Var res:Entier)
Var i,mid : Entier
Début
  mid ← (n+1) DIV 2
  res ← 0
  Pour i De 1 à n Faire
    Si a[i]=x Et res=0 Alors
      res ← i
    FinSi
  FinPour
Fin`;
  const result = wrapRoutines(source, driver, "university");
  if ("diagnostic" in result) throw Error(result.diagnostic.message);
  expect(
    await assess("challenge", p.id, result.source, p.cases, "university"),
  ).toContain("Halve the interval and probe the middle of the array");
});
it("rejects direct string indexing instead of a stack", async () => {
  const p = challenge("stackWord");
  const source = `Algorithme Test
Var
 s : Chaine
 i : Entier
 ok : Booléen
 pile : Tableau[1..100] de Caractère
Début
 Lire(s)
 ok ← Vrai
 Pour i De 1 à Long(s) Faire
   Si s[i] # s[Long(s)-i+1] Alors
     ok ← Faux
   FinSi
 FinPour
 Écrire(ok)
Fin`;
  expect(
    await assess("challenge", p.id, source, p.cases, "university"),
  ).toHaveLength(1);
});
it("checks reference mode, types, name and kind but permits parameter renaming", () => {
  const { driver, solution } = routinePlan(challenge("positions"))!;
  for (const wrong of [
    solution.replace("Var g,d", "g,d"),
    solution.replace("Réel", "Entier"),
    solution.replace("Bornes", "Other"),
    challenge("positions").solution,
  ]) {
    expect(wrapRoutines(wrong, driver, "university")).toHaveProperty(
      "diagnostic",
    );
  }
  const renamed = solution.replaceAll(/\bv\b/g, "valeurCible");
  expect(wrapRoutines(renamed, driver, "university")).toHaveProperty("source");
});
it("keeps earlier full drafts and standalone drafts independent", () => {
  const progress = restore(
    { draft: { source: "Algorithme Old", input: "2" }, completed: true },
    "5",
  );
  expect(activeWork(progress, "starter", "5").draft.source).toBe(
    "Algorithme Old",
  );
  progress.mode = "routine";
  const work = activeWork(progress, "starter", "5");
  expect(work.draft.input).toBe("5");
  work.draft.source = "changed";
  const next = restore(JSON.parse(JSON.stringify(progress)), "5");
  expect(next.completed).toBe(true);
  expect(next.draft.source).toBe("Algorithme Old");
  expect(next.routine?.draft.source).toBe("changed");
});
it("keeps project and challenge rubrics separate even for the same id", () => {
  expect(criteria("project", "ticket")).not.toEqual(
    criteria("challenge", "ticket"),
  );
});

it("rejects an array-only FIFO on the linked printer queue project", async () => {
  const source = `Algorithme Queue
Var
 t : Tableau[1..20] de Entier
 i,n,x,g,d : Entier
Début
 Lire(n)
 g ← 1
 d ← 0
 Pour i De 1 à n Faire
   Lire(x)
   Si x>0 Alors
     d ← d+1
     t[d] ← x
   Sinon Si g<=d Alors
     Écrire(t[g])
     g ← g+1
   Sinon
     Écrire(-1)
   FinSi
 FinPour
Fin`;
  expect(
    await assess(
      "project",
      "facPrint",
      source,
      projectCases.facPrint,
      "university",
    ),
  ).toContain("Allocate, link and traverse nodes");
});
it("keeps an untouched routine skeleton out of the in-progress count", () => {
  const entry = restore(null, "3");
  activeWork(entry, "starter", "3");
  expect(state(entry)).toBe("new");
});
