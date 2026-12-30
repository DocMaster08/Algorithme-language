import type { Attempt } from "./attempt.js";
import {
  maxTopics,
  questionKey,
  type Paper,
  type Question,
  type Settings,
} from "./generate.js";
import type { Topic } from "./bank.js";
import { hasVariant } from "./variants.js";

export function weakTopics(a: Attempt) {
  const gaps = new Map<Topic, number>();
  a.result?.marks.forEach((m, i) => {
    const q = a.paper.questions[i]!;
    if (m.parts.some((part) => part.passed < part.count))
      gaps.set(q.primary, (gaps.get(q.primary) ?? 0) + q.marks - m.earned);
  });
  return [...gaps].sort((a, b) => b[1] - a[1]).map(([topic]) => topic);
}
// Hand back an editable preview. Neither navigation nor a retry starts a clock.
export function retest(
  a: Attempt,
  seed: number,
  seen: ReadonlySet<string>,
  index?: number,
) {
  if (!a.result || !a.submitted) return;
  const settings: Settings = {
    ...a.paper.settings,
    difficulty: 0,
    topics: weakTopics(a).slice(0, maxTopics),
  };
  if (index === undefined)
    return settings.topics.length ? { settings, seed, open: false } : undefined;
  const original = a.paper.questions[index];
  if (!original || !hasVariant(original.id)) return;
  const q: Question = { ...original, marks: 20, variant: !original.variant };
  q.familiar = seen.has(questionKey(q));
  settings.topics = [q.primary];
  settings.minutes = q.minutes <= 25 ? 30 : 60;
  const review = Math.ceil(q.minutes / 25) * 5;
  const paper: Paper = {
    version: 1,
    settings: structuredClone(settings),
    seed,
    questions: [q],
    working: q.minutes,
    review,
    duration: q.minutes + review + settings.extra,
  };
  return { settings, seed, open: false, result: { paper } };
}
