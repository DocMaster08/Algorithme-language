import { expect, it } from "vitest";
import { merge } from "../src/account/merge.js";

const draft = (source: string) => ({ source, declarations: [], input: "" });
const project = {
  position: 0,
  completed: false,
  draft: draft("initial"),
  retryDraft: draft(""),
};
const study = { variant: 0, hints: 0, values: ["", ""] };
const lesson = {
  position: 0,
  completed: false,
  study,
  guided: 1,
  input: "",
  example: ["1", "2"],
};
function sync(key: string, before: object, left: object, right: object) {
  const journal = (a: object) =>
    new Map([
      [key, JSON.stringify({ readerVersion: 2, attempts: { step: a } })],
    ]);
  const result = merge(journal(before), journal(left), journal(right));
  const conflicts = [...result]
    .filter(([k]) => k.startsWith("conflict."))
    .map(([, v]) => JSON.parse(JSON.parse(v).other).attempts.step);
  return { active: JSON.parse(result.get(key)!).attempts.step, conflicts };
}

it.each(["algo.learn.3si.v1", "algo.learn.4si.v1", "algo.learn.fac.v1"])(
  "recovers divergent retries, inputs and nested answers for %s",
  (key) => {
    const left = { ...project, retryDraft: draft("Algorithme A") };
    const right = {
      ...project,
      retryDraft: draft("Algorithme B"),
      methodChecked: true,
      position: 1,
      completed: true,
    };
    const merged = sync(key, project, left, right);
    expect(merged.active).toMatchObject({ ...left, completed: true });
    expect(merged.active.methodChecked).toBeFalsy();
    expect(merged.conflicts).toContainEqual(right);
    const a = { ...lesson, input: "5", study: { ...study, values: ["A", ""] } };
    const b = { ...lesson, input: "7", study: { ...study, values: ["B", ""] } };
    for (const [x, y] of [
      [a, b],
      [b, a],
    ] as const) {
      const conflict = sync(key, lesson, x, y);
      expect(conflict.active).toMatchObject(x);
      expect(conflict.conflicts).toContainEqual(y);
    }
  },
);

it("combines changes to separate controls without overwriting one-sided edits", () => {
  const a = {
    ...lesson,
    study: { ...study, hints: 2, values: ["7", ""] },
    input: "3",
    example: ["1", "4"],
  };
  const b = {
    ...lesson,
    study: { ...study, tested: true, values: ["", "5"] },
    completed: true,
    example: ["6", "2"],
  };
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    const merged = sync("algo.learn.fac.v1", lesson, x, y);
    expect(merged.active).toMatchObject({
      ...a,
      study: { ...a.study, tested: true, values: ["7", "5"] },
      completed: true,
      example: ["6", "4"],
    });
    expect(merged.conflicts).toEqual([]);
  }
});
it("keeps project checks attached to the matching version", () => {
  const a = { ...project, draft: draft("edited original") };
  const b = {
    ...project,
    retryDraft: draft("passed retry"),
    completed: true,
    methodChecked: true,
    position: 1,
  };
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    const merged = sync("algo.learn.3si.v1", project, x, y);
    expect(merged.active).toMatchObject({ ...b, draft: a.draft });
    expect(merged.conflicts).toEqual([]);
  }
  const edited = sync(
    "algo.learn.fac.v1",
    project,
    { ...project, retryDraft: draft("new") },
    { ...project, position: 1, completed: true, methodChecked: true },
  );
  expect(edited.active.position).toBe(0);
  expect(edited.active.methodChecked).toBeFalsy();
});
it("never imports an answer or hint from another position or variant", () => {
  const next = {
    ...lesson,
    position: 1,
    study: { ...study, values: ["next"] },
  };
  const retry = {
    ...lesson,
    study: { ...study, variant: 1, revealed: true, values: ["retry"] },
  };
  const edited = {
    ...lesson,
    study: { ...study, hints: 2, values: ["original"] },
  };
  for (const target of [next, retry]) {
    for (const [x, y] of [
      [edited, target],
      [target, edited],
    ] as const) {
      const result = sync("algo.learn.4si.v1", lesson, x, y);
      expect(result.active).toMatchObject(target);
      expect(result.conflicts).toContainEqual(edited);
    }
  }
});

it("combines a restarted practice session with a separate example edit", () => {
  const passed = {
    ...lesson,
    completed: true,
    position: 2,
    guided: 3,
    study: { ...study, tested: true },
  };
  const restarted = {
    ...passed,
    position: 0,
    guided: 0,
    input: "5",
    study: { ...passed.study, values: ["7", ""] },
  };
  const remote = { ...passed, example: ["8", "9"] };
  for (const [x, y] of [
    [restarted, remote],
    [remote, restarted],
  ] as const) {
    const result = sync("algo.learn.fac.v1", passed, x, y);
    expect(result.active).toMatchObject({
      ...restarted,
      example: remote.example,
    });
    expect(result.conflicts).toEqual([]);
  }
});
it("keeps the in-progress cursor when a different device places out first", () => {
  const placed = {
    position: 2,
    completed: true,
    study: { variant: 0, hints: 0, values: [], tested: true },
  };
  const practicing = {
    ...lesson,
    position: 1,
    study: { ...study, values: ["7"] },
  };
  for (const [x, y] of [
    [placed, practicing],
    [practicing, placed],
  ] as const) {
    const result = sync("algo.learn.4si.v1", {}, x, y);
    expect(result.active).toMatchObject({
      ...practicing,
      completed: true,
      study: { ...practicing.study, tested: true },
    });
    expect(result.conflicts).toEqual([]);
  }
});

it("combines the first keystrokes in separate fields of an empty form", () => {
  const initial = { ...lesson, study: { ...study, values: [] } };
  const left = { ...lesson, study: { ...study, values: ["7", ""] } };
  const right = { ...lesson, study: { ...study, values: ["", "5"] } };
  const result = sync("algo.learn.3si.v1", initial, left, right);
  expect(result.active.study.values).toEqual(["7", "5"]);
  expect(result.conflicts).toEqual([]);
});

it("keeps an alternate copy of concurrent routine drafts", () => {
  const a = { ...lesson, workshop: "Som ← 1" },
    b = { ...lesson, workshop: "Som ← n" };
  const merged = sync("algo.learn.4si.v1", lesson, a, b);
  expect(merged.active.workshop).toBe(a.workshop);
  expect(merged.conflicts).toContainEqual(b);
});
