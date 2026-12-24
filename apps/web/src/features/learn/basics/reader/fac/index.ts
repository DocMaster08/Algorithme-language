import { book as foundations } from "./foundations.js";
export const facBooks = { facMarks: foundations };
export const facPages = { ...foundations };
export type FacId = keyof typeof facPages;
