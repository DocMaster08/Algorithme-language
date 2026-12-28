import { beforeAll, expect, it, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { prepareChallenge, evaluate, matches } from "@algo/challenge-engine";
import { compileRoutines } from "@algo/core";
import { example } from "../src/features/challenges/example.js";
import {
  accepted,
  checkCollection,
  inferredItems,
  resolveLinks,
  type Collection,
} from "../src/features/challenges/collections.js";
import {
  attemptsFor,
  commit,
  forget,
  readValue,
  startLibrary,
  libraryStorage,
  type AttemptRecord,
} from "../src/features/challenges/storage.js";
import {
  checkpoint,
  recoveries,
  recoveryPrefix,
} from "../src/features/challenges/recovery.js";
import {
  localId,
  progressPrefix,
} from "../src/features/challenges/progress.js";
import {
  loadLibrary,
  definitionPrefix,
} from "../src/features/challenges/library.js";
import {
  importSheet,
  exportSheet,
} from "../src/features/challenges/transfer.js";
import type { RunRequest } from "../src/execution/protocol.js";

// Exercise the real validators in-process for these tests. Browser submissions
// and imported snapshots execute in the normal isolated worker.
vi.mock("../src/features/learn/assessment.js", () => ({
  async runCase(req: RunRequest) {
    if (req.definition)
      return {
        result: {
          kind: "done",
          prepared: await prepareChallenge(req.definition),
        },
      };
    const task = req.exercise!;
    const r = await evaluate(
      req.source,
      "university",
      task.test,
      task.contract,
      task.libraries,
    );
    return { result: r.ok ? { kind: "done", ...r.value } : { kind: "error" } };
  },
}));

const sample = example("fac", "Math");
const defs = sample.questions.map((q) => q.definition);
const [a, b, c] = defs.map(localId) as [string, string, string];
const collection: Collection = {
  id: "math",
  name: "Math",
  created: 1,
  items: [
    { id: a, needs: [] },
    { id: b, needs: [] },
    { id: c, needs: [a, b] },
  ],
};
function pass(
  exercise: string,
  key: string,
  dependencies: string[] = [],
): AttemptRecord {
  return {
    exercise,
    key,
    dependencies,
    time: 1,
    kind: "check",
    success: true,
    detail: "OK",
    draft: { source: defs[0]!.solution, input: "Carre(0)", declarations: [] },
  };
}
const old = new Map([
  [definitionPrefix + a, JSON.stringify(defs[0])],
  [progressPrefix + a, JSON.stringify({ draft: { source: "draft" } })],
  [progressPrefix + "catalog", "unrelated"],
]);
beforeAll(async () => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  vi.stubGlobal("localStorage", {
    length: old.size,
    key: (i: number) => [...old.keys()][i],
    getItem: (key: string) => old.get(key) ?? null,
  });
  await startLibrary();
});

it("migrates private and official progress without removing legacy drafts", () => {
  expect(libraryStorage().length).toBe(3);
  expect(readValue(progressPrefix + a)).toContain("draft");
  expect(readValue(progressPrefix + "catalog")).toBe("unrelated");
  expect(loadLibrary([]).items[0]?.status).toBe("started");
  expect(old.size).toBe(3);
});
it("stores incomplete generations until explicitly cleared", async () => {
  const paste = {
    id: "test",
    track: "fac",
    time: 1,
    text: "exercise",
    reply: "partial",
  } as const;
  checkpoint(paste);
  expect(recoveries()).toEqual([paste]);
  await forget(recoveryPrefix + paste.id);
  expect(recoveries()).toEqual([]);
});
it("rejects cycles, programs as helpers, mixed levels and ambiguous links", () => {
  checkCollection(collection, defs);
  for (const items of [
    [
      { id: a, needs: [b] },
      { id: b, needs: [a] },
    ],
    [
      { id: c, needs: [] },
      { id: a, needs: [c] },
    ],
    [
      { id: b, needs: [] },
      { id: c, needs: [b, b] },
    ],
  ])
    expect(() => checkCollection({ ...collection, items }, defs)).toThrow();
  expect(() =>
    checkCollection(collection, [
      { ...defs[0]!, track: "bac" },
      ...defs.slice(1),
    ]),
  ).toThrow();
});
it("resolves shared dependencies once and requires rechecking downstream passes when an ancestor changes", () => {
  const graph = structuredClone(collection);
  graph.items[1]!.needs = [a];
  const results = new Map([
    [a, pass(a, "one")],
    [b, pass(b, "two", ["one"])],
    [c, pass(c, "three", ["one", "two"])],
  ]);
  const links = () => resolveLinks(graph, c, (id) => results.get(id));
  expect(links().linked.map((x) => x.key)).toEqual(["one", "two"]);
  expect(links().stale).toBe(false);
  results.set(a, pass(a, "four"));
  expect(links().missing).toEqual([b]);
  results.set(b, pass(b, "five", ["four"]));
  expect(links().missing).toEqual([]);
  expect(links().stale).toBe(true);
});
it.each(["course", "bac", "fac"] as const)(
  "links routines and the final program for %s",
  async (track) => {
    const tasks = await Promise.all(
      example(track, "Math").questions.map((q) =>
        prepareChallenge(q.definition),
      ),
    );
    expect(inferredItems(tasks)).toEqual(collection.items);
    const final = tasks[2]!;
    const source = final.definition.solution.slice(
      final.definition.solution.indexOf("Algorithme"),
    );
    for (const test of final.tests) {
      const trial = await evaluate(
        source,
        final.edition,
        test,
        undefined,
        defs.slice(0, 2).map((d) => d.solution),
      );
      expect(trial.ok && matches(test.expected, trial.value.actual)).toBe(true);
    }
    const helper =
      "Fonction Compose(n: Entier): Entier\nDébut\nRetourner Carre(n)\nFin";
    const combined = compileRoutines(helper, final.edition, [
      defs[0]!.solution,
    ]);
    expect(combined.ok && combined.value.starter("Compose")).toMatch(
      /^Fonction Compose/,
    );
    expect(compileRoutines(helper, final.edition).ok).toBe(false);
    expect(
      compileRoutines(defs[0]!.solution, final.edition, [defs[0]!.solution]).ok,
    ).toBe(false);
  },
);
it("round-trips work into fresh IDs, validates accepted code, and leaves the original alone", async () => {
  const input = structuredClone(sample);
  const row = pass(a, "ok");
  Object.assign(input.questions[0]!, {
    attempts: [row],
    accepted: "ok",
    progress: {
      completed: true,
      draft: { ...row.draft, source: "an unfinished edit" },
    },
  });
  const first = await importSheet(input, new AbortController().signal);
  const id = first.items[0]!.id;
  expect(accepted(id)?.draft.source).toEqual(row.draft.source);
  const sheet = loadLibrary([]).sheets.find((s) => s.key === first.id)!;
  const bundle = JSON.parse(await exportSheet(sheet));
  expect(bundle.questions[0].progress.draft.source).toEqual(
    "an unfinished edit",
  );
  const copy = await importSheet(bundle, new AbortController().signal);
  expect(copy.items[0]!.id).not.toBe(id);
  expect(copy.items[2]!.needs).toEqual(copy.items.slice(0, 2).map((x) => x.id));
  expect(accepted(copy.items[0]!.id)?.key).not.toBe(accepted(id)?.key);
  bundle.questions[0].attempts[0].draft.source = "bogus";
  const tampered = await importSheet(bundle, new AbortController().signal);
  expect(accepted(tampered.items[0]!.id)).toBeUndefined();
  expect(await attemptsFor(id)).toHaveLength(1);
  expect(accepted(id)?.draft.source).toEqual(row.draft.source);
});
it("leaves no partial collection or orphan attempts after a failed insert", async () => {
  await expect(
    commit(
      [
        ["first", "1"],
        [definitionPrefix + a, "duplicate"],
      ],
      [pass("orphan", "new")],
      true,
    ),
  ).rejects.toThrow();
  expect(readValue("first")).toBeNull();
  expect(await attemptsFor("orphan")).toEqual([]);
  const invalid = structuredClone(sample);
  invalid.questions[2]!.definition.solution = "broken";
  const count = libraryStorage().length;
  await expect(
    importSheet(invalid, new AbortController().signal),
  ).rejects.toThrow();
  expect(libraryStorage().length).toBe(count);
});
it.each(["school", "university"] as const)(
  "shares array types and tracks Var procedure calls in %s",
  async (edition) => {
    const types = "Type\n    Tab = Tableau [1..2] de Entier\n";
    const proc =
      types + "Procédure Inc(Var T: Tab)\nDébut\n T[1] ← T[1] + 1\nFin";
    const final =
      "Algorithme Test\n" +
      types +
      "Var\n T: Tab\nDébut\n T[1] ← 7\n Inc(T)\n Écrire(T[1])\nFin";
    const r = await evaluate(final, edition, { input: "" }, undefined, [proc]);
    expect(r.ok && r.value.actual.output?.trim()).toBe("8");
    expect(r.ok && r.value.summary.used).toContain("proc:inc");
  },
);
