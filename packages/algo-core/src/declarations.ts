import {
  normalizeIdentifier,
  normalizeKeyword,
} from "./frontend/normalization.js";
import type { SourcePosition, SourceSpan } from "./frontend/token.js";

export interface DeclarationRow {
  table: "TDO" | "TDNT";
  name: string;
  definition: string;
  /** Empty for the main algorithm, otherwise the function or procedure name. */
  scope: string;
}

function header(line: string) {
  const match =
    /^\s*(algorithme|fonction|proc[ée]dure)\s+([\p{L}_][\p{L}\p{M}\d_]*)/iu.exec(
      line,
    );
  if (!match) return;
  return normalizeKeyword(match[1]!) === "algorithme" ? "" : match[2]!;
}

export function localScopes(source: string) {
  const scopes = new Set<string>();
  for (const line of source.split("\n")) {
    const scope = header(line);
    if (scope) scopes.add(scope);
  }
  return [...scopes];
}

// Only move complete declaration sections. Leave unfinished code in the editor.
export function splitDeclarations(source: string, routinesOnly = false) {
  const rows: DeclarationRow[] = [];
  const lines = source.split(/\r?\n/);
  const body: string[] = [];
  for (let i = routinesOnly ? -1 : 0; i < lines.length; i++) {
    // Standalone routines may start with shared declarations before the first header.
    const line = lines[i]!;
    if (i >= 0) body.push(line);
    const scope = i < 0 ? "" : header(line);
    if (scope === undefined) continue;
    const pending: DeclarationRow[] = [];
    const comments: string[] = [];
    let section = "";
    for (let j = i + 1; j < lines.length; j++) {
      const text = lines[j]!.trim();
      const key = normalizeKeyword(text)
        .replace(/^types$/, "type")
        .replace(/^variables$/, "var");
      if (/^debut\b/.test(key) || (i < 0 && header(text) !== undefined)) {
        if (section) {
          rows.push(...pending);
          body.push(...comments);
          i = j - 1;
        }
        break;
      }
      if (!text || text.startsWith("//")) {
        comments.push(lines[j]!);
        continue;
      }
      if (["type", "var", "const"].includes(key)) {
        section = key;
        continue;
      }
      const pair = /^([^:=]+?)\s*[:=]\s*(.+)$/.exec(text);
      if (!section || !pair) break;
      const name = pair[1]!.trim();
      let definition = pair[2]!;
      if (
        section === "type" &&
        /^(enregistrement|structure)\b/i.test(definition)
      ) {
        const start = j;
        while (++j < lines.length && !/^\s*fin\b/i.test(lines[j]!)) {}
        if (j >= lines.length) break;
        definition += "\n" + lines.slice(start + 1, j + 1).join("\n");
      }
      const fixed =
        /^tableau\s*\[0\.\.(\d+)\]\s+de\s+(entier|reel|booleen|chaine|caractere)$/i.exec(
          definition,
        );
      if (fixed)
        definition = `Tableau de ${BigInt(fixed[1]!) + 1n} ${fixed[2]}s`;
      if (section === "const") {
        const integer = /^entier\s*=\s*([+-]?\d+)$/i.exec(definition);
        definition = integer
          ? "Constante de valeur " + integer[1]
          : "const " + definition;
      }
      pending.push({
        table: section === "type" ? "TDNT" : "TDO",
        name,
        definition,
        scope,
      });
    }
  }
  return { source: body.join("\n"), rows };
}

function singular(text: string) {
  const value = text.trim();
  if (/^cha[iî]nes?(?: de caract[èe]res?)?$/i.test(value)) return "chaine";
  return value.replace(/^(entier|r[ée]el|bool[ée]en|caract[èe]re)s$/i, "$1");
}

function schoolType(
  text: string,
  constants: Map<string, string>,
  types: Set<string>,
): string {
  function element(name: string) {
    const base = singular(name),
      singularName = base.replace(/s$/i, "");
    if (
      !types.has(normalizeIdentifier(base)) &&
      types.has(normalizeIdentifier(singularName))
    )
      return singularName;
    return base;
  }
  if (/^(enregistrement|structure)\b/i.test(text))
    return text
      .split("\n")
      .map((line) => {
        const field = /^([^:]+:\s*)(.+)$/.exec(line);
        return field
          ? field[1] + schoolType(field[2]!, constants, types)
          : line;
      })
      .join("\n");
  const size = (n: string) => constants.get(normalizeIdentifier(n)) ?? n;
  const range = (n: string) => {
    const length = size(n);
    return /^\d+$/.test(length) ? "0.." + (BigInt(length) - 1n) : length;
  };
  const matrix =
    /^tableau de (\S+) lignes? et (\S+) colonnes? (?:de |d['’])?(.+)$/i.exec(
      text,
    );
  if (matrix)
    return `tableau [${range(matrix[1]!)}, ${range(matrix[2]!)}] de ${element(matrix[3]!)}`;
  const array = /^tableau de (\S+) (?:de |d['’])?(.+)$/i.exec(text);
  if (array) return `tableau [${range(array[1]!)}] de ${element(array[2]!)}`;
  const file = /^fichier (?:de |d['’])(.+)$/i.exec(text);
  if (file) return "fichier de " + element(file[1]!);
  return singular(text);
}

function constant(text: string) {
  const value = /^constante\s+(?:de\s+valeur\s+|=\s*)(.+)$/i.exec(text)?.[1];
  if (value) {
    const type = /^"/.test(value)
      ? "chaine"
      : /^'/.test(value)
        ? "caractere"
        : /^(vrai|faux)$/i.test(value)
          ? "booleen"
          : /^[+-]?\d+$/.test(value)
            ? "entier"
            : "reel";
    return type + " = " + value;
  }
  return /^const\s+(.+)/i.exec(text)?.[1];
}

// Keep line origins alongside the generated declarations, including record fields.
export function assembleDeclarations(
  source: string,
  rows: readonly DeclarationRow[],
  routinesOnly = false,
) {
  const lines: string[] = [];
  const origins: {
    line: number;
    offset: number;
    sourceOffset: number;
    row?: number;
  }[] = [];
  const issues: { row: number; message: string }[] = [];
  const used = new Set<number>();
  let offset = 0,
    sourceOffset = 0;
  const append = (line: string, n: number, row?: number) => {
    lines.push(line);
    origins.push({
      line: n,
      offset,
      sourceOffset,
      ...(row === undefined ? {} : { row }),
    });
    offset += line.length + 1;
  };
  const entries = rows
    .map((row, i) => ({
      ...row,
      name: row.name.trim(),
      definition: row.definition.trim(),
      i,
    }))
    .filter((r) => r.name || r.definition);
  const scopes = new Set(localScopes(source).map(normalizeIdentifier));
  const types = new Set(
    entries
      .filter((r) => r.table === "TDNT")
      .map((r) => normalizeIdentifier(r.name)),
  );
  function insert(scope: string, index: number) {
    const local = entries.filter(
      (r) => normalizeIdentifier(r.scope) === normalizeIdentifier(scope),
    );
    const constants = new Map<string, string>();
    for (const row of local) {
      used.add(row.i);
      const number = /^entier\s*=\s*(\d+)$/i.exec(
        constant(row.definition) ?? "",
      );
      if (number) constants.set(normalizeIdentifier(row.name), number[1]!);
    }
    for (const section of ["type", "const", "var"]) {
      let started = false;
      for (const row of local) {
        const { name, definition, i } = row;
        const literal = constant(definition);
        const kind = row.table === "TDNT" ? "type" : literal ? "const" : "var";
        if (kind !== section) continue;
        if (!name || !definition) {
          issues.push({
            row: i,
            message: "Complete both cells or remove this row.",
          });
          continue;
        }
        if (kind === "var" && /^(fonction|proc[ée]dure)$/i.test(definition)) {
          if (!scopes.has(normalizeIdentifier(name)))
            issues.push({
              row: i,
              message:
                "Add the corresponding function or procedure in the editor.",
            });
          continue;
        }
        if (!started) append(section, index + 1, i);
        started = true;
        const declaration =
          name +
          (section === "type" ? " = " : ": ") +
          (literal ?? schoolType(definition, constants, types));
        for (const part of declaration.split("\n"))
          append("    " + part, index + 1, i);
      }
    }
  }
  if (routinesOnly) insert("", 0);
  for (const [index, line] of source.split("\n").entries()) {
    append(line, index + 1);
    sourceOffset += line.length + 1;
    const scope = header(line);
    if (scope === undefined) continue;
    if (!routinesOnly || scope) insert(scope, index);
  }
  for (const row of entries)
    if (!used.has(row.i))
      issues.push({
        row: row.i,
        message: row.scope
          ? "No matching function or procedure for this table."
          : "Add an Algorithme header for this table.",
      });
  function position(p: SourcePosition) {
    const origin = origins[p.line - 1];
    return origin
      ? {
          ...p,
          line: origin.line,
          offset: origin.sourceOffset + p.offset - origin.offset,
        }
      : p;
  }
  return {
    source: lines.join("\n"),
    issue: issues[0],
    mapSpan(span: SourceSpan) {
      const row = origins[span.start.line - 1]?.row;
      return row === undefined
        ? { span: { start: position(span.start), end: position(span.end) } }
        : { span, row };
    },
  };
}
