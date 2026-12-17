import type { Diagnostic } from "@algo/core";

export interface RunRequest {
  readonly source: string;
  readonly input: string;
}

export type RunResult =
  | { kind: "done" }
  | { kind: "diagnostic"; diagnostic: Diagnostic }
  | { kind: "error"; message: string };

export type RunMessage = RunResult | { kind: "output"; text: string };
