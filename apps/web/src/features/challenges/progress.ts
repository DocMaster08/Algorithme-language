import { restoreDraft, type Draft } from "../learn/basics/projects.js";
import type { Challenge } from "./model.js";

export interface Work {
  position: number;
  completed: boolean;
  draft: Draft;
  methodChecked?: boolean;
  edited?: boolean;
}
export interface Entry extends Work {
  revealed: boolean;
  mode?: "routine" | "program";
  routine?: Work;
}

const prefix = "algo.challenges.v1.";
const cache = new Map<string, Entry>();

function restoreWork(value: unknown, sample: string): Work {
  const saved = value as Partial<Entry> | null;
  const draft = restoreDraft(saved?.draft);
  if (typeof saved?.draft?.input !== "string") draft.input = sample;
  const completed = saved?.completed === true;
  return {
    completed,
    position: completed && draft.source && saved?.position === 1 ? 1 : 0,
    methodChecked: saved?.methodChecked === true,
    edited: saved?.edited === true,
    draft,
  };
}

export function restore(value: unknown, sample: string): Entry {
  const saved = value as Partial<Entry> | null;
  const result: Entry = {
    ...restoreWork(saved, sample),
    revealed: saved?.revealed === true,
  };
  if (saved?.mode === "routine" || saved?.mode === "program")
    result.mode = saved.mode;
  if (saved?.routine) result.routine = restoreWork(saved.routine, sample);
  return result;
}

export function activeWork(
  entry: Entry,
  starter: string | undefined,
  sample: string,
): Work {
  if (!starter) return entry;
  entry.mode ??=
    entry.draft.source || entry.draft.declarations.length
      ? "program"
      : "routine";
  if (entry.mode === "program") return entry;
  return (entry.routine ??= restoreWork(
    { draft: { source: starter, input: sample } },
    sample,
  ));
}

export function entry(p: Challenge) {
  const cached = cache.get(p.id);
  if (cached) return cached;
  let data: unknown;
  try {
    data = JSON.parse(localStorage.getItem(prefix + p.id) ?? "null");
  } catch {
    /* Malformed or unavailable storage. */
  }
  const result = restore(data, p.cases[0]![0]);
  cache.set(p.id, result);
  return result;
}

export function save(p: Challenge) {
  try {
    localStorage.setItem(prefix + p.id, JSON.stringify(entry(p)));
    return true;
  } catch {
    return false;
  }
}

export function state({ completed, revealed, draft, routine }: Entry) {
  if (completed) return "solved";
  if (revealed) return "viewed";
  if (routine?.edited || draft.source.trim() || draft.declarations.length)
    return "started";
  return "new";
}
