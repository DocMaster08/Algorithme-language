
import type { SourceSpan } from "../frontend/token.js";

export class LexicalError extends Error {
    constructor(
        message: string,
        public readonly span: SourceSpan,
    ) {
        super(message);

        this.name = "LexicalError";
    }
}
