import { questionSchema, type RequestData } from "./contract.js";
import {
  assertRepair,
  proposals,
  retryData,
  type Proposal,
} from "./generate.js";
import { generate, type Provider } from "./provider.js";

export const PER_QUESTION = 2;
export const PER_SHEET = 4;

export function supportsRepair(provider: Provider) {
  return provider === "groq" || provider === "gemini";
}

export interface RepairItem extends Proposal {
  feedback?: string;
  attempts?: number;
  repairError?: unknown;
}

function fingerprint(raw: unknown) {
  const { solution, cases, ranges } = questionSchema.parse(raw);
  return JSON.stringify([solution.trim(), cases, ranges]);
}

// The prompt, prerequisite, methods and exercise identity stay under app
// control. Only an invalid set of examples or reference can be repaired.
function correctedDraft(item: Proposal, text: string, data: RequestData) {
  const next = proposals(text, data, item)[0]!;
  assertRepair(item, next);
  const original = questionSchema.parse(item.raw);
  const corrected = questionSchema.parse(next.raw);
  if (
    corrected.mode === "clarify" ||
    corrected.cases.length < original.cases.length ||
    corrected.methods.length !== original.methods.length
  )
    throw Error("changed");
  const { solution, cases, ranges } = corrected;
  return { ...original, solution, cases, ranges };
}

// Run after every initial draft has been checked. Give each failed question
// a turn before spending a second request on any one question.
export async function repairFailures<T extends RepairItem>(
  items: T[],
  provider: Provider,
  data: RequestData,
  signal: AbortSignal,
  check: (item: T) => Promise<void>,
  inspect: (item: T, request: RequestData, reply?: string) => void,
) {
  if (!supportsRepair(provider) || data.retry) return;
  const pending = items
    .filter((item) => {
      if (!item.feedback) return false;
      const parsed = questionSchema.safeParse(item.raw);
      return parsed.success && parsed.data.mode !== "clarify";
    })
    .map((item) => ({ item, seen: new Set([fingerprint(item.raw)]) }));
  let remaining = PER_SHEET;
  while (pending.length && remaining > 0 && !signal.aborted) {
    const { item, seen } = pending.shift()!;
    const request = retryData(data, item, item.feedback!, true);
    item.attempts = (item.attempts ?? 0) + 1;
    remaining--;
    inspect(item, request);
    let reply;
    try {
      reply = await generate(provider, request, signal);
    } catch (e) {
      // Quota, offline, timeout and server failures affect the whole sheet.
      // Keep the last useful compiler diagnostic and allow a manual retry.
      if (!signal.aborted) item.repairError = e;
      return;
    }
    if (signal.aborted) return;
    inspect(item, request, reply);
    try {
      const raw = correctedDraft(item, reply, request);
      const key = fingerprint(raw);
      if (seen.has(key)) continue;
      seen.add(key);
      item.raw = raw;
    } catch (e) {
      item.repairError = e;
      continue;
    }
    delete item.feedback;
    await check(item);
    if (item.feedback && item.attempts < PER_QUESTION)
      pending.push({ item, seen });
  }
}
