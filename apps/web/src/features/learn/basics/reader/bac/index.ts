import { book as revision } from "./revision.js";
export const bacBooks = { diagonalSums: revision };
export const bacPages = { ...revision };
export type BacId = keyof typeof bacPages;
