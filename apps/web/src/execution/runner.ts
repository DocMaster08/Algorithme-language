import type { RunMessage, RunRequest, RunResult } from "./protocol.js";

const TIME_LIMIT_MS = 10_000;

export function startExecution(
  request: RunRequest,
  callbacks: {
    onOutput(text: string): void;
    onFinish(result: RunResult): void;
  },
): () => void {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
  });
  const timer = window.setTimeout(
    () =>
      finish({ kind: "error", message: "Execution stopped after 10 seconds." }),
    TIME_LIMIT_MS,
  );
  let stopped = false;

  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    worker.terminate();
  }

  function finish(result: RunResult) {
    if (stopped) return;
    stop();
    callbacks.onFinish(result);
  }

  worker.onmessage = ({ data }: MessageEvent<RunMessage>) => {
    if (stopped) return;
    if (data.kind === "output") {
      callbacks.onOutput(data.text);
    } else {
      finish(data);
    }
  };

  worker.onerror = () => {
    finish({
      kind: "error",
      message: "The playground could not run this program.",
    });
  };

  try {
    worker.postMessage(request);
  } catch (error) {
    stop();
    throw error;
  }

  return stop;
}
