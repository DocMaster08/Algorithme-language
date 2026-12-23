# Local challenge definitions

Open **Challenges → My exercises → Import JSON** and choose an example. You can also paste one JSON object or load a file, then choose **Check and open**. The examples below are complete definitions. Copy one and change its ID to start a new exercise.

| Example                                                       | Submission      | What it checks                                                 |
| ------------------------------------------------------------- | --------------- | -------------------------------------------------------------- |
| [Larger value](../examples/challenges/larger.json)            | V1 full program | Two input lines, one output, a condition and negative values   |
| [Recursive sum](../examples/challenges/triangular.json)       | V1 function     | A base case and a recursive result                             |
| [Raise every value](../examples/challenges/raise-values.json) | V2 procedure    | The entire array after the call, including an unchanged suffix |

**Run code** uses the editable input. **Check all cases** always replays the authored examples and seeded cases. **Give up and see solution** reveals the reference and explanation while keeping the draft. Returning to **My exercises** shows the saved status of each revision.

## Authoring

Use `schemaVersion: 1` and a positive integer `revision`. The `id` starts with a lowercase letter and can contain lowercase letters, digits and hyphens, up to 64 characters. Use a new revision for a change to an existing exercise. Reopening the same definition resumes the saved draft.

- Supply `title`, `prompt` and `explanation` as pairs of plain text in English and French, in that order. Explain the constraints, required method and exact expected result in the prompt.
- Set `track` to `course` (3ème SI, parts 1–10), `bac` (parts 1–7) or `fac` (parts 1–7). Set `part` to the prerequisite chapter in that track. The first two tracks use V1 and the last uses V2. Difficulty is 1, 2 or 3.
- Set `mode` to `program` or `routine`. Use a complete Algorithme reference in `solution`, with inline declarations even in V1. In routine mode, include shared declarations and routines only, and set `routine` to the exact entry point name. The editor supplies shared declarations and the signature. Learners may rename parameters and add helper routines. The checker verifies types, parameter order, reference modes and the return type.
- Select method IDs in `methods` or use an empty array. Supply at least one independently worked example in `cases`. The first one is visible. Use at least three distinct inputs in total, with at most 32 cases including generation. Include boundary conditions and counterexamples to plausible wrong solutions.
- The [runtime schema](../packages/challenge-engine/src/schema.ts) rejects unknown fields and versions. The browser accepts at most 128,000 bytes per definition. Validation and individual runs use worker time limits of ten seconds each. Keep tests small.

## Writing cases

For a program, give one input value per line. The grader trims each output line and ignores surrounding whitespace.

```json
{ "input": "5\n3", "expect": { "output": "5" } }
```

For a routine, put a Playground quick call on the first line. Use quoted strings, record literals with named fields, lists and arrays in brackets, or `nil` for empty pointers. Additional lines feed `Lire`. The arguments are decoded as data. No wrapper program is needed.

```json
{
  "input": "Ajouter([2, 5, 9], 2, 3)",
  "expect": { "changes": { "T": { "1": "5", "2": "8", "3": "9" } } }
}
```

A list node has one self-pointer, or two directional self-pointers such as `prec` and `suiv`, `précédent` and `suivant`, or `prev` and `next`. Their declaration order is immaterial. Supply the payloads in forward order. The runner builds both links and checks backward pointers by node identity. A changed head must point back to `nil`. Worksheet notation `{6 2 4}` is accepted in a list position. Other recursive records, such as trees with `left` and `right`, keep their named fields. Vector inputs describe linear chains only. They cannot express cycles or arbitrary shared nodes across arguments.

Write scalar results as strings, including numbers and booleans. For a complete composite value, supply a literal string just as in a routine call. The engine decodes this expectation against the declared type independently of the reference program. For example, `"changes": {"L": "[1,5]"}` checks a two-node list if L is a list head. Scalars of type string stay literal. Sparse outputs can still map snapshot paths to strings. Array keys use the declared indices, matrix keys look like `"1,2"`, and record keys look like `".note"`. The checker compares all observable results together. Omit fields that do not apply.

| Field     | Meaning                                                                                                                                   |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `returns` | The function result, including zero or an empty string                                                                                    |
| `changes` | The final value of each non-file Var parameter and any mutated shared pointer storage, keyed by the reference signature's parameter names |
| `files`   | Final virtual file contents by path, including seeded files                                                                               |
| `output`  | Printed output, empty by default in routine mode                                                                                          |

File parameters default to read mode and a path formed from the parameter name plus `.txt` or `.dat`. Use `handles` to override a path or set `closed`, `read`, `append` or `write`. Use `textFiles` for additional named inputs, an array of objects with `path` and `text`. Every run has a fresh virtual filesystem.

```json
{
  "input": "Ajouter(\"abc\")",
  "handles": { "f": { "path": "test.txt", "mode": "append" } },
  "expect": { "files": { "test.txt": "abchi\n" } }
}
```

## Repeatable extra cases

Optional `generation` uses version 1, an unsigned 32-bit seed, a count from 1 to 24 and up to 20 fields. Each routine argument takes one field. A program takes flattened integer values or literal input lines. For a search routine with arguments T, n and target, the following picks a target present in each generated array. Add explicit examples with missing targets.

```json
{
  "version": 1,
  "seed": 137,
  "count": 5,
  "fields": [
    {
      "shape": [20],
      "min": -100,
      "max": 100,
      "pattern": "ascending",
      "unique": true
    },
    { "lengthOf": 0 },
    { "itemOf": 0 }
  ]
}
```

Indices refer to earlier fields, starting at zero. For matrices, use `axis: 1` with `lengthOf` to obtain the column count. A `literal` supplies a fixed value. Shape defaults to a scalar. Numeric bounds default to 0 and 99. Use `unique` for numeric vectors. Patterns include random, ascending, descending, same, duplicates, almost, identity, symmetric, diagonal, upper and lower. Availability depends on type and dimensions.

## Validation and method checks

`@algo/challenge-engine` exports `prepareChallenge(raw)`, `grade(prepared, source)` and `evaluate` for a single run. Run untrusted programs inside a worker with cancellation and a timeout. Preparation compiles the reference, verifies the explicit examples, runs extra inputs to derive expected answers, rejects executed random calls and checks the reference against the requested methods. Validation errors stop import before the definition is saved.

`@algo/grading` follows operations that contribute to results. Choose up to twelve distinct [method IDs](../packages/algo-grading/src/index.ts).

- Data and control flow include `input`, `array`, `matrix`, `record`, `character`, `loop`, `branch`, `digits`, `multiplication` and `iterative`.
- Calls include `function`, `procedure`, `recursion`, `recursiveFunction`, `recursiveProcedure`, `byReference` and `twoReferences`.
- Algorithms and storage include `sort`, `binarySearch`, `stack`, `traversal`, `linked`, `linkedTraversal`, `allocation`, `readFile`, `writeFile`, `binaryFile` and `textFile`.

For `binarySearch`, include at least two off-center probes on long arrays. The routine check uses lengths of at least 16. Full programs use the catalog convention of 31 entries plus size and target. For list traversal without construction choose `linkedTraversal`. The `linked` rule also looks for allocations and links.

A method check is a heuristic. Extra answers come from the supplied solution, so a mistake shared by the solution and examples can survive validation. Local results are provisional.

## Storage and publication

The browser stores validated definitions in IndexedDB under `algo.private.definitions.v1.local.<id>.<revision>` and work under `algo.challenges.v1.local.<id>.<revision>`. Existing catalog IDs and progress keys stay unchanged. Clearing site data removes local work. Keep your JSON files for reuse in another browser.

JSON import and grading run locally. The optional [exercise assistant](EXERCISE-ASSISTANT.md) generates proposals for the same engine. Local exercises never enter the shared catalog automatically. Future publication requires author opt-in and manual review.

## Collection backups

A collection JSON file uses `kind: "algo-collection"`, `version: 1`, a name and an ordered array of questions. Each question has a complete definition and a `needs` array of zero-based indices pointing to earlier routines in the same track. The browser can include progress, attempts and the identifier of the last accepted check. The [transfer module](../apps/web/src/features/challenges/transfer.ts) validates the bundle and commits it in one transaction.

The compiler accepts earlier routine sources as separate units. V1 tables are assembled per unit. Identical shared types and constants are merged. Duplicate routine definitions and conflicting declarations fail regular semantic checks. The grader inspects execution evidence for each required routine across the test suite. [Try the connected example](EXERCISE-ASSISTANT.md#connected-collections).
