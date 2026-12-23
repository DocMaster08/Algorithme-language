import type {
  ArgumentSample,
  Invocation,
  ParameterInfo,
  RoutineInfo,
} from "@algo/core";
import { generateSample, paste, splitCall } from "@algo/testing";
import type { Definition, Example } from "./schema.js";

export interface TestInput extends Pick<Example, "handles" | "textFiles"> {
  input: string;
  invocation?: Invocation;
}

// Playground keeps editable placeholder cells under nil pointers. They are
// never passed to the algorithm, so exclude them from the saved test identity.
function canonical(s: ArgumentSample): ArgumentSample {
  if (s.nil) return { nil: true, shape: [], cells: [] };
  if (s.children) s.children = s.children.map(canonical);
  return s;
}
export function explicit(
  test: Pick<Example, "input" | "handles" | "textFiles">,
  contract?: RoutineInfo,
): TestInput {
  if (!contract) return { input: test.input };
  const { values } = splitCall(
    [contract],
    test.input.split(/\r\n|\n|\r/, 1)[0]!,
  );
  const handles = new Map(Object.entries(test.handles ?? {}));
  const args = contract.parameters.map((p, i) => {
    let sample: ArgumentSample;
    try {
      sample = canonical(paste(p, values[i]!));
    } catch (error) {
      throw Error(
        contract.name +
          " · " +
          p.name +
          " (" +
          p.type +
          ") · " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
    if (p.file) {
      sample.file = handles.get(p.name) ?? {
        path: p.name + (p.file === "text" ? ".txt" : ".dat"),
        mode: "read",
      };
      handles.delete(p.name);
    }
    return sample;
  });
  if (handles.size)
    throw Error("Unknown file parameter " + handles.keys().next().value);
  return {
    input: test.input,
    invocation: {
      name: contract.name,
      args,
      ...(test.textFiles ? { textFiles: test.textFiles } : {}),
    },
  };
}

// Keep version 1 stable so a saved exercise replays the same samples.
function randomSource(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function literal(p: ParameterInfo, s: ArgumentSample): string {
  if (s.nil) return "nil";
  if (p.target) return literal(p.target, s.children![0]!);
  if (p.members)
    return (
      "{" +
      p.members
        .map((m, i) => m.name + ": " + literal(m, s.children![i]!))
        .join(", ") +
      "}"
    );
  const values = p.item
    ? s.children!.map((child) => literal(p.item!, child))
    : s.cells.map((v) =>
        p.file === "text" ||
        p.primitive === "CHAINE" ||
        p.primitive === "CARACTERE"
          ? JSON.stringify(v)
          : v,
      );
  if (!s.shape.length) return values[0]!;
  if (s.shape.length === 1) return "[" + values.join(", ") + "]";
  const cols = s.shape[1]!;
  return (
    "[" +
    Array.from(
      { length: s.shape[0]! },
      (_, i) => "[" + values.slice(i * cols, i * cols + cols).join(", ") + "]",
    ).join(", ") +
    "]"
  );
}
export function* generated(
  spec: NonNullable<Definition["generation"]>,
  contract?: RoutineInfo,
): Generator<TestInput> {
  if (contract && contract.parameters.length !== spec.fields.length)
    throw Error("Supply one generator per routine argument.");
  const random = randomSource(spec.seed);
  for (let n = 0; n < spec.count; n++) {
    const samples: ArgumentSample[] = [];
    for (const [i, f] of spec.fields.entries()) {
      const p = contract?.parameters[i];
      let sample: ArgumentSample;
      if ("shape" in f) {
        const parameter = p ?? {
          name: "input",
          byReference: false,
          type: "entier",
          primitive: "ENTIER" as const,
          bounds: f.shape.map(() => ({ lower: "1", upper: "4096" })),
        };
        if (
          f.unique &&
          (!["ENTIER", "REEL"].includes(parameter.primitive ?? "") ||
            f.shape.length !== 1)
        )
          throw Error("Unique values require a numeric vector.");
        if (!parameter.primitive && (f.pattern !== "random" || f.unique))
          throw Error("Choose random for structured values.");
        sample = generateSample(parameter, f.shape, f, undefined, random);
      } else {
        let raw: string;
        if ("literal" in f) raw = f.literal;
        else {
          const index = "lengthOf" in f ? f.lengthOf : f.itemOf;
          const source = samples[index];
          if (!source || source.nil)
            throw Error("Links must point to an earlier non-nil field.");
          if ("lengthOf" in f) {
            if (source.shape[f.axis] === undefined)
              throw Error("Unknown size axis.");
            raw = String(source.shape[f.axis]);
          } else {
            if (!source.cells.length || !source.shape.length)
              throw Error(
                "Choose an item from a nonempty primitive collection.",
              );
            raw = source.cells[Math.floor(random() * source.cells.length)]!;
            if (p?.primitive === "CHAINE" || p?.primitive === "CARACTERE")
              raw = JSON.stringify(raw);
          }
        }
        sample = p ? paste(p, raw) : { shape: [], cells: [raw] };
      }
      samples.push(canonical(sample));
    }
    if (contract) {
      const input =
        contract.name +
        "(" +
        samples.map((s, i) => literal(contract.parameters[i]!, s)).join(", ") +
        ")";
      yield { input, invocation: { name: contract.name, args: samples } };
    } else yield { input: samples.flatMap((s) => s.cells).join("\n") };
  }
}
