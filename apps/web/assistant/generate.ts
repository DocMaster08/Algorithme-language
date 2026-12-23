import { z } from "zod";
import {
  challengeSchema,
  type Definition,
  type Expectation,
} from "@algo/challenge-engine";
import {
  questionSchema,
  correctedCases,
  correctedSolution,
  correctedValidation,
  splitSheet,
  MAX_QUESTIONS,
  MAX_REPLY,
  type Candidate,
  type RequestData,
} from "./contract.js";

export interface Proposal {
  block: number;
  question: string;
  raw: unknown;
}
export function proposals(
  content: string,
  request: RequestData,
  prior?: Proposal,
): Proposal[] {
  if (content.length > MAX_REPLY) throw Error("large");
  const json = content
    .trim()
    .replace(/^\x60{3}(?:json)?\s*/i, "")
    .replace(/\s*\x60{3}$/, "");
  let result: unknown;
  try {
    result = JSON.parse(json);
  } catch {
    throw Error("format");
  }
  const parsed = z
    .object({ questions: z.array(z.unknown()).min(1) })
    .safeParse(result);
  if (!parsed.success) throw Error("format");
  const questions = parsed.data.questions;
  if (questions.length > MAX_QUESTIONS) throw Error("large");
  // A focused repair cannot replace the other fields or a sibling task.
  if (
    request.retry?.solutionOnly ||
    request.retry?.validationOnly ||
    request.retry?.casesOnly
  ) {
    if (!prior || prior.block !== request.retry.block || questions.length !== 1)
      throw Error("format");
    const original = questionSchema.parse(prior.raw);
    if (request.retry.solutionOnly || request.retry.validationOnly) {
      const patch = request.retry.solutionOnly
        ? correctedSolution.parse(questions[0])
        : correctedValidation.parse(questions[0]);
      if (patch.block !== prior.block || !patch.solution.trim())
        throw Error("format");
      return [
        {
          block: prior.block,
          question: prior.question,
          raw: { ...original, ...patch },
        },
      ];
    }
    if (original.mode !== "program") throw Error("format");
    const { cases } = correctedCases.parse(questions[0]);
    return [
      {
        block: prior.block,
        question: prior.question,
        raw: { ...original, cases: cases.map((c) => ({ ...c, changes: [] })) },
      },
    ];
  }
  const blocks = splitSheet(request.text).blocks;
  const parts = questions.map((raw, index) => {
    const part = z
      .object({
        block: z.int().min(1).max(blocks.length),
        question: z.string(),
      })
      .safeParse(raw);
    if (!part.success) {
      if (request.retry) throw Error("format");
      const source = blocks[index] ?? blocks[0]!;
      return { block: source.block, question: source.text, raw: null };
    }
    return { ...part.data, raw };
  });
  if (request.retry) {
    if (parts.length !== 1 || parts[0]!.block !== request.retry.block)
      throw Error("format");
    return parts;
  }
  for (const source of blocks) {
    if (!parts.some((item) => item.block === source.block)) {
      parts.push({ block: source.block, question: source.text, raw: null });
    }
  }
  if (parts.length > MAX_QUESTIONS) throw Error("large");
  return parts.sort((a, b) => a.block - b.block);
}

function expectation(c: Candidate, example: Candidate["cases"][number]) {
  const { answer, changes } = example;
  const expect: Expectation =
    c.mode === "function" ? { returns: answer } : { output: answer };
  const handles = new Map<
    string,
    { path: string; mode: "read" | "write" | "append" | "closed" }
  >();
  const files = new Map<string, string>();
  if (changes.length) {
    const grouped = new Map<string, Map<string, string>>();
    for (const { name, path, value } of changes) {
      if (!name || handles.has(name)) throw Error("changes");
      if (path.startsWith("file:")) {
        const mode = path.slice(5);
        if (
          grouped.has(name) ||
          (mode !== "read" &&
            mode !== "append" &&
            mode !== "write" &&
            mode !== "closed")
        )
          throw Error("changes");
        handles.set(name, { path: name, mode });
        files.set(name, value);
        continue;
      }
      const fields = grouped.get(name) ?? new Map<string, string>();
      if (
        fields.has(path) ||
        (path === "[]" && value !== "") ||
        (fields.size > 0 && (path === "[]" || fields.has("[]"))) ||
        (fields.size > 0 && (!path || fields.has("")))
      )
        throw Error("changes");
      fields.set(path, value);
      grouped.set(name, fields);
    }
    if (grouped.size)
      expect.changes = Object.fromEntries(
        [...grouped].map(([name, fields]) => [
          name,
          fields.has("[]")
            ? {}
            : (fields.get("") ?? Object.fromEntries(fields)),
        ]),
      );
  }
  if (files.size) expect.files = Object.fromEntries(files);
  return {
    expect,
    ...(handles.size ? { handles: Object.fromEntries(handles) } : {}),
  };
}

// Track-local chapter numbers follow the Learn syllabus. A later chapter
// chosen by the assistant can still account for requirements outside this map.
const prerequisites: Record<RequestData["track"], Record<string, number>> = {
  course: {
    branch: 2,
    loop: 3,
    iterative: 3,
    array: 4,
    matrix: 4,
    function: 5,
    procedure: 5,
    byReference: 5,
    twoReferences: 5,
    sort: 6,
    binarySearch: 7,
    record: 9,
    readFile: 10,
    writeFile: 10,
    textFile: 10,
    binaryFile: 10,
  },
  bac: {
    readFile: 2,
    writeFile: 2,
    textFile: 2,
    binaryFile: 2,
    sort: 3,
    recursion: 4,
    recursiveFunction: 4,
    recursiveProcedure: 4,
  },
  fac: {
    function: 2,
    procedure: 2,
    byReference: 2,
    twoReferences: 2,
    character: 3,
    record: 4,
    recursion: 5,
    recursiveFunction: 5,
    recursiveProcedure: 5,
    linkedTraversal: 6,
    linked: 6,
    allocation: 6,
    stack: 7,
  },
};
function chapter(c: Candidate, track: RequestData["track"]) {
  if (!Number.isInteger(c.part) || c.part < 1) return c.part;
  const rules = prerequisites[track];
  const methods = c.mode === "program" ? c.methods : [...c.methods, c.mode];
  return Math.max(
    c.part,
    ...methods.map((id) => (Object.hasOwn(rules, id) ? rules[id]! : 1)),
  );
}

export function toDefinition(
  raw: unknown,
  track: RequestData["track"],
  id: string,
): Definition {
  const c = questionSchema.parse(raw);
  if (c.mode === "clarify") throw Error("clarify");
  if (c.cases.length < 3) throw Error("cases");
  const routine = c.mode !== "program";
  if (!routine && c.cases.some((item) => item.changes.length))
    throw Error("programCases");
  // Some local models omit the redundant entry point label. Recover it
  // only from unanimous explicit calls. The engine still checks every call
  // against the compiled reference signature and the requested return mode.
  const calls = new Set(
    c.cases.map(
      (example) =>
        /^\s*([\p{L}_][\p{L}\p{M}\d_]*)\s*\(/u.exec(example.input)?.[1],
    ),
  );
  const entry =
    c.routine.trim() ||
    (routine && calls.size === 1 ? [...calls][0] : undefined);
  if (routine !== !!entry) throw Error("signature");
  const pair = ({ en, fr }: Candidate["prompt"]) => [en, fr];
  return challengeSchema.parse({
    schemaVersion: 1,
    id,
    revision: 1,
    track,
    part: chapter(c, track),
    difficulty: c.difficulty,
    mode: routine ? "routine" : "program",
    ...(entry ? { routine: entry } : {}),
    methods: c.methods,
    title: pair(c.title),
    prompt: pair(c.prompt),
    explanation: pair(c.explanation),
    solution: c.solution,
    cases: c.cases.map((example) => ({
      input: example.input,
      ...expectation(c, example),
    })),
    ...(c.ranges.length
      ? { generation: { version: 1, seed: 137, count: 5, fields: c.ranges } }
      : {}),
  });
}
// Never let a repair turn an unfulfilled method check into an easier exercise.
export function assertRepair(before: Proposal, after: Proposal) {
  const from = questionSchema.safeParse(before.raw);
  const to = questionSchema.safeParse(after.raw);
  if (
    !from.success ||
    !to.success ||
    from.data.mode === "clarify" ||
    to.data.mode === "clarify"
  )
    return;
  const prior = from.data,
    next = to.data;
  if (
    prior.mode !== next.mode ||
    (prior.routine && prior.routine !== next.routine) ||
    prior.methods.some((id) => !next.methods.includes(id))
  )
    throw Error("changed");
}
export function retryData(
  data: RequestData,
  proposal: Proposal,
  diagnostic: string,
  automatic = false,
): RequestData {
  const parsed = questionSchema.safeParse(proposal.raw);
  const program =
    parsed.success &&
    parsed.data.mode === "program" &&
    parsed.data.cases.some((c) => c.changes.length)
      ? parsed.data
      : undefined;
  const solutionOnly =
    automatic &&
    !program &&
    parsed.success &&
    /^Line [0-9]+ · /.test(diagnostic);
  // Put code first so long lists of test cases cannot truncate the failing line.
  const previous =
    parsed.success && automatic
      ? JSON.stringify({
          solution: parsed.data.solution,
          mode: parsed.data.mode,
          routine: parsed.data.routine,
          methods: parsed.data.methods,
          prompt: parsed.data.prompt,
          ranges: parsed.data.ranges,
          cases: parsed.data.cases,
        })
      : JSON.stringify(proposal.raw);
  return {
    ...data,
    retry: {
      block: proposal.block,
      question: proposal.question.slice(0, 600),
      diagnostic: diagnostic.slice(0, 700),
      ...(program ? { casesOnly: true } : {}),
      ...(solutionOnly ? { solutionOnly: true } : {}),
      ...(automatic && !solutionOnly && !program
        ? { validationOnly: true }
        : {}),
      previous: (program ? program.solution : previous).slice(0, 12000),
    },
  };
}
export function newSheet() {
  const suffix = crypto.getRandomValues(new Uint32Array(2)).join("-");
  return "ai-" + Date.now() + "-" + suffix;
}
