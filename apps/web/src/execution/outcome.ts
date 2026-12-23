import type { Expectation } from "@algo/challenge-engine";

// Only the display uses translated labels. Comparisons use the original values.
export function describeOutcome(result: Expectation, french: boolean) {
  if (result.returns === undefined && !result.changes && !result.files)
    return result.output ?? "";
  const lines: string[] = [];
  const display = (
    name: string,
    value: NonNullable<Expectation["returns"]>,
  ) => {
    if (typeof value === "string") {
      lines.push(name + " = " + (value || '""'));
      return;
    }
    const entries = Object.entries(value);
    if (
      entries.length > 1 &&
      entries.at(-1)?.[0] === "end" &&
      value.end === "nil" &&
      entries.slice(0, -1).every(([k], i) => k === "#" + (i + 1))
    ) {
      lines.push(
        name +
          " = [" +
          entries
            .slice(0, -1)
            .map(([, v]) =>
              /[,\[\]"\s]/.test(v) || !v ? JSON.stringify(v) : v,
            )
            .join(", ") +
          "]",
      );
      return;
    }
    if (!entries.length) lines.push(name + " = []");
    for (const [path, item] of entries) {
      const key =
        path.startsWith(".") || path.startsWith("^") || path.startsWith("[")
          ? path
          : "[" + path + "]";
      lines.push(name + key + " = " + (item || '""'));
    }
  };
  if (result.returns !== undefined)
    display(french ? "Retour" : "Return", result.returns);
  for (const [name, value] of Object.entries(result.changes ?? {}))
    display(name, value);
  for (const [path, value] of Object.entries(result.files ?? {}))
    display(path, value);
  if (result.output)
    lines.push((french ? "Sortie" : "Output") + " → " + result.output);
  return lines.join("\n");
}
