import { expect, it } from "vitest";
import {
  compile,
  run,
  assembleDeclarations,
  splitDeclarations,
  type Edition,
  type DeclarationRow,
} from "../src/index.js";

async function execute(
  source: string,
  edition: Edition = "school",
  input: string[] = [],
) {
  const result = compile(source, edition);
  if (!result.ok) throw Error(result.diagnostic.message);
  const lines: string[] = [];
  const execution = await run(result.value.program, {
    readLine: async () => input.shift(),
    writeLine: (line) => lines.push(line),
  });
  if (!execution.ok) throw Error(execution.diagnostic.message);
  return lines;
}
function demo(body: string) {
  return `Algorithme Exemple
var
    ch: chaine
    n: entier
Début
${body}
Fin`;
}

it.each(["school", "university"] as const)(
  "runs the 4SI expressions in %s mode",
  async (edition) => {
    expect(
      await execute(
        demo(`Écrire((15 + 6 + 1) * 2 + 5.)
Écrire(Long("Python") div 2)
Écrire(non (ord("A") > ord("a")))
Écrire(21 - 7 * Ent(2.75))
Écrire(Aléa(1,100) > 120)
Écrire((10 ≠ (9+1)) ou (12 > -1))
Écrire(Ent(Abs(-3.75))/2)
Écrire(Chr(Ord("a")-32) + Majus("b"))
Écrire(Arrondi(2.75), RacineCarré(49), ALEA(-2,-2))`),
        edition,
      ),
    ).toEqual(["49", "3", "Vrai", "7", "Faux", "Vrai", "1.5", "AB", "3 7 -2"]);
  },
);

it("uses half-open code point offsets and a mutable Effacer target", async () => {
  expect(
    await execute(
      demo(`ch ← "😀 A b"
Écrire(Pos("A", ch), Sous_chaîne(ch, 0, 3))
TantQue Pos(" ",ch) ≠ -1 Faire
  Effacer(ch, Pos(" ",ch), Pos(" ",ch)+1)
FinTantQue
ch[0] ← 'Z'
Écrire(ch,Long(ch),Pos("?",ch))`),
    ),
  ).toEqual(["2 😀 A", "ZAb 3 -1"]);
});

it("retains the original string indexing in Faculté", async () => {
  const source = demo('ch ← "abo"\nÉcrire(ch[1])');
  expect(await execute(source, "university")).toEqual(["a"]);
  expect(await execute(source)).toEqual(["b"]);
});
it("handles conversions without truncating large integer strings", async () => {
  expect(
    await execute(
      demo(`Écrire(EstNum("12.35"), EstNum(""), EstNum("7x"))
n ← Valeur("9007199254740993")
Écrire(ConvCh(n+1),Valeur("-1.25"))`),
    ),
  ).toEqual(["Vrai Faux Faux", "9007199254740994 -1.25"]);
});

it("accepts modules after the main program, reference parameters and a range guard", async () => {
  const source =
    demo(`Saisir(n, 5)
Écrire(n)`) +
    `
Procédure Saisir(@x: entier ; min: entier)
Début
    Répéter
        Lire(x)
    Jusqu’à min ≤ x ≤ 100
    Si x = 5 alors
        x ← 6
    FinSi
Fin`;
  expect(await execute(source, "school", ["4", "101", "5"])).toEqual(["6"]);
});

it("leaves user-defined subprograms in control of their own names", async () => {
  expect(
    await execute(`Fonction Long(n: entier): entier
Début
 Retourner n * 2
Fin
${demo("Écrire(Long(3))")}`),
  ).toEqual(["6"]);
});

it.each([
  ["Écrire(Chr(-1))", /code/i],
  ['Écrire(Ord("xy"))', /single/],
  ["Écrire(Aléa(5, 1))", /lower/],
  ["Écrire(RacineCarree(-1))", /non-negative/],
  ['Écrire(Valeur("deux"))', /numeric/],
  ['n ← Valeur("4.5")', /whole/],
  ['Effacer("abc",0,1)', /writable/],
  ['Écrire(Sous_chaine("abc",0,4))', /Long/],
  ['Écrire(Pos("a"))', /expects 2/],
  ["Écrire(Long(5))", /text/],
  ['Long("abc")', /expression/],
] as const)("reports invalid call %s", async (body, message) => {
  await expect(execute(demo(body))).rejects.toThrow(message);
});

const row = (
  name: string,
  definition: string,
  table: DeclarationRow["table"] = "TDO",
  scope = "",
): DeclarationRow => ({ name, definition, table, scope });
it("uses TDNT, object groups, constants and local variables", async () => {
  const school = assembleDeclarations(
    `Algorithme Calcul
Début
    Saisir(M)
    Écrire(M[1,2])
Fin
Procédure Saisir(@t: Grille)
Début
    Pour i de 0 à 1 faire
        Pour j de 0 à 2 faire
            t[i,j] ← i + j
        Fin Pour(j)
    Fin Pour(i)
Fin`,
    [
      row("Grille", "Tableau de N lignes et 3 colonnes d’entiers", "TDNT"),
      row("N", "Constante de valeur 2"),
      row("M", "Grille"),
      row("Saisir", "Procédure"),
      row("i, j", "entier", "TDO", "Saisir"),
    ],
  );
  expect(school.issue).toBeUndefined();
  expect(await execute(school.source)).toEqual(["3"]);
  const split = splitDeclarations(school.source);
  expect(split.rows.find((r) => r.scope === "Saisir")?.name).toBe("i, j");
  expect(
    await execute(assembleDeclarations(split.source, split.rows).source),
  ).toEqual(["3"]);
});

it("maps code diagnostics to the editor and declaration diagnostics to a row", () => {
  const source = "Algorithme E\nDébut\nÉcrire(x)\nFin";
  for (const definition of ["entier", "inconnu"]) {
    const build = assembleDeclarations(source, [row("n", definition)]);
    const checked = compile(build.source, "school");
    if (checked.ok) throw Error("expected error");
    const mapped = build.mapSpan(checked.diagnostic.span);
    if (definition === "inconnu") expect(mapped.row).toBe(0);
    else
      expect(mapped.span.start).toMatchObject({
        line: 3,
        offset: source.indexOf("x"),
      });
  }
  expect(assembleDeclarations(source, [row("n", "")]).issue?.row).toBe(0);
  expect(
    assembleDeclarations(source, [row("n", "entier", "TDO", "missing")]).issue
      ?.row,
  ).toBe(0);
});

it("appends, reads lines, reopens and reads the rest of a virtual file", async () => {
  const source = `Algorithme Exemple
var
 f: fichier texte
 ch: chaine
Début
 Ouvrir("a", f,"w")
 Écrire(f,"bon")
 Écrire_nl(f,"jour")
 Fermer(f)
 Ouvrir("a", f,"a")
 Écrire(f,"fin")
 Fermer(f)
 Ouvrir("a", f,"r")
 Lire_ligne(f,ch)
 Écrire(ch,Fin_fichier(f))
 Lire(f,ch)
 Écrire(ch,Fin_fichier(f))
 Fermer(f)
Fin`;
  expect(await execute(source)).toEqual(["bonjour Faux", "fin Vrai"]);
  await expect(
    execute(
      source.replace(
        / Ouvrir\("a", f,"w"\)[\s\S]*?(?= Ouvrir\("a", f,"r"\))/,
        "",
      ),
    ),
  ).rejects.toThrow(/does not exist/);
});

it("stores independent records in typed files", async () => {
  const rows = [
    row(
      "Fiche",
      `Enregistrement
 nom: Chaîne de 12 caractères
 sexe: Caractère
 code: Entier non signé
Fin Fiche`,
      "TDNT",
    ),
    row("Carnet", "Fichier de fiches", "TDNT"),
    row("f", "Carnet"),
    row("info", "Fiche"),
  ];
  const source = assembleDeclarations(
    `Algorithme Eleves
Début
  Ouvrir("classe.dat", f, "wb")
  info.nom ← "Nour"
  info.sexe ← "F"
  info.code ← 7
  Écrire(f,info)
  info.nom ← "Ahmed"
  Fermer(f)
  Ouvrir("classe.dat", f, "rb")
  Lire(f,info)
  Écrire(info.nom,info.code,Fin_fichier(f))
  Fermer(f)
Fin`,
    rows,
  ).source;
  expect(await execute(source)).toEqual(["Nour 7 Vrai"]);
  await expect(
    execute(source.replace("12 caractères", "2 caractères")),
  ).rejects.toThrow(/at most/);
  await expect(execute(source.replace("← 7", "← -7"))).rejects.toThrow(
    /negative/,
  );
});

const direct = `Algorithme Acces
var
 f: fichier de entier
 v: entier
Début
 Ouvrir("notes",f,"wb")
 Écrire(f,4)
 Fermer(f)
 Ouvrir("notes",f,"ab")
 Écrire(f,9)
 Écrire(Taille_fichier(f))
 Fermer(f)
 Ouvrir("notes",f,"rb")
 Pointer(f,1)
 Lire(f,v)
 Écrire(v,Fin_fichier(f))
 Pointer(f,0)
 Lire(f,v)
 Écrire(v,Fin_fichier(f))
 Pointer(f,Taille_fichier(f))
 Écrire(Fin_fichier(f))
 Fermer(f)
Fin`;
it.each(["school", "university"] as const)(
  "seeks to a record and EOF in %s",
  async (edition) => {
    expect(await execute(direct, edition)).toEqual([
      "2",
      "9 Vrai",
      "4 Faux",
      "Vrai",
    ]);
  },
);
it("checks file modes, element types and index bounds for direct access", async () => {
  for (const pos of [-1, 3])
    await expect(
      execute(direct.replace("Pointer(f,1)", `Pointer(f,${pos})`)),
    ).rejects.toThrow(/position from 0 to 2/);
  await expect(
    execute(direct.replace("Pointer(f,1)", "Pointer(f,1.5)")),
  ).rejects.toThrow(/integer/);
  await expect(
    execute(direct.replace("Écrire(f,4)", "Pointer(f,0)")),
  ).rejects.toThrow(/reading/);
  await expect(
    execute(
      direct.replace('Ouvrir("notes",f,"wb")', "Écrire(Taille_fichier(f))"),
    ),
  ).rejects.toThrow(/Ouvrir/);
  await expect(execute(demo("Écrire(Taille_fichier(ch))"))).rejects.toThrow(
    /data file/,
  );
});

const fac = (source: string) => execute(source, "university");
it("runs stepped loops, inline cases and operators from the Faculté introduction", async () => {
  expect(
    await fac(`Algorithme Impairs
Const n = 5
Var i : Entier
Début
  Pour i De n à 1 Par Pas De -2 Faire
    Selon i Faire
      1,3 : Écrire(i ** 2)
      Sinon : Écrire("X" Concat "Y")
    FinSelon
  FinPour
  Écrire(Vrai XOR Faux, Vrai XOR Vrai) -- exclusive
Fin.`),
  ).toEqual(["XY", "9", "1", "Vrai Faux"]);
});

it("scopes global matrix bounds, local loop variables and the function result per call", async () => {
  expect(
    await fac(`Algorithme Matrix
Const n : Entier = 2
Types Matrice : Tableau[1..n,1..n] de Entier
Var
  M : Matrice
  j : Entier
Fonction SommeLigne(lig : Entier) : Entier
Var j : Entier
Début
  SommeLigne ← 0
  Pour j De 1 à n Faire
    SommeLigne ← SommeLigne + M[lig,j]
  FinPour
Fin
Début
  M[1,1] ← 4
  M[1,2] ← 3
  j ← 8
  Écrire(SommeLigne(1), SommeLigne(1), j)
Fin`),
  ).toEqual(["7 7 8"]);
});

it("distinguishes explicit return from V2 result assignment and retains the V1 exit", async () => {
  const source = `Fonction ValeurTest() : Entier
Début
 ValeurTest ← 1
 Retourner 2
 Écrire(3)
Fin
Algorithme Test
Début
 Écrire(ValeurTest())
Fin`;
  expect(await fac(source)).toEqual(["2"]);
  expect(await execute(source)).toEqual(["1"]);
});

it("uses single character counters and code point positions, including the absent marker", async () => {
  expect(
    await fac(`Algorithme Lettres
Var c : Caractère
Début
 Pour c De "a" à "c" Faire
   Écrire(c,Asc(c),Car(Asc(c)-32),Succ(c),Pred(c))
 FinPour
 Écrire("A" < "a", "az" < "b")
 Écrire(Position("P","😀P"),Position("x","😀P"))
Fin`),
  ).toEqual(["a 97 A b `", "b 98 B c a", "c 99 C d b", "Vrai Vrai", "2 0"]);
});

it("edits the correct one-based range without changing legacy helpers", async () => {
  expect(
    await fac(
      demo(`ch ← "Turbo Pascal"
Écrire(ch[7], Copy(ch,7,6), Position("as",ch), Pos("as",ch))
Efface(ch,6,7)
Insert("!",ch,6)
Écrire(ch)
Convch(123,ch)
Écrire(ch,Convch(123))`),
    ),
  ).toEqual(["P Pascal 8 7", "Turbo!", "123 123"]);
});

it("copies structure fields and compares their values including a field called Reel", async () => {
  expect(
    await fac(`Algorithme Test
Types Complexe = Struct
 Reel, Imag : Réel
FinStruct.
Var x,y : Complexe
Début
 x.Reel ← 1
 x.Imag ← 2
 y ← x
 Écrire(x = y)
 y.Reel ← 7
 Écrire(x.Reel, x # y)
Fin`),
  ).toEqual(["Vrai", "1 Vrai"]);
});

it("releases one heap cell and invalidates aliases without touching copied contents", async () => {
  const program = `Algorithme Test
Types Pointeur : ^Chaine
Var p,q,r : Pointeur
Début
 Allouer(p) (* first cell *)
 Allouer(r)
 p^ ← "Tunis"
 q ← p
 r^ ← p^
 q^ ← "Sousse"
 Écrire(p^,r^)
 Libérer(q)
 Écrire(q = Nil)`;
  expect(await fac(program + "\nFin")).toEqual(["Sousse Tunis", "Vrai"]);
  await expect(fac(program + "\nÉcrire(p^)\nFin")).rejects.toThrow(/released/);
  await expect(fac(program + "\nLibérer(p)\nFin")).rejects.toThrow(
    /live pointer/,
  );
});

it.each(['Copy("abc",0,2)', 'Copy("abc",2,-1)', 'Succ("ab")', "Car(-1)"])(
  "diagnoses invalid Faculté expression %s",
  async (expr) => {
    await expect(fac(demo("Écrire(" + expr + ")"))).rejects.toThrow();
  },
);
it.each(["Libérer(n)", 'Insert("x","txt",1)', 'Convch(1,"txt")'])(
  "requires a writable, correctly typed destination for %s",
  (statement) => {
    expect(compile(demo(statement), "university").ok).toBe(false);
  },
);
it("checks capacity after insertion", async () => {
  await expect(
    fac(
      demo('ch ← "AB"\nInsert("C",ch,2)').replace(
        "ch: chaine",
        "ch: chaine[2]",
      ),
    ),
  ).rejects.toThrow(/at most 2/);
});
it.each(["school", "university"] as const)(
  "separates Écrire arguments with one space and preserves literal punctuation in %s",
  async (edition) => {
    expect(
      await execute(
        'Algorithme Exemple\nDébut\nÉcrire("A, B", 4, 7)\nÉcrire(9)\nFin',
        edition,
      ),
    ).toEqual(["A, B 4 7", "9"]);
  },
);
