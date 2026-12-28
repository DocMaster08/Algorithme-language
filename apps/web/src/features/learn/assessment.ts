import type { RunRequest, RunResult } from "../../execution/protocol.js";
import { startExecution, unavailable } from "../../execution/runner.js";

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
    let stop: () => void;
    try {
      stop = startExecution(request, {
        onOutput(chunk) {
          output += chunk;
        },
        onFinish(result) {
          signal.removeEventListener("abort", abort);
          resolve({ result, output });
        },
      });
      signal.addEventListener("abort", abort, { once: true });
    } catch {
      resolve({ result: unavailable(), output: "" });
    }
  });
}
