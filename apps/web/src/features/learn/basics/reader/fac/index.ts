import { book as foundations } from "./foundations.js";
import { book as modules } from "./modules.js";
import { book as strings } from "./strings.js";
import { book as structures } from "./structures.js";
import { book as recursion } from "./recursion.js";
import { book as lists } from "./lists.js";
export const facBooks = {
  facMarks: foundations,
  facPpcm: modules,
  facMirror: strings,
  facPay: structures,
  facFib: recursion,
  facLength: lists,
};
export const facPages = {
  ...foundations,
  ...modules,
  ...strings,
  ...structures,
  ...recursion,
  ...lists,
};
export type FacId = keyof typeof facPages;
