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

it("locates a missing parenthesis immediately after the value, including UTF-16 characters", () => {
  const line = '    ecrire("🌲"';
  const source = "Algorithme Test\ndebut\n" + line + "\nfin";
  const result = compile(source);
  if (result.ok) throw Error("Expected a missing parenthesis");
  const { span } = result.diagnostic;
  expect(span.start).toEqual(span.end);
  expect(span.start.offset).toBe(source.indexOf("\nfin"));
  expect(result.diagnostic.guidance?.fr).toContain("Ajoutez « ) » ici");
});

it("explains the declared and supplied types in both languages", () => {
  const result = compile(
    'Algorithme Test\nvar\n  n: entier\ndebut\n  n <- "deux"\nfin',
  );
  if (result.ok) throw Error("Expected a type mismatch");
  for (const language of ["en", "fr"] as const) {
    expect(result.diagnostic.guidance?.[language]).toMatch(/entier.*chaine/);
  }
});
