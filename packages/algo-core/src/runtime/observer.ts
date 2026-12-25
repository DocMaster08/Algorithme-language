import type { Statement, SubprogramDeclaration } from "../frontend/ast.js";
import type { TokenKind } from "../frontend/token.js";
import type { Location, Value } from "./values.js";
import type { FileHandle } from "./files.js";

/** Optional synchronous hooks. Locations are identities, including Var aliases.
 * Observe only successful execution paths. A runtime error ends the trace. */
export interface ExecutionObserver {
  begin(statement: Statement): void;
  end(returning: boolean): void;
  iteration(): void;
  enter(
    subprogram: SubprogramDeclaration,
    parameters: ReadonlyMap<string, Location>,
  ): void;
  exit(result: Location | undefined, returned?: Value): void;
  member(child: Location, parent: Location, key: string): void;
  read(location: Location): void;
  write(
    location: Location,
    value: Value,
    source: "input" | "assignment" | "allocation" | "builtin" | "counter",
  ): void;
  binary(operator: TokenKind, left: Value, right: Value): void;
  builtin(name: string, args: readonly Value[]): void;
  file(action: "read" | "write", handle: FileHandle): void;
  output(): void;
  /** Direct invocation exposes caller storage and the return value without Écrire. */
  resultSlot?(slot: Location): void;
  invoked?(argumentSizes: readonly number[]): void;
}
