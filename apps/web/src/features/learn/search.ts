export const initialLine = "lo <- milieu";
export type SecondValue = 9 | 12;

export function isUpdate(line: string) {
  // The lesson edits one assignment. Expressions are parsed by Algorithme.
  return /^\s*lo\s*<-[^;\r\n]+$/iu.test(line) && !line.includes("/*");
}

export function searchProgram(
  line: string,
  second: SecondValue,
  observe = false,
) {
  const lines = [
    "Algorithme Recherche",
    "var",
    "    valeurs: tableau [1..2] de entier",
    "    lo, hi, milieu, cible: entier",
    ...(observe ? ["    tours: entier"] : []),
    "debut",
    "    valeurs[1] <- 4",
    `    valeurs[2] <- ${second}`,
    "    cible <- 9",
    "    lo <- 1",
    "    hi <- 2",
    ...(observe ? ["    tours <- 0"] : []),
    // Two observed iterations suffice to expose a repeated range on two cells.
    observe
      ? "    tant que lo < hi et lo >= 1 et tours < 2 faire"
      : "    tant que lo < hi faire",
    "        milieu <- (lo + hi) div 2",
    ...(observe
      ? [
          '        ecrire("T", lo, milieu, hi, valeurs[milieu])',
          "        tours <- tours + 1",
        ]
      : []),
    "        si valeurs[milieu] < cible alors",
    `            ${line}`,
    "        sinon",
    "            hi <- milieu",
    "        fin si",
    "    fin tant que",
    ...(observe
      ? [
          '    ecrire("B", lo)',
          "    si lo = hi alors",
          '        ecrire("E", valeurs[lo] = cible)',
          "    fin si",
        ]
      : ["    ecrire(valeurs[lo] = cible)"]),
    "fin",
  ];
  return lines.join("\n");
}

export interface Iteration {
  lo: number;
  mid: number;
  hi: number;
  value: number;
}
export interface Trace {
  rows: Iteration[];
  lo: string;
  outcome: "repeat" | "outside" | "found" | "absent";
}
export function readTrace(output: string): Trace {
  const rows: Iteration[] = [];
  let lo: string | undefined;
  let equal: boolean | undefined;
  for (const record of output.trim().split("\n")) {
    const [tag, ...fields] = record.trim().split(", ");
    if (tag === "T" && fields.length === 4) {
      const [left, mid, hi, value] = fields.map(Number);
      rows.push({ lo: left!, mid: mid!, hi: hi!, value: value! });
    } else if (tag === "B") lo = fields[0];
    else if (tag === "E") equal = fields[0] === "Vrai";
  }
  if (!rows.length || !lo) throw new Error("Missing search trace");
  const outcome =
    equal === undefined
      ? lo === "1"
        ? "repeat"
        : "outside"
      : equal
        ? "found"
        : "absent";
  return { rows, lo, outcome };
}
