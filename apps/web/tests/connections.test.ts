import { it, expect, vi } from "vitest";
import {
  assembleDeclarations,
  splitDeclarations,
  compile,
  run,
} from "@algo/core";
import {
  lessonTopics,
  lessonURL,
  activityURL,
  experimentURL,
  topicFor,
  relatedTo,
  track,
  version,
} from "../src/features/learn/connections.js";
import {
  destinations,
  prerequisite,
} from "../src/features/learn/destinations.js";
import { experiments } from "../src/features/playground/experiments.js";
import { catalog } from "../src/features/challenges/catalog.js";
import { problems } from "../src/features/learn/course.js";
import { journal } from "../src/features/learn/journal.js";
import { steps, chapterFor } from "../src/features/learn/basics/course.js";
import { stepRoute } from "../src/features/learn/basics/route.js";
import {
  pageIds,
  isReview,
} from "../src/features/learn/basics/reader/curriculum.js";

it("connects each lesson once and keeps placement and projects independent", () => {
  const lessons = pageIds.filter((id) => !isReview(id));
  expect(lessonTopics.map((t) => t.lesson).sort()).toEqual(lessons.sort());
  for (const topic of lessonTopics) {
    const id = topic.lesson;
    expect(lessonURL(topic), id).toBe("./learn.html" + stepRoute(id));
    expect(stepRoute(id)).not.toMatch(/^#bac\/series(?:\/|$)/);
    expect(track(topic)).toBe(chapterFor(id).track);
    expect(version(topic)).toBe(chapterFor(id).track === "fac" ? "V2" : "V1");
    if (track(topic) === "bac") {
      const prior = topicFor(topic.prerequisite!)!;
      expect(track(prior), id).toBe("course");
      expect(prerequisite(topic, (k) => steps[k].title[0])).toContain(
        stepRoute(prior.lesson),
      );
    }
    expect(
      topicFor(
        new URL(experimentURL(topic), "https://example.test").searchParams.get(
          "lesson",
        ),
      ),
    ).toBe(topic);
    expect(problems.some((p) => p.id === topic.practice)).toBe(true);
    expect(topic.challenges.length).toBeGreaterThan(0);
    for (const target of topic.challenges)
      expect(
        catalog.some((c) => c.id === target && c.track === track(topic)),
        id,
      ).toBe(true);
  }
});
it("matches all official challenges by track and all Practice items, ignoring unrelated query parameters", () => {
  for (const c of catalog) {
    const t = relatedTo("challenges", c.id, c.track, null)!;
    expect(t?.challenges).toContain(c.id);
    expect(track(t)).toBe(c.track);
  }
  for (const p of problems)
    expect(relatedTo("practice", p.id, "", null)?.practice).toBe(p.id);
  expect(relatedTo("practice", "find9", "", "facAlias")?.lesson).toBe(
    "narrowRange",
  );
  expect(
    relatedTo("challenges", "threshold", "fac", "narrowRange"),
  ).toBeUndefined();
  expect(
    relatedTo("challenges", "local.foo", "course", "algorithm"),
  ).toBeUndefined();
  for (const id of [
    "",
    "__proto__",
    "display/../",
    "constructor",
    "facAlias&url=x",
    "facBuffersReview",
    "facPrint",
  ])
    expect(topicFor(id)).toBeUndefined();
});
it.each(["en", "fr"] as const)(
  "preserves the sending lesson on every %s activity link without sharing answers",
  (language) => {
    const previous = journal.language;
    try {
      journal.language = language;
      for (const t of lessonTopics) {
        const markup = destinations(t, "learn", true);
        expect(markup).toContain("open");
        expect(markup).not.toMatch(/undefined|\[object Object\]|<pre|<code/i);
        expect(markup).toContain(experimentURL(t));
        for (const kind of ["practice", "challenges"] as const) {
          const back = destinations(t, kind);
          expect(back).toContain(lessonURL(t));
          expect(back).toContain(experimentURL(t));
          for (const id of kind === "practice" ? [t.practice] : t.challenges) {
            const url = activityURL(t, kind, id);
            expect(markup).toContain(url);
            const u = new URL(url, "https://example.test/");
            expect(u.hash).toBe(
              "#" + (kind === "practice" ? "" : track(t) + "/") + id,
            );
            expect(
              relatedTo(kind, id, track(t), u.searchParams.get("lesson")),
            ).toBe(t);
          }
        }
      }
    } finally {
      journal.language = previous;
    }
  },
);
const examples = new Map(
  lessonTopics.map((t) => [version(t) + " " + t.experiment, t]),
);
it.each([...examples])(
  "runs the %s experiment with the same declaration format as Playground",
  async (_name, t) => {
    const demo = experiments[t.experiment];
    const school = version(t) === "V1";
    let source = demo.source;
    if (school) {
      const { source: body, rows } = splitDeclarations(
        demo.schoolSource ?? source,
      );
      expect(body).not.toMatch(/^\s*(var|type)\b/im);
      const assembled = assembleDeclarations(body, rows);
      expect(assembled.issue).toBeUndefined();
      source = assembled.source;
    }
    const compiled = compile(source, school ? "school" : "university");
    if (!compiled.ok) throw Error(compiled.diagnostic.message);
    const lines = demo.input.split("\n"),
      output: string[] = [];
    // Supply the same draw to both runs of the Aléa experiment.
    using random = vi.spyOn(Math, "random").mockReturnValue(0.5);
    const result = await run(compiled.value.program, {
      readLine: async () => lines.shift(),
      writeLine: (s) => output.push(s),
    });
    if (!result.ok) throw Error(result.diagnostic.message);
    expect(output.length).toBeGreaterThan(0);
    const replay: string[] = [];
    const inputs = demo.input.split("\n");
    let completed = false;
    const inspected = await run(compiled.value.program, {
      readLine: async () => inputs.shift(),
      writeLine: (s) => replay.push(s),
      debug: async (snapshot) => {
        completed = snapshot.phase === "complete";
      },
    });
    if (!inspected.ok) throw Error(inspected.diagnostic.message);
    expect(completed).toBe(true);
    expect(replay).toEqual(output);
    expect(inputs).toEqual(lines);
    if (t.experiment === "binary") expect(output).toEqual(["1", "2", "Vrai"]);
    for (const text of [...demo.title, ...demo.task])
      expect(text.trim()).not.toBe("");
  },
);
