import { readFile } from "node:fs/promises";
import { createInterface, type Interface } from "node:readline";

import {
  compile,
  inspectAst,
  inspectTokens,
  run,
  type Diagnostic,
  type PreparedProgram,
} from "@algo/core";

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  const edition = args.includes("--school") ? "school" : "university";
  const showTokens = args.includes("--tokens");
  const showAst = args.includes("--ast");
  const runProgram = args.includes("--run");

  const unknownFlag = args.find(
    (arg) =>
      arg.startsWith("-") &&
      !["--school", "--tokens", "--ast", "--run"].includes(arg),
  );
  const files = args.filter((arg) => !arg.startsWith("-"));
  const [filePath] = files;

  if (
    unknownFlag !== undefined ||
    filePath === undefined ||
    files.length !== 1
  ) {
    if (unknownFlag !== undefined) {
      console.error(`Unknown option: ${unknownFlag}`);
    } else {
      console.error("Provide exactly one source file.");
    }
    console.error(
      "Usage: npm run dev -- [--school] [--tokens] [--ast | --run] <file.algo>",
    );

    process.exitCode = 1;
    return;
  }

  if (showAst && runProgram) {
    console.error("Choose either --ast or --run.");
    process.exitCode = 1;
    return;
  }

  let source: string;

  try {
    source = await readFile(filePath, "utf8");
  } catch {
    console.error(`Could not read source file: ${filePath}`);
    process.exitCode = 1;
    return;
  }

  try {
    if (showTokens) {
      const listing = inspectTokens(source);
      if (!listing.ok) return reportDiagnostic(listing.diagnostic);
      console.log(listing.value.join("\n"));
      console.log("");
    }

    if (showAst) {
      const tree = inspectAst(source, edition);
      if (!tree.ok) return reportDiagnostic(tree.diagnostic);
      console.log(tree.value);
      return;
    }

    const compilation = compile(source, edition);
    if (!compilation.ok) return reportDiagnostic(compilation.diagnostic);

    if (runProgram) {
      await executeProgram(compilation.value.program);
      return;
    }

    console.log(
      `Lexical analysis successful: ${compilation.value.tokenCount} tokens.`,
    );
    console.log(`Parsing successful: ${filePath}`);
    console.log("Semantic analysis successful.");
  } catch {
    console.error("Unexpected error while processing the program.");
    process.exitCode = 1;
  }
}

function reportDiagnostic({
  phase,
  span,
  message,
  guidance,
}: Diagnostic): void {
  const name = phase[0]!.toUpperCase() + phase.slice(1);
  const { line, column } = span.start;
  console.error(
    `${name} Error [Line ${line}, Column ${column}]\n${message}${guidance ? "\n" + guidance.en : ""}`,
  );
  process.exitCode = 1;
}

async function executeProgram(program: PreparedProgram): Promise<void> {
  let input: Interface | undefined;
  let lines: AsyncIterator<string> | undefined;

  try {
    const result = await run(program, {
      async readLine() {
        if (lines === undefined) {
          input = createInterface({
            input: process.stdin,
            crlfDelay: Infinity,
          });
          lines = input[Symbol.asyncIterator]();
        }
        const line = await lines.next();
        return line.done ? undefined : line.value;
      },
      writeLine(line) {
        console.log(line);
      },
    });
    if (!result.ok) reportDiagnostic(result.diagnostic);
  } finally {
    input?.close();
  }
}

void main();
