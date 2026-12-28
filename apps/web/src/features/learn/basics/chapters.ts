import { units } from "./syllabus.js";

import type { StepId } from "./course.js";
import { missionSteps, type Mission } from "./mission.js";

export const unitSteps = missionSteps(units);
const missions = units;
export type MissionId = keyof typeof missions;
export function isMission(id: StepId): id is MissionId {
  return Object.hasOwn(missions, id);
}
export function getMission(id: MissionId): Mission {
  return missions[id];
}

export { reviews } from "./reviews.js";
