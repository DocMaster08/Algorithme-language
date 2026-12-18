import type { Diagnostic, DeclarationRow } from "@algo/core";

export interface RunRequest {
  readonly source: string;
  readonly declarations?: readonly DeclarationRow[];
  readonly input: string;
}

export type RunResult =
  | { kind: "done" }
  | { kind: "diagnostic"; diagnostic: Diagnostic; row?: number }
  | { kind: "error"; message: string };

export type RunMessage = RunResult | { kind: "output"; text: string };
