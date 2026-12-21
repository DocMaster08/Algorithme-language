import { collections, resolveLinks, type Collection } from "./collections.js";
import {
  libraryStorage,
  saveValue,
  readValue,
  type Reader,
} from "./storage.js";
import { challengeSchema, type Definition } from "@algo/challenge-engine";
import type { Challenge } from "./model.js";
import { localId, savedState } from "./progress.js";

export const definitionPrefix = "algo.private.definitions.v1.";
const openedKey = "algo.private.lastOpened.v1";
export type ExerciseState = ReturnType<typeof savedState>;
export type Match = Pick<Challenge, "id" | "title" | "track">;
export interface SavedExercise {
  id: string;
  definition: Definition;
  status: ExerciseState;
  number?: number;
  match?: Match;
}
export interface Sheet {
  collection?: Collection;
  key: string;
  created: number;
  items: SavedExercise[];
}

// Use the existing generation ID. Older imports and separately versioned
// definitions keep their own identities, even if the exercise text matches.
export function groupExercises(
  definitions: Definition[],
  status: (id: string) => ExerciseState,
) {
  const sheets = new Map<string, Sheet>();
  for (const d of definitions) {
    const id = localId(d);
    const batch = /^(ai-(\d{13})-\d+-\d+)-q(\d+)$/.exec(d.id);
    const key = batch ? d.track + "." + batch[1] + "." + d.revision : "imports";
    const sheet = sheets.get(key) ?? {
      key,
      created: Number(batch?.[2] ?? 0),
      items: [] as SavedExercise[],
    };
    const item: SavedExercise = { id, definition: d, status: status(id) };
    if (batch) item.number = Number(batch[3]);
    sheet.items.push(item);
    sheets.set(key, sheet);
  }
  for (const sheet of sheets.values())
    sheet.items.sort((a, b) =>
      a.id.localeCompare(b.id, "en", { numeric: true }),
    );
  return [...sheets.values()].sort(
    (a, b) => b.created - a.created || b.key.localeCompare(a.key),
  );
}

export function readDefinitions(storage: Reader) {
  const definitions: Definition[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(definitionPrefix)) continue;
    const saved = storage.getItem(key);
    if (!saved) continue;
    try {
      const parsed = challengeSchema.safeParse(JSON.parse(saved));
      if (parsed.success && definitionPrefix + localId(parsed.data) === key)
        definitions.push(parsed.data);
    } catch {
      // A single damaged entry must not hide other saved exercises.
    }
  }
  return definitions;
}

export function rememberOpened(id: string) {
  try {
    saveValue(openedKey, id);
  } catch {
    /* Optional shortcut. */
  }
}

export function resumeTarget(items: SavedExercise[], last: string | null) {
  const previous = items.find((i) => i.id === last);
  if (previous && previous.status !== "solved") return previous;
  return (
    items.find((i) => i.status === "started") ??
    items.find((i) => i.status === "viewed")
  );
}

export function searchable(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/gu, " ")
    .trim();
}

type Comparable = Pick<Challenge, "track" | "prompt" | "solution">;
function keys(item: Comparable) {
  // Keep operators, numeric constants, and whitespace inside string literals.
  const code = item.solution.replace(/\r\n?/g, "\n").trim();
  return [
    item.track + "-code-" + code,
    ...item.prompt.map((s, i) => item.track + "-" + i + "-" + searchable(s)),
  ];
}

// Possible matches are links only. Never combine tests, scores or drafts.
export function matchIndex(catalog: Challenge[], definitions: Definition[]) {
  const index = new Map<string, Match[]>();
  function add(item: Comparable & Match) {
    for (const key of keys(item)) {
      const found = index.get(key) ?? [];
      if (found.length < 2) found.push(item);
      index.set(key, found);
    }
  }
  catalog.forEach(add);
  for (const d of definitions) add({ ...d, id: localId(d) });
  return (d: Definition) => {
    const id = localId(d);
    for (const key of keys(d)) {
      const match = index.get(key)?.find((m) => m.id !== id);
      if (match) return match;
    }
  };
}

export function loadLibrary(catalog: Challenge[]) {
  const definitions = readDefinitions(libraryStorage());
  const available = new Map(definitions.map((d) => [localId(d), d]));
  const sheets: Sheet[] = [];
  for (const c of collections()) {
    if (c.items.some((i) => !available.has(i.id))) continue;
    const items = c.items.map(({ id }, i): SavedExercise => {
      const definition = available.get(id)!;
      available.delete(id);
      let status: ExerciseState = savedState(id);
      if (status === "solved" && resolveLinks(c, id).stale) status = "started";
      return { id, definition, number: i + 1, status };
    });
    sheets.push({ key: c.id, created: c.created, items, collection: c });
  }
  sheets.push(...groupExercises([...available.values()], savedState));
  sheets.sort((a, b) => b.created - a.created);
  const match = matchIndex(catalog, definitions);
  const items = sheets.flatMap((s) => s.items);
  for (const item of items) {
    const similar = match(item.definition);
    if (similar) item.match = similar;
  }
  const last = readValue(openedKey);
  const recent = sheets.find(
    (sheet) => sheet.created && sheet.items.some((item) => item.id === last),
  );
  // When the last question passed, continue the same sheet before jumping
  // to an unrelated draft. Imported files are independent exercises.
  const resume =
    recent &&
    (resumeTarget(recent.items, last) ??
      recent.items.find((item) => item.status === "new"));
  return { sheets, items, resume: resume ?? resumeTarget(items, last) };
}

// Only the study level and the fingerprint leave this function. The original
// paste can contain personal information and never goes into the index.
export async function sheetKey({
  track,
  text,
}: {
  track: Challenge["track"];
  text: string;
}) {
  try {
    const input = text
      .trim()
      .replace(/\r\n?/g, "\n")
      .replace(/[ \t]+$/gm, "");
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(input),
    );
    return (
      "algo.private.source.v1." +
      track +
      "." +
      Array.from(new Uint8Array(digest), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("")
    );
  } catch {
    // An insecure development origin can lack Web Crypto.
  }
}

export function rememberSheet(key: string | undefined, id: string) {
  try {
    if (key) saveValue(key, id);
  } catch {
    /* The validated definition is already saved. */
  }
}

export function previousSheet(key: string | undefined) {
  try {
    if (!key) return;
    const id = readValue(key);
    if (!id) return;
    const sheet = loadLibrary([]).sheets.find((s) =>
      s.items.some((i) => i.id === id),
    );
    if (!sheet?.created) return;
    const target =
      resumeTarget(sheet.items, readValue(openedKey)) ??
      sheet.items.find((i) => i.status !== "solved") ??
      sheet.items[0]!;
    return {
      target,
      count: sheet.items.length,
      passed: sheet.items.filter((i) => i.status === "solved").length,
    };
  } catch {
    /* This shortcut is optional if local storage is unavailable. */
  }
}
