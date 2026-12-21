import { z } from "zod";
import { assembleDeclarations } from "@algo/core";
import type { Definition, PreparedChallenge } from "@algo/challenge-engine";
import {
  commit,
  listValues,
  readValue,
  type AttemptRecord,
} from "./storage.js";
import { localId } from "./progress.js";

export const collectionPrefix = "collection.";
export const acceptedPrefix = "passed.";
export const collectionSchema = z.strictObject({
  id: z.string().regex(/^[a-zA-Z0-9-]{1,100}$/),
  name: z.string().trim().min(1).max(100),
  created: z.int().min(0).max(8640000000000000),
  items: z
    .array(z.strictObject({ id: z.string(), needs: z.array(z.string()) }))
    .min(1)
    .max(100),
});
export type Collection = z.infer<typeof collectionSchema>;
export function collections() {
  return listValues(collectionPrefix)
    .flatMap((raw) => {
      const result = collectionSchema.safeParse(raw);
      return result.success ? [result.data] : [];
    })
    .sort((a, b) => b.created - a.created);
}
export function collectionFor(id: string) {
  return collections().find((c) => c.items.some((item) => item.id === id));
}
export const identifier = (name: string) => name.normalize("NFC").toLowerCase();
export function checkCollection(c: Collection, definitions: Definition[]) {
  const byId = new Map(definitions.map((d) => [localId(d), d]));
  const prior = new Map<string, Set<string>>();
  const track = byId.get(c.items[0]!.id)?.track;
  for (const { id, needs } of c.items) {
    const d = byId.get(id);
    if (!d || d.track !== track || prior.has(id)) throw Error("members");
    const ancestors = new Set<string>();
    if (new Set(needs).size !== needs.length) throw Error("dependencies");
    for (const key of needs) {
      const earlier = prior.get(key);
      if (!earlier || !byId.get(key)?.routine) throw Error("dependencies");
      ancestors.add(key);
      for (const parent of earlier) ancestors.add(parent);
    }
    const names = [...ancestors].map((key) =>
      identifier(byId.get(key)!.routine!),
    );
    if (d.routine) names.push(identifier(d.routine));
    if (new Set(names).size !== names.length) throw Error("dependencies");
    prior.set(id, ancestors);
  }
}
export async function saveCollection(
  value: Collection,
  definitions: Definition[],
) {
  const c = collectionSchema.parse(value);
  checkCollection(c, definitions);
  const other = new Set(
    collections()
      .filter((o) => o.id !== c.id)
      .flatMap((o) => o.items.map((i) => i.id)),
  );
  if (c.items.some((i) => other.has(i.id))) throw Error("members");
  await commit([[collectionPrefix + c.id, JSON.stringify(c)]]);
}
export function accepted(id: string): AttemptRecord | undefined {
  const raw = readValue(acceptedPrefix + id);
  if (raw) return JSON.parse(raw);
}

// Only earlier questions can be dependencies. Resolve their last passing
// snapshots in order, and include a shared ancestor just once.
export function resolveLinks(c: Collection, id: string, lookup = accepted) {
  const selected = c.items.find((item) => item.id === id)!;
  const required = new Set(selected.needs);
  for (const item of [...c.items].reverse())
    if (required.has(item.id))
      for (const need of item.needs) required.add(need);
  const dependencies: string[] = [];
  const missing: string[] = [];
  const linked: AttemptRecord[] = [];
  const resolved = new Map<string, AttemptRecord>();
  for (const item of c.items) {
    if (!required.has(item.id)) continue;
    const result = lookup(item.id);
    if (
      !result ||
      result.dependencies.length !== item.needs.length ||
      item.needs.some(
        (need, i) => resolved.get(need)?.key !== result.dependencies[i],
      )
    ) {
      missing.push(item.id);
      continue;
    }
    linked.push(result);
    resolved.set(item.id, result);
  }
  for (const key of selected.needs)
    if (resolved.has(key)) dependencies.push(resolved.get(key)!.key);
  const own = lookup(id);
  const stale =
    missing.length > 0 ||
    (own
      ? JSON.stringify(own.dependencies) !== JSON.stringify(dependencies)
      : selected.needs.length > 0);
  return { dependencies, missing, linked, stale, needs: selected.needs };
}
export function routineSource(attempt: AttemptRecord, school: boolean) {
  if (!school) return attempt.draft.source;
  const result = assembleDeclarations(
    attempt.draft.source,
    attempt.draft.declarations,
    true,
  );
  if (result.issue) throw Error(result.issue.message);
  return result.source;
}

// Reference solutions remain runnable on their own. Only calls that actually
// contribute to a test result can suggest a link to an earlier question.
export function inferredItems(questions: PreparedChallenge[]) {
  const prior = new Map<string, string>();
  return questions.map(({ definition, usedRoutines }) => {
    const id = localId(definition);
    const needs = [...prior]
      .filter(
        ([name]) =>
          name !== identifier(definition.routine ?? "") &&
          usedRoutines?.includes(name),
      )
      .map(([, key]) => key);
    if (definition.routine) prior.set(identifier(definition.routine), id);
    return { id, needs };
  });
}
