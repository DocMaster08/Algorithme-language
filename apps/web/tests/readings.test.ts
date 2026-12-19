import { expect, it } from "vitest";
import { journal } from "../src/features/learn/journal.js";
import {
  chapters,
  lessons,
  steps,
} from "../src/features/learn/basics/course.js";
import {
  getMission,
  isMission,
} from "../src/features/learn/basics/chapters.js";
import { readings } from "../src/features/learn/basics/readings.js";
import {
  chapterReading,
  readLink,
} from "../src/features/learn/basics/reading-view.js";
import { fresh, resume } from "../src/features/learn/basics/progress.js";

it("gives every non-project lesson its own bilingual explanation and worked example", () => {
  const ids = lessons.map((l) => l.id).filter((id) => id !== "project");
  expect(ids.sort()).toEqual(Object.keys(readings).sort());
  for (const id of ids) {
    const { question, explanation, example } = readings[id];
    for (const pair of [question, explanation, example]) {
      expect(pair).toHaveLength(2);
      expect(pair[0]).not.toBe(pair[1]);
      for (const text of pair) expect(text.trim()).not.toBe("");
    }
  }
});

it.each(["en", "fr"] as const)(
  "keeps the %s reader ungraded and links back to an unfinished activity",
  (language) => {
    const previous = journal.language;
    try {
      journal.language = language;
      for (const chapter of chapters) {
        const last = chapter.steps[1]!;
        const progress = {
          last,
          attempts: { [last]: fresh() },
          fields: ["", ""] as [string, string],
        };
        const original = structuredClone(progress);
        const html = chapterReading(
          chapter,
          (l) => "#" + resume(progress, l.steps),
        );
        expect(readLink(chapter)).toContain(`#read/${chapter.number}`);
        expect(html).toContain(`href="#${last}"`);
        expect(html).not.toMatch(/<(button|input|textarea|select)\b/);
        for (const lesson of chapter.lessons) {
          if (lesson.id === "project") continue;
          expect(html).toContain(
            readings[lesson.id].question[language === "en" ? 0 : 1],
          );
        }
        expect(progress).toEqual(original);
      }
    } finally {
      journal.language = previous;
    }
  },
);

it("explains the activities directly without referring to an outside course", () => {
  const missions = chapters.flatMap((c) =>
    c.steps.filter(isMission).map(getMission),
  );
  expect(JSON.stringify([chapters, steps, missions, readings])).not.toMatch(
    /\b(?:the course|according to the course|selon le cours|du cours|le cours (?:te|exige)|dans ce cours)\b/i,
  );
});

it("guides each line of a program sequence with a distinct question in both languages", () => {
  for (const id of [
    "callTree",
    "sortPlan",
    "swapMemory",
    "searchPlan",
    "euclidCode",
    "staffPlan",
    "writeStudent",
  ] as const) {
    const moves = getMission(id).moves;
    for (const lang of [0, 1] as const) {
      expect(new Set(moves.map((m) => m.question[lang])).size).toBe(
        moves.length,
      );
    }
  }
});
