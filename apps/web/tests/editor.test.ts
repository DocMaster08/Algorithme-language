import { expect, it } from "vitest";
import { indentation } from "../src/editor/indent.js";

it.each([
  ["abc", 1, 1, false, "a    bc", 5, 5],
  ["    abc", 2, 2, true, "abc", 0, 0],
  ["a\nb\nc", 0, 4, false, "    a\n    b\nc", 4, 12],
  ["  a\n\tb\nc", 1, 5, true, "a\nb\nc", 0, 2],
  ["\nnext", 0, 1, false, "    \nnext", 4, 5],
] as const)(
  "edits indentation and restores the selection in %j",
  (source, start, end, outdent, expected, left, right) => {
    const edit = indentation(source, start, end, outdent);
    expect(
      source.slice(0, edit.from) + edit.replacement + source.slice(edit.to),
    ).toBe(expected);
    expect([edit.start, edit.end]).toEqual([left, right]);
  },
);
