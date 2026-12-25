import type { Text } from "../../course.js";
import { note, type Block, type Page } from "./model.js";
import type { PageId } from "./curriculum.js";
import { schoolGuides } from "./schoolGuides.js";
import { foundationGuides } from "./foundationGuides.js";
import { valueGuides } from "./valueGuides.js";
import { linkGuides } from "./linkGuides.js";
import { extraBlocks, afterExample } from "./examples.js";
import { coaching } from "./coaching.js";
import { practiceLinks } from "./practice-links.js";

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
    const links = practiceLinks[id];
    if (links) page.concepts.at(-1)!.blocks.push(...links);
  }
}
