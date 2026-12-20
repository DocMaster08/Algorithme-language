import { z } from "zod";
import { methods, type Method } from "@algo/grading";
import { patterns, type Pattern } from "@algo/testing";

const text = z.string().trim().min(1).max(12000);
const pair = z.tuple([text, text]);
const key = z
  .string()
  .min(1)
  .max(128)
  .refine((name) => !["__proto__", "constructor", "prototype"].includes(name));
const value = z.union([z.string(), z.record(key, z.string())]);
const expected = z.strictObject({
  output: z.string().optional(),
  returns: value.optional(),
  changes: z.record(key, value).optional(),
  files: z.record(key, value).optional(),
});
const input = z.string().max(32000);
const example = z.strictObject({
  input,
  expect: expected,
  handles: z
    .record(
      key,
      z.strictObject({
        path: key,
        mode: z.enum(["closed", "read", "append", "write"]),
      }),
    )
    .optional(),
  textFiles: z
    .array(z.strictObject({ path: key, text: input }))
    .max(8)
    .optional(),
});
const field = z.union([
  z.strictObject({ literal: input }),
  z.strictObject({
    lengthOf: z.int().nonnegative(),
    axis: z.union([z.literal(0), z.literal(1)]).default(0),
  }),
  z.strictObject({ itemOf: z.int().nonnegative() }),
  z.strictObject({
    shape: z.array(z.int().min(0).max(4096)).max(2).default([]),
    min: z.int().default(0),
    max: z.int().default(99),
    pattern: z.enum(Object.keys(patterns) as Pattern[]).default("random"),
    unique: z.boolean().default(false),
  }),
]);
export const challengeSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    revision: z.int().positive(),
    id: z.string().regex(/^[a-z][a-z0-9-]{0,63}$/),
    title: pair,
    prompt: pair,
    explanation: pair,
    track: z.enum(["course", "bac", "fac"]),
    part: z.int().min(1).max(10),
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    mode: z.enum(["program", "routine"]),
    routine: key.optional(),
    methods: z.array(z.enum(Object.keys(methods) as Method[])).max(12),
    solution: z.string().min(1).max(40000),
    cases: z.array(example).min(1).max(32),
    generation: z
      .strictObject({
        version: z.literal(1),
        seed: z.int().min(0).max(4294967295),
        count: z.int().min(1).max(24),
        fields: z.array(field).min(1).max(20),
      })
      .optional(),
  })
  .superRefine((d, ctx) => {
    const issue = (message: string) =>
      ctx.addIssue({ code: "custom", message });
    if ((d.mode === "routine") !== !!d.routine)
      issue("Specify a routine name only for routines-only submissions.");
    if (d.track !== "course" && d.part > 7)
      issue("Unknown chapter for this track.");
    if (new Set(d.methods).size !== d.methods.length)
      issue("Duplicate method.");
    if (d.cases.length + (d.generation?.count ?? 0) > 32)
      issue("Use at most 32 cases.");
    for (const c of d.cases) {
      if (!Object.keys(c.expect).length)
        issue("Each explicit case needs an expectation.");
      if (
        d.mode === "program" &&
        (c.handles ||
          c.textFiles ||
          c.expect.output === undefined ||
          Object.keys(c.expect).length !== 1)
      )
        issue("Program cases require input and expect.output only.");
    }
  });
export type Definition = z.infer<typeof challengeSchema>;
export type Example = Definition["cases"][number];
export type Expectation = Example["expect"];
export const MAX_JSON_BYTES = 128000;
