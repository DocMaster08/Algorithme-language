import { Worker } from "node:worker_threads";
import { workerSource } from "./dist/worker-source.js";
import type { Job, Result } from "./judge.js";

// Only the build-time interpreter bundle is executable JS. A submission is
// structured-cloned as data. Never pass credentials or inherited exec flags.
export function isolated(job: Job): Promise<Result> {
  return new Promise((resolve) => {
    const worker = new Worker(workerSource, {
      eval: true,
      workerData: job,
      execArgv: [],
      env: {},
      resourceLimits: {
        maxOldGenerationSizeMb: 64,
        maxYoungGenerationSizeMb: 8,
        stackSizeMb: 3,
      },
    });
    let finished = false;
    const timer = setTimeout(() => finish({ verdict: "limit" }), 4000);
    function finish(result: Result) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      void worker.terminate();
      resolve(result);
    }
    worker.once("message", finish);
    worker.once("error", () => finish({ verdict: "fault" }));
    worker.once("exit", () => finish({ verdict: "fault" }));
  });
}
