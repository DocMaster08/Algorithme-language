import { chapters, steps, path, type StepId } from "./course.js";
import { isPage, isReview, pages, reviewTargets } from "./reader/curriculum.js";
import { hasExample } from "./course-examples.js";
import { stepRoute } from "./route.js";

// The production build serializes this projection. The rest of the application
// can link to lessons and validate progress without evaluating their bodies.
function summary(id: StepId) {
  const concepts = isPage(id) ? pages[id].concepts : [];
  const step = steps[id];
  return {
    href: stepRoute(id),
    example: hasExample(id),
    answer: step.answer,
    sizes: concepts.map((c) => c.questions.map((q) => q.answer.length)),
    covered: isReview(id)
      ? [...new Set(concepts.flatMap(reviewTargets))]
      : undefined,
    ...(isPage(id) ? {} : { start: step.start, success: step.success }),
  };
}
export const outline = {
  chapters,
  details: Object.fromEntries(path.map((id) => [id, summary(id)])) as Record<
    StepId,
    ReturnType<typeof summary>
  >,
};
