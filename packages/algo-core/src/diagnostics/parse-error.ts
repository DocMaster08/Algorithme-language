import type { SourceSpan } from "../frontend/token.js";

export class ParseError extends Error {
  constructor(
    message: string,
    public readonly span: SourceSpan,
  ) {
    super(message);

    this.name = "ParseError";
  }
}
