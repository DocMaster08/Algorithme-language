import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { challengeSchema, type Definition } from "@algo/challenge-engine";
import { catalog } from "../src/features/challenges/catalog.js";
import { localId } from "../src/features/challenges/progress.js";
import {
  definitionPrefix,
  groupExercises,
  loadLibrary,
  matchIndex,
  readDefinitions,
  rememberOpened,
  rememberSheet,
  sheetKey,
  previousSheet,
  resumeTarget,
  searchable,
} from "../src/features/challenges/library.js";

const example = challengeSchema.parse(
  JSON.parse(
    readFileSync(
      new URL("../../../examples/challenges/larger.json", import.meta.url),
      "utf8",
    ),
  ),
);
const one = { ...example, id: "ai-1700000000010-11-12-q1" };
const three = { ...example, id: "ai-1700000000010-11-12-q3" };
const two = { ...example, id: "ai-1700000000000-11-12-q2" };
function store(defs: Definition[]) {
  const map = new Map(
    defs.map((d) => [definitionPrefix + localId(d), JSON.stringify(d)]),
  );
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, s: string) => map.set(key, s),
  } as Storage;
  vi.stubGlobal("localStorage", storage);
  return map;
}
afterEach(() => vi.unstubAllGlobals());

it("groups old generation IDs, keeps original question numbers, tracks and revisions", () => {
  const sheets = groupExercises(
    [
      three,
      example,
      two,
      one,
      { ...one, revision: 2 },
      { ...one, track: "fac", id: "ai-1700000000010-11-12-q5" },
    ],
    () => "new",
  );
  expect(sheets).toHaveLength(5);
  expect(sheets.map((s) => s.created)).toEqual([
    1700000000010, 1700000000010, 1700000000010, 1700000000000, 0,
  ]);
  expect(
    sheets.find((s) => s.items.length === 2)?.items.map((i) => i.number),
  ).toEqual([1, 3]);
  expect(sheets.at(-1)?.items[0]?.id).toBe(localId(example));
});
it("restores local progress and the last open exercise without modifying any existing data", () => {
  const data = store([one, three, two]);
  const prefix = "algo.challenges.v1.";
  data.set(prefix + localId(one), JSON.stringify({ completed: true }));
  data.set(prefix + localId(two), JSON.stringify({ revealed: true }));
  data.set(
    prefix + localId(three),
    JSON.stringify({ draft: { source: "Algorithme Partiel" } }),
  );
  data.set(prefix + "positions", JSON.stringify({ completed: true }));
  const before = new Map(data);
  expect(loadLibrary(catalog).items.map((i) => i.status)).toEqual([
    "solved",
    "started",
    "viewed",
  ]);
  expect(data).toEqual(before);
  rememberOpened(localId(two));
  const library = loadLibrary(catalog);
  expect(library.resume?.id).toBe(localId(two));
  expect(resumeTarget(library.items, localId(one))?.id).toBe(localId(three));
  expect(resumeTarget(library.items, "missing")?.id).toBe(localId(three));
  expect(
    resumeTarget(
      library.items.filter((i) => i.status === "solved"),
      null,
    ),
  ).toBeUndefined();
  for (const [key, value] of before) expect(data.get(key)).toBe(value);
});
it("skips corrupt records, mismatched IDs and unrelated keys", () => {
  const data = store([one]);
  data.set(definitionPrefix + "other", JSON.stringify(two));
  data.set(definitionPrefix + localId(three), "{");
  data.set(definitionPrefix + localId(two), "{}");
  data.set("private", JSON.stringify(three));
  expect(readDefinitions(localStorage)).toEqual([one]);
});
it("links matches in either language or the reference without merging versions or unrelated problems", () => {
  const base = catalog[0]!;
  const item: Definition = {
    ...one,
    track: base.track,
    solution: "Different",
    prompt: ["Different", base.prompt[1].toUpperCase()],
  };
  const find = matchIndex(catalog, [item]);
  expect(find(item)?.id).toBe(base.id);
  expect(
    find({
      ...item,
      prompt: ["Different", "Unrelated"],
      solution: base.solution.replaceAll("\n", "\r\n"),
    })?.id,
  ).toBe(base.id);
  expect(find({ ...item, prompt: ["Different", "Unrelated"] })).toBeUndefined();
  const local = matchIndex([], [one, three]);
  expect(local(one)?.id).toBe(localId(three));
  expect(local(three)?.id).toBe(localId(one));
  expect(
    local({ ...one, track: one.track === "fac" ? "bac" : "fac" }),
  ).toBeUndefined();
  expect(searchable("  Écrire   n > 3 ")).toBe("ecrire n > 3");
  expect(searchable("n > 3")).not.toBe(searchable("n < 3"));
});

it("offers a saved sheet for a repeated paste without storing the source or mixing levels", async () => {
  const map = store([one, three]);
  const text = "Private worksheet 1234\r\n1) Compute a sum  \r\n2) Print it";
  const key = await sheetKey({ track: one.track, text });
  expect(key).toBeDefined();
  expect(previousSheet(key)).toBeUndefined();
  rememberSheet(key, localId(three));
  rememberOpened(localId(one));
  const again = await sheetKey({
    track: one.track,
    text: text.replaceAll("\r\n", "\n").replace("sum  ", "sum"),
  });
  expect(previousSheet(again)?.target.id).toBe(localId(one));
  expect(previousSheet(again)?.count).toBe(2);
  expect(previousSheet(await sheetKey({ track: "fac", text }))).toBeUndefined();
  expect(
    previousSheet(await sheetKey({ track: one.track, text: text + "!" })),
  ).toBeUndefined();
  expect(JSON.stringify([...map])).not.toContain("Private worksheet");
  map.delete(definitionPrefix + localId(three));
  expect(previousSheet(key)).toBeUndefined();
});

it("continues the last sheet after completing a question, then returns to earlier drafts", () => {
  const data = store([one, three, two]);
  const prefix = "algo.challenges.v1.";
  data.set(prefix + localId(one), JSON.stringify({ completed: true }));
  data.set(
    prefix + localId(two),
    JSON.stringify({ draft: { source: "Algorithme Partiel" } }),
  );
  rememberOpened(localId(one));
  expect(loadLibrary([]).resume?.id).toBe(localId(three));
  data.set(prefix + localId(three), JSON.stringify({ completed: true }));
  expect(loadLibrary([]).resume?.id).toBe(localId(two));
});
