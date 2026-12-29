import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";

const program = "packages/algo-cli/dist/main.js";
function check(args, expected, pattern, input = "") {
  const result = spawnSync(process.execPath, [program, ...args], {
    input,
    encoding: "utf8",
    timeout: 10000,
  });
  // Do not include source text, input or raw diagnostics in release logs.
  const ok =
    result.status === expected &&
    pattern.test(
      (expected ? result.stderr : result.stdout)
        .replaceAll("\r\n", "\n")
        .trimEnd(),
    ) &&
    (expected ? result.stdout : result.stderr) === "";
  assert.ok(ok, "Unexpected CLI result for " + args.join(" "));
}
const examples = {
  "complete-demo": /^Resultat positif: 6\nAhmed 20$/,
  "dynamic-array": /^1\n4\n9$/,
  "lexer-demo": /^Admis:  Ahmed$/,
  lexer: /^Admis$/,
  "linked-list": /^10\n20$/,
  positions: /^A Algo\nAlgoen Tunisie$/,
  "semantic-test": /^$/,
};
const failures = {
  empty: /^Syntax Error \[Line 4, Column 8\]/,
  example: /^Syntax Error \[Line 20, Column 1\]/,
  test_comment: /^Semantic Error \[Line 3, Column 5\]/,
};
for (const [folder, items] of [
  ["examples", examples],
  ["examples/invalid", failures],
]) {
  assert.deepEqual(
    readdirSync(folder)
      .filter((s) => s.endsWith(".algo"))
      .sort(),
    Object.keys(items)
      .map((s) => s + ".algo")
      .sort(),
  );
}
for (const [name, pattern] of Object.entries(examples)) {
  const args = [
    ...(name === "positions" ? ["--school"] : []),
    "examples/" + name + ".algo",
  ];
  check(args, 0, /Semantic analysis successful\.$/);
  check(
    ["--run", ...args],
    0,
    pattern,
    name === "dynamic-array" ? "3\r\n" : "",
  );
}
for (const [name, pattern] of Object.entries(failures))
  check(["examples/invalid/" + name + ".algo"], 1, pattern);
const file = "examples/linked-list.algo";
check([], 1, /Usage:/);
check([file, "--school", file], 1, /exactly one[\s\S]*Usage:/);
check(["--other", file], 1, /Unknown option/);
check(["-x", file], 1, /Unknown option/);
check(["--ast", "--run", file], 1, /either/);
check(["examples/unavailable.algo"], 1, /Could not read/);
check(["--run", "examples/dynamic-array.algo"], 1, /Runtime Error/);
check(["--run", "examples/positions.algo"], 1, /Runtime Error/);
console.log(
  "Both editions, stdin, all examples, diagnostics and argument exits passed",
);
