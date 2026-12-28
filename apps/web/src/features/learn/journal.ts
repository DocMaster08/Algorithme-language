import { progressStore } from "../challenges/storage.js";
import { problems, type Text } from "./course.js";
import { restore } from "./progress.js";
import type { Language } from "../../editor/text.js";
export interface Entry {
  draft?: string;
  backup?: string;
  review?: { draft?: string; backup?: string; hints: number };
  prediction?: number;
  stage?: "observe" | "code";
  hints: number;
  passed?: number;
  independent?: boolean;
  due?: number;
  reviews: number;
}
interface Journal {
  language: Language;
  last?: string;
  entries: Record<string, Entry>;
  attempts: {
    time: number;
    id: string;
    success: boolean;
    helped: boolean;
    review: boolean;
  }[];
}
const key = "algo.learn.course.v1";
const day = 86400000;
export function loadJournal(): Journal {
  const old = restore();
  const result: Journal = { language: old.language, entries: {}, attempts: [] };
  try {
    const data = JSON.parse(progressStore.getItem(key, result) ?? "null");
    if (!data) {
      if (old.choice) {
        result.last = "find9";
        result.entries.find9 = { hints: 0, reviews: 0 };
      }
      return result;
    }
    if (data.language === "en" || data.language === "fr")
      result.language = data.language;
    for (const item of problems) {
      if (item.id === data.last) result.last = item.id;
      const saved = data.entries?.[item.id];
      if (!saved || typeof saved !== "object") continue;
      const entry: Entry = {
        hints: Number.isInteger(saved.hints)
          ? Math.min(item.hints.length, Math.max(0, saved.hints))
          : 0,
        reviews: Number.isInteger(saved.reviews)
          ? Math.max(0, saved.reviews)
          : 0,
      };
      if (typeof saved.draft === "string") entry.draft = saved.draft;
      if (typeof saved.backup === "string") entry.backup = saved.backup;
      if (saved.review && Number.isInteger(saved.review.hints)) {
        entry.review = {
          hints: Math.max(0, Math.min(item.hints.length, saved.review.hints)),
        };
        for (const field of ["draft", "backup"] as const)
          if (typeof saved.review[field] === "string")
            entry.review[field] = saved.review[field];
      }
      if (saved.stage === "observe" || saved.stage === "code")
        entry.stage = saved.stage;
      if (
        Number.isInteger(saved.prediction) &&
        item.guide?.options[saved.prediction]
      )
        entry.prediction = saved.prediction;
      if (entry.stage === "observe" && entry.prediction === undefined)
        delete entry.stage;
      if (Number.isFinite(saved.passed)) entry.passed = saved.passed;
      if (Number.isFinite(saved.due)) entry.due = saved.due;
      entry.independent = saved.independent === true;
      result.entries[item.id] = entry;
    }
    if (Array.isArray(data.attempts))
      result.attempts = data.attempts
        .filter(
          (a: Journal["attempts"][number]) => a && Number.isFinite(a.time),
        )
        .slice(-500);
  } catch {
    /* The lesson also works without persistent storage. */
  }
  return result;
}
// A course language change must never rewrite an older Practice snapshot.
const languageKey = "algo.language";
export const journal = loadJournal();
export function restoreLanguage() {
  try {
    const saved = localStorage.getItem(languageKey);
    if (saved === "fr" || saved === "en") journal.language = saved;
  } catch {
    /* loadJournal already has the language for this session. */
  }
}
restoreLanguage();
export function setLanguage(language: Language) {
  journal.language = language;
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    /* In-memory fallback. */
  }
}
export const t = (en: string, fr: string) =>
  journal.language === "fr" ? fr : en;
export const local = (text: Text) => t(...text);
export function persist() {
  try {
    progressStore.setItem(key, JSON.stringify(journal), journal);
    return true;
  } catch {
    return false;
  }
}
export function record(
  id: string,
  success: boolean,
  helped: boolean,
  review = false,
) {
  const entry = journal.entries[id]!;
  const time = Date.now();
  journal.attempts.push({ id, time, success, helped, review });
  journal.attempts = journal.attempts.slice(-500);
  if (success) {
    if (review) delete entry.review;
    entry.passed ??= time;
    if (!helped) entry.independent = true;
    // Replaying the same solved review must not advance multiple intervals.
    const scheduledReview =
      review && entry.due !== undefined && entry.due <= time;
    if (scheduledReview) entry.reviews = helped ? 0 : entry.reviews + 1;
    if (!entry.due || scheduledReview)
      entry.due =
        time + day * (helped ? 1 : [3, 7, 14][Math.min(2, entry.reviews)]!);
  }
  persist();
}
export function dueItems() {
  return problems
    .filter((p) => (journal.entries[p.id]?.due ?? Infinity) <= Date.now())
    .sort((a, b) => journal.entries[a.id]!.due! - journal.entries[b.id]!.due!);
}
