import { book as revision } from "./revision.js";
import { book as files } from "./files.js";
export const bacBooks = { diagonalSums: revision, honours: files };
export const bacPages = { ...revision, ...files };
export type BacId = keyof typeof bacPages;
