import type {
  PreparedChallenge,
  TestInput,
  Expectation,
} from "@algo/challenge-engine";
import type { Driver } from "../grading/routines.js";
import type { Summary } from "@algo/grading";
import type {
  DebugSnapshot,
  Diagnostic,
  DeclarationRow,
  Invocation,
  InvocationResult,
  RoutineInfo,
} from "@algo/core";

export interface RunRequest {
  readonly debugSeed?: number;
  readonly definition?: unknown;
  readonly exercise?: {
    french: boolean;
    libraries?: string[];
    contract?: RoutineInfo;
    test: TestInput;
  };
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
      prepared?: PreparedChallenge;
      actual?: Expectation;
      signatures?: RoutineInfo[];
      invocation?: InvocationResult;
    }
  | { kind: "diagnostic"; diagnostic: Diagnostic; row?: number }
  | { kind: "error"; message: string; unavailable?: true };

// The web layer maps source spans back to the code visible in the editor.
export type DebugPoint = Omit<DebugSnapshot, "span" | "stops" | "executed"> & {
  readonly line: number;
  readonly inputs: number;
  readonly executedLine?: number;
  readonly explainedLine?: number;
  readonly lines?: readonly number[];
};
export type WorkerRequest = RunRequest & { debug?: boolean };
export type RunMessage =
  | { kind: "step"; point: DebugPoint }
  | RunResult
  | { kind: "output"; text: string };
