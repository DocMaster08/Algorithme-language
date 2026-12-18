import type { Step } from "./course.js";
import type { Text } from "../course.js";

// Each index is the correct control for one turn of a multi-part activity.
export function step(
  title: Text,
  prompt: Text,
  answer: number[],
  start: Text,
  hint: Text,
  retry: Text,
  success: Text,
): Step {
  return { title, prompt, answer, start, hint, retry, success };
}
