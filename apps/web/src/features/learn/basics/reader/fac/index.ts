import { book as foundations } from "./foundations.js";
import { book as modules } from "./modules.js";
import { book as strings } from "./strings.js";
export const facBooks = {
  facMarks: foundations,
  facPpcm: modules,
  facMirror: strings,
};
export const facPages = { ...foundations, ...modules, ...strings };
export type FacId = keyof typeof facPages;
