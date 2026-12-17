import { expect, it } from "vitest";
import { compile, inspectAst, inspectTokens, run } from "../src/index.js";

it("runs a prepared program with independent I/O and state on each run", async () => {
  const compilation = compile(`Algorithme Test
var
  valeur: entier
debut
  lire(valeur)
  ecrire(valeur ^ 2)
fin`);
  if (!compilation.ok) throw new Error(compilation.diagnostic.message);

  async function execute(input: string) {
    const output: string[] = [];
    const result = await run(compilation.value.program, {
      readLine: async () => input,
      writeLine: (line) => output.push(line),
    });
    expect(result.ok).toBe(true);
    return output;
  }

  await expect(Promise.all([execute("2"), execute("4")])).resolves.toEqual([
    ["4"],
    ["16"],
  ]);
});

it("returns a source-located runtime diagnostic and preserves earlier output", async () => {
  const compilation = compile(`Algorithme Test
debut
  ecrire("Bonjour")
  ecrire(1 div 0)
fin`);
  if (!compilation.ok) throw new Error(compilation.diagnostic.message);

  const output: string[] = [];
  const result = await run(compilation.value.program, {
    readLine: async () => undefined,
    writeLine: (line) => output.push(line),
  });
  expect(output).toEqual(["Bonjour"]);
  expect(result).toMatchObject({
    ok: false,
    diagnostic: { phase: "runtime", span: { start: { line: 4, column: 10 } } },
  });
});

it.each([
  ["ecrire(@)", "lexical"],
  ["ecrire(", "syntax"],
  ["ecrire(inconnu)", "semantic"],
])("reports the correct diagnostic phase for %s", (source, phase) => {
  expect(compile(`Algorithme Test\ndebut\n  ${source}\nfin`)).toMatchObject({
    ok: false,
    diagnostic: { phase },
  });
});

it("exposes token and AST inspection without requiring semantic analysis", () => {
  const source = `Algorithme Test
debut
  ecrire(inconnu)
fin`;

  expect(inspectTokens(source)).toMatchObject({
    ok: true,
    value: expect.arrayContaining([expect.stringMatching(/EOF/)]),
  });
  expect(inspectAst(source)).toMatchObject({
    ok: true,
    value: expect.stringContaining("Identifier inconnu"),
  });
  expect(compile(source).ok).toBe(false);
});
