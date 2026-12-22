import { z } from "zod";
import { client } from "../../account/client.js";
import { t } from "../learn/journal.js";
import { validate } from "./local.js";
import { challengeSchema } from "@algo/challenge-engine";

export type Section = "public" | "mine" | "queue" | "reports";
const pair = z.tuple([z.string(), z.string()]);
const status = z.enum([
  "pending",
  "published",
  "rejected",
  "returned",
  "withdrawn",
  "hidden",
]);
export type PublicationStatus = z.infer<typeof status>;
const common = z.object({
  id: z.uuid(),
  track: z.enum(["course", "bac", "fac"]),
  submitted: z.string(),
});
const summary = common.extend({
  title: pair,
  prompt: pair,
  part: z.int(),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  mode: z.enum(["program", "routine"]),
  status,
  note: z.string().nullable(),
});
const report = common.extend({ target: z.string(), reason: z.string() });
export type Summary = z.infer<typeof summary>;
export type Report = z.infer<typeof report>;
export const publicId = (id: string) => "community." + id;
export const isPublic = (id: string) => id.startsWith("community.");
export type Decision = Exclude<PublicationStatus, "pending">;
export const offline = () =>
  t(
    "Community is unavailable. Try again later. Your private work is safe.",
    "La communauté est indisponible. Réessaie plus tard. Ton travail privé est conservé.",
  );
const errors = () => ({
  duplicate_catalog: t(
    "A matching exercise already exists in the catalog.",
    "Un exercice identique existe déjà dans le catalogue.",
  ),
  duplicate_request: t(
    "The same prompt or solution is already published or awaiting review.",
    "Le même énoncé ou la même solution est déjà publié ou en attente.",
  ),
  invalid_definition: t(
    "Check the exercise text and examples.",
    "Vérifie le texte et les exemples.",
  ),
  daily_limit: t(
    "Daily limit reached. Please try again tomorrow.",
    "Limite journalière atteinte. Réessaie demain.",
  ),
  forbidden: t(
    "Sign in with an authorized account.",
    "Connecte-toi avec un compte autorisé.",
  ),
  outdated: t(
    "This item has changed. Refresh to see its status.",
    "Cet élément a changé. Actualise pour voir son état.",
  ),
  already_reported: t(
    "You already have an open report for this challenge.",
    "Ton signalement pour ce défi est déjà en attente.",
  ),
});
async function rpc(
  name: string,
  args: Record<string, unknown>,
  signal?: AbortSignal,
) {
  if (!client) throw Error(offline());
  const timeout = AbortSignal.timeout(15000);
  const { data, error } = await client
    .rpc("algo_community_" + name, args)
    .abortSignal(signal ? AbortSignal.any([timeout, signal]) : timeout);
  if (error) {
    const messages = errors();
    throw Error(
      Object.hasOwn(messages, error.message)
        ? messages[error.message as keyof typeof messages]
        : offline(),
    );
  }
  return data as unknown;
}
async function list<T extends { id: string }>(
  section: Section,
  schema: z.ZodType<T>,
  signal: AbortSignal,
) {
  const rows: T[] = [];
  let moderator = false;
  const result = z.object({ moderator: z.boolean(), items: z.array(schema) });
  while (true) {
    const data = result.parse(
      await rpc("list", { section, skip_count: rows.length }, signal),
    );
    moderator = data.moderator;
    rows.push(...data.items);
    if (data.items.length < 50) break;
  }
  return {
    moderator,
    items: [...new Map(rows.map((row) => [row.id, row])).values()],
  };
}
export const publications = (
  section: Exclude<Section, "reports">,
  signal: AbortSignal,
) => list(section, summary, signal);
export const reports = (signal: AbortSignal) => list("reports", report, signal);
export const submit = (candidate: unknown) => rpc("submit", { candidate });
export const decide = (id: string, decision: Decision, feedback = "") =>
  rpc("decide", { item_id: id, decision, feedback });
export const sendReport = (
  level: string,
  challenge_id: string,
  explanation: string,
) => rpc("report", { level, challenge_id, explanation });
export const resolveReport = (report_id: string) =>
  rpc("resolve", { report_id });
export async function definition(
  id: string,
  review: boolean,
  signal: AbortSignal,
) {
  const raw = await rpc("get", { item_id: id, review }, signal);
  if (!raw) throw Error(errors().outdated);
  return challengeSchema.parse(raw);
}
export async function openPublic(id: string, signal: AbortSignal) {
  const uuid = z.uuid().parse(id.slice("community.".length));
  const p = await validate(await definition(uuid, false, signal), signal);
  if (!p || signal.aborted) return;
  return { ...p, id };
}
