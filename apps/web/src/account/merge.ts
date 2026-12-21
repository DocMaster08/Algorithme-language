import { newId } from "../features/challenges/storage.js";

// Sync only learning data. Never copy credentials, device preferences,
// unfinished generations or unrelated keys from the origin.
export const portable = (key: string) =>
  /^(algo\.learn\.(3si|4si|fac|course|two-cell-search)\.v1$|algo\.challenges\.v1\.[\w.-]+$|algo\.private\.(definitions|source|lastOpened)\.v1(\.[\w.-]+)?$|(collection|passed|attempt|conflict)\.[\w.-]+$)/.test(
    key,
  );
export type Data = Map<string, string>;
export type Changes = Record<string, string | null>;
export function diff(before: Data, after: Data) {
  const changes: Changes = {};
  for (const [key, value] of after)
    if (before.get(key) !== value) changes[key] = value;
  for (const key of before.keys()) if (!after.has(key)) changes[key] = null;
  return changes;
}
export function apply(base: Data, changes: Changes) {
  const next = new Map(base);
  for (const [key, value] of Object.entries(changes)) {
    if (!portable(key) || (value !== null && typeof value !== "string"))
      throw Error("Unsupported sync record");
    if (value === null) next.delete(key);
    else next.set(key, value);
  }
  return next;
}
type Item = Record<string, unknown>;
function object(value: unknown): Item {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Item)
    : {};
}
const equal = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
const numeric = (x: unknown) => (typeof x === "number" ? x : 0);

// Merge a lesson at a time. A simultaneous draft edit keeps the current
// device's draft active and retains the other version for download.
function combine(
  key: string,
  base: string | undefined,
  left: string,
  right: string,
  conflict: () => void,
) {
  if (
    key.startsWith("algo.private.lastOpened") ||
    key.startsWith("algo.private.source")
  )
    return left;
  if (!key.startsWith("algo.learn.") && !key.startsWith("algo.challenges.")) {
    conflict();
    return left;
  }
  const old = object(JSON.parse(base ?? "{}")),
    a = object(JSON.parse(left)),
    b = object(JSON.parse(right));
  function work(before: unknown, x: unknown, y: unknown): unknown {
    if (equal(x, before) || x === undefined) return y;
    if (equal(y, before) || y === undefined || equal(x, y)) return x;
    const l = object(x),
      r = object(y);
    const result: Item = { ...l };
    if (!equal(l.draft, r.draft) && r.draft !== undefined) {
      if (equal(l.draft, object(before).draft) || l.draft === undefined) {
        result.draft = r.draft;
        result.position = r.position;
        result.methodChecked = r.methodChecked;
      } else if (!equal(r.draft, object(before).draft)) conflict();
    }
    if (
      l.draft === undefined &&
      r.draft === undefined &&
      numeric(r.position) > numeric(l.position)
    )
      Object.assign(result, r);
    for (const k of ["completed", "revealed", "independent", "replayed"])
      if (l[k] === true || r[k] === true) result[k] = true;
    if (r.passed || l.passed)
      result.passed = Math.max(numeric(l.passed), numeric(r.passed));
    for (const k of ["reviews", "due", "hints"])
      if (k in r) result[k] = Math.max(numeric(l[k]), numeric(r[k]));
    if (r.routine)
      result.routine = work(object(before).routine, l.routine, r.routine);
    return result;
  }
  if (key.includes("two-cell-search")) {
    if (a.line !== b.line) conflict();
    return JSON.stringify({ ...a, replayed: !!a.replayed || !!b.replayed });
  }
  if (key.startsWith("algo.challenges."))
    return JSON.stringify(work(old, a, b));
  const practice = key === "algo.learn.course.v1";
  const field = practice ? "entries" : "attempts";
  const entries = Object.entries(object(b[field]));
  const joined = { ...object(a[field]) };
  for (const [id, value] of entries) {
    if (["__proto__", "constructor", "prototype"].includes(id)) continue;
    joined[id] = work(object(old[field])[id], joined[id], value);
  }
  const result: Item = { ...b, ...a, [field]: joined };
  if (practice) {
    const attempts = [a.attempts, b.attempts].flatMap((v) =>
      Array.isArray(v) ? v : [],
    );
    result.attempts = Array.from(
      new Map(attempts.map((v) => [JSON.stringify(v), v])).values(),
    )
      .sort((x, y) => numeric(x.time) - numeric(y.time))
      .slice(-500);
  }
  return JSON.stringify(result);
}

// Personal imports can reuse an ID with different content. Keep both
// definitions and retarget the incoming draft, attempts and collection links.
export function separate(incoming: Data, existing: Data) {
  const prefix = "algo.private.definitions.v1.";
  const replacements = new Map<string, string>();
  const result = new Map(incoming);
  for (const [key, value] of incoming) {
    if (
      !key.startsWith(prefix) ||
      !existing.has(key) ||
      existing.get(key) === value
    )
      continue;
    const current = key.slice(prefix.length);
    const d = JSON.parse(value);
    const copy = [...existing].find(
      ([k, v]) =>
        k.startsWith(prefix + "local.copy-") &&
        JSON.stringify({ ...JSON.parse(v), id: d.id }) === value,
    );
    d.id = copy ? JSON.parse(copy[1]).id : "copy-" + newId();
    const replacement = "local." + d.id + "." + d.revision;
    replacements.set(current, replacement);
    result.delete(key);
    result.set(prefix + replacement, JSON.stringify(d));
  }
  if (!replacements.size) return incoming;
  const redirect = (id: string) => replacements.get(id) ?? id;
  for (const [key, value] of incoming) {
    if (
      key.startsWith("algo.private.source.") ||
      key === "algo.private.lastOpened.v1"
    )
      result.set(key, redirect(value));
    else if (key.startsWith("collection.")) {
      const collection = JSON.parse(value);
      for (const item of collection.items) {
        item.id = redirect(item.id);
        item.needs = item.needs.map(redirect);
      }
      result.set(key, JSON.stringify(collection));
    } else if (key.startsWith("attempt.") || key.startsWith("passed.")) {
      const row = JSON.parse(value);
      if (!replacements.has(row.exercise)) continue;
      row.exercise = redirect(row.exercise);
      result.delete(key);
      result.set(
        key.startsWith("passed.") ? "passed." + row.exercise : key,
        JSON.stringify(row),
      );
    } else if (key.startsWith("algo.challenges.v1.")) {
      const id = key.slice("algo.challenges.v1.".length);
      if (replacements.has(id)) {
        result.delete(key);
        result.set("algo.challenges.v1." + redirect(id), value);
      }
    }
  }
  return result;
}

export function merge(base: Data, local: Data, remote: Data): Data {
  const result = new Map(local);
  for (const key of new Set([...base.keys(), ...remote.keys()])) {
    const before = base.get(key),
      a = local.get(key),
      b = remote.get(key);
    if (a === b || b === before) continue;
    if (a === before) {
      if (b === undefined) result.delete(key);
      else result.set(key, b);
      continue;
    }
    let conflict = false;
    if (a !== undefined && b !== undefined) {
      try {
        result.set(
          key,
          combine(key, before, a, b, () => {
            conflict = true;
          }),
        );
      } catch {
        conflict = true;
      }
    } else conflict = true;
    if (conflict)
      result.set(
        "conflict." + newId(),
        JSON.stringify({ key, time: Date.now(), other: b ?? null }),
      );
  }
  return result;
}
