import type { DeclarationRow } from "@algo/core";
import { newId } from "../../../account/id.js";
import { routinePlan } from "../../../grading/routines.js";
import { bank } from "./bank.js";
import type { Paper, Question } from "./generate.js";
import { statement, traceCase } from "./paper.js";
import { alternate } from "./variants.js";

export type Answer = {
  source: string;
  declarations: DeclarationRow[];
  trace: string;
  scratch: string;
  flagged: boolean;
};

export function allocation(q: Question) {
  const trace = Math.max(1, Math.round(q.marks / 5));
  const code = q.marks - trace;
  // Keep rational weights for the later marker. No intermediate rounding.
  const groups =
    q.id === "threshold"
      ? (["ordinary", "first", "edges", "method"] as const)
      : (["ordinary", "edges", "method"] as const);
  return { trace, code, groups, perGroup: code / groups.length };
}

function freezeQuestion(q: Question) {
  const base = bank.find((x) => x.challenge.id === q.id)!.challenge;
  const challenge = q.variant ? alternate(base) : base;
  const routine = routinePlan(challenge);
  return {
    task: statement(q),
    starter: routine?.starter ?? "",
    driver: routine?.driver,
    tests: challenge.cases,
    trace: traceCase(q, challenge.cases[1]!)[1],
    rubric: allocation(q),
  };
}
export type FrozenTask = ReturnType<typeof freezeQuestion>;
export type Submission = { at: number; reason: "manual" | "expired" };
export type Attempt = {
  version: 1;
  id: string;
  started: number;
  deadline: number;
  paper: Paper;
  tasks: FrozenTask[];
  answers: Answer[];
  current: number;
  submitted?: Submission;
  practice?: Answer[];
};

export function startAttempt(paper: Paper, now: number): Attempt {
  const tasks = paper.questions.map(freezeQuestion);
  return structuredClone({
    version: 1,
    id: newId(),
    started: now,
    deadline: now + paper.duration * 60000,
    paper,
    tasks,
    answers: tasks.map((task) => ({
      source: task.starter,
      declarations: [],
      trace: "",
      scratch: "",
      flagged: false,
    })),
    current: 0,
  });
}
export function submit(a: Attempt, now: number): Attempt {
  if (a.submitted) return a;
  const expired = now >= a.deadline;
  return {
    ...a,
    submitted: {
      at: expired ? a.deadline : now,
      reason: expired ? "expired" : "manual",
    },
  };
}
export function expire(a: Attempt, now: number): Attempt {
  return now >= a.deadline ? submit(a, now) : a;
}
// Use detached values from the editor. A late input event or a mutable table
// row must never alter the last accepted draft, even during an open dialog.
export function editAnswer(
  a: Attempt,
  index: number,
  answer: Answer,
  now: number,
  practice = false,
): Attempt {
  if (!a.answers[index]) return a;
  const key = practice ? "practice" : "answers";
  if (practice ? !a.submitted || !a.practice : a.submitted) return a;
  if (!practice && now >= a.deadline) return submit(a, now);
  const copy = a[key]!.slice();
  copy[index] = structuredClone(answer);
  return { ...a, [key]: copy };
}
export function beginPractice(a: Attempt): Attempt {
  return !a.submitted || a.practice
    ? a
    : { ...a, practice: structuredClone(a.answers) };
}
export function missingParts(a: Attempt, i: number) {
  const answer = a.answers[i]!;
  const code = answer.source.replace(/\s/g, "");
  return {
    trace: !answer.trace.trim(),
    code: !code || code === a.tasks[i]!.starter.replace(/\s/g, ""),
  };
}
export function timeLeft(deadline: number, now: number) {
  const s = Math.max(0, Math.ceil((deadline - now) / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map(pad)
    .join(":");
}
// Recovery downloads intentionally omit grader inputs, answers and driver internals.
export function exportAnswers(a: Attempt) {
  const { id, paper, started, deadline, submitted, answers, practice } = a;
  return JSON.stringify(
    {
      format: "algorithme-exam-answers-v1",
      id,
      paper,
      started,
      deadline,
      submitted,
      questions: a.tasks.map((x) => x.task),
      answers,
      practice,
    },
    null,
    2,
  );
}
