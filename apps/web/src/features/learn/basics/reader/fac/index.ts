import { book as foundations } from "./foundations.js";
import { book as modules } from "./modules.js";
export const facBooks = { facMarks: foundations, facPpcm: modules };
export const facPages = { ...foundations, ...modules };
export type FacId = keyof typeof facPages;
