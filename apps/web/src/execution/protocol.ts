import type { Driver } from "../grading/routines.js";
import type { Summary } from "../grading/trace.js";
import type {
  Diagnostic,
  DeclarationRow,
  Invocation,
  InvocationResult,
  RoutineInfo,
} from "@algo/core";

export interface RunRequest {
  readonly routine?: "inspect" | Invocation;
  readonly driver?: Driver;
  readonly trace?: true;
  readonly source: string;
  readonly declarations?: readonly DeclarationRow[];
  readonly input: string;
}

export type RunResult =
  | {
      kind: "done";
      summary?: Summary;
      signatures?: RoutineInfo[];
      invocation?: InvocationResult;
    }
  | { kind: "diagnostic"; diagnostic: Diagnostic; row?: number }
  | { kind: "error"; message: string };

export type RunMessage = RunResult | { kind: "output"; text: string };
