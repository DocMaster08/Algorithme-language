import type { DebugPoint } from "../../execution/protocol.js";
import { clearLocalRevision, progressStore } from "../challenges/storage.js";
import type { Answer } from "./prediction.js";

import {
  decodeHistory,
  revisionKey as key,
  skills,
  type Skill,
  type Observation,
} from "./revision-data.js";
export {
  historyOf,
  skills,
  type Observation,
  type Skill,
} from "./revision-data.js";

export function revisionHistory() {
  try {
    const raw = progressStore.getItem(key);
    const records = decodeHistory(raw);
    if (raw !== null && raw !== JSON.stringify(records))
      progressStore.setItem(key, JSON.stringify(records));
    return records;
  } catch {
    return [];
  }
}

// Identify the form of the question, ignoring names, literal values,
// indentation and comments. Replaying a loop or renaming a variable
// cannot establish transfer. Never persist the statement or the answer.
export function promptId(line: string) {
  const shape = line
    .replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, "S")
    .split("//")[0]!
    .replace(/<-|:=/g, "←")
    .replace(/[\p{L}_][\p{L}\p{N}_]*/gu, "v")
    .replace(/\d+/g, "n")
    .replace(/\s/g, "");
  let id = 0;
  for (const char of shape) id = (Math.imul(id, 31) + char.charCodeAt(0)) >>> 0;
  return "p" + id.toString(36);
}
export function observe(
  skill: Skill,
  school: boolean,
  correct: boolean,
  prompt?: string,
) {
  try {
    const records = revisionHistory();
    records.push({
      skill,
      school,
      correct,
      time: Date.now(),
      ...(prompt ? { prompt } : {}),
    });
    progressStore.setItem(key, JSON.stringify(records.slice(-80)));
  } catch {
    /* Revision is optional when device storage is unavailable. */
  }
}
export const clearRevision = clearLocalRevision;
export function recommendations(history: Observation[]) {
  return skills
    .flatMap((skill) =>
      [true, false].flatMap((school) => {
        let misses = 0,
          total = 0,
          time = 0;
        let first: string | undefined;
        let last: string | undefined;
        for (const e of history) {
          if (e.skill !== skill || e.school !== school) continue;
          last = e.prompt;
          if (!e.correct) {
            misses++;
            total++;
            time = e.time;
            first = undefined;
          } else if (misses && e.prompt && first !== e.prompt) {
            if (first) {
              misses = total = 0;
              first = undefined;
            } else {
              first = e.prompt;
              total++;
            }
          }
        }
        return misses >= 2
          ? [{ skill, school, misses, total, time, improving: !!first, last }]
          : [];
      }),
    )
    .sort((a, b) => b.misses - a.misses || b.time - a.time);
}
export function predictionSkill(
  points: readonly DebugPoint[],
  answer: Answer,
): Skill {
  const point = points[answer.index]!;
  const prompt = point.prompt!;
  if (prompt.kind === "if") return "condition";
  if (prompt.kind === "loop") return "loop";
  if (prompt.kind === "return") return "return";
  if (prompt.kind === "write") return "output";
  if (prompt.kind !== "assign") return "assignment";
  const target = prompt.target;
  const action = points[answer.end]?.explanation?.action;
  const expr = action?.kind === "assign" ? action.expression : "";
  if (target.includes("[") || expr.includes("[")) return "index";
  if (/\^\s*(?:\.|$)/.test(target) || /\^\s*(?:\.|$)/.test(expr))
    return "pointer";
  if (
    point.frames[0]?.cells.some(
      (c) => c.byReference && c.name.toLowerCase() === target.toLowerCase(),
    )
  )
    return "reference";
  return "assignment";
}
