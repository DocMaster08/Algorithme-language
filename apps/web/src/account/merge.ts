import { upgradeOutputLesson } from "../features/learn/basics/reader-version.js";
import { newId } from "./id.js";

// Sync only learning data. Never copy credentials, device preferences,
// unfinished generations or unrelated keys from the origin.
export const portable = (key: string) =>
  /^(algo\.learn\.(3si|4si|bac65|fac|course|two-cell-search)\.v1$|algo\.challenges\.v1\.[\w.-]+$|algo\.private\.(definitions|source|lastOpened)\.v1(\.[\w.-]+)?$|(collection|passed|attempt|conflict)\.[\w.-]+$)/.test(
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

// A cursor and its inputs describe one activity. Merge independent edits
// within it, but never carry answers over to a different question.
type KeepCopy = (side?: "local" | "remote") => void;
function learnAttempt(base: Item, l: Item, r: Item, keep: KeepCopy) {
  const result: Item = { ...r, ...l };
  function choose(before: unknown, left: unknown, right: unknown) {
    if (equal(left, right) || equal(right, before)) return left;
    if (equal(left, before)) return right;
    keep();
    return left;
  }
  function cells(before: unknown, left: unknown, right: unknown) {
    if (
      !Array.isArray(left) ||
      !Array.isArray(right) ||
      left.length !== right.length
    )
      return choose(before, left, right);
    const previous = Array.isArray(before) ? before : [];
    // A form initially stores []. Its first edit saves every control,
    // including untouched empty strings on the other device.
    return left.map((value, i) => choose(previous[i] ?? "", value, right[i]));
  }
  if (l.completed || r.completed) result.completed = true;
  if (l.draft || r.draft || l.retryDraft || r.retryDraft) {
    for (const key of ["draft", "retryDraft"])
      result[key] = choose(base[key], l[key], r[key]);
    // A pass belongs to the active source and declarations. Historical
    // completion can be kept even when today's draft needs checking.
    const active = result.retryDraft ?? result.draft;
    const matching = [l, r].filter(
      (x) =>
        equal(x.retryDraft ?? x.draft, active) &&
        !!x.retryDraft === !!result.retryDraft,
    );
    const checked = matching.find(
      (x) => x.methodChecked === true && x.position === 1,
    );
    result.position = checked?.position ?? matching[0]?.position ?? 0;
    result.methodChecked = !!checked;
    return result;
  }
  result.workshop = choose(base.workshop, l.workshop, r.workshop);
  for (const key of ["lab", "example", "expressions", "prices"])
    result[key] = cells(base[key], l[key], r[key]);
  if (l.guided === r.guided) {
    result.input = choose(base.input, l.input, r.input);
  } else {
    const current =
      l.guided === base.guided
        ? r
        : r.guided === base.guided
          ? l
          : numeric(r.guided) > numeric(l.guided)
            ? r
            : l;
    const previous = current === l ? r : l;
    if (previous.input !== undefined && !equal(previous.input, base.input))
      keep(previous === l ? "local" : "remote");
    result.guided = current.guided;
    result.input = current.input;
  }
  const old = object(base.study),
    a = object(l.study),
    b = object(r.study);
  const tested = a.tested === true || b.tested === true;
  if (
    l.position !== r.position ||
    numeric(a.variant) !== numeric(b.variant) ||
    !!a.revealed !== !!b.revealed
  ) {
    // A newly created placement credit has no learner-entered answers.
    const creditOnly = (s: Item) =>
      base.position === undefined &&
      s.tested === true &&
      !numeric(s.hints) &&
      !s.revealed &&
      Array.isArray(s.values) &&
      !s.values.length;
    // A restart moves backwards. Use the cursor that changed since the
    // common save before falling back to the furthest of two new cursors.
    const unchanged = (attempt: Item, s: Item) =>
      attempt.position === base.position &&
      numeric(s.variant) === numeric(old.variant) &&
      !!s.revealed === !!old.revealed;
    function preferRemote() {
      if (creditOnly(a) !== creditOnly(b)) return !!creditOnly(a);
      if (unchanged(l, a)) return true;
      if (unchanged(r, b)) return false;
      if (l.position !== r.position)
        return numeric(r.position) > numeric(l.position);
      if (!!a.revealed !== !!b.revealed) return !!b.revealed;
      return numeric(b.variant) > numeric(a.variant);
    }
    const useRight = preferRemote();
    const current = useRight ? r : l,
      previous = useRight ? a : b;
    if (
      Array.isArray(previous.values) &&
      previous.values.length &&
      !equal(previous.values, old.values)
    )
      keep(useRight ? "local" : "remote");
    result.original = current.original;
    result.position = current.position;
    result.study = current.study;
  } else if (l.study || r.study) {
    result.study = {
      ...b,
      ...a,
      values: cells(old.values, a.values, b.values),
      hints: Math.max(numeric(a.hints), numeric(b.hints)),
    };
  }
  if (tested) result.study = { ...object(result.study), tested: true };
  return result;
}

// A Playground has two independent editors and two undo slots. Each
// draft travels with its own input, declaration tables and routine samples.
function playground(
  base: string | undefined,
  left: string,
  right: string,
  conflict: KeepCopy,
) {
  const old = JSON.parse(base ?? "{}"),
    local = JSON.parse(left),
    remote = JSON.parse(right);
  if (!Array.isArray(local.drafts) || !Array.isArray(remote.drafts)) {
    conflict();
    return left;
  }
  for (const field of ["drafts", "previous"]) {
    const before = new Map<boolean, Item>(old[field]);
    const result = new Map<boolean, Item>(local[field]);
    for (const [mode, other] of new Map<boolean, Item>(remote[field])) {
      const current = result.get(mode);
      if (!current || equal(before.get(mode), current)) {
        result.set(mode, other);
      } else if (!equal(other, current) && !equal(other, before.get(mode))) {
        // A tab that has just entered routine mode may have remembered
        // an untouched starter alongside its new routine.
        if (
          !before.has(mode) &&
          !current.edited &&
          other.edited &&
          local.active !== mode
        )
          result.set(mode, other);
        else conflict();
      }
    }
    local[field] = [...result];
  }
  return JSON.stringify(local);
}

// Merge a lesson at a time. A simultaneous draft edit keeps the current
// device's draft active and retains the other version for download.
function combine(
  key: string,
  base: string | undefined,
  left: string,
  right: string,
  conflict: KeepCopy,
) {
  if (
    key.startsWith("algo.private.lastOpened") ||
    key.startsWith("algo.private.source")
  )
    return left;
  if (key.startsWith("algo.playground."))
    return playground(base, left, right, conflict);
  if (!key.startsWith("algo.learn.") && !key.startsWith("algo.challenges.")) {
    conflict();
    return left;
  }
  const old = object(JSON.parse(base ?? "{}")),
    a = object(JSON.parse(left)),
    b = object(JSON.parse(right));
  if (
    key === "algo.learn.3si.v1" &&
    (a.readerVersion === 3 || b.readerVersion === 3)
  ) {
    for (const state of [old, a, b]) {
      upgradeOutputLesson(state);
      state.readerVersion = 3;
    }
  }
  function work(before: unknown, x: unknown, y: unknown): unknown {
    if (equal(x, before) || x === undefined) return y;
    if (equal(y, before) || y === undefined || equal(x, y)) return x;
    const l = object(x),
      r = object(y);
    if (/^algo\.learn\.(3si|4si|bac65|fac)\.v1$/.test(key))
      return learnAttempt(object(before), l, r, conflict);
    const result: Item = { ...l };
    const prior = object(before);
    for (const name of ["review", "backup", "stage", "prediction", "mode"]) {
      if (equal(l[name], prior[name])) result[name] = r[name];
      else if (
        !equal(r[name], prior[name]) &&
        !equal(l[name], r[name]) &&
        ["review", "backup"].includes(name)
      )
        conflict();
    }
    if (r.edited) result.edited = true;
    if (equal(l.draft, r.draft) && r.position === 1 && r.methodChecked) {
      result.position = 1;
      result.methodChecked = true;
    }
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
    // Review count and due date describe the same schedule. A hinted
    // review can legitimately reset the count to zero.
    if (
      numeric(r.due) > numeric(l.due) ||
      (!l.due && !r.due && numeric(r.reviews) > numeric(l.reviews))
    ) {
      result.due = r.due;
      result.reviews = r.reviews;
    }
    if ("hints" in r)
      result.hints = Math.max(numeric(l.hints), numeric(r.hints));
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
  if (a.last === old.last && b.last !== undefined) result.last = b.last;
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
    const copies = new Set<string | null>();
    if (a !== undefined && b !== undefined) {
      try {
        result.set(
          key,
          combine(key, before, a, b, (side) => {
            copies.add(side === "local" ? a : b);
          }),
        );
      } catch {
        copies.add(b);
      }
    } else copies.add(b ?? null);
    for (const other of copies)
      result.set(
        (key.startsWith("algo.playground.") ? "device-copy." : "conflict.") +
          newId(),
        JSON.stringify({ key, time: Date.now(), other }),
      );
  }
  return result;
}
