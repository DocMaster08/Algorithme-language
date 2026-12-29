import { it, expect } from "vitest";
import {
  startAttempt,
  submit,
  expire,
  missingParts,
  editAnswer,
  beginPractice,
  exportAnswers,
  timeLeft,
} from "../src/features/challenges/exam/attempt.js";
import {
  defaults,
  generate,
  type Settings,
} from "../src/features/challenges/exam/generate.js";
import { catalog } from "../src/features/challenges/catalog.js";
import { portable } from "../src/account/merge.js";
function paper(
  topics: Settings["topics"],
  track: Settings["track"] = "course",
  seen = new Set<string>(),
) {
  const result = generate({ ...defaults(track), topics, extra: 20 }, 99, {
    seen,
  });
  if (!("paper" in result)) throw Error("fixture");
  return result.paper;
}
it("snapshots the actual variant, rubric, caller, edition, answers and extra time", () => {
  const p = paper(
    ["conditions", "loops", "arrays", "search"],
    "course",
    new Set(["threshold"]),
  );
  const a = startAttempt(p, 1000);
  expect(a.deadline).toBe(1000 + 80 * 60000);
  const q = a.tasks[2]!;
  expect(q.rubric).toMatchObject({
    trace: 2,
    code: 8,
    perGroup: 2,
    groups: ["ordinary", "first", "edges", "method"],
  });
  expect(q.tests).not.toEqual(catalog.find((c) => c.id === "threshold")!.cases);
  expect(q.task.prompt[0]).toContain("strictly greater");
  expect(q.trace).toBe("-1");
  p.questions.length = 0;
  expect(a.paper.questions).toHaveLength(3);
  const routine = startAttempt(paper(["modules"]), 1000);
  expect(routine.tasks[0]!.driver?.contracts[0]!.header).toContain("Somme");
  expect(routine.answers[0]!.source).toEqual(routine.tasks[0]!.starter);
  expect(missingParts(routine, 0)).toEqual({ trace: true, code: true });
  expect(portable("exam.v1." + routine.id)).toBe(false);
});
it("seals the last accepted input exactly at the deadline and never reopens on a clock change", () => {
  const a = startAttempt(paper(["search"]), 1000);
  const row = {
    table: "TDO" as const,
    name: "i",
    scope: "",
    definition: "entier",
  };
  const draft = {
    source: "Début",
    declarations: [row],
    trace: "-1",
    scratch: "a",
    flagged: true,
  };
  const accepted = editAnswer(a, 0, draft, a.deadline - 1);
  row.name = "changed";
  const late = editAnswer(accepted, 0, { ...draft, source: "new" }, a.deadline);
  expect(late.submitted).toEqual({ at: a.deadline, reason: "expired" });
  expect(late.answers[0]!.source).toBe("Début");
  expect(late.answers[0]!.declarations[0]!.name).toBe("i");
  expect(editAnswer(late, 0, draft, 0)).toBe(late);
  expect(submit(late, 0)).toBe(late);
  expect(expire(accepted, a.deadline + 10000)).toEqual(late);
  expect(submit(accepted, a.deadline)).toEqual(late);
  expect(expire(a, a.deadline - 1)).toBe(a);
  expect(timeLeft(a.deadline, a.deadline - 1)).toBe("00:00:01");
  expect(timeLeft(a.deadline, a.deadline + 1)).toBe("00:00:00");
  expect(timeLeft(7200000, 0)).toBe("02:00:00");
});
it("keeps the ungraded copy distinct even after later retries and omits grading material from exports", () => {
  const a = startAttempt(paper(["recursion"], "fac"), 10);
  expect(beginPractice(a)).toBe(a);
  const edited = editAnswer(
    a,
    0,
    { ...a.answers[0]!, source: "original", trace: "42" },
    12,
  );
  expect(missingParts(edited, 0)).toEqual({ trace: false, code: false });
  const submitted = submit(edited, 15);
  const copy = beginPractice(submitted);
  const later = editAnswer(
    copy,
    0,
    { ...copy.answers[0]!, source: "repair" },
    a.deadline + 2000,
    true,
  );
  expect(later.submitted).toEqual({ reason: "manual", at: 15 });
  expect(later.answers[0]!.source).toBe("original");
  expect(later.practice![0]!.source).toBe("repair");
  expect(beginPractice(later)).toBe(later);
  const exported = JSON.parse(exportAnswers(later));
  expect(exported.answers).toEqual(submitted.answers);
  expect(exported.practice).toEqual(later.practice);
  expect(exported.tasks).toBeUndefined();
  expect(exported.questions[0].tests).toBeUndefined();
  expect(exported.questions[0].trace).toBeUndefined();
});
