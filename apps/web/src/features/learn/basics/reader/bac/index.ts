import { book as revision } from "./revision.js";
import { book as files } from "./files.js";
import { book as sorts } from "./sorts.js";
import { book as recursion } from "./recursion.js";
import { book as recurrences } from "./recurrences.js";
import { book as arithmetic } from "./arithmetic.js";
import { book as approximation } from "./approximation.js";
export const bacBooks = {
  diagonalSums: revision,
  honours: files,
  insertMark: sorts,
  recursiveSum: recursion,
  fiboTerm: recurrences,
  toBinary: arithmetic,
  areaEstimate: approximation,
};
export const bacPages = {
  ...revision,
  ...files,
  ...sorts,
  ...recursion,
  ...recurrences,
  ...arithmetic,
  ...approximation,
};
export type BacId = keyof typeof bacPages;
