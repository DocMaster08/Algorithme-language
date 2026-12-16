import { SourceSpan } from "../frontend/token.js";

export class SemanticError extends Error {
  constructor(
    message: string,
    public readonly span: SourceSpan,
  ) {
    super(message);
    this.name = "SemanticError";
  }
}
