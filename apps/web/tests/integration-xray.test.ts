import { it, expect } from "vitest";
import { assembleDeclarations, compile, run } from "@algo/core";
import { lessonTopics } from "../src/features/learn/connections.js";
import { demoRequest } from "../src/features/learn/trace-example.js";
import {
  correctionRequest,
  shortEuler,
} from "../src/features/learn/basics/bac/series/correction.js";
import { workbook } from "../src/features/learn/basics/bac/series/catalog.js";
import type { RunRequest } from "../src/execution/protocol.js";
async function execute(req: RunRequest) {
  const assembled =
    req.declarations && assembleDeclarations(req.source, req.declarations);
  if (assembled?.issue) throw Error(JSON.stringify(assembled.issue));
  const result = compile(
    assembled?.source ?? req.source,
    assembled ? "school" : "university",
  );
  if (!result.ok) throw Error(result.diagnostic.message);
  let output = "",
    steps = 0,
    size = 0;
  const lines = req.input.split("\n");
  const done = await run(result.value.program, {
    debug: async (point) => {
      steps++;
      size += JSON.stringify(point).length;
    },
    readLine: async () => lines.shift(),
    writeLine: (l) => {
      output += l + "\n";
    },
  });
  if (!done.ok) throw Error(done.diagnostic.message);
  expect(steps).toBeGreaterThan(1);
  return { output: output.trimEnd(), steps, size };
}
it("can step through every distinct lesson demo in its course edition", async () => {
  const demos = new Map(
    lessonTopics.map((topic) => [JSON.stringify(demoRequest(topic)), topic]),
  );
  for (const [raw, topic] of demos) {
    const req = JSON.parse(raw);
    expect(!!req.declarations).toBe(topic.prefix !== "fac");
    expect((await execute(req)).steps, topic.lesson).toBeLessThan(2500);
  }
});
it("traces both sets of runnable Bac corrections and keeps theory distinct", async () => {
  expect(workbook).toHaveLength(65);
  let programs = 0;
  for (const { no, concept } of workbook)
    for (const q of concept.questions) {
      const req = correctionRequest(q);
      if (!req) {
        expect(q.practice).toBeUndefined();
        continue;
      }
      programs++;
      const { output, steps, size } = await execute(req);
      if (no === 61) {
        const short = shortEuler(q);
        expect(short.source).toContain("<=0.01");
        expect((await execute(short)).steps).toBeLessThan(150);
        expect(steps).toBeGreaterThan(2500);
      } else
        expect(
          steps < 2500 && size < 8000000,
          "Long " + no + " " + steps + " " + size,
        ).toBe(true);
      const [input, expected] = q.practice!.tests[0]!;
      expect(
        q.practice!.accept?.(input, output) ?? output === expected,
        "Bac " + no + " " + output,
      ).toBe(true);
    }
  expect(programs).toBe(118);
}, 20000);

import {
  historyOf,
  observe,
  recommendations,
  revisionHistory,
} from "../src/features/playground/revision.js";
import { progressStore } from "../src/features/challenges/storage.js";
import { vi } from "vitest";
const missed = {
  skill: "index",
  school: true,
  correct: false,
  time: 100,
} as const;
const won = { ...missed, correct: true, prompt: "p1" };
const other = { ...won, prompt: "p2" };
it("suggests a topic only after recurrence and retires it after two new successes", () => {
  expect(recommendations([missed, won])).toEqual([]);
  expect(recommendations([missed, missed, won])).toMatchObject([
    { skill: "index", misses: 2, total: 3, improving: true },
  ]);
  expect(recommendations([missed, missed, won, other, missed])).toEqual([]);
  expect(recommendations([missed, missed, ...Array(9).fill(won)])).toHaveLength(
    1,
  );
  expect(recommendations([missed, missed, won, won, other])).toEqual([]);
  expect(recommendations([missed, missed, won, missed, other])).toHaveLength(1);
});
it("ranks independent topics by missed predictions then recency", () => {
  const loop = { ...missed, skill: "loop", school: false, time: 200 } as const;
  expect(
    recommendations([missed, missed, loop, loop]).map((r) => r.skill),
  ).toEqual(["loop", "index"]);
  expect(recommendations([missed, missed, missed, loop, loop])[0]?.skill).toBe(
    "index",
  );
});
it("discards expired, malformed and future history and strips extra fields", () => {
  const now = Date.now();
  const e = { ...missed, time: now };
  expect(
    historyOf(
      [
        null,
        {},
        missed,
        { ...e, time: now + 1 },
        { ...e, skill: "bad" },
        { ...e, source: "secret" },
      ],
      now,
    ),
  ).toEqual([e]);
  expect(historyOf(Array(120).fill(e), now)).toHaveLength(80);
});
it("keeps revision independent of grades and tolerates blocked storage", () => {
  let stored = "";
  const get = vi
    .spyOn(progressStore, "getItem")
    .mockImplementation(() => stored);
  const put = vi
    .spyOn(progressStore, "setItem")
    .mockImplementation((key, value) => {
      expect(key).toBe("algo.xray.revision.v1");
      stored = value;
    });
  try {
    observe("output", true, false);
    observe("output", true, false);
    expect(Object.keys(JSON.parse(stored)[0]).sort()).toEqual([
      "correct",
      "school",
      "skill",
      "time",
    ]);
    expect(recommendations(revisionHistory())[0]?.skill).toBe("output");
    get.mockImplementation(() => {
      throw Error("blocked");
    });
    put.mockImplementation(() => {
      throw Error("blocked");
    });
    expect(() => observe("index", true, true)).not.toThrow();
    expect(revisionHistory()).toEqual([]);
  } finally {
    vi.restoreAllMocks();
  }
});

import { pages } from "../src/features/learn/basics/reader/curriculum.js";
import { programRequest } from "../src/features/learn/trace-example.js";
import { workshops } from "../src/features/learn/basics/reader/workshops.js";
import { searchProgram } from "../src/features/learn/search.js";
it("runs the in-lesson scalar replays with the same input and declaration tables", async () => {
  let count = 0;
  for (const page of Object.values(pages))
    for (const concept of page.concepts)
      for (const b of concept.blocks) {
        if (b.kind !== "replay") continue;
        const req = programRequest(
          b.source,
          b.input.join("\n"),
          b.edition === "school",
        );
        await execute(req);
        count++;
      }
  expect(count).toBeGreaterThan(0);
});
it("runs the workshop frame in the intended edition with the student's replacement", async () => {
  for (const task of Object.values(workshops)) {
    const source = task.frame.replace("□", () => task.answer);
    const [input, expected] = task.tests[0]!;
    const result = await execute(programRequest(source, input, !task.edition));
    expect(result.output).toBe(expected);
  }
}, 15000);
it("keeps binary-search repair bounded when the student's interval stalls", async () => {
  const stuck = await execute({
    source: searchProgram("lo <- milieu", 12, true),
    input: "",
  });
  const fixed = await execute({
    source: searchProgram("lo <- milieu + 1", 12, true),
    input: "",
  });
  expect(stuck.steps).toBeGreaterThan(fixed.steps);
  expect(stuck.output).toContain("B 1");
  expect(fixed.output).toContain("B 2");
});

import { promptId } from "../src/features/playground/revision.js";
import { reconcileHistory } from "../src/features/playground/revision-data.js";
it("separates edition evidence even for the same skill and leaves legacy successes unverified", () => {
  const v2 = { ...missed, school: false };
  expect(recommendations([missed, v2])).toEqual([]);
  expect(recommendations([missed, v2, v2, missed, won, other])).toMatchObject([
    { school: false, misses: 2 },
  ]);
  expect(
    recommendations([missed, missed, { ...missed, correct: true }, won]),
  ).toHaveLength(1);
  expect(promptId("x ← total + 3")).toBe(promptId("y <- a + 44 // changed"));
  expect(promptId("x ← a")).not.toBe(promptId("x ← a + 1"));
});
it("prunes expired records at exactly 30 days on access, never resurrecting a stale tab's history", () => {
  const now = Date.now(),
    boundary = now - 30 * 86400000;
  vi.useFakeTimers();
  vi.setSystemTime(now);
  const rows = [
    { ...missed, time: boundary },
    { ...missed, time: boundary + 1 },
  ];
  let raw = JSON.stringify(rows);
  vi.spyOn(progressStore, "getItem").mockImplementation(() => raw);
  vi.spyOn(progressStore, "setItem").mockImplementation((_key, value) => {
    raw = value;
  });
  try {
    expect(revisionHistory()).toEqual([rows[1]]);
    expect(JSON.parse(raw)).toEqual([rows[1]]);
    const latest = { ...won, time: now };
    expect(
      JSON.parse(
        reconcileHistory(raw, null, JSON.stringify([...rows, latest])),
      ),
    ).toEqual([latest]);
    vi.advanceTimersByTime(1);
    expect(revisionHistory()).toEqual([]);
    expect(raw).toBe("[]");
  } finally {
    vi.useRealTimers();
    vi.restoreAllMocks();
  }
});
