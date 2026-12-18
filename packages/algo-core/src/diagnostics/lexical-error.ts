import type { Guidance } from "./guidance.js";
import type { SourceSpan } from "../frontend/token.js";

export class LexicalError extends Error {
  constructor(
    message: string,
    public readonly span: SourceSpan,
    public readonly guidance?: Guidance,
  ) {
    super(message);

    this.name = "LexicalError";
  }
}
