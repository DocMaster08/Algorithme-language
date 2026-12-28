import type {
  DebugPoint,
  RunMessage,
  RunRequest,
  RunResult,
} from "./protocol.js";

export function unavailable() {
  return {
    kind: "error",
    unavailable: true,
    message: "The playground could not run this program.",
  } as const;
}
const TIME_LIMIT_MS = 10_000;

export function startExecution(
  request: RunRequest,
  callbacks: {
    onOutput(text: string): void;
    onStep?(point: DebugPoint, resume: () => void): void;
    onFinish(result: RunResult): void;
  },
): () => void {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
  });
  const watchdog = () =>
    window.setTimeout(
      () =>
        finish({
          kind: "error",
          message: "Execution stopped after 10 seconds.",
        }),
      TIME_LIMIT_MS,
    );
  let timer = watchdog();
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
    if (data.kind === "step") {
      // Time spent inspecting or rewinding is not execution time.
      if (data.point.phase !== "complete") clearTimeout(timer);
      let resumed = false;
      callbacks.onStep!(data.point, () => {
        if (stopped || resumed || data.point.phase === "complete") return;
        resumed = true;
        timer = watchdog();
        worker.postMessage(null);
      });
    } else if (data.kind === "output") {
      callbacks.onOutput(data.text);
    } else {
      finish(data);
    }
  };

  worker.onerror = (event) => {
    event.preventDefault();
    finish(unavailable());
  };
  worker.onmessageerror = () => finish(unavailable());

  try {
    worker.postMessage(
      callbacks.onStep ? { ...request, debug: true } : request,
    );
  } catch (error) {
    stop();
    throw error;
  }

  return stop;
}
