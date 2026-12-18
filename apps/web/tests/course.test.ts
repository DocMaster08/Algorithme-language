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
