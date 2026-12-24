import { book as foundations } from "./foundations.js";
import { book as modules } from "./modules.js";
import { book as strings } from "./strings.js";
import { book as structures } from "./structures.js";
export const facBooks = {
  facMarks: foundations,
  facPpcm: modules,
  facMirror: strings,
  facPay: structures,
};
export const facPages = {
  ...foundations,
  ...modules,
  ...strings,
  ...structures,
};
export type FacId = keyof typeof facPages;
