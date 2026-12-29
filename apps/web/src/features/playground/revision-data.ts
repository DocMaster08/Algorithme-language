// Only local metadata is eligible for this store. In particular, do not
// accept source, answers, arbitrary prompt strings or account identifiers.
export const revisionKey = "algo.xray.revision.v1";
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
  prompt?: string;
}
const month = 30 * 86400000;
export function historyOf(value: unknown, now = Date.now()): Observation[] {
  if (!Array.isArray(value)) return [];
  return value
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
    .slice(-80)
    .map(({ skill, school, correct, time, prompt }) => ({
      skill,
      school,
      correct,
      time,
      ...(typeof prompt === "string" && /^p[0-9a-z]{1,7}$/.test(prompt)
        ? { prompt }
        : {}),
    }));
}
export function decodeHistory(raw: string | null) {
  try {
    return historyOf(JSON.parse(raw ?? "[]"));
  } catch {
    return [];
  }
}

// A stale tab contributes only observations added since its last read.
// It must never restore a cleared or expired history.
export function reconcileHistory(
  before: string | null,
  current: string | null,
  value: string,
) {
  const incoming = decodeHistory(value);
  if (before === current) return JSON.stringify(incoming);

  const old = new Set(decodeHistory(before).map((e) => JSON.stringify(e)));
  const rows = [
    ...decodeHistory(current),
    ...incoming.filter((e) => !old.has(JSON.stringify(e))),
  ];
  return JSON.stringify(rows.sort((a, b) => a.time - b.time).slice(-80));
}
