import {
  exerciseRequest,
  exercise,
  startStudy,
} from "../src/features/learn/basics/reader/exercise.js";
import { expect, it } from "vitest";
import {
  assembleDeclarations,
  splitDeclarations,
  compile,
  run,
} from "@algo/core";
import { assess } from "./grade-support.js";
import { fresh, loadProgress } from "../src/features/learn/basics/progress.js";
import { chapterFor } from "../src/features/learn/basics/course.js";
import { stepRoute } from "../src/features/learn/basics/route.js";
import { projectCases } from "../src/features/learn/basics/projects.js";
import {
  followUp,
  solutions,
} from "../src/features/learn/basics/reader/followups.js";
import { advanceStudy } from "../src/features/learn/basics/reader/view.js";
import {
  pages,
  isPage,
} from "../src/features/learn/basics/reader/curriculum.js";
import {
  checkAnswer,
  snippet,
} from "../src/features/learn/basics/reader/check.js";

it.each([
  "loopReview",
  "arrayReview",
  "sortReview",
  "searchReview",
  "arithmeticReview",
  "recordReview",
  "fileReview",
  "revisionReview",
  "bacFileReview",
  "bacSortReview",
  "recursionReview",
  "sequenceReview",
  "numberReview",
  "approximationReview",
  "facBasicsReview",
  "facModulesReview",
  "facStringsReview",
  "facRecordsReview",
  "facCallsReview",
  "facListsReview",
  "facBuffersReview",
  "moduleReview",
] as const)(
  "keeps %s independent and tests both variants in the correct edition",
  async (id) => {
    const p = loadProgress(chapterFor(id).track);
    p.attempts[id] = fresh();
    const chapter = chapterFor(id);
    expect(chapter.steps.length).toBeGreaterThanOrEqual(7);
    const covered = new Set(pages[id].concepts.map((c) => c.reviewLesson));
    expect(covered).toEqual(
      new Set(chapter.steps.filter((k) => k !== id && isPage(k))),
    );
    expect(pages[id].concepts).toHaveLength(10);
    expect(stepRoute(id)).toBe(
      chapter.track !== "course"
        ? "#" + chapter.track + "/" + id
        : "#" +
            [
              "loops",
              "arrays",
              "modules",
              "sorting",
              "search",
              "arithmetic",
              "records",
              "files",
            ][chapter.number - 3] +
            "/" +
            id,
    );
    for (let i = 0; i < 9; i++) advanceStudy(p, id, true);
    expect(Object.keys(p.attempts)).toEqual([id]);
    advanceStudy(p, id, true);
    expect(Object.keys(p.attempts).sort()).toEqual(
      chapter.steps.filter(isPage).sort(),
    );
    for (const key of chapter.steps.filter(isPage)) {
      for (const concept of pages[key].concepts) {
        if (key === id) expect(chapter.steps).toContain(concept.reviewLesson);
        for (const q of concept.questions) {
          if (!q.practice) continue;
          const req = exerciseRequest(q, snippet(q, q.answer[0]!).source, "");
          const university = chapter.track === "fac";
          expect("declarations" in req).toBe(!university);
          let source = req.source;
          if (req.declarations) {
            const assembled = assembleDeclarations(source, req.declarations);
            expect(assembled.issue).toBeUndefined();
            source = assembled.source;
          } else {
            expect(exercise(concept, startStudy())).toContain(
              "Algorithme · V2",
            );
            expect(q.sample).toContain("Var");
          }
          const compiled = compile(
            source,
            university ? "university" : "school",
          );
          if (!compiled.ok) throw Error(compiled.diagnostic.message);
          for (const [input, expected] of q.practice.tests) {
            const lines = input.split("\n"),
              out: string[] = [];
            const result = await run(compiled.value.program, {
              readLine: async () => lines.shift(),
              writeLine: (line) => out.push(line),
            });
            expect(result.ok).toBe(true);
            expect(out.join("\n")).toBe(expected);
          }
        }
      }
    }
  },
);
it.each(["tally", "reverseWeek", "factorialSum"] as const)(
  "grades the %s correction and independent retry",
  async (id) => {
    const extra = followUp(id)!;
    const base =
      id === "tally"
        ? solutions.tally.replace("Début", "Var n,i,s,x: entier\nDébut")
        : id === "reverseWeek"
          ? solutions.reverseWeek.replace(
              "Début",
              "Var T: Tableau[0..6] de Entier\ni: entier\nDébut",
            )
          : solutions.factorialSum
              .replace("Début", "Var i,f: entier\nDébut")
              .replace("Algorithme Somme", "Algorithme Somme\nVar a,b: entier");
    const retry = base
      .replace("x > 0", "x <= 0")
      .replace("Pas -1", "Pas -2")
      .replace(" + Fact(b)", " * Fact(b)");
    expect(
      await assess("project", id, base, projectCases[id], "school"),
    ).toEqual([]);
    expect(await assess("project", id, retry, extra.tests, "school")).toEqual(
      [],
    );
    expect(extra.help(false, false)).toContain("project-solution");
    expect(extra.help(true, false)).not.toContain("project-solution");
  },
);

it("rejects shortcuts even when a supplied frame already contains the requested construct", () => {
  const weekly = pages.weekTotal.concepts[1]!.questions[0];
  expect(checkAnswer(weekly, ["s ← 81965"])?.message[0]).toContain("Pour");
  const repeat = pages.positiveInput.concepts[1]!.questions[0];
  expect(checkAnswer(repeat, ["Lire(n)"])?.message[0]).toContain("Répéter");
  const teams = pages.teams.concepts[1]!.questions[0];
  expect(checkAnswer(teams, ["Retourner 10"])?.message[0]).toContain("Fact");
});

it("grades the orderFive worked solution and retry", async () => {
  const base = solutions.orderFive.replace(
    "Début",
    "var\nT: Tableau[0..4] de entier\ni,p,x: entier\nDébut",
  );
  const retry = base.replace("> T[i+1]", "< T[i+1]");
  expect(
    await assess(
      "project",
      "orderFive",
      base,
      projectCases.orderFive,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "orderFive",
      retry,
      followUp("orderFive")!.tests,
      "school",
    ),
  ).toEqual([]);
});

it("grades the firstMatch worked solution and retry", async () => {
  const base = solutions.firstMatch.replace(
    "Début",
    "var\nT: Tableau[0..4] de entier\ni,x,pos: entier\nDébut",
  );
  const retry = base.replace(" ET (pos = -1)", "");
  expect(
    await assess(
      "project",
      "firstMatch",
      base,
      projectCases.firstMatch,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "firstMatch",
      retry,
      followUp("firstMatch")!.tests,
      "school",
    ),
  ).toEqual([]);
});

it("grades the reduceFraction worked solution and retry", async () => {
  const base = solutions.reduceFraction.replace(
    "Début",
    "var\na,b,x,y,r: entier\nDébut",
  );
  const retry = base.replace(
    "Écrire(a DIV x)\n    Écrire(b DIV x)",
    "Écrire(b DIV x)\n    Écrire(a DIV x)",
  );
  expect(
    await assess(
      "project",
      "reduceFraction",
      base,
      projectCases.reduceFraction,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "reduceFraction",
      retry,
      followUp("reduceFraction")!.tests,
      "school",
    ),
  ).toEqual([]);
});

it("grades the weightedMark worked solution and retry", async () => {
  const base = solutions.weightedMark.replace(
    "Début",
    "type\nNote = Enregistrement\nmatiere: chaîne\nvaleur, coefficient: entier\nFin Note\nvar\nresultat: Note\nDébut",
  );
  const retry = base
    .replace("resultat: Note", "resultat, autre: Note")
    .replace(
      "Écrire(resultat.matiere)",
      "Lire(autre.matiere)\n    Lire(autre.valeur,autre.coefficient)",
    )
    .replace(
      "* resultat.coefficient)",
      "* resultat.coefficient + autre.valeur * autre.coefficient)",
    );
  expect(
    await assess(
      "project",
      "weightedMark",
      base,
      projectCases.weightedMark,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "weightedMark",
      retry,
      followUp("weightedMark")!.tests,
      "school",
    ),
  ).toEqual([]);
});

it("grades the lastEntry worked solution and retry", async () => {
  const base = solutions.lastEntry.replace(
    "Début",
    "var\nf: fichier de entier\nv,n: entier\nDébut",
  );
  const retry = base.replace("n > 0", "n >= 2").replace("n-1", "n-2");
  expect(
    await assess(
      "project",
      "lastEntry",
      base,
      projectCases.lastEntry,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "lastEntry",
      retry,
      followUp("lastEntry")!.tests,
      "school",
    ),
  ).toEqual([]);
});

it("grades the diagonalSums worked solution and retry", async () => {
  const base = solutions.diagonalSums.replace(
    "Début",
    "var\nM: Tableau[0..2,0..2] de entier\ni,j,p,s: entier\nDébut",
  );
  const retry = base.replace("Écrire(p)\n    Écrire(s)", "Écrire(p+s-M[1,1])");
  expect(
    await assess(
      "project",
      "diagonalSums",
      base,
      projectCases.diagonalSums,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "diagonalSums",
      retry,
      followUp("diagonalSums")!.tests,
      "school",
    ),
  ).toEqual([]);
  await expectDifferentTask(base, followUp("diagonalSums")!.tests);
});

it("grades the honours worked solution and retry", async () => {
  const base = solutions.honours.replace(
    "Début",
    "var\nf: fichier de entier\ni,x,nb: entier\nDébut",
  );
  const retry = base.replace("x >= 15", "(x >= 10) ET (x < 15)");
  expect(
    await assess("project", "honours", base, projectCases.honours, "school"),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "honours",
      retry,
      followUp("honours")!.tests,
      "school",
    ),
  ).toEqual([]);
  await expectDifferentTask(base, followUp("honours")!.tests);
});

it("grades the insertMark worked solution and retry", async () => {
  const base = solutions.insertMark.replace(
    "Début",
    "var\nT: Tableau[0..4] de entier\ni,j,v: entier\nDébut",
  );
  const retry = base
    .replace("0..4", "0..5")
    .replace("0 à 4", "0 à 5")
    .replace("0 à 3", "0 à 4")
    .replace("j ← 4", "j ← 5");
  expect(
    await assess(
      "project",
      "insertMark",
      base,
      projectCases.insertMark,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "insertMark",
      retry,
      followUp("insertMark")!.tests,
      "school",
    ),
  ).toEqual([]);
  await expectDifferentTask(base, followUp("insertMark")!.tests);
});

it("grades the recursiveSum worked solution and retry", async () => {
  const base = solutions.recursiveSum.replace(
    "Algorithme Chiffres\nDébut",
    "Algorithme Chiffres\nvar\nx: entier\nDébut",
  );
  const retry = base.replace("n MOD 10 +", "n MOD 10 *");
  expect(
    await assess(
      "project",
      "recursiveSum",
      base,
      projectCases.recursiveSum,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "recursiveSum",
      retry,
      followUp("recursiveSum")!.tests,
      "school",
    ),
  ).toEqual([]);
  await expectDifferentTask(base, followUp("recursiveSum")!.tests);
});

it("requires a recursive factorial step inside the supplied Sinon branch", () => {
  const q = pages.calls.concepts[1]!.questions[0];
  expect(checkAnswer(q, ["Retourner n * (n-1)"])).toBeDefined();
  expect(checkAnswer(q, ["Retourner n * Fact(n-1)"])).toBeUndefined();
});

it("grades the fiboTerm worked solution and retry", async () => {
  const base = solutions.fiboTerm.replace(
    "Début",
    "var\na,b,c,i,n: entier\nDébut",
  );
  const retry = base
    .replace("a ← 1", "a ← 2")
    .replace("b ← 1", "b ← 3")
    .replace(
      "Écrire(b)",
      "Si n = 1 Alors\n        Écrire(a)\n    Sinon\n        Écrire(b)\n    Fin Si",
    );
  expect(
    await assess("project", "fiboTerm", base, projectCases.fiboTerm, "school"),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "fiboTerm",
      retry,
      followUp("fiboTerm")!.tests,
      "school",
    ),
  ).toEqual([]);
  await expectDifferentTask(base, followUp("fiboTerm")!.tests);
});

it("grades the toBinary worked solution and retry", async () => {
  const base = solutions.toBinary.replace(
    "Début",
    "var\nn: entier\nch: chaîne\nDébut",
  );
  const retry = base.replace("MOD 2", "MOD 8").replace("DIV 2", "DIV 8");
  expect(
    await assess("project", "toBinary", base, projectCases.toBinary, "school"),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "toBinary",
      retry,
      followUp("toBinary")!.tests,
      "school",
    ),
  ).toEqual([]);
  await expectDifferentTask(base, followUp("toBinary")!.tests);
});

it("grades the areaEstimate worked solution and retry", async () => {
  const base = solutions.areaEstimate.replace(
    "Début",
    "var\ni,n: entier\nh,s,x,y,u,v: réel\nDébut",
  );
  const retry = base.replace("h ← 2/n", "h ← 1/n");
  expect(
    await assess(
      "project",
      "areaEstimate",
      base,
      projectCases.areaEstimate,
      "school",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "areaEstimate",
      retry,
      followUp("areaEstimate")!.tests,
      "school",
    ),
  ).toEqual([]);
  await expectDifferentTask(base, followUp("areaEstimate")!.tests);
});

it("accepts equivalent French decimals while preserving binary word length", () => {
  const numeric = pages.optimize.concepts[0]!.questions[1];
  expect(checkAnswer(numeric, ["0,300", "Vrai"])).toBeUndefined();
  expect(checkAnswer(numeric, ["0.29", "Vrai"])).toBeDefined();
  const bits = pages.decodeBase.concepts[1]!.questions[0];
  expect(checkAnswer(bits, ["11010", "32"])).toBeDefined();
  expect(checkAnswer(bits, ["00011010", "32"])).toBeUndefined();
});

async function expectDifferentTask(
  source: string,
  tests: [string, string][],
  edition: "school" | "university" = "school",
) {
  const compiled = compile(source, edition);
  if (!compiled.ok) throw Error(compiled.diagnostic.message);
  for (const [input, expected] of tests) {
    const lines = input.split("\n"),
      out: string[] = [];
    const trial = await run(compiled.value.program, {
      readLine: async () => lines.shift(),
      writeLine: (s) => out.push(s),
    });
    expect(trial.ok).toBe(true);
    if (out.join("\n") !== expected) return;
  }
  throw Error("The worked solution also passes the follow-up.");
}

it("grades the facMarks worked solution and retry", async () => {
  const base = solutions.facMarks;
  const retry = base.replace("*n > total", "*n < total");
  await expectDifferentTask(base, followUp("facMarks")!.tests, "university");
  expect(
    await assess(
      "project",
      "facMarks",
      base,
      projectCases.facMarks,
      "university",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "facMarks",
      retry,
      followUp("facMarks")!.tests,
      "university",
    ),
  ).toEqual([]);
});

it("grades the facPpcm worked solution and retry", async () => {
  const base = solutions.facPpcm;
  const retry = base.replace("Affichage(d,m)", "Affichage(d,m DIV d)");
  await expectDifferentTask(base, followUp("facPpcm")!.tests, "university");
  expect(
    await assess(
      "project",
      "facPpcm",
      base,
      projectCases.facPpcm,
      "university",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "facPpcm",
      retry,
      followUp("facPpcm")!.tests,
      "university",
    ),
  ).toEqual([]);
});

it("grades the facMirror worked solution and retry", async () => {
  const base = solutions.facMirror;
  const retry = base.replace(
    "Si ecarts = 0 Alors\n        Écrire(1)\n    Sinon\n        Écrire(0)\n    FinSi",
    "Écrire(ecarts)",
  );
  await expectDifferentTask(base, followUp("facMirror")!.tests, "university");
  expect(
    await assess(
      "project",
      "facMirror",
      base,
      projectCases.facMirror,
      "university",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "facMirror",
      retry,
      followUp("facMirror")!.tests,
      "university",
    ),
  ).toEqual([]);
});

it("grades the facPay worked solution and retry", async () => {
  const base = solutions.facPay;
  const retry = base.replace(
    "(T[j].sal >= 500) et (T[j].sal < 700)",
    "(T[j].sal < 500) ou (T[j].sal >= 700)",
  );
  await expectDifferentTask(base, followUp("facPay")!.tests, "university");
  expect(
    await assess("project", "facPay", base, projectCases.facPay, "university"),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "facPay",
      retry,
      followUp("facPay")!.tests,
      "university",
    ),
  ).toEqual([]);
});

it("grades the facFib worked solution and retry", async () => {
  const base = solutions.facFib;
  const retry = base.replace(
    "Si n <= 1 Alors",
    "Si n = 0 Alors\n        Retourner 2\n    FinSi\n    Si n = 1 Alors",
  );
  await expectDifferentTask(base, followUp("facFib")!.tests, "university");
  expect(
    await assess("project", "facFib", base, projectCases.facFib, "university"),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "facFib",
      retry,
      followUp("facFib")!.tests,
      "university",
    ),
  ).toEqual([]);
});

it("grades the facLength worked solution and retry", async () => {
  const base = solutions.facLength;
  const retry = base.replace(
    "  Écrire(Longueur(Tete))",
    "  Si Tete # Nil Alors\n    Retirer(Tete)\n  FinSi\n  Écrire(Longueur(Tete))",
  );
  await expectDifferentTask(base, followUp("facLength")!.tests, "university");
  expect(
    await assess(
      "project",
      "facLength",
      base,
      projectCases.facLength,
      "university",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "facLength",
      retry,
      followUp("facLength")!.tests,
      "university",
    ),
  ).toEqual([]);
});

it("grades the facPrint worked solution and retry", async () => {
  const base = solutions.facPrint;
  const retry = base.replace(
    "Écrire(p^.Elem)",
    "Écrire(p^.Elem)\n        Écrire(p^.Elem)",
  );
  await expectDifferentTask(base, followUp("facPrint")!.tests, "university");
  expect(
    await assess(
      "project",
      "facPrint",
      base,
      projectCases.facPrint,
      "university",
    ),
  ).toEqual([]);
  expect(
    await assess(
      "project",
      "facPrint",
      retry,
      followUp("facPrint")!.tests,
      "university",
    ),
  ).toEqual([]);
});
