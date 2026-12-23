import { isMission } from "./chapters.js";
import { missionView, missionFeedback } from "./mission-view.js";
import { isArrayStep } from "./array-steps.js";
import { arrayActivity, arrayPrompt } from "./arrays.js";
import { loopActivity, loopPrompt, isLoop } from "./loops.js";
import { isProject } from "./projects.js";
import {
  conditionalActivity,
  conditionalPrompt,
  isConditional,
} from "./conditions.js";
import { local } from "../journal.js";
import { steps, type Step, type StepId } from "./course.js";
import { finished, type Attempt } from "./progress.js";
export function feedback(id: StepId, attempt: Attempt) {
  const step: Step = steps[id];

  if (finished(id, attempt)) return local(step.success);
  if (isMission(id)) return missionFeedback(id, attempt);
  if (attempt.mistake !== undefined) {
    return local(step.retry ?? step.start);
  }
  if (attempt.hint) return local(step.hint);
  if (attempt.position && isArrayStep(id))
    return arrayPrompt(id, attempt.position) ?? local(step.start);
  if (attempt.position && isLoop(id))
    return loopPrompt(id, attempt.position) ?? local(step.start);
  if (attempt.position && isConditional(id))
    return conditionalPrompt(id, attempt.position) ?? local(step.start);
  return local(step.start);
}
export function activity(id: StepId, attempt: Attempt) {
  if (isProject(id)) throw new Error("Projects use the full editor");
  if (isMission(id)) return missionView(id, attempt);
  if (isArrayStep(id)) return arrayActivity(id, attempt);
  if (isLoop(id)) return loopActivity(id, attempt);
  if (isConditional(id)) return conditionalActivity(id, attempt);
  throw Error("This lesson uses the chapter reader.");
}
