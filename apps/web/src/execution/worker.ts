import { describeOutcome } from "./outcome.js";
import { Evidence } from "@algo/grading";
import { wrapRoutines } from "../grading/routines.js";
import {
  compile,
  compileRoutines,
  type InterpreterIO,
  run,
  assembleDeclarations,
  type Diagnostic,
  type DebugHook,
  type SourceSpan,
} from "@algo/core";
import type { RunMessage, WorkerRequest } from "./protocol.js";

const OUTPUT_LIMIT = 100_000;
const worker = globalThis as unknown as DedicatedWorkerGlobalScope;

// Each worker owns exactly one run. A resume releases one suspended checkpoint.
let resume: (() => void) | undefined;
worker.onmessage = async ({
  data: request,
}: MessageEvent<WorkerRequest | null>) => {
  if (request === null) {
    const step = resume;
    resume = undefined;
    step?.();
    return;
  }
  const data = request;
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
    if (data.definition !== undefined) {
      const { prepareChallenge } = await import("@algo/challenge-engine");
      return post({
        kind: "done",
        prepared: await prepareChallenge(data.definition),
      });
    }
    const school =
      data.declarations &&
      assembleDeclarations(
        data.source,
        data.declarations,
        !!(data.routine || data.exercise?.contract),
      );
    function report(diagnostic: Diagnostic) {
      if (
        data.driver &&
        diagnostic.span.start.offset > (school?.source ?? data.source).length
      ) {
        const start = { offset: 0, line: 1, column: 1 };
        const en =
          "The caller could not use this routine. Check its parameters and return value.";
        diagnostic = {
          ...diagnostic,
          span: { start, end: start },
          message: en,
          guidance: {
            en,
            fr: "Le programme fourni ne peut pas utiliser ce module. Vérifie ses paramètres et son résultat.",
          },
        };
      }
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
    const edition = school ? "school" : "university";
    const source = school?.source ?? data.source;
    if (data.exercise && !data.debug) {
      const { evaluate } = await import("@algo/challenge-engine");
      const result = await evaluate(
        source,
        edition,
        data.exercise.test,
        data.exercise.contract,
        data.exercise.libraries,
      );
      if (!result.ok) return report(result.diagnostic);
      const { actual, summary } = result.value;
      post({
        kind: "output",
        text: describeOutcome(actual, data.exercise.french),
      });
      return post({ kind: "done", actual, summary });
    }
    const observer = data.trace ? new Evidence() : undefined;
    // A supplied caller is appended after assembling V1 declarations. Shift
    // its lines back by exactly the number of inserted declaration lines.
    const added = source.split("\n").length - data.source.split("\n").length;
    const mapSpan = (span: SourceSpan) => {
      if (!school) return span;
      if (data.driver && span.start.offset > source.length)
        return {
          start: { ...span.start, line: span.start.line - added },
          end: { ...span.end, line: span.end.line - added },
        };
      return school.mapSpan(span).span;
    };
    const line = (span: SourceSpan) => mapSpan(span).start.line;
    const checkpoint: DebugHook = async ({
      span,
      stops,
      executed,
      ...snapshot
    }) => {
      flush();
      const frames = school
        ? snapshot.frames.map((frame) =>
            frame.site ? { ...frame, site: mapSpan(frame.site) } : frame,
          )
        : snapshot.frames;
      post({
        kind: "step",
        point: {
          ...snapshot,
          frames,
          line: line(span),
          ...(executed ? { executedLine: line(executed) } : {}),
          ...(snapshot.explanation
            ? { explainedLine: line(snapshot.explanation.span) }
            : {}),
          inputs: nextInput,
          ...(stops ? { lines: [...new Set(stops.map(line))] } : {}),
        },
      });
      if (snapshot.phase !== "complete")
        await new Promise<void>((resolve) => {
          resume = resolve;
        });
    };
    // A debug session and its experiments start with the same sequence of
    // fractions. Ordinary execution and grading keep the default generator.
    let seed = data.debugSeed ?? 0;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const io: InterpreterIO = {
      ...(data.debug && data.debugSeed !== undefined ? { random } : {}),
      ...(data.debug ? { debug: checkpoint } : {}),
      ...(observer ? { observer } : {}),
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
    };
    let call = data.routine;
    if (data.debug && data.exercise?.contract) {
      const { test, contract } = data.exercise;
      const { explicit } = await import("@algo/challenge-engine");
      call =
        test.input === data.input && test.invocation
          ? test.invocation
          : explicit({ ...test, input: data.input }, contract).invocation!;
      inputLines.shift();
    }
    if (call) {
      const library = compileRoutines(
        source,
        edition,
        data.exercise?.libraries,
      );
      if (!library.ok) return report(library.diagnostic);
      if (call === "inspect")
        return post({ kind: "done", signatures: library.value.signatures });
      const result = await library.value.invoke(call, io);
      flush();
      if (!result.ok) return report(result.diagnostic);
      return post({
        kind: "done",
        invocation: result.value,
        ...(observer ? { summary: observer.summary() } : {}),
      });
    }
    const prepared = data.driver
      ? wrapRoutines(source, data.driver, edition)
      : { source };
    if ("diagnostic" in prepared) {
      report(prepared.diagnostic);
      return;
    }
    const compilation = compile(
      prepared.source,
      edition,
      data.exercise?.libraries,
    );
    if (!compilation.ok) {
      report(compilation.diagnostic);
      return;
    }

    const result = await run(compilation.value.program, io);

    flush();
    if (result.ok) {
      post({
        kind: "done",
        ...(observer ? { summary: observer.summary() } : {}),
      });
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
