import {
  compile,
  run,
  assembleDeclarations,
  type Diagnostic,
} from "@algo/core";
import type { RunMessage, RunRequest } from "./protocol.js";

const OUTPUT_LIMIT = 100_000;
const worker = globalThis as unknown as DedicatedWorkerGlobalScope;

worker.onmessage = async ({ data }: MessageEvent<RunRequest>) => {
  const post = (message: RunMessage) => worker.postMessage(message);
  const inputLines = data.input.split(/\r\n|\r|\n/);
  if (inputLines.at(-1) === "") inputLines.pop();

  let nextInput = 0;
  let outputLength = 0;
  let pending = "";
  let lastFlush = -Infinity;

  function flush() {
    if (pending === "") return;
    post({ kind: "output", text: pending });
    pending = "";
    lastFlush = performance.now();
  }

  try {
    const school =
      data.declarations && assembleDeclarations(data.source, data.declarations);
    function report(diagnostic: Diagnostic) {
      const mapped = school?.mapSpan(diagnostic.span);
      post({
        kind: "diagnostic",
        diagnostic: mapped ? { ...diagnostic, span: mapped.span } : diagnostic,
        ...(mapped?.row === undefined ? {} : { row: mapped.row }),
      });
    }
    if (school?.issue) {
      const point = { line: 1, column: 1, offset: 0 };
      post({
        kind: "diagnostic",
        diagnostic: {
          phase: "syntax",
          message: school.issue.message,
          span: { start: point, end: point },
        },
        row: school.issue.row,
      });
      return;
    }
    const compilation = compile(
      school?.source ?? data.source,
      school ? "school" : "university",
    );
    if (!compilation.ok) {
      report(compilation.diagnostic);
      return;
    }

    const result = await run(compilation.value.program, {
      readLine: async () => inputLines[nextInput++],
      writeLine(line) {
        outputLength += line.length + 1;
        if (outputLength > OUTPUT_LIMIT) {
          throw new Error(
            "Output exceeded the playground's 100,000-character limit.",
          );
        }
        pending += line + "\n";
        if (pending.length >= 2048 || performance.now() - lastFlush >= 50)
          flush();
      },
    });

    flush();
    if (result.ok) {
      post({ kind: "done" });
    } else {
      report(result.diagnostic);
    }
  } catch (error) {
    flush();
    post({
      kind: "error",
      message:
        error instanceof Error
          ? error.message
          : "The program ended unexpectedly.",
    });
  }
};
