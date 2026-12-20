import {
  assembleDeclarations,
  parseSource,
  splitDeclarations,
  type Edition,
  type SubprogramDeclaration,
  type TypeReference,
  type Diagnostic,
} from "@algo/core";
import type { Challenge } from "../features/challenges/model.js";

// Only these declarations are the learner's task. I/O helpers stay in the driver.
const targets: Record<string, string> = {
  classify: "Lettre Chiffre Sep",
  positions: "Bornes",
  halves: "Chercher",
  locate: "Search",
  removeFirst: "Premier",
  removeAll: "Tout",
  joinArrays: "Joindre",
  occur: "Occur",
  anagram: "Anagramme",
  hotel: "Libres Residents Afficher Majorite",
  ackermann: "Ak",
  powerPair: "Simple Rapide",
  fibZero: "Fib",
  mirrors: "Pal",
  reverse: "Inverser",
  sumReal: "Somme",
  recursiveCount: "Compte",
  sequences: "Valide Croissante Extraite",
  displayList: "Afficher",
  totalList: "Total",
  memberList: "Appartient",
  lengthList: "Taille",
  admitted: "Admis",
  buildList: "Construire",
  listUnion: "Commun Insere UnionListe",
  unlink: "Premiere Retirer",
  detach: "Detacher",
  predecessors: "Detacher",
  inventory: "Localiser Ajouter Stock MinimumStock",
  promotion: "Creer Moyenne Filtrer",
  ticket: "Somme",
  swapmax: "Quoi",
  hanoi: "Hanoi",
  alternating: "Suite",
  halve: "Chercher",
};

function typeKey(t: TypeReference): string {
  switch (t.kind) {
    case "NamedType":
      return t.normalizedName;
    case "PrimitiveType":
      return t.name + (t.maxLength ?? "") + (t.unsigned ? " unsigned" : "");
    case "PointerType":
      return "^" + typeKey(t.target);
    case "ArrayType":
      return (
        "[" +
        (t.bounds?.map((b) => b.lower + ".." + b.upper).join(",") ?? "") +
        "]" +
        typeKey(t.elementType)
      );
    case "FileType":
      return "file:" + (t.elementType ? typeKey(t.elementType) : "text");
  }
}
// Parameter names and grouping are free. Types, order and reference modes matter.
function signature(s: SubprogramDeclaration) {
  const args = s.parameters.flatMap((g) =>
    g.names.map(() => (g.byReference ? "&" : "") + typeKey(g.type)),
  );
  return (
    s.name.normalizedName +
    "(" +
    args.join(",") +
    ")" +
    (s.kind === "FunctionDeclaration" ? typeKey(s.returnType) : "")
  );
}
export interface Driver {
  source: string;
  contracts: { key: string; header: string }[];
}

export function routinePlan(p: Challenge) {
  const names = targets[p.id]?.split(" ");
  if (!names) return;
  const school = p.track !== "fac";
  const split = splitDeclarations(p.solution);
  const source = school
    ? assembleDeclarations(split.source, split.rows).source
    : p.solution;
  const ast = parseSource(source, school ? "school" : "university");
  if (!ast.ok) throw Error("Invalid challenge source " + p.id);
  const required = ast.value.subprograms.filter((s) =>
    names.includes(s.name.name),
  );
  if (required.length !== names.length)
    throw Error("Missing challenge routine " + p.id);
  let start = 0;
  const provided: string[] = [],
    solutions: string[] = [];
  const contracts = required.map((s) => {
    const { span } = s;
    provided.push(source.slice(start, span.start.offset));
    start = span.end.offset;
    const code = source.slice(span.start.offset, start);
    solutions.push(code);
    return { key: signature(s), header: code.split("\n")[0]! };
  });
  provided.push(source.slice(start));
  const driver: Driver = { source: provided.join("\n").trim(), contracts };
  const solution = solutions.join("\n\n");
  const starter = contracts
    .map((c) => c.header + "\nDébut\n  \nFin")
    .join("\n\n");
  return { driver, starter, solution };
}
export function wrapRoutines(
  source: string,
  driver: Driver,
  edition: Edition,
): { source: string } | { diagnostic: Diagnostic } {
  // Append the unchanged caller. This keeps learner line numbers and table origins intact.
  const combined = source + "\n\n" + driver.source;
  const ast = parseSource(combined, edition);
  const point = { line: 1, column: 1, offset: 0 };
  const fallback = { start: point, end: point };
  if (!ast.ok) {
    if (ast.diagnostic.span.start.offset <= source.length)
      return { diagnostic: ast.diagnostic };
    const message =
      "Finish each routine with Fin. Leave the main program to the caller.";
    return {
      diagnostic: {
        phase: "syntax",
        span: fallback,
        message,
        guidance: {
          en: message,
          fr: "Termine chaque module par Fin. Le programme principal est fourni.",
        },
      },
    };
  }
  const modules = ast.value.subprograms.filter(
    (s) => s.span.end.offset <= source.length,
  );
  const bad = driver.contracts.find(
    (c) => !modules.some((s) => signature(s) === c.key),
  );
  if (bad || ast.value.main.span.start.offset < source.length) {
    const header = bad?.header ?? driver.contracts[0]!.header;
    const message =
      "Use this signature and write only the requested routines. " + header;
    const span =
      modules.find((s) => s.name.normalizedName === bad?.key.split("(")[0])
        ?.name.span ?? fallback;
    return {
      diagnostic: {
        phase: "semantic",
        message,
        span,
        guidance: {
          en: message,
          fr:
            "Respecte cette signature et écris seulement les modules demandés. " +
            header,
        },
      },
    };
  }
  return { source: combined };
}
