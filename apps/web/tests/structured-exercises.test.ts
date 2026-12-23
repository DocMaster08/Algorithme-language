import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { grade, prepareChallenge } from "@algo/challenge-engine";
import {
  manualPrompt,
  messages,
  type Candidate,
} from "../assistant/contract.js";
import { proposals, retryData, toDefinition } from "../assistant/generate.js";
import { describeOutcome } from "../src/execution/outcome.js";

const sheet = {
  track: "fac",
  text: `Exercice 4
1. Écrire une procédure de suppression d'un élément x d'une liste doublement chaînée L triée par ordre
croissant.
2. Écrire une procédure qui supprime chaque élément qui précède une occurrence de l’élément donnée x,
d'une liste doublement chaînée L
Exemple : Étant donnés L= {6 2 4 8 6 7 0 4 5 2} et x = 4.
Après suppression on obtient : L= {6 4 8 6 7 4 5 2}`,
} as const;
const reply = readFileSync(
  new URL(
    "../../../examples/assistant/doubly-linked-lists.json",
    import.meta.url,
  ),
  "utf8",
);
const items = proposals(reply, sheet);
const first = items[0]!.raw as Candidate;
const second = items[1]!.raw as Candidate;

it("keeps list syntax in the initial prompt and both repair paths", () => {
  expect(items.map((i) => i.block)).toEqual([1, 2]);
  expect(manualPrompt(sheet)).toContain("Retirer([1,2,3], 2)");
  expect(
    manualPrompt({ ...sheet, text: "Lire la chaîne suivante." }),
  ).not.toContain("Retirer([1,2,3], 2)");
  for (const diagnostic of ["Line 1 · Error", "Case 2 · Error"]) {
    const retry = retryData(sheet, items[1]!, diagnostic, true);
    expect(messages(retry)[0]!.content).toContain("prec, suiv: Liste");
  }
});

it.each(["fac", "course"] as const)(
  "prepares and grades the two deletion procedures in %s",
  async (track) => {
    for (const q of [first, second]) {
      const ch = await prepareChallenge(toDefinition(q, track, "list"));
      expect(ch.contract?.parameters[0]?.list).toEqual({
        next: "suiv",
        previous: "prec",
        value: "valeur",
      });
      expect(ch.tests).toHaveLength(8);
      expect((await grade(ch, q.solution)).passed).toBe(true);
      expect((await prepareChallenge(ch.definition)).tests).toEqual(ch.tests);
      if (q === second)
        expect(describeOutcome(ch.tests[0]!.expected, true)).toBe(
          "L = [6, 4, 8, 6, 7, 4, 5, 2]",
        );
    }
  },
);

it("rejects forward-only repairs and wrong expectations even when the reference compiles", async () => {
  const def = toDefinition(second, "fac", "list");
  const ch = await prepareChallenge(def);
  const broken = second.solution.replace("q^.prec ← p^.prec", "");
  await expect(grade(ch, broken)).rejects.toThrow(/previous link at #2.prec/);
  await expect(prepareChallenge({ ...def, solution: broken })).rejects.toThrow(
    /previous link/,
  );
  def.cases[0]!.expect.changes!.L = "[6,4,8,6,7,4,5]";
  await expect(prepareChallenge(def)).rejects.toThrow(
    /Reference mismatch in case 1/,
  );
});

it("accepts worksheet braces, reversed field order, aliases and duplicate payloads", async () => {
  for (const [prec, suiv] of [
    ["prev", "next"],
    ["Précédent", "Suivant"],
  ] as const) {
    const def = toDefinition(first, "fac", "list");
    def.solution = def.solution
      .replace("prec, suiv", "suiv, prec")
      .replaceAll("prec", prec)
      .replaceAll("suiv", suiv);
    def.cases[0]!.input = "Supprimer({1 3 5}, 3)";
    def.cases[0]!.expect.changes!.L = "{1 5}";
    def.cases[1]!.input = "Supprimer({}, 4)";
    const ch = await prepareChallenge(def);
    expect((await grade(ch, def.solution)).passed).toBe(true);
    const broken = def.solution.replace(
      "p^." + suiv + "^." + prec + " ← p^." + prec,
      "",
    );
    await expect(grade(ch, broken)).rejects.toThrow(/previous link/);
  }
});

it("does not infer a list for a tree or silently accept a malformed record", async () => {
  const def = toDefinition(first, "fac", "tree");
  def.solution = def.solution
    .replaceAll("prec", "gauche")
    .replaceAll("suiv", "droite");
  await expect(prepareChallenge(def)).rejects.toThrow(
    /Case 1 · Supprimer · L .*valeur.*gauche.*droite.*prec and suiv/,
  );
});

it("validates structured returns, arrays of records, pointers, matrices, and doubly linked records", async () => {
  for (const [types, type, values] of [
    [
      "Type\n Point = Enregistrement\n x,y: Entier\n Fin\n Points = Tableau [0..2] de Point",
      "Points",
      ["[]", "[{x:1,y:3}]", "[{x:2,y:1},{x:3,y:1}]"],
    ],
    [
      "Type\n Mat = Tableau [0..2,1..3] de Entier",
      "Mat",
      ["[[1]]", "[[1,2],[3,4]]", "[[2,3,4]]"],
    ],
    [
      "Type\n Donnees = ^Tableau de Entier",
      "Donnees",
      ["[]", "[1,2,3]", "nil"],
    ],
    ["Type\n P = ^Entier", "P", ["nil", "3", "5"]],
    [
      "Type\n Liste = ^Noeud\n Noeud = Enregistrement\n x,y: Entier\n prev,next: Liste\n Fin",
      "Liste",
      ["nil", "[{x:1,y:3}]", "[{x:2,y:1},{x:2,y:1}]"],
    ],
  ] as const) {
    const q = {
      ...first,
      mode: "function",
      routine: "Identite",
      methods: [],
      solution:
        types +
        "\nFonction Identite(v: " +
        type +
        "): " +
        type +
        "\nDébut\n Retourner v\nFin",
      cases: values.map((answer) => ({
        input: "Identite(" + answer + ")",
        answer,
        changes: [],
      })),
    };
    const ch = await prepareChallenge(toDefinition(q, "fac", "identity"));
    expect((await grade(ch, q.solution)).passed).toBe(true);
  }
});

it("preserves strings that resemble structured literals", async () => {
  const q = {
    ...first,
    mode: "function",
    routine: "Identite",
    methods: [],
    solution: "Fonction Identite(v: Chaîne): Chaîne\nDébut\n Retourner v\nFin",
    cases: ["[]", "nil", "{a:3}"].map((answer) => ({
      input: "Identite(" + JSON.stringify(answer) + ")",
      answer,
      changes: [],
    })),
  };
  const ch = await prepareChallenge(toDefinition(q, "fac", "identity"));
  expect(ch.tests.map((t) => t.expected.returns)).toEqual([
    "[]",
    "nil",
    "{a:3}",
  ]);
});

it("checks final text and typed files from assistant fixtures", async () => {
  for (const text of [true, false]) {
    const q = {
      ...first,
      routine: "Ajout",
      methods: ["writeFile"],
      solution: text
        ? 'Procédure Ajout(f:Fichier Texte)\nDébut\n Écrire_nl(f,"hi")\nFin'
        : "Procédure Ajout(f:Fichier de Entier)\nDébut\n Écrire(f,42)\nFin",
      cases: [1, 2, 3].map((n) => ({
        input:
          "Ajout(" + (text ? JSON.stringify(String(n)) : "[" + n + "]") + ")",
        answer: "",
        changes: [
          {
            name: "f",
            path: "file:append",
            value: text ? n + "hi\n" : "[" + n + ",42]",
          },
        ],
      })),
    };
    const ch = await prepareChallenge(toDefinition(q, "fac", "append"));
    expect((await grade(ch, q.solution)).passed).toBe(true);
  }
});

it("replays seeded lists, handles legacy indexed answers and rejects duplicate paths", async () => {
  const def = toDefinition(first, "fac", "mixed");
  def.generation = {
    version: 1,
    seed: 7,
    count: 4,
    fields: [
      { shape: [7], min: 1, max: 6, pattern: "ascending", unique: false },
      { itemOf: 0 },
    ],
  };
  def.cases[0]!.expect.changes!.L = { "1": "1", "[2]": "5" };
  const ch = await prepareChallenge(def);
  expect(ch.tests).toHaveLength(12);
  expect((await grade(ch, def.solution)).passed).toBe(true);
  def.cases[0]!.expect.changes!.L = { "#1": "1", "1": "1", "2": "5" };
  await expect(prepareChallenge(def)).rejects.toThrow(/Duplicate list/);
});

it("accepts a search cursor into a list and checks the head of a modified list", async () => {
  const q = {
    ...first,
    mode: "function",
    routine: "Deuxieme",
    methods: [],
    solution:
      first.solution.split("Procédure")[0] +
      "Fonction Deuxieme(L: Liste): Liste\nDébut\n Retourner L^.suiv\nFin",
    cases: [[1], [1, 2], [1, 2, 3]].map((values) => ({
      input: "Deuxieme(" + JSON.stringify(values) + ")",
      answer: JSON.stringify(values.slice(1)),
      changes: [],
    })),
  };
  const ch = await prepareChallenge(toDefinition(q, "fac", "cursor"));
  expect((await grade(ch, q.solution)).passed).toBe(true);
  const def = toDefinition(first, "fac", "head");
  def.solution = def.solution.replace(
    "Si p^.suiv <> Nil Alors",
    "Si p^.suiv <> Nil Et p^.prec <> Nil Alors",
  );
  await expect(prepareChallenge(def)).rejects.toThrow(/#1.prec. Expected nil/);
});
