import type { PageId } from "./basics/reader/curriculum.js";
import type { Experiment } from "../playground/experiments.js";

// These are teaching relationships, independent of progress or last visited page.
// The small route table also lets Playground link back without loading the reader.
export type Topic = {
  lesson: PageId;
  prefix: string;
  experiment: Experiment;
  practice: string;
  challenges: string[];
  prerequisite: PageId | undefined;
};
const topics: Topic[] = [];
function group(prefix: string) {
  return (
    ids: PageId[],
    experiment: Experiment,
    practice: string,
    challenges: string,
    prerequisite?: PageId,
  ) => {
    for (const lesson of ids)
      topics.push({
        lesson,
        prefix,
        experiment,
        practice,
        challenges: challenges.split(" "),
        prerequisite,
      });
  };
}
const basics = group("foundations");
basics(
  [
    "algorithm",
    "structure",
    "constant",
    "variable",
    "dataTypes",
    "keyboard",
    "assignment",
    "display",
  ],
  "input",
  "digits",
  "stopwatch",
);
basics(["expressions", "ticketTotal"], "arithmetic", "digit-sum", "stopwatch");
basics(["numericCalls"], "numbers", "digits", "stopwatch");
basics(["characterCalls", "stringCalls"], "text", "reverse", "stopwatch");
const conditions = group("conditions");
conditions(
  [
    "boundaries",
    "optionalAction",
    "alternatives",
    "orderedTests",
    "numberSign",
  ],
  "condition",
  "maximum",
  "postage",
);
conditions(["evenOdd"], "parity", "digits", "postage");
const loops = group("loops");
loops(["counted", "positiveInput"], "while", "maximum", "warm");
loops(["divisorSum", "perfectTrace"], "divisors", "digit-sum", "warm");
loops(["removeSpaces"], "text", "filter", "warm");
const arrays = group("arrays");
arrays(["cells", "arrayTypes"], "array", "pair", "peaks");
arrays(["weekTotal"], "array", "window", "peaks");
arrays(["gridCells"], "matrix", "scan", "peaks");
arrays(["productTotal"], "array", "basket", "peaks");
const modules = group("modules");
modules(
  ["decompose", "functionValue", "teams"],
  "function",
  "digit-sum",
  "ticket",
);
modules(["outputParameter"], "procedure", "swap", "ticket");
modules(["factorialCall"], "factorial", "digit-sum", "ticket");
const sorting = group("sorting");
sorting(["orderRule", "sortRace"], "sort", "sort", "median");
sorting(["exchange"], "swap", "swap", "median");
sorting(["bubblePass", "cleanPass"], "sort", "bubble", "median");
const search = group("search");
search(["linearScan", "firstIndex"], "scan", "scan", "threshold");
search(["narrowRange", "sortedInput"], "binary", "find9", "threshold");
search(["searchRace"], "binary", "boundary", "threshold");
const arithmetic = group("arithmetic");
arithmetic(["euclidCode", "multiples"], "gcd", "gcd", "bells");
arithmetic(["primeStop", "factorTree"], "divisors", "gcd", "bells");
arithmetic(["product"], "factorial", "digit-sum", "bells");
const records = group("records");
records(["markFields", "studentCardData"], "record", "stock", "relay");
records(["studentDate"], "record", "copy", "relay");
records(["staffChecks", "gradeCount"], "record", "basket", "relay");
const files = group("files");
files(
  ["fileAccess", "readWhole", "averageFile"],
  "textFile",
  "filter",
  "ledger",
);
files(["countBoys", "seekFile"], "dataFile", "scan", "ledger");

const bac = group("bac");
bac(["cubes"], "arithmetic", "digit-sum", "fractions", "expressions");
bac(["armstrong"], "digits", "digit-sum", "squares", "expressions");
bac(["diagonals"], "matrix", "scan", "transpose product", "gridCells");
bac(
  ["developer", "rankRecords"],
  "record",
  "basket",
  "calendar",
  "staffChecks",
);
bac(["filePasses"], "textFile", "filter", "tidy", "readWhole");
bac(["typedNumbers"], "dataFile", "scan", "duel saddles", "seekFile");
bac(["perfectFile"], "divisors", "gcd", "fractions", "perfectTrace");
bac(["classData"], "dataFile", "stock", "duel", "countBoys");
bac(["fileRanking"], "dataFile", "sort", "duel", "seekFile");
bac(["shorterPass"], "sort", "bubble", "calendar", "cleanPass");
bac(
  ["selectionBac", "insertKey", "shellGap"],
  "sort",
  "sort",
  "calendar",
  "sortRace",
);
bac(["rankSort"], "sort", "swap", "calendar", "orderRule");
bac(["calls"], "recursion", "digit-sum", "hanoi", "functionValue");
bac(["digitText"], "digits", "digits", "swapmax", "stringCalls");
bac(["smaller"], "recursion", "find9", "halve", "functionValue");
bac(["fibCalls"], "recursion", "window", "hanoi", "factorialCall");
bac(["ends"], "recursion", "palindrome", "swapmax", "stringCalls");
bac(["orderOf", "fibWindow"], "sequence", "window", "alternating", "counted");
bac(["thue"], "parity", "digits", "thue", "evenOdd");
bac(["pascal"], "matrix", "pair", "alternating", "gridCells");
bac(["golden"], "sequence", "pair", "alternating", "positiveInput");
bac(["differences"], "gcd", "gcd", "squares", "euclidCode");
bac(["factorFile"], "divisors", "gcd", "squares", "factorTree");
bac(["series", "arrangements"], "factorial", "digit-sum", "squares", "product");
bac(["divisibility"], "digits", "digit-sum", "squares", "divisorSum");
bac(["encodeBase", "decodeBase"], "digits", "digits", "octal", "expressions");
bac(
  ["fixedPoint", "trigPoint"],
  "convergence",
  "pair",
  "surface",
  "positiveInput",
);
bac(
  ["constantsSeries", "expSeries"],
  "convergence",
  "window",
  "surface",
  "factorialCall",
);
bac(["rectangles", "trapezoids"], "area", "window", "surface", "functionValue");
bac(["optimize"], "area", "maximum", "triangle", "weekTotal");

const fac = group("fac");
fac(["facDeclare"], "input", "digits", "rotate");
fac(["facArithmetic"], "swap", "swap", "rotate");
fac(["facCalendar"], "condition", "maximum", "rental");
fac(["facPerfect"], "divisors", "digit-sum", "consecutive");
fac(["facSubtract"], "gcd", "gcd", "consecutive");
fac(["facAbove"], "array", "window", "subsequence consecutive mergeRuns");
fac(["facBank"], "array", "scan", "survey");
fac(["facGrid", "facBishop"], "matrix", "maximum", "hilbert");
fac(["facDecompose"], "function", "scan", "positions halves");
fac(["facScope"], "array", "filter", "removeFirst removeAll joinArrays");
fac(["facSwap"], "procedure", "swap", "locate");
fac(["facRows"], "matrix", "pair", "occur");
fac(["facEuclid"], "gcd", "gcd", "locate");
fac(["facAscii", "facVowels"], "text", "filter", "classify sentence");
fac(["facText"], "text", "reverse", "longest");
fac(["facEdit"], "text", "filter", "sentence");
fac(["facMirrorPairs"], "mirror", "palindrome", "anagram");
fac(["facProduct"], "record", "stock", "flocks");
fac(["facCopy", "facComplex"], "record", "copy", "flocks");
fac(["facPayroll", "facStaff"], "record", "basket", "hotel");
fac(["facFrames"], "recursion", "sum-list", "sumReal recursiveCount ackermann");
fac(["facTree"], "recursion", "window", "fibZero powerPair");
fac(["facIteration"], "sequence", "pair", "sequences");
fac(["facMutual"], "recursion", "palindrome", "mirrors");
fac(["facHanoi"], "recursion", "reverse", "reverse");
fac(["facAlias"], "pointer", "walk", "displayList");
fac(["facTail"], "chain", "prepend", "buildList listUnion twoOrders");
fac(["facHead"], "chain", "sum-list", "displayList totalList");
fac(["facFind"], "chain", "walk", "memberList lengthList admitted");
fac(["facRemove"], "chain", "prepend", "unlink promotion");
fac(["facCircle"], "ring", "walk", "lengthList");
fac(["facDouble"], "chain", "walk", "detach predecessors inventory");
fac(["facLifo"], "stack", "prepend", "cursor eraseKeys");
fac(["facStackWords"], "stack", "palindrome", "star stackWord");
fac(["facPostfix"], "stack", "reverse", "postfix evalPost evalPre");
fac(["facFifo"], "queue", "walk", "ticketQueue");
fac(["facIndices"], "stack", "prepend", "ticketQueue");

export const track = (topic: Topic) =>
  topic.prefix === "fac" ? "fac" : topic.prefix === "bac" ? "bac" : "course";
export const version = (topic: Topic) => (track(topic) === "fac" ? "V2" : "V1");
// #bac/series is the workbook. Keep the pre-existing "series" progress key.
export const lessonHash = (prefix: string, id: string) =>
  "#" + prefix + "/" + (id === "series" ? "powerSeries" : id);
export const lessonURL = (topic: Topic) =>
  "./learn.html" + lessonHash(topic.prefix, topic.lesson);
export const activityURL = (
  topic: Topic,
  kind: "practice" | "challenges",
  id: string,
) =>
  "./" +
  kind +
  ".html?lesson=" +
  topic.lesson +
  "#" +
  (kind === "practice" ? "" : track(topic) + "/") +
  id;
export const experimentURL = (topic: Topic) => "./?lesson=" + topic.lesson;
export const topicFor = (id: string | null) =>
  topics.find((t) => t.lesson === id);
export const lessonTopics: readonly Topic[] = topics;
export function relatedTo(
  kind: "practice" | "challenges",
  id: string,
  level: string,
  from: string | null,
) {
  const matches = topics.filter((t) =>
    kind === "practice"
      ? t.practice === id
      : track(t) === level && t.challenges.includes(id),
  );
  const direct: Record<string, string> =
    kind === "practice"
      ? {
          "digit-sum": "armstrong",
          digits: "expressions",
          reverse: "facText",
          palindrome: "facMirrorPairs",
          filter: "removeSpaces",
          maximum: "facAbove",
          window: "weekTotal",
          pair: "cells",
          swap: "exchange",
          walk: "facFind",
          prepend: "facTail",
          "sum-list": "facHead",
          basket: "gradeCount",
          copy: "facCopy",
          gcd: "euclidCode",
        }
      : {
          threshold: "searchRace",
          ticketQueue: "facFifo",
          displayList: "facHead",
          calendar: "insertKey",
          median: "sortRace",
          postage: "orderedTests",
          squares: "arrangements",
          product: "diagonals",
          transpose: "diagonals",
          duel: "typedNumbers",
          relay: "gradeCount",
        };
  return (
    matches.find((t) => t.lesson === from) ??
    matches.find((t) => t.lesson === direct[id]) ??
    matches[0]
  );
}
