import { expect, it } from "vitest";
import { RuntimeError } from "../../src/diagnostics/runtime-error.js";
import { SemanticError } from "../../src/diagnostics/semantic-error.js";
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

it("traverses a linked list and copies records containing cyclic pointers", async () => {
  await expect(
    run(`
    Algorithme Liste
    type
      Lien: ^Noeud
      Noeud: enregistrement
        valeur: entier
        suivant: Lien
      fin enregistrement
    var
      tete, courant: Lien
      copie: Noeud
    debut
      ecrire(tete = NIL)
      allouer(tete)
      tete^.valeur <- 10
      allouer(tete^.suivant)
      tete^.suivant^.valeur <- 20
      courant <- tete
      tant que courant <> nil faire
        ecrire(courant^.valeur)
        courant <- courant^.suivant
      fin tant que

      tete^.suivant^.suivant <- tete
      copie <- tete^
      copie.valeur <- 30
      ecrire(copie.suivant^.suivant = tete, copie.valeur, tete^.valeur)
    fin
  `),
  ).resolves.toEqual(["Vrai", "10", "20", "Vrai, 30, 10"]);
});

it("shares allocations by value and rebinds caller pointer slots through var", async () => {
  await expect(
    run(`
    procedure remplacer(copie: ^entier, var original: ^entier)
    debut
      copie^ <- 17
      allouer(original)
      original^ <- 9
      copie <- nil
    fin

    fonction vide(): ^entier
    debut
      retourner nil
    fin

    Algorithme Alias
    var
      ancien, courant: ^entier
      emplacement: ^^entier
    debut
      allouer(courant)
      courant^ <- 1
      ancien <- courant
      remplacer(ancien, courant)
      ecrire(ancien^, courant^, ancien <> courant)
      allouer(emplacement)
      ecrire(emplacement^ = nil)
      emplacement^ <- ancien
      ecrire(emplacement^^, vide() = nil)
    fin
  `),
  ).resolves.toEqual(["17, 9, Vrai", "Vrai", "17, Vrai"]);
});

it("keeps exponentiation right-associative alongside postfix dereferences", async () => {
  await expect(
    run(`
    Algorithme Calcul
    var
      p: ^entier
      i, a: entier
    debut
      allouer(p)
      p^ <- 4
      a <- 2
      ecrire(2^3^2, 2^-2, (p^) - 1, (p^)^2, 2^a)
      pour i de 2^2 a 4 faire
        ecrire(i)
      fin pour
      pour i de (p^) a 4 faire
        ecrire(i)
      fin pour
    fin
  `),
  ).resolves.toEqual(["512, 0.25, 3, 16, 4", "4", "4"]);
});

it("allocates dynamic arrays and copies their bounds and entries by value", async () => {
  await expect(
    run(
      `
    fonction taille(var appels: entier): entier
    debut
      appels <- appels + 1
      retourner 3
    fin

    procedure modifier(var valeur: entier)
    debut
      lire(valeur)
    fin

    Algorithme Tableaux
    type
      Tampon: ^tableau de entier
    var
      donnees, alias, copie: Tampon
      fixe: ^tableau [-1..1] de ^entier
      appels: entier
    debut
      appels <- 0
      allouer(donnees, taille(appels))
      alias <- donnees
      modifier(alias^[3])
      allouer(copie, 1)
      copie^ <- donnees^
      alias^[3] <- 70
      allouer(fixe)
      ecrire(fixe^[-1] = nil)
      allouer(fixe^[-1])
      fixe^[-1]^ <- 40
      ecrire(copie^[3], donnees^[3], fixe^[-1]^, appels)
    fin
  `,
      ["7"],
    ),
  ).resolves.toEqual(["Vrai", "7, 70, 40, 1"]);
});

it.each([
  ["ecrire(p^)", "Cannot dereference nil"],
  ["p^ <- 1", "Cannot dereference nil"],
  ["allouer(p)\n  ecrire(p^)", "uninitialized"],
  ["allouer(t, -1)", "length cannot be negative"],
  ["allouer(t, 0)\n  t^[1] <- 1", "out of bounds"],
  ["allouer(t, 2)\n  ecrire(t^[2])", "uninitialized"],
])("reports pointer runtime errors for %s", async (statement, message) => {
  const result = run(`Algorithme Erreur
var
  p: ^entier
  t: ^tableau de entier
debut
  ${statement}
fin
`);
  await expect(result).rejects.toBeInstanceOf(RuntimeError);
  await expect(result).rejects.toMatchObject({
    message: expect.stringContaining(message),
    span: { start: { line: expect.any(Number), column: expect.any(Number) } },
  });
});

it.each([
  ["allouer(x)", "writable pointer"],
  ["allouer(p, 3)", "Only open arrays"],
  ["allouer(t)", "requires a length"],
  ["allouer(t, 1.5)", "must have type ENTIER"],
  ["ecrire(x^)", "Dereference requires a pointer"],
  ["p <- r", "Cannot assign an incompatible value"],
  ["ecrire(p = r)", "cannot be applied"],
  ["ecrire(p < p)", "cannot be applied"],
  ["lire(p)", "value target"],
])("rejects invalid pointer operations for %s", async (statement, message) => {
  const result = run(`Algorithme Erreur
var
  x: entier
  p: ^entier
  r: ^reel
  t: ^tableau de entier
debut
  ${statement}
fin
`);
  await expect(result).rejects.toBeInstanceOf(SemanticError);
  await expect(result).rejects.toThrow(message);
});

it.each([
  ["Pointeur: ^Pointeur", "must pass through a named record"],
  ["Uno: ^Dos\n  Dos: ^tableau de Uno", "must pass through a named record"],
  ["Pointeur: ^Inconnu", "Unknown type"],
  [
    "Noeud: enregistrement\n    enfant: Noeud\n  fin enregistrement",
    "Circular type definition",
  ],
])(
  "rejects invalid recursive or unresolved types",
  async (declaration, message) => {
    const result = run(`Algorithme Erreur
type
  ${declaration}
debut
fin
`);
    await expect(result).rejects.toBeInstanceOf(SemanticError);
    await expect(result).rejects.toThrow(message);
  },
);

it("keeps a returned pointer alive across mutually recursive record types", async () => {
  await expect(
    run(`
    fonction creer(): ^Gauche
    var
      sommet: ^Gauche
    debut
      allouer(sommet)
      allouer(sommet^.droite)
      sommet^.droite^.gauche <- sommet
      retourner sommet
    fin

    Algorithme Graphe
    type
      Gauche: enregistrement
        droite: ^Droite
      fin enregistrement
      Droite: enregistrement
        gauche: ^Gauche
      fin enregistrement
    var
      sommet: ^Gauche
    debut
      sommet <- creer()
      ecrire(sommet^.droite^.gauche = sommet)
    fin
  `),
  ).resolves.toEqual(["Vrai"]);
});

it("checks a referenced open-array element after a whole-array assignment changes its bounds", async () => {
  const result = run(`
    procedure remplacer(var element: entier, source, destination: ^tableau de entier)
    debut
      destination^ <- source^
      element <- 7
    fin

    Algorithme Limites
    var
      source, destination: ^tableau de entier
    debut
      allouer(source, 1)
      allouer(destination, 2)
      remplacer(destination^[2], source, destination)
    fin
  `);
  await expect(result).rejects.toBeInstanceOf(RuntimeError);
  await expect(result).rejects.toThrow("Array index 2 is out of bounds (1..1)");
});
