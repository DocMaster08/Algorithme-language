import { z } from "zod";
import {
  challengeSchema,
  matches,
  usedRoutines,
  type PreparedChallenge,
} from "@algo/challenge-engine";
import { assessMethods, requirements, type Summary } from "@algo/grading";
import { runCase } from "../learn/assessment.js";
import { validate } from "./local.js";
import {
  accepted,
  acceptedPrefix,
  collectionPrefix,
  checkCollection,
  collectionSchema,
  identifier,
  resolveLinks,
  routineSource,
} from "./collections.js";
import {
  newId,
  attemptsFor,
  commit,
  readValue,
  type AttemptRecord,
} from "./storage.js";
import { definitionPrefix, type Sheet } from "./library.js";
import { localId, progressPrefix, restore } from "./progress.js";

const draft = z.strictObject({
  source: z.string(),
  input: z.string(),
  declarations: z.array(
    z.strictObject({
      table: z.enum(["TDO", "TDNT"]),
      name: z.string(),
      scope: z.string(),
      definition: z.string(),
    }),
  ),
});
const key = z.string().min(1).max(128);
const attempt = z.strictObject({
  key,
  exercise: key,
  time: z.int().min(0).max(8640000000000000),
  kind: z.enum(["run", "check"]),
  success: z.boolean(),
  detail: z.string(),
  draft,
  dependencies: z.array(key).max(100),
});
export const bundle = z.strictObject({
  kind: z.literal("algo-collection"),
  version: z.literal(1),
  name: collectionSchema.shape.name,
  questions: z
    .array(
      z.strictObject({
        definition: challengeSchema,
        needs: z.array(z.int().nonnegative()).max(100),
        progress: z.unknown().optional(),
        attempts: z.array(attempt).default([]),
        accepted: key.optional(),
      }),
    )
    .min(1)
    .max(100),
});
export const maxBundleSize = 10 * 1024 * 1024;
export async function exportSheet(sheet: Sheet) {
  const index = sheet.items.map((i) => i.id);
  const questions = await Promise.all(
    sheet.items.map(async ({ id, definition }, i) => ({
      definition,
      needs:
        sheet.collection?.items[i]?.needs.map((n) => index.indexOf(n)) ?? [],
      progress: JSON.parse(readValue(progressPrefix + id) ?? "null"),
      attempts: await attemptsFor(id),
      accepted: accepted(id)?.key,
    })),
  );
  return JSON.stringify({
    kind: "algo-collection",
    version: 1,
    name:
      sheet.collection?.name ?? questions[0]!.definition.title[0].slice(0, 100),
    questions,
  });
}

// Re-run imported passes in the same time-limited worker as a normal submission.
// A success flag in a file alone never makes a routine available for linking.
async function verify(
  ch: PreparedChallenge,
  row: AttemptRecord,
  libraries: string[],
  required: string[],
  signal: AbortSignal,
) {
  const runs: Summary[] = [];
  for (const test of ch.tests) {
    const trial = await runCase(
      {
        source: row.draft.source,
        input: test.input,
        trace: true,
        ...(ch.edition === "school"
          ? { declarations: row.draft.declarations }
          : {}),
        exercise: {
          french: false,
          libraries,
          test,
          ...(ch.contract ? { contract: ch.contract } : {}),
        },
      },
      signal,
    );
    const result = trial?.result;
    if (
      result?.kind !== "done" ||
      !result.actual ||
      !result.summary ||
      !matches(test.expected, result.actual)
    )
      return false;
    runs.push(result.summary);
  }
  const used = usedRoutines(runs);
  return (
    !assessMethods(requirements(ch.definition.methods), runs).includes(false) &&
    required.every((name) => used.includes(name))
  );
}

export async function importSheet(raw: unknown, signal: AbortSignal) {
  const data = bundle.parse(raw);
  const id = "set-" + newId();
  const definitions = data.questions.map((q, i) => ({
    ...q.definition,
    id: id + "-q" + (i + 1),
    revision: 1,
  }));
  const ids = definitions.map(localId);
  const collection = collectionSchema.parse({
    id,
    name: data.name,
    created: Date.now(),
    items: data.questions.map((q, i) => ({
      id: ids[i],
      needs: q.needs.map((index) => ids[index]),
    })),
  });
  checkCollection(collection, definitions);
  const records: [string, string][] = [
    [collectionPrefix + id, JSON.stringify(collection)],
  ];
  const passed = new Map<string, AttemptRecord>();
  const keys = new Map<string, string>();
  const history: AttemptRecord[] = [];
  for (const [i, q] of data.questions.entries()) {
    signal.throwIfAborted();
    const ch = await validate(definitions[i], signal);
    if (!ch) throw Error("cancel");
    const exercise = ch.id;
    records.push([
      definitionPrefix + exercise,
      JSON.stringify(ch.localExercise!.definition),
    ]);
    let candidate: AttemptRecord | undefined;
    for (const a of q.attempts) {
      if (keys.has(a.key) || a.exercise !== localId(q.definition))
        throw Error("attempt");
      const row = {
        ...a,
        exercise,
        key: newId(),
        dependencies: a.dependencies.map((k) => keys.get(k) ?? "unavailable"),
      };
      keys.set(a.key, row.key);
      history.push(row);
      if (a.key === q.accepted && a.kind === "check" && a.success)
        candidate = row;
    }
    const links = resolveLinks(collection, exercise, (k) => passed.get(k));
    const required = q.needs.map((index) =>
      identifier(definitions[index]!.routine!),
    );
    if (
      candidate &&
      !links.missing.length &&
      JSON.stringify(links.dependencies) ===
        JSON.stringify(candidate.dependencies) &&
      (await verify(
        ch.localExercise!,
        candidate,
        links.linked.map((r) => routineSource(r, ch.track !== "fac")),
        required,
        signal,
      ))
    ) {
      passed.set(exercise, candidate);
      records.push([acceptedPrefix + exercise, JSON.stringify(candidate)]);
    }
    if (q.progress) {
      const progress = restore(q.progress, ch.cases[0]![0]);
      if (!passed.has(exercise) && (q.accepted || q.needs.length)) {
        progress.completed = false;
        progress.position = 0;
        progress.methodChecked = false;
      }
      records.push([progressPrefix + exercise, JSON.stringify(progress)]);
    }
  }
  signal.throwIfAborted();
  await commit(records, history, true);
  return collection;
}
