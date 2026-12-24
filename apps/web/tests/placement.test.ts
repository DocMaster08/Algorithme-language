import { advanceStudy } from "../src/features/learn/basics/reader/view.js";
import {
  revisionLinks,
  startStudy,
  exercise,
} from "../src/features/learn/basics/reader/exercise.js";
import { stepRoute } from "../src/features/learn/basics/route.js";
import {
  fresh,
  saveProgress,
  loadProgress,
  resume,
  lengthOf,
  type Progress,
} from "../src/features/learn/basics/progress.js";
import { afterEach, vi, expect, it } from "vitest";
import { compile, run } from "@algo/core";
import { chapters } from "../src/features/learn/basics/course.js";
import {
  checkAnswer,
  snippet,
} from "../src/features/learn/basics/reader/check.js";
import {
  pages,
  reviewTargets,
  pageIds,
  isPage,
  isReview,
} from "../src/features/learn/basics/reader/curriculum.js";
import type { Question } from "../src/features/learn/basics/reader/model.js";

async function accepted(q: Question, answer: string[]) {
  if (checkAnswer(q, answer)) return false;
  if (!q.practice) return true;
  const built = compile(
    snippet(q, answer[0]!).source,
    q.practice.edition ?? "school",
  );
  if (!built.ok) throw Error(built.diagnostic.message);
  for (const [input, expected] of q.practice.tests) {
    const lines = input.split("\n"),
      out: string[] = [];
    const result = await run(built.value.program, {
      readLine: async () => lines.shift(),
      writeLine: (line) => out.push(line),
    });
    if (!result.ok || out.join("\n").trimEnd() !== expected) return false;
  }
  return true;
}

it("requires a different response on every replacement, including executed gaps", async () => {
  const collisions: string[] = [];
  for (const id of pageIds) {
    for (const [i, c] of pages[id].concepts.entries()) {
      const [q, retry] = c.questions;
      if (
        (await accepted(retry, q.answer)) ||
        (await accepted(q, retry.answer))
      )
        collisions.push(id + "#" + (i + 1));
    }
  }
  expect(collisions).toEqual([]);
});

it("keeps both placement prompts distinct from taught examples", () => {
  const visible = (q: Question) =>
    JSON.stringify([q.task, q.sample, q.labels, q.choices?.map((x) => x.text)]);
  for (const chapter of chapters) {
    const ids = chapter.steps.filter(isPage);
    const taught = new Set(
      ids
        .filter((id) => !isReview(id))
        .flatMap((id) =>
          pages[id].concepts.flatMap((c) => c.questions.map(visible)),
        ),
    );
    const review = ids.find(isReview)!;
    for (const c of pages[review].concepts) {
      for (const q of c.questions)
        expect(taught.has(visible(q)), review).toBe(false);
    }
  }
});

it("checks the recursive term and assignment through q in lessons and placement", async () => {
  for (const id of [
    "facFrames",
    "facCallsReview",
    "facAlias",
    "facListsReview",
  ] as const) {
    const alias = id === "facAlias" || id === "facListsReview";
    const c = pages[id].concepts.find((c) =>
      c.questions[0].practice?.frame.includes(alias ? "q ← p" : "Fonction S("),
    )!;
    for (const [i, q] of c.questions.entries()) {
      const k = (isReview(id) ? 4 : 2) + i;
      if (alias) {
        expect(checkAnswer(q, ["p^ ← q^+" + k])).toBeDefined();
        expect(await accepted(q, ["q^ ← " + k + " + (p^)"])).toBe(true);
      } else {
        const shortcut = "n*(n+1)*" + k + " DIV 2";
        for (const code of [
          shortcut,
          shortcut + " + 0*S(n-1)",
          shortcut + " + S(0)",
        ])
          expect(checkAnswer(q, ["S ← " + code])).toBeDefined();
        expect(await accepted(q, ["S ← (S(n - 1)) + n * " + k])).toBe(true);
      }
    }
  }
  expect(
    checkAnswer(pages.facFrames.concepts[1]!.questions[0], ["S ← n*(n+1)"]),
  ).toBeDefined();
  expect(
    checkAnswer(pages.facAlias.concepts[1]!.questions[0], ["p^ ← p^+2"]),
  ).toBeDefined();
  expect(
    await accepted(pages.facText.concepts[1]!.questions[0], [
      "s ← ch[1]+ch[2]",
    ]),
  ).toBe(true);
});

afterEach(() => vi.unstubAllGlobals());

it.each(chapters)(
  "credits just the assessed objectives in chapter $number, keeping practice resumable",
  (chapter) => {
    const ids = chapter.steps.filter(isPage);
    const review = ids.find(isReview)!;
    const lessons = ids.filter((k) => k !== review);
    const covered = new Set<string>();
    for (const c of pages[review].concepts) {
      const targets = reviewTargets(c);
      expect(targets.length).toBeGreaterThan(0);
      for (const id of targets) {
        covered.add(id);
        expect(revisionLinks(c)).toContain(stepRoute(id));
      }
    }
    expect(covered).toEqual(new Set(lessons));
    const memory = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => memory.set(k, v),
    });
    const p: Progress = { track: chapter.track, last: review, attempts: {} };
    const active = lessons[0]!,
      done = lessons[1]!,
      project = chapter.steps.at(-1)!;
    const study = {
      ...startStudy(),
      variant: 1 as const,
      hints: 2,
      revealed: true,
      values: ["7"],
    };
    p.attempts[active] = { ...fresh(), position: lengthOf(active) - 1, study };
    p.attempts[done] = { position: lengthOf(done), completed: true };
    const draft = { source: "Algorithme Test", input: "5", declarations: [] };
    p.attempts[project] = {
      ...fresh(),
      draft,
      retryDraft: { ...draft, input: "8" },
    };
    p.attempts[review] = fresh();
    for (let i = 0; i < 9; i++) advanceStudy(p, review, true);
    expect(p.attempts[active]?.completed).toBe(false);
    expect(p.attempts[done]?.study?.tested).toBeFalsy();
    advanceStudy(p, review, true);
    advanceStudy(p, review, true);
    saveProgress(p);
    const restored = loadProgress(chapter.track);
    expect(resume(restored, chapter.steps)).toBe(project);
    expect(restored.attempts[project]).toMatchObject(p.attempts[project]!);
    expect(restored.attempts[review]?.position).toBe(10);
    for (const id of lessons)
      expect(restored.attempts[id]).toMatchObject({
        completed: true,
        study: { tested: true },
      });
    expect(restored.attempts[active]).toMatchObject({
      position: lengthOf(active) - 1,
      study,
    });
    advanceStudy(restored, active, true);
    expect(restored.attempts[active]?.study?.tested).toBe(true);
  },
);

it("retains guided work, typed data and example values after Faculté placement", () => {
  const memory = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => memory.set(k, v),
  });
  const p = loadProgress("fac");
  p.attempts.facDeclare = {
    position: 1,
    completed: false,
    guided: 2,
    input: "5",
    example: ["7"],
  };
  p.attempts.facBasicsReview = { position: 9, completed: false };
  advanceStudy(p, "facBasicsReview", true);
  saveProgress(p);
  expect(loadProgress("fac").attempts.facDeclare).toMatchObject({
    position: 1,
    completed: true,
    guided: 2,
    input: "5",
    example: ["7"],
    study: { tested: true },
  });
});

it("cannot cycle back to a disclosed answer after another hint or a reload", () => {
  let saved = "";
  vi.stubGlobal("localStorage", {
    getItem: () => saved || null,
    setItem: (_: string, v: string) => (saved = v),
  });
  const p = loadProgress("fac");
  p.attempts.facMirrorPairs = fresh();
  advanceStudy(p, "facMirrorPairs", false);
  const state = p.attempts.facMirrorPairs.study!;
  state.hints = 2;
  state.values = ["6", ""];
  saveProgress(p);
  const restored = loadProgress("fac");
  advanceStudy(restored, "facMirrorPairs", false);
  const a = restored.attempts.facMirrorPairs!;
  expect(a).toMatchObject({ position: 0, completed: false, study: state });
  const html = exercise(pages.facMirrorPairs.concepts[0]!, a.study!);
  expect(html.replace(/<[^>]+>/g, "")).toContain("n=7");
  expect(html).toContain('value="6"');
});
