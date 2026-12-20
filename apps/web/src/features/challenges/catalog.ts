import { first } from "./first.js";
import { modules } from "./modules.js";
import { recursion } from "./recursion.js";
import { lists } from "./lists.js";
import { advanced } from "./advanced.js";
import { stacks } from "./stacks.js";
import { school } from "./school.js";
import { exams } from "./exams.js";
import type { Challenge } from "./model.js";

// Exercise a large interval with an off-centre target to distinguish a
// midpoint search from a scan. Keep the first case as the visible example.
const values = Array.from({ length: 31 }, (_, i) => 2 * i).join("\n");
const extra: Record<string, [string, string][]> = {
  halve: [
    ["31\n" + values + "\n58", "Vrai"],
    ["31\n" + values + "\n3", "Faux"],
  ],
  halves: [
    ["31\n" + values + "\n58", "30"],
    ["31\n" + values + "\n3", "0"],
  ],
  threshold: [
    ["31\n57\n" + values, "29"],
    ["31\n3\n" + values, "2"],
  ],
  stackWord: [["ABCA", "Faux"]],
  reverse: [["7\n3\n4\n2\n1\n8\n9\n5", "5\n9\n8\n1\n2\n4\n3"]],
};
function probes(p: Challenge): Challenge {
  return extra[p.id] ? { ...p, cases: [...p.cases, ...extra[p.id]!] } : p;
}
export const catalog = [
  ...first,
  ...modules,
  ...recursion,
  ...lists,
  ...advanced,
  ...stacks,
  ...school,
  ...exams,
].map(probes);
