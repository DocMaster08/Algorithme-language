
import { readFile } from "node:fs/promises";

import { Lexer } from "../frontend/lexer.js";
import { LexicalError } from "../diagnostics/lexical-error.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  const showTokens = args.includes("--tokens");

  const filePath = args.find(
    (arg) => arg !== "--tokens",
  );

  if (filePath === undefined) {
    console.error(
      "Usage: npm run dev -- [--tokens] <file.algo>",
    );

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
    const lexer = new Lexer(source);
    const tokens = lexer.scanTokens();

    if (showTokens) {
      for (const token of tokens) {
        const location =
          `${token.span.start.line}:${token.span.start.column}`;

        const literal =
          token.literal === null
            ? ""
            : typeof token.literal === "bigint"
              ? ` => ${token.literal}n`
              : ` => ${JSON.stringify(token.literal)}`;

        console.log(
          `${location.padEnd(8)} ${token.kind.padEnd(20)} ` +
          `${JSON.stringify(token.lexeme)}${literal}`,
        );
      }

      return;
    }

    console.log(
      `Lexical analysis successful: ${tokens.length - 1} tokens.`,
    );
  } catch (error) {
    if (error instanceof LexicalError) {
      const { start } = error.span;

      console.error(
        `Lexical Error [Line ${start.line}, Column ${start.column}]\n` +
        error.message,
      );
    } else {
      console.error("Unexpected error:", error);
    }

    process.exitCode = 1;
  }
}

void main();
