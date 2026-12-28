import type { DebugPoint } from "../../execution/protocol.js";
import { progressStore } from "../challenges/storage.js";
import type { Answer } from "./prediction.js";

export const skills = [
  "assignment",
  "condition",
  "loop",
  "output",
  "index",
  "return",
  "reference",
  "pointer",
] as const;
export type Skill = (typeof skills)[number];
export interface Observation {
  skill: Skill;
  school: boolean;
  correct: boolean;
  time: number;
}
const key = "algo.xray.revision.v1";
const month = 30 * 86400000;
export function historyOf(value: unknown, now = Date.now()): Observation[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-80)
    .filter(
      (e) =>
        e &&
        skills.includes(e.skill) &&
        typeof e.school === "boolean" &&
        typeof e.correct === "boolean" &&
        Number.isFinite(e.time) &&
        e.time <= now &&
        now - e.time < month,
    )
    .map(({ skill, school, correct, time }) => ({
      skill,
      school,
      correct,
      time,
    }));
}
export function revisionHistory() {
  try {
    return historyOf(JSON.parse(progressStore.getItem(key) ?? "[]"));
  } catch {
    return [];
  }
}
export function observe(skill: Skill, school: boolean, correct: boolean) {
  try {
    const records = revisionHistory();
    records.push({ skill, school, correct, time: Date.now() });
    progressStore.setItem(key, JSON.stringify(records.slice(-80)));
  } catch {
    /* Revision is optional when device storage is unavailable. */
  }
}
export function recommendations(history: Observation[]) {
  return skills
    .flatMap((skill) => {
      const recent = history.filter((e) => e.skill === skill).slice(-8);
      // Two new independent successes retire earlier errors, including when
      // another mistake occurs after the recovery.
      let start = 0;
      for (let i = 1; i < recent.length; i++)
        if (recent[i]!.correct && recent[i - 1]!.correct) start = i + 1;
      const active = recent.slice(start);
      const errors = active.filter((e) => !e.correct);
      if (errors.length < 2) return [];
      const last = errors.at(-1)!;
      return [
        {
          skill,
          school: last.school,
          misses: errors.length,
          total: active.length,
          time: last.time,
          improving: active.at(-1)!.correct,
        },
      ];
    })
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
