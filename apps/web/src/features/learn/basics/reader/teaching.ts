import type { Text } from "../../course.js";
import { note, type Block, type Page } from "./model.js";
import type { PageId } from "./curriculum.js";
import { schoolGuides } from "./schoolGuides.js";
import { foundationGuides } from "./foundationGuides.js";
import { valueGuides } from "./valueGuides.js";
import { linkGuides } from "./linkGuides.js";
import { extraBlocks, afterExample } from "./examples.js";
import { coaching } from "./coaching.js";
// Small worked starts for single-field questions, including their review variants.
function singleFieldStart(label: string, sample: string) {
  switch (label) {
    case "T":
      return "T[…].prog[…]";
    case "C(n)":
      return "C(2) = 1 + C(1) + C(0)\nC(n) = 1 + … + …";
    case "Order":
      return "U(n−k) → k\nMax(k₁, k₂, …) → …";
    case "U(n+1)":
      return sample[0] === "0" ? "0 → 01\n01…" : "1 → 10\n10…";
    case "n":
      return (
        sample.split("\n")[1] + "  ≤  " + sample.split("\n")[0]?.slice(2) + " ?"
      );
    case "Facteurs(n)":
      return sample + " MOD 2 = …\n" + sample + " MOD 3 = …";
    case "Base 2":
      return sample + " MOD 2 → …\n" + sample + " DIV 2 → …";
    case "Base 10":
      return (
        "0 × " +
        (sample.endsWith("₂") ? "2" : "16") +
        " + " +
        sample[0] +
        " → …"
      );
    case "i":
      return sample.split(" ")[0] + " ≤ 0.00001 ?";
    case "Area":
      return "h × (y₀ + y₁) = …";
    case "jours":
      return "4, 6, 9, 11 → 30\n2 → 28 + …";
    case "SOLDE":
      return "42 → 50\n" + sample.split("|")[0] + " → …";
    case "Squares":
      return "Min(8 − i, 8 − j) = …";
    default:
      return label + " → …";
  }
}

export type Guides = Partial<
  Record<
    PageId,
    { heading?: Text; intro: Text; example: Block; conclusion: Text }
  >
>;
const guides: Guides = {
  ...schoolGuides,
  ...foundationGuides,
  ...valueGuides,
  ...linkGuides,
};

// Extend only lesson explanations. The assessment pairs, IDs and saved
// question positions stay independent of the number of worked examples.
export function teach(pages: Record<PageId, Page>) {
  for (const id of Object.keys(pages) as PageId[]) {
    const page = pages[id];
    const first = page.concepts[0]!;
    const help = coaching[id];
    if (help) {
      const target = page.concepts[help.concept ?? 0]!;
      target.workedHint = help.step;
      for (const question of target.questions)
        question.fieldFeedback = help.feedback;
    }
    const guide = guides[id];
    if (guide) {
      if (guide.heading) first.heading = guide.heading;
      first.explanation = guide.intro;
      // A legacy activity intro included a one-sentence example in slot 0.
      // Keep subsequent syntax listings and notes that specify constraints.
      const syntax =
        first.blocks[0]?.kind === "note" ? first.blocks.slice(1) : first.blocks;
      first.blocks = [
        guide.example,
        note(...guide.conclusion),
        ...(id === "facDeclare" || id === "calls" ? [] : syntax),
      ];
    }
    if (extraBlocks[id]) first.blocks.push(...extraBlocks[id]!);
    const next = page.concepts[1] ?? first;
    if (afterExample[id]) next.blocks.push(...afterExample[id]!);
    for (const c of page.concepts)
      for (const q of c.questions) {
        if (!q.code && !q.choices && q.labels?.length === 1 && q.sample)
          q.scaffold = singleFieldStart(q.labels[0]![0], q.sample);
      }
  }
}
