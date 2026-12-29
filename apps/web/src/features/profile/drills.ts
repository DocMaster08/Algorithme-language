import { topicFor } from "../learn/connections.js";
import { programRequest } from "../learn/trace-example.js";
import { callExamples } from "../playground/call-examples.js";
import { heapExamples } from "../playground/heap-examples.js";
import { structureExamples } from "../playground/structure-examples.js";
import { reasoningExamples } from "../playground/reason-examples.js";
import { scoreExample } from "../playground/score-example.js";
import { promptId, type Skill } from "../playground/revision.js";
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
// Each alternative changes the operation, boundary or data flow. Merely
// changing the numbers would rehearse the same question.
const alternatives: Record<Skill, Pick<Drill, "demo" | "at" | "hint">> = {
  assignment: {
    demo: {
      source: `Algorithme Cumul
Var
    x, y : Entier
Début
    x ← 4
    y ← x + 3
    x ← y - x
    Écrire(x)
Fin`,
      input: "",
    },
    at: "x ← y",
    hint: [
      "Use the old value of x on the right before replacing it.",
      "Utilise l’ancienne valeur de x à droite avant de la remplacer.",
    ],
  },
  loop: {
    demo: {
      source: `Algorithme Compteur
Var
    i : Entier
Début
    i ← 3
    TantQue i < 3 Faire
        i ← i + 1
    FinTantQue
    Écrire(i)
Fin`,
      input: "",
    },
    at: "TantQue",
    hint: [
      "At equality, does a strict comparison let the loop start?",
      "En cas d’égalité, une comparaison stricte permet-elle de commencer la boucle ?",
    ],
  },
  condition: {
    demo: {
      source: `Algorithme Intervalle
Var
    n : Entier
Début
    n ← 10
    Si (n ≥ 1) ET (n ≤ 10) Alors
        Écrire(n)
    FinSi
Fin`,
      input: "",
    },
    at: "Si ",
    hint: [
      "Check both ends of the interval, including equality.",
      "Teste les deux bornes de l’intervalle, sans oublier l’égalité.",
    ],
  },
  output: {
    demo: {
      source: `Algorithme Prix
Var
    prix : Entier
Début
    prix ← 6
    Écrire(prix * 2)
Fin`,
      input: "",
    },
    at: "Écrire(",
    hint: [
      "Evaluate the expression before writing the line.",
      "Évalue l’expression avant d’écrire la ligne.",
    ],
  },
  index: {
    demo: {
      ...structureExamples.swap,
      source: structureExamples.swap.source
        .replace("temp ← T[0]", "temp ← T[4 - 1]")
        .replace("T[0] ← T[4]", "T[3] ← T[4]"),
    },
    at: "temp ←",
    hint: [
      "Evaluate the index first, then read that cell.",
      "Calcule d’abord l’indice, puis lis la case correspondante.",
    ],
  },
  return: {
    demo: {
      source: `Algorithme Produit
Début
    Écrire(Double(6))
Fin

Fonction Double(n : Entier) : Entier
Début
    Retourner 2 * n
Fin`,
      input: "",
    },
    at: "Retourner",
    hint: [
      "Use the parameter in the current call frame.",
      "Utilise le paramètre de l’appel en cours.",
    ],
  },
  reference: {
    demo: {
      ...callExamples.passing,
      source: callExamples.passing.source
        .replace("cible + copie", "copie * 2")
        .replaceAll("Ajouter", "Doubler"),
    },
    at: "cible ←",
    hint: [
      "The copy has changed. Which value will the caller receive?",
      "La copie a changé. Quelle valeur l’appelant recevra-t-il ?",
    ],
  },
  pointer: {
    demo: {
      ...heapExamples.alias,
      source: heapExamples.alias.source.replace("q^ ← 9", "q^ ← p^ + 2"),
    },
    at: "q^ ←",
    hint: [
      "Read through p before updating the same cell through q.",
      "Lis la valeur via p avant de modifier la même case via q.",
    ],
  },
};
export function drillFor(skill: Skill, school: boolean, previous?: string) {
  const original = drills[skill];
  const { title, lessons } = original;
  const firstLine = original.demo.source
    .split("\n")
    .find((l) => l.trim().startsWith(original.at))!;
  const alternate = previous === promptId(firstLine);
  const { demo, at, hint } = alternate ? alternatives[skill] : original;
  const topic = topicFor(lessons[school ? 0 : 1])!;
  const request = programRequest(demo.source, demo.input, school);
  const line =
    request.source.split("\n").findIndex((l) => l.trim().startsWith(at)) + 1;
  return { topic, request, line, title, hint, alternate };
}
