import {
  MAX_SAMPLE_CELLS,
  type ArgumentSample,
  type ParameterInfo,
  type RoutineInfo,
} from "@algo/core";

export const patterns = {
  random: "Random",
  ascending: "Ascending",
  descending: "Descending",
  same: "All equal",
  duplicates: "With duplicates",
  almost: "Nearly sorted",
  identity: "Identity",
  symmetric: "Symmetric",
  diagonal: "Diagonal",
  upper: "Upper triangular",
  lower: "Lower triangular",
};
export type Pattern = keyof typeof patterns;
export interface Settings {
  min: number;
  max: number;
  pattern: Pattern;
  unique: boolean;
}
export interface Link {
  source: number;
  kind: "length" | "rows" | "columns" | "item";
}
export interface Field extends ArgumentSample {
  parameter: ParameterInfo;
  settings: Settings;
  link?: Link;
}
export function limit(p: ParameterInfo, axis: number) {
  const b = p.bounds[axis]!;
  return Math.min(
    MAX_SAMPLE_CELLS,
    Number(BigInt(b.upper) - BigInt(b.lower) + 1n),
  );
}
export function validateShape(p: ParameterInfo, shape: number[]) {
  if (shape.length !== p.bounds.length)
    throw Error("Check the number of dimensions for " + p.name + ".");
  shape.forEach((n, i) => {
    const max = limit(p, i);
    if (!Number.isInteger(n) || n < 0 || n > max)
      throw Error(
        p.name +
          " needs a size between 0 and " +
          max +
          " on axis " +
          (i + 1) +
          ".",
      );
  });
  const length = shape.reduce((a, b) => a * b, 1);
  if (length > MAX_SAMPLE_CELLS)
    throw Error("Use at most " + MAX_SAMPLE_CELLS + " cells per sample.");
  return length;
}

export function isNumber(p: ParameterInfo) {
  return p.primitive === "ENTIER" || p.primitive === "REEL";
}
export function choices(p: ParameterInfo): Pattern[] {
  if (p.bounds.length === 2 && isNumber(p))
    return [
      "random",
      "identity",
      "symmetric",
      "diagonal",
      "upper",
      "lower",
      "same",
    ];
  return ["random", "ascending", "descending", "same", "duplicates", "almost"];
}

export function generate(
  p: ParameterInfo,
  shape: number[],
  settings: Settings,
  random = Math.random,
): string[] {
  const count = validateShape(p, shape);
  const { pattern, unique } = settings;
  const pick = (n: number) => Math.floor(random() * n);
  const matrix = shape.length === 2;
  if (!choices(p).includes(pattern))
    throw Error("Choose a valid pattern for " + p.name + ".");
  if (
    (pattern === "identity" || pattern === "symmetric") &&
    shape[0] !== shape[1]
  )
    throw Error("Use the same number of rows and columns for this pattern.");
  const factor = p.primitive === "REEL" ? 100 : 1;
  const min =
      factor === 100
        ? Math.round(settings.min * factor)
        : Math.ceil(settings.min),
    max =
      factor === 100
        ? Math.round(settings.max * factor)
        : Math.floor(settings.max);
  const span = max - min + 1;
  if (
    isNumber(p) &&
    (!Number.isSafeInteger(min) ||
      !Number.isSafeInteger(max) ||
      !Number.isSafeInteger(span) ||
      span <= 0 ||
      (p.unsigned && min < 0))
  )
    throw Error(
      "Check the numeric range for " +
        p.name +
        ". Use a minimum no larger than the maximum.",
    );
  const distinct = unique && isNumber(p) && !matrix;
  if (pattern === "duplicates" && (distinct || count < 2))
    throw Error("Allow duplicates and use at least two values.");
  if (distinct && (span < count || (pattern === "same" && count > 1)))
    throw Error(
      "Allow duplicates or choose a larger range and a varied pattern.",
    );
  // Partial Fisher-Yates over a virtual range, including the no-slack case.
  const swaps = new Map<number, number>();
  const next = (i: number) => {
    if (p.primitive === "BOOLEEN") return pick(2) ? "Vrai" : "Faux";
    if (p.primitive === "CARACTERE") return String.fromCharCode(65 + pick(26));
    if (p.primitive === "CHAINE")
      return ["Algo", "Tunis", "Sfax", "Nour", "Atlas", "Code"][pick(6)]!.slice(
        0,
        p.maxLength,
      );
    let index = pick(distinct ? span - i : span);
    if (distinct) {
      const last = span - i - 1;
      const value = swaps.get(index) ?? index;
      swaps.set(index, swaps.get(last) ?? last);
      index = value;
    }
    return String((min + index) / factor);
  };
  const cells = Array.from({ length: count }, (_, i) => next(i));
  if (pattern === "duplicates") cells[count - 1] = cells[pick(count - 1)]!;
  if (pattern === "same") cells.fill(cells[0] ?? "");
  if (
    pattern === "ascending" ||
    pattern === "descending" ||
    pattern === "almost"
  ) {
    if (isNumber(p)) cells.sort((a, b) => Number(a) - Number(b));
    else cells.sort();
    if (pattern === "descending") cells.reverse();
    if (pattern === "almost" && count > 1) {
      const neighbors = cells.flatMap((v, i) =>
        i > 0 && v !== cells[i - 1] ? [i] : [],
      );
      if (neighbors.length) {
        const i = neighbors[pick(neighbors.length)]!;
        [cells[i], cells[i - 1]] = [cells[i - 1]!, cells[i]!];
      }
    }
  }
  if (matrix) {
    const cols = shape[1]!;
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols),
        col = i % cols;
      if (pattern === "identity") cells[i] = row === col ? "1" : "0";
      if (pattern === "symmetric" && col < row)
        cells[i] = cells[col * cols + row]!;
      if (
        (pattern === "diagonal" && row !== col) ||
        (pattern === "upper" && row > col) ||
        (pattern === "lower" && col > row)
      )
        cells[i] = "0";
    }
  }
  return cells;
}
export function connections(fields: Field[], p: ParameterInfo): Link[] {
  if (!p.primitive || p.pointer || p.bounds.length || p.byReference) return [];
  return fields.flatMap(({ parameter: q }, source) => {
    const result: Link[] = [];
    if (q.bounds.length) {
      if (p.primitive === "ENTIER") {
        if (q.bounds.length === 1) result.push({ source, kind: "length" });
        else result.push({ source, kind: "rows" }, { source, kind: "columns" });
      }
      if (q.primitive === p.primitive) result.push({ source, kind: "item" });
    }
    return result;
  });
}
export function syncLinks(fields: Field[], pickAgain = false) {
  for (const f of fields) {
    const link = f.link;
    if (!link) continue;
    const target = fields[link.source]!;
    if (link.kind === "item") {
      if (target.nil) f.cells[0] = "";
      else if (pickAgain || !target.cells.includes(f.cells[0]!))
        f.cells[0] =
          target.cells[Math.floor(Math.random() * target.cells.length)] ?? "";
    } else
      f.cells[0] = String(
        target.nil ? 0 : target.shape[link.kind === "columns" ? 1 : 0],
      );
  }
}
function initialShape(p: ParameterInfo, hasSize = false) {
  return p.bounds.map((_, i) => {
    const max = limit(p, i);
    if (p.item || p.file || p.list) return Math.min(max, 3);
    if (!hasSize && max <= (p.bounds.length === 1 ? 64 : 10)) return max;
    return Math.min(max, p.bounds.length === 1 ? 6 : 3);
  });
}
export function defaultSettings(p: ParameterInfo): Settings {
  return {
    min: 1,
    max: p.bounds.length ? 50 : 8,
    unique: false,
    pattern: "random",
  };
}

function budget() {
  let left = MAX_SAMPLE_CELLS;
  return (n: number) => {
    left -= n;
    if (left < 0)
      throw Error(
        "Use at most " +
          MAX_SAMPLE_CELLS +
          " values per argument, including record fields.",
      );
  };
}
export function generateSample(
  p: ParameterInfo,
  shape = initialShape(p),
  settings = defaultSettings(p),
  consume = budget(),
  random = Math.random,
): ArgumentSample {
  const count = validateShape(p, shape);
  const sample: ArgumentSample = { shape, cells: [] };
  if (p.nilOnly) return { ...sample, nil: true };
  if (p.file)
    sample.file = {
      path: p.name + (p.file === "text" ? ".txt" : ".dat"),
      mode: "read",
    };
  const child = (q: ParameterInfo) =>
    generateSample(q, initialShape(q), defaultSettings(q), consume, random);
  if (p.file === "text") {
    consume(1);
    sample.cells = [
      Array.from({ length: 3 }, () =>
        String(1 + Math.floor(random() * 20)),
      ).join("\n"),
    ];
  } else if (p.item)
    sample.children = Array.from({ length: count }, () => child(p.item!));
  else if (p.members) sample.children = p.members.map(child);
  else if (p.target) sample.children = [child(p.target)];
  else {
    consume(count);
    sample.cells = generate(p, shape, settings, random);
  }
  return sample;
}
export function updateSample(field: Field, sample: ArgumentSample) {
  const file = field.file;
  Object.assign(field, sample);
  if (file) field.file = file;
  if (!sample.nil) delete field.nil;
}

// Strip editor metadata, including nested controls, before crossing the worker boundary.
export function argument({
  shape,
  cells,
  children,
  nil,
  file,
}: ArgumentSample): ArgumentSample {
  return {
    shape,
    cells,
    ...(children ? { children: children.map(argument) } : {}),
    ...(nil ? { nil } : {}),
    ...(file ? { file } : {}),
  };
}

const sizeName =
  /^((n|m|taille|nb|len|size)\d*|l|c|lignes?|colonnes?|rows?|cols?)$/i;
export function createFields(routine: RoutineInfo): Field[] {
  if (routine.unsupported) throw Error(routine.unsupported);
  const hasSize = routine.parameters.some(
    (p) =>
      !p.bounds.length &&
      p.primitive === "ENTIER" &&
      !p.byReference &&
      sizeName.test(p.name),
  );
  const fields = routine.parameters.map((parameter): Field => ({
    parameter,
    settings: defaultSettings(parameter),
    ...generateSample(parameter, initialShape(parameter, hasSize)),
  }));
  const sizes = fields.map((f) => f.parameter.name.toLowerCase());
  for (const [i, f] of fields.entries()) {
    const options = connections(fields, f.parameter);
    const name = sizes[i]!;
    if (!options.length || !sizeName.test(name)) continue;
    const sizesOnly = options.filter((o) => o.kind !== "item");
    const matrix = sizesOnly.some((o) => o.kind === "rows");
    const axis = matrix
      ? /^(c|col|m)/.test(name)
        ? "columns"
        : "rows"
      : "length";
    const possible = sizesOnly.filter((o) => o.kind === axis);
    const indexed = name.match(/\d+$/)?.[0];
    const match = indexed
      ? possible.find((o) => sizes[o.source]!.endsWith(indexed))
      : possible.length === 1
        ? possible[0]
        : possible.find((o) => o.source === i - 1);
    if (match) f.link = match;
  }
  syncLinks(fields);
  return fields;
}

// Split only outside quotes and balanced brackets. Keep integer text intact
// even when it exceeds JavaScript's safe integer range.
function parts(text: string, separator: RegExp): string[] {
  const result: string[] = [];
  let start = 0,
    depth = 0,
    quote = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === "[" || c === "{") depth++;
    else if (c === "]" || c === "}") depth--;
    else if (!depth && separator.test(c)) {
      const piece = text.slice(start, i).trim();
      if (piece) result.push(piece);
      else if (c === "," || c === ";")
        throw Error("Missing value between separators.");
      start = i + 1;
    }
    if (depth < 0) break;
  }
  if (depth || quote) throw Error("Close all quotes and brackets.");
  const last = text.slice(start).trim();
  if (last) result.push(last);
  return result;
}
function unbox(s: string) {
  if (s.startsWith("[") && s.endsWith("]")) return s.slice(1, -1).trim();
  return s;
}
function scalar(s: string) {
  if (s.startsWith('"')) {
    try {
      const value: unknown = JSON.parse(s);
      if (typeof value === "string") return value;
    } catch {}
    throw Error("Check the quoted string.");
  }
  if (s.startsWith("'") && s.endsWith("'")) return s.slice(1, -1);
  return s;
}
export function paste(
  p: ParameterInfo,
  text: string,
  consume = budget(),
): ArgumentSample {
  // Worksheets frequently print list values as {6 2 4}. Keep named
  // record literals intact, including a list with a single record payload.
  let s = text.trim();
  if (
    p.list &&
    s.startsWith("{") &&
    s.endsWith("}") &&
    !/^\{\s*(?:"[^"]*"|[\p{L}\w]+)\s*:/u.test(s)
  )
    s = "[" + s.slice(1, -1) + "]";
  if ((p.pointer || p.list) && /^(nil|null)$/i.test(s)) {
    if (p.list)
      return { shape: [0], cells: [], ...(p.item ? { children: [] } : {}) };
    return { ...generateSample(p), nil: true };
  }
  if (p.nilOnly) throw Error("Use nil for a recursive branch.");
  if (p.target)
    return { shape: [], cells: [], children: [paste(p.target, s, consume)] };
  if (p.members) {
    if (!s.startsWith("{") || !s.endsWith("}"))
      throw Error(
        "Expected a record with named fields {" +
          p.members.map((m) => m.name + ": …").join(", ") +
          "}." +
          (p.pointer && p.members.filter((m) => m.nilOnly).length === 2
            ? " For a doubly linked list, name the links prec and suiv or prev and next."
            : ""),
      );
    const entries = new Map<string, string>();
    for (const pair of parts(s.slice(1, -1), /,/)) {
      const split = parts(pair, /:/);
      if (split.length !== 2) throw Error("Give each field a name and value.");
      const key = scalar(split[0]!).toLowerCase();
      if (entries.has(key)) throw Error("Duplicate field " + key + ".");
      entries.set(key, split[1]!);
    }
    const children = p.members.map((member) => {
      const key = member.name.toLowerCase();
      const val = entries.get(key);
      if (val === undefined)
        throw Error("Supply a value for " + member.name + ".");
      entries.delete(key);
      return paste(member, val, consume);
    });
    if (entries.size)
      throw Error("Unknown field " + entries.keys().next().value + ".");
    return { shape: [], cells: [], children };
  }
  if (p.item) {
    const matrix = p.bounds.length === 2;
    const rows = matrix
      ? parts(unbox(s), /,/).map((r) => parts(unbox(r), /,/))
      : [parts(unbox(s), /[,;\n]/)];
    const width = rows[0]?.length ?? 0;
    if (rows.some((r) => r.length !== width))
      throw Error("Every row needs the same number of columns.");
    const shape = matrix ? [rows.length, width] : [width];
    validateShape(p, shape);
    return {
      shape,
      cells: [],
      children: rows.flat().map((v) => paste(p.item!, v, consume)),
    };
  }
  const row = (value: string) => {
    const line = unbox(value);
    return parts(line, line.includes(",") ? /,/ : /\s/).map(scalar);
  };
  if (!p.bounds.length) {
    consume(1);
    return { shape: [], cells: [scalar(s)] };
  }
  const matrix = p.bounds.length === 2;
  let rows: string[][];
  if (!matrix) rows = [parts(unbox(s), /[;\n]/).flatMap(row)];
  else if (/^\[\s*\]$/.test(s)) rows = [];
  else if (/^\[\s*\[/.test(s)) rows = parts(unbox(s), /,/).map(row);
  else rows = parts(s, /[;\n]/).map(row);
  const width = rows[0]?.length ?? 0;
  if (rows.some((r) => r.length !== width))
    throw Error("Every row needs the same number of columns.");
  const shape = matrix ? [rows.length, width] : [width];
  consume(validateShape(p, shape));
  return { shape, cells: rows.flat() };
}

export function splitCall(signatures: RoutineInfo[], text: string) {
  const match = /^\s*([\p{L}_][\p{L}\p{M}\d_]*)\s*\(([\s\S]*)\)\s*$/u.exec(
    text,
  );
  const routine = signatures.find(
    (s) => s.name.toLowerCase() === match?.[1]?.toLowerCase(),
  );
  if (!match || !routine)
    throw Error("Enter a routine name and its arguments in parentheses.");
  const values = parts(match[2]!, /,/);
  if (values.length !== routine.parameters.length)
    throw Error(
      routine.name + " expects " + routine.parameters.length + " arguments.",
    );
  return { routine, values };
}

export function parseCall(signatures: RoutineInfo[], text: string) {
  const { routine, values } = splitCall(signatures, text);
  const fields = createFields(routine);
  fields.forEach((f, i) => {
    updateSample(f, paste(f.parameter, values[i]!));
  });
  fields.forEach((f) => {
    if (
      f.link &&
      Number(f.cells[0]) !==
        (fields[f.link.source]?.nil
          ? 0
          : fields[f.link.source]?.shape[f.link.kind === "columns" ? 1 : 0])
    )
      delete f.link;
  });
  return { routine, fields };
}
