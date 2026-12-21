import { z } from "zod";
import { listValues, persistent, saveValue } from "./storage.js";

export const recoveryPrefix = "generation.";
const recovery = z.strictObject({
  id: z.string(),
  time: z.number(),
  text: z.string(),
  track: z.enum(["course", "bac", "fac"]),
  reply: z.string(),
});
export type Recovery = z.infer<typeof recovery>;

export function recoveries() {
  return listValues(recoveryPrefix)
    .flatMap((value) => {
      const parsed = recovery.safeParse(value);
      return parsed.success ? [parsed.data] : [];
    })
    .sort((a, b) => b.time - a.time);
}

export function checkpoint(data: Recovery) {
  if (persistent()) saveValue(recoveryPrefix + data.id, JSON.stringify(data));
}
