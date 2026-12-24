import { pageReadings } from "./reader/curriculum.js";
import { unitReadings } from "./syllabus.js";

export const readings = {
  ...unitReadings,
  ...pageReadings,
};
export type ReadingId = keyof typeof readings;
