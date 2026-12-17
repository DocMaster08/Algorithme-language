import type { RunRequest, RunResult } from "../../execution/protocol.js";
import { startExecution } from "../../execution/runner.js";

export function matchesOutput(actual: string, expected: string): boolean {
  const normalize = (text: string) =>
    text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
  return normalize(actual) === normalize(expected);
}

export function runCase(
  request: RunRequest,
  signal: AbortSignal,
): Promise<{ result: RunResult; output: string } | null> {
  if (signal.aborted) return Promise.resolve(null);

  return new Promise((resolve) => {
    let output = "";
    const abort = () => {
      stop();
      resolve(null);
    };
    const stop = startExecution(request, {
      onOutput(chunk) {
        output += chunk;
      },
      onFinish(result) {
        signal.removeEventListener("abort", abort);
        resolve({ result, output });
      },
    });
    signal.addEventListener("abort", abort, { once: true });
  });
}
