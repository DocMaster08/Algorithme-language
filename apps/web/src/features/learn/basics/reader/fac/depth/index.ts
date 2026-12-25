import { extend as foundations } from "./foundations.js";
import { extend as modules } from "./modules.js";
import { extend as strings } from "./strings.js";
import { extend as records } from "./records.js";
import { extend as recursion } from "./recursion.js";
import { extend as lists } from "./lists.js";
import { extend as buffers } from "./buffers.js";
import type { Course } from "./kit.js";
export function deepen(p: Course) {
  foundations(p);
  modules(p);
  strings(p);
  records(p);
  recursion(p);
  lists(p);
  buffers(p);
}
