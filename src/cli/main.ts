import { readFile } from "node:fs/promises";

import { Lexer } from "../frontend/lexer.js";
import { LexicalError } from "../diagnostics/lexical-error.js";
import { Parser } from "../frontend/parser.js";
import { ParseError } from "../diagnostics/parse-error.js";
import { formatProgramAst } from "./ast-printer.js";
import { SemanticAnalyzer } from "../semantics/semantic-analyzer.js";
import { SemanticError } from "../diagnostics/semantic-error.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  const showTokens = args.includes("--tokens");
  const showAst = args.includes("--ast");

  const unknownFlag = args.find(
    (arg) => arg.startsWith("--") && arg !== "--tokens" && arg !== "--ast",
  );
  const filePath = args.find((arg) => !arg.startsWith("--"));

  if (unknownFlag !== undefined || filePath === undefined) {
    if (unknownFlag !== undefined) {
      console.error(`Unknown option: ${unknownFlag}`);
    }
    console.error("Usage: npm run dev -- [--tokens] [--ast] <file.algo>");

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
        const location = `${token.span.start.line}:${token.span.start.column}`;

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

      console.log("");
    }

    const parser = new Parser(tokens);
    const program = parser.parseProgram();

    if (showAst) {
      console.log(formatProgramAst(program));
      return;
    }

    new SemanticAnalyzer().analyze(program);

    console.log(`Lexical analysis successful: ${tokens.length - 1} tokens.`);
    console.log(`Parsing successful: ${filePath}`);
    console.log("Semantic analysis successful.");
    
  } catch (error) {
    if (error instanceof LexicalError) {
      const { start } = error.span;

      console.error(
        `Lexical Error [Line ${start.line}, Column ${start.column}]\n` +
          error.message,
      );
    } else if (error instanceof ParseError) {
      const { start } = error.span;

      console.error(
        `Syntax Error [Line ${start.line}, Column ${start.column}]\n` +
          error.message,
      );
    } else if (error instanceof SemanticError) {
      const { start } = error.span;

      console.error(
        `Semantic Error [Line ${start.line}, Column ${start.column}]\n` +
          error.message,
      );
    } else {
      console.error("Unexpected error:", error);
    }

    process.exitCode = 1;
  }
}

void main();
