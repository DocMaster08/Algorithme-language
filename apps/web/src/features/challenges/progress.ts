import { restoreDraft, type Draft } from "../learn/basics/projects.js";
import type { Challenge } from "./model.js";

export interface Entry {
  position: number;
  completed: boolean;
  revealed: boolean;
  draft: Draft;
}

const prefix = "algo.challenges.v1.";
const cache = new Map<string, Entry>();

export function restore(value: unknown, sample: string): Entry {
  const saved = value as Partial<Entry> | null;
  const draft = restoreDraft(saved?.draft);
  if (typeof saved?.draft?.input !== "string") draft.input = sample;
  const completed = saved?.completed === true;
  return {
    completed,
    position: completed && draft.source && saved?.position === 1 ? 1 : 0,
    revealed: saved?.revealed === true,
    draft,
  };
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

export function state({ completed, revealed, draft }: Entry) {
  if (completed) return "solved";
  if (revealed) return "viewed";
  if (draft.source.trim() || draft.declarations.length) return "started";
  return "new";
}
