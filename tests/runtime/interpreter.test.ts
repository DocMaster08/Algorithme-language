import { expect, it } from "vitest";
import { RuntimeError } from "../../src/diagnostics/runtime-error.js";
import { Lexer } from "../../src/frontend/lexer.js";
import { Parser } from "../../src/frontend/parser.js";
import { Interpreter } from "../../src/runtime/interpreter.js";
import { SemanticAnalyzer } from "../../src/semantics/semantic-analyzer.js";

async function run(source: string, input: readonly string[] = []) {
  const program = new Parser(new Lexer(source).scanTokens()).parseProgram();
  const symbols = new SemanticAnalyzer().analyze(program);
  const output: string[] = [];
  let inputIndex = 0;
  await new Interpreter(symbols, {
    readLine: async () => input[inputIndex++],
    writeLine: (line) => output.push(line),
  }).run(program);
  return output;
}

it("preserves integer precision, uses Euclidean division and short-circuits logical operators", async () => {
  await expect(
    run(`
    Algorithme Calcul
    debut
      ecrire(9007199254740993 + 1, 9007199254740993 = 9007199254740992.0)
      ecrire(-7 div 3, -7 mod 3, -7 div -3, -7 mod -3)
      ecrire(2 ^ 80, 2 ^ -2, 5 / 2)
      ecrire(faux et (1 div 0 = 0), vrai ou (1 div 0 = 0))
      ecrire('😀' > 'Ａ')
    fin
  `),
  ).resolves.toEqual([
    "9007199254740994, Faux",
    "-3, 2, 3, 2",
    "1208925819614629174706176, 0.25, 2.5",
    "Faux, Vrai",
    "Vrai",
  ]);
});

it("executes recursive calls, both forms of return and early procedure exits", async () => {
  await expect(
    run(`
    fonction factorielle(n: entier): entier
    debut
      si n <= 1 alors
        retourner 1
      fin si
      factorielle <- n * factorielle(n - 1)
      ecrire("inaccessible")
    fin

    procedure calculer(var resultat: entier)
    debut
      resultat <- factorielle(5)
      retourner
      ecrire("inaccessible")
    fin

    Algorithme Calcul
    var
      resultat: entier
    debut
      calculer(resultat)
      ecrire(resultat)
    fin
  `),
  ).resolves.toEqual(["120"]);
});

it("evaluates counted-loop inputs once and matches inclusive selection ranges", async () => {
  await expect(
    run(`
    fonction borne(var appels: entier): entier
    debut
      appels <- appels + 1
      retourner 3
    fin

    Algorithme Boucles
    var
      i, appels, somme: entier
    debut
      appels <- 0
      somme <- 0
      pour i de borne(appels) a borne(appels) - 2 pas 2 - borne(appels) faire
        somme <- somme + i
      fin pour
      pour i de 3 a 1 faire
        ecrire("inaccessible")
      fin pour
      tant que somme < 8 faire
        somme <- somme + 1
      fin tant que
      repeter
        somme <- somme + 1
      jusqu'a somme >= 8
      selon somme faire
        0, 1:
          ecrire("inaccessible")
        8..9:
          ecrire(somme, appels)
        sinon:
          ecrire("inaccessible")
      fin selon
    fin
  `),
  ).resolves.toEqual(["9, 3"]);
});

it("copies composite values and keeps reference arguments attached to caller storage", async () => {
  await expect(
    run(`
    procedure remplacer(var original: Matrice, var age: entier, autre: Matrice)
    debut
      original <- autre
      age <- 21
      autre[-1, 3].age <- 99
    fin

    Algorithme Exemple
    type
      Etudiant: enregistrement
        age: entier
      fin enregistrement
      Matrice: tableau [-1..0, 3..4] de Etudiant
    var
      original, copie: Matrice
    debut
      original[-1, 3].age <- 10
      copie <- original
      remplacer(original, original[-1, 3].age, copie)
      ecrire(original[-1, 3].age, copie[-1, 3].age)
    fin
  `),
  ).resolves.toEqual(["21, 10"]);
});

it("reads typed input and indexes and replaces string characters by code point", async () => {
  await expect(
    run(
      `
    Algorithme Lecture
    var
      texte: chaine
      n, m: entier
      vraiOuFaux: booleen
    debut
      lire(texte)
      lire(n, m)
      lire(vraiOuFaux)
      ecrire(texte[2])
      lire(texte[2])
      ecrire(texte, n + m, vraiOuFaux)
    fin
  `,
      ["a😀 z", "12", "-2", "VRAI", "é"],
    ),
  ).resolves.toEqual(["😀", "aé z, 10, Vrai"]);
});

it("initializes constant dependencies and detects cycles at runtime", async () => {
  await expect(
    run(`
    Algorithme Constantes
    const
      total: reel = base + 1
      base: entier = 2
    debut
      ecrire(total / 2)
    fin
  `),
  ).resolves.toEqual(["1.5"]);

  await expect(
    run(`
    Algorithme Cycle
    const
      premier: entier = second
      second: entier = premier
    debut
    fin
  `),
  ).rejects.toThrow("Circular initializer");
});

it.each([
  ["ecrire(1 / 0)", "Division by zero"],
  ["ecrire(10.0 ^ 1000)", "non-finite"],
  ["ecrire((-2.0) ^ 0.5)", "negative base"],
  ["ecrire(donnees[2])", "out of bounds"],
  ["ecrire(donnees[-1])", "uninitialized"],
  ["pour i de 1 a 3 pas 0 faire\nfin pour", "step cannot be zero"],
  ["lire(i)", "end of input"],
])("reports a source-located error for %s", async (statement, message) => {
  const result = run(`Algorithme Erreur
var
  i: entier
  donnees: tableau [-1..1] de entier
debut
  ${statement}
fin
`);

  await expect(result).rejects.toBeInstanceOf(RuntimeError);
  await expect(result).rejects.toMatchObject({
    message: expect.stringContaining(message),
    span: { start: { line: 6 } },
  });
});
