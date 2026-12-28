import type { RunRequest } from "../../execution/protocol.js";

// Only replay the public caller, test input and student's code. Grading results,
// expected outputs and reference implementations never go to the debugger.
export function traceRequest(req: RunRequest): RunRequest {
  const { source, input, declarations, driver, exercise } = req;
  const test = exercise?.test;
  return {
    source,
    input,
    ...(declarations ? { declarations } : {}),
    ...(driver ? { driver } : {}),
    ...(exercise && test
      ? {
          exercise: {
            french: exercise.french,
            ...(exercise.contract ? { contract: exercise.contract } : {}),
            ...(exercise.libraries ? { libraries: exercise.libraries } : {}),
            test: {
              input,
              ...(test.handles ? { handles: test.handles } : {}),
              ...(test.textFiles ? { textFiles: test.textFiles } : {}),
              ...(test.invocation && test.input === input
                ? { invocation: test.invocation }
                : {}),
            },
          },
        }
      : {}),
  };
}
export function listingSource({ source, driver }: RunRequest) {
  return driver ? source + "\n\n" + driver.source : source;
}
