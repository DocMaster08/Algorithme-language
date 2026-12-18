import type { Guidance } from "./guidance.js";
import { SourceSpan } from "../frontend/token.js";

export class SemanticError extends Error {
  constructor(
    message: string,
    public readonly span: SourceSpan,
    public readonly guidance?: Guidance,
  ) {
    super(message);
    this.name = "SemanticError";
  }
}
