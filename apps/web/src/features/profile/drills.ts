import { topicFor } from "../learn/connections.js";
import { programRequest } from "../learn/trace-example.js";
import { callExamples } from "../playground/call-examples.js";
import { heapExamples } from "../playground/heap-examples.js";
import { structureExamples } from "../playground/structure-examples.js";
import { reasoningExamples } from "../playground/reason-examples.js";
import { scoreExample } from "../playground/score-example.js";
import type { Skill } from "../playground/revision.js";
import type { Text } from "../learn/course.js";
type Drill = {
  title: Text;
  hint: Text;
  lessons: [string, string];
  demo: { source: string; input: string };
  at: string;
};
const drills: Record<Skill, Drill> = {
  assignment: {
    title: ["Assignment order", "Ordre des affectations"],
    hint: [
      "Which copy of 5 is still in memory?",
      "Quelle copie de 5 reste en mémoire ?",
    ],
    lessons: ["assignment", "facArithmetic"],
    demo: reasoningExamples.swapGuess,
    at: "y ← x",
  },
  loop: {
    title: ["Loop boundaries", "Bornes des boucles"],
    hint: [
      "Check both parts of the stopping rule.",
      "Vérifie les deux parties de la condition.",
    ],
    lessons: ["positiveInput", "facSubtract"],
    demo: reasoningExamples.searchGuess,
    at: "TantQue",
  },
  condition: {
    title: ["Conditions", "Conditions"],
    hint: [
      "Follow each branch, especially when the score reaches five.",
      "Suis chaque branche, surtout quand le score atteint cinq.",
    ],
    lessons: ["boundaries", "facCalendar"],
    demo: scoreExample,
    at: "Si points",
  },
  output: {
    title: ["Printed values", "Valeurs affichées"],
    hint: [
      "Include the label and spaces in your answer.",
      "Pense au libellé et aux espaces dans ta réponse.",
    ],
    lessons: ["display", "facDeclare"],
    demo: scoreExample,
    at: "Écrire(",
  },
  index: {
    title: ["Array indices", "Indices de tableau"],
    hint: [
      "Find the first and last valid cells before swapping.",
      "Repère les premières et dernières cases valides avant l’échange.",
    ],
    lessons: ["cells", "facAbove"],
    demo: structureExamples.swap,
    at: "temp ← T[",
  },
  return: {
    title: ["Function returns", "Retours de fonction"],
    hint: [
      "Work back from the base case, one call at a time.",
      "Remonte depuis le cas de base, appel par appel.",
    ],
    lessons: ["calls", "facFrames"],
    demo: callExamples.recursive,
    at: "Retourner 0",
  },
  reference: {
    title: ["Parameters passed by Var", "Passage par Var"],
    hint: [
      "Identify the caller’s variable that will change.",
      "Identifie la variable de l’appelant qui va changer.",
    ],
    lessons: ["outputParameter", "facSwap"],
    demo: callExamples.passing,
    at: "cible ←",
  },
  pointer: {
    title: ["Shared addresses", "Adresses partagées"],
    hint: [
      "Check which pointers lead to the same value.",
      "Repère les pointeurs qui mènent à la même valeur.",
    ],
    lessons: ["facAlias", "facAlias"],
    demo: heapExamples.alias,
    at: "q^ ←",
  },
};
export function drillFor(skill: Skill, school: boolean) {
  const { title, hint, demo, at, lessons } = drills[skill];
  const topic = topicFor(lessons[school ? 0 : 1])!;
  const request = programRequest(demo.source, demo.input, school);
  const line =
    request.source.split("\n").findIndex((l) => l.trim().startsWith(at)) + 1;
  return { topic, request, line, title, hint };
}
