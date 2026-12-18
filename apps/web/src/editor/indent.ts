const spaces = "    ";

// A selection ending at a line start belongs to the preceding line.
export function indentation(
  value: string,
  start: number,
  end: number,
  outdent: boolean,
) {
  if (!outdent && !value.slice(start, end).includes("\n")) {
    const caret = start + spaces.length;
    return {
      from: start,
      to: end,
      replacement: spaces,
      start: caret,
      end: caret,
    };
  }

  const from = value.slice(0, start).lastIndexOf("\n") + 1;
  const lastCharacter = Math.max(start, end - 1);
  const nextNewline = value.indexOf("\n", lastCharacter);
  const to = nextNewline < 0 ? value.length : nextNewline;
  let adjustedStart = start;
  let adjustedEnd = end;
  let lineStart = from;
  const replacement = value
    .slice(from, to)
    .split("\n")
    .map((line) => {
      const removed = outdent
        ? (line.match(/^(?: {1,4}|\t)/)?.[0].length ?? 0)
        : 0;
      function adjustment(position: number) {
        if (position < lineStart) return 0;
        return outdent
          ? -Math.min(removed, position - lineStart)
          : spaces.length;
      }
      adjustedStart += adjustment(start);
      adjustedEnd += adjustment(end);
      lineStart += line.length + 1;
      return outdent ? line.slice(removed) : spaces + line;
    })
    .join("\n");
  return { from, to, replacement, start: adjustedStart, end: adjustedEnd };
}
