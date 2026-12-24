import { book as revision } from "./revision.js";
import { book as files } from "./files.js";
import { book as sorts } from "./sorts.js";
export const bacBooks = {
  diagonalSums: revision,
  honours: files,
  insertMark: sorts,
};
export const bacPages = { ...revision, ...files, ...sorts };
export type BacId = keyof typeof bacPages;
