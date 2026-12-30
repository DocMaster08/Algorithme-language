import { startExecution } from "../../../execution/runner.js";
import type { Execute } from "./mark.js";

// A new interpreter for every case. Aborting the page or changing language
// discards the incomplete report and stops the current worker immediately.
export const execute: Execute = (request, signal) =>
  new Promise((resolve, reject) => {
    let output = "";
    signal.throwIfAborted();
    const stop = startExecution(request, {
      onOutput(text) {
        output += text;
      },
      onFinish(result) {
        signal.removeEventListener("abort", abort);
        resolve({ result, output });
      },
    });
    function abort() {
      stop();
      reject(signal.reason);
    }
    signal.addEventListener("abort", abort, { once: true });
  });
