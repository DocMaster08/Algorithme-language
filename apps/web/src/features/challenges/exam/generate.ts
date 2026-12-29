import type { Track } from "../../learn/basics/outline.js";
import { bank, type Item, type Topic } from "./bank.js";
import { hasVariant } from "./variants.js";

export const durations = [30, 60, 90] as const;
export const extraTime = [0, 10, 20, 30] as const;
export type Settings = {
  track: Track;
  topics: Topic[];
  minutes: (typeof durations)[number];
  extra: (typeof extraTime)[number];
  difficulty: 0 | 1 | 2 | 3;
};
export const maxTopics = 5;
export function defaults(track: Track): Settings {
  return { track, topics: [], minutes: 60, extra: 0, difficulty: 0 };
}
export const topicsFor = (track: Track) => [
  ...new Set(
    bank.filter((i) => i.challenge.track === track).map((i) => i.primary),
  ),
];
export function eligible(s: Settings) {
  return bank.filter(
    ({ challenge, primary }) =>
      challenge.track === s.track &&
      (!s.difficulty || challenge.difficulty === s.difficulty) &&
      (!s.topics.length || s.topics.includes(primary)),
  );
}

// The public preview never includes source, answers, or example data.
export type Question = {
  id: string;
  variant: boolean;
  primary: Topic;
  also: Topic[];
  needs: Topic[];
  minutes: number;
  difficulty: 1 | 2 | 3;
  familiar: boolean;
  marks: number;
};
type History = {
  // Original IDs are also used for existing catalog attempts.
  seen?: ReadonlySet<string>;
  avoid?: ReadonlySet<string>;
};
export function questionKey(q: Pick<Question, "id" | "variant">) {
  return q.id + (q.variant ? ":alt" : "");
}
type Candidate = Omit<Question, "marks"> & { family: string; priority: number };
type Choice = {
  items: Candidate[];
  mask: number;
  minutes: number;
  value: number;
};
export type Paper = {
  version: 1;
  settings: Settings;
  seed: number;
  questions: Question[];
  working: number;
  review: number;
  duration: number;
};
export type Result =
  { paper: Paper } | { missing: Topic[]; minimum: number | null };

function points(items: Candidate[], total: number): Question[] {
  // Largest remainders keep integer marks summing to 20 even on short papers.
  const shares = items.map((q) => Math.floor((20 * q.minutes) / total));
  const order = items
    .map((q, i) => ({ i, remainder: (20 * q.minutes) % total }))
    .sort((a, b) => b.remainder - a.remainder);
  const left = 20 - shares.reduce((sum, x) => sum + x, 0);
  for (const { i } of order.slice(0, left)) shares[i] = shares[i]! + 1;
  return items.map(({ family, priority, ...q }, i) => ({
    ...q,
    marks: shares[i]!,
  }));
}

// One candidate per base problem. Solve a small multiple-choice knapsack
// over families, working time, requested skill coverage and question count.
// Extra time is an accommodation and must never buy extra questions.
export function generate(
  settings: Settings,
  seed: number,
  { seen = new Set(), avoid = new Set() }: History = {},
): Result {
  const available = topicsFor(settings.track);
  const selected = available.filter((t) => settings.topics.includes(t));
  if (
    !available.length ||
    selected.length !== settings.topics.length ||
    selected.length > maxTopics ||
    !durations.includes(settings.minutes) ||
    !extraTime.includes(settings.extra) ||
    ![0, 1, 2, 3].includes(settings.difficulty) ||
    !Number.isSafeInteger(seed)
  )
    throw Error("Invalid exam settings");
  const s = { ...settings, topics: selected };
  const work = (s.minutes * 5) / 6;
  const count = s.minutes / 20;
  const full = (1 << selected.length) - 1;
  const mask = (item: Pick<Item, "primary" | "also">) =>
    selected.reduce(
      (m, t, i) =>
        m | (item.primary === t || item.also.includes(t) ? 1 << i : 0),
      0,
    );
  const pool = eligible(s);
  const missing = selected.filter(
    (t) => !pool.some((i) => i.primary === t || i.also.includes(t)),
  );
  if (!pool.length || missing.length) return { missing, minimum: null };
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const groups = new Map<string, Candidate[]>();
  for (const { primary, challenge, also, needs, minutes, family } of pool) {
    const { id, difficulty } = challenge;
    const alt = questionKey({ id, variant: true });
    const variant =
      hasVariant(id) &&
      !avoid.has(alt) &&
      (avoid.has(id) || (seen.has(id) && (!seen.has(alt) || rand() < 0.5)));
    const key = variant ? alt : id;
    const familiar = seen.has(key);
    const row = {
      primary,
      id,
      variant,
      minutes,
      also: [...also],
      needs: [...needs],
      family,
      difficulty,
      familiar,
      priority:
        rand() -
        (familiar ? 22 : 0) -
        (avoid.has(key) ? 14 : 0) -
        (variant ? 1 : 0),
    };
    const members = groups.get(family) ?? [];
    members.push(row);
    groups.set(family, members);
  }
  const empty: Choice = { items: [], mask: 0, minutes: 0, value: 0 };
  const choices = new Map<string, Choice>([["0/0/0", empty]]);
  const shortest = new Map<number, number>([[0, 0]]);
  for (const members of groups.values()) {
    const old = [...choices.values()];
    const previous = [...shortest];
    for (const item of members) {
      const bits = mask(item);
      for (const [m, time] of previous) {
        const next = m | bits;
        if (!shortest.has(next) || shortest.get(next)! > time + item.minutes)
          shortest.set(next, time + item.minutes);
      }
      for (const before of old) {
        const minutes = before.minutes + item.minutes;
        if (minutes > work) continue;
        const coverage = before.mask | bits;
        const size = before.items.length + 1;
        const key = [minutes, coverage, size].join("/");
        const repeated = before.items.some((q) => q.primary === item.primary);
        const newLevel =
          !s.difficulty &&
          !before.items.some((q) => q.difficulty === item.difficulty);
        const value =
          before.value +
          item.priority -
          (repeated ? 4 : 0) +
          (newLevel ? 3 : 0);
        if ((choices.get(key)?.value ?? -Infinity) < value)
          choices.set(key, {
            minutes,
            mask: coverage,
            value,
            items: [...before.items, item],
          });
      }
    }
  }
  const score = (x: Choice) =>
    x.value - Math.abs(x.items.length - count) * 5 - (work - x.minutes) * 2;
  const best = [...choices.values()]
    .filter((x) => x.items.length && x.mask === full)
    .sort((a, b) => score(b) - score(a))[0];
  if (!best)
    return {
      missing: [],
      minimum: full
        ? (shortest.get(full) ?? null)
        : Math.min(...pool.map((p) => p.minutes)),
    };
  const working = best.minutes;
  const questions = points(
    best.items.sort(
      (a, b) => a.difficulty - b.difficulty || a.minutes - b.minutes,
    ),
    working,
  );
  const review = working === work ? s.minutes / 6 : Math.ceil(working / 25) * 5;
  return {
    paper: {
      version: 1,
      settings: s,
      seed,
      questions,
      working,
      review,
      duration: working + review + s.extra,
    },
  };
}
