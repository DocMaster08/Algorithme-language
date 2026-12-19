import type { DeclarationRow } from "@algo/core";
import type { Text } from "../course.js";
import type { StepId } from "./course.js";
import { step } from "./step.js";

function project(title: Text, prompt: Text, hint: Text) {
  return step(
    title,
    prompt,
    [],
    [
      "Write the entire algorithm, including its name, body and declarations. Check all cases to finish.",
      "Écris tout l’algorithme, y compris son nom, son corps et ses déclarations. Vérifie tous les cas pour terminer.",
    ],
    hint,
    [
      "Compare your output with the example.",
      "Compare ton résultat à l’exemple.",
    ],
    [
      "All tests passed. Your program is saved in this browser.",
      "Tous les tests ont réussi. Ton programme est enregistré dans ce navigateur.",
    ],
  );
}
export const projectSteps = {
  duration: project(
    ["A timer in hours and minutes", "Un minuteur en heures et minutes"],
    [
      "Read a nonnegative number of minutes. Display the number of whole hours on one line and the remaining minutes on the next, without labels.",
      "Lis un nombre entier de minutes positif ou nul. Affiche le nombre d’heures entières sur une ligne, puis les minutes restantes sur la suivante, sans texte.",
    ],
    [
      "How many full groups of 60 fit? What is left over?",
      "Combien de groupes complets de 60 peux-tu former ? Que reste-t-il ?",
    ],
  ),
  ticket: project(
    ["The ticket office", "La billetterie"],
    [
      "Read an age in whole years. The ticket costs 4 dinars for ages under 12, 8 dinars from 12 through 59, and 5 dinars from 60 onwards. Display only the price.",
      "Lis un âge en années entières. Le billet coûte 4 dinars avant 12 ans, 8 dinars de 12 à 59 ans et 5 dinars à partir de 60 ans. Affiche uniquement le prix.",
    ],
    [
      "Test the ages just below and just above each price change.",
      "Teste les âges juste avant et après chaque changement de tarif.",
    ],
  ),
  tally: project(
    ["Count the positive readings", "Compte les mesures positives"],
    [
      "Read a positive integer n, then n integer temperatures, one per line. Use a loop and display only how many temperatures are strictly above zero.",
      "Lis un entier strictement positif n, puis n températures entières, une par ligne. Utilise une boucle et affiche uniquement le nombre de températures strictement positives.",
    ],
    [
      "Keep a separate count of readings above zero. What should the count be before reading the first temperature?",
      "Compte séparément les mesures supérieures à zéro. Que vaut le compteur avant de lire la première température ?",
    ],
  ),
  reverseWeek: project(
    ["A week in reverse", "La semaine à l’envers"],
    [
      "Store seven daily prices in an integer array, one input per line. Display them from the last day to the first, one price per line, without labels.",
      "Stocke sept prix journaliers dans un tableau d’entiers, à raison d’un prix par ligne. Affiche-les du dernier jour au premier, un prix par ligne, sans texte.",
    ],
    [
      "Read all seven prices before printing. Which index holds the last day? Use Pas -1 before Faire to count down.",
      "Lis les sept prix avant l’affichage. Quel indice correspond au dernier jour ? Place Pas -1 avant Faire pour décompter.",
    ],
  ),
};
export type ProjectId = keyof typeof projectSteps;
export const isProject = (id: StepId): id is ProjectId =>
  Object.hasOwn(projectSteps, id);
export interface Draft {
  source: string;
  input: string;
  declarations: DeclarationRow[];
}
export function restoreDraft(value: unknown): Draft {
  const draft = value as Partial<Draft> | null;
  const declarations = Array.isArray(draft?.declarations)
    ? draft.declarations.filter(
        (row) =>
          row &&
          (row.table === "TDO" || row.table === "TDNT") &&
          typeof row.name === "string" &&
          typeof row.definition === "string" &&
          typeof row.scope === "string",
      )
    : [];
  return {
    source: typeof draft?.source === "string" ? draft.source : "",
    input: typeof draft?.input === "string" ? draft.input : "",
    declarations,
  };
}

export const projectCases: Record<ProjectId, [string, string][]> = {
  duration: [
    ["135", "2\n15"],
    ["0", "0\n0"],
    ["59", "0\n59"],
    ["60", "1\n0"],
    ["61", "1\n1"],
    ["1500", "25\n0"],
  ],
  ticket: [
    ["15", "8"],
    ["0", "4"],
    ["11", "4"],
    ["12", "8"],
    ["59", "8"],
    ["60", "5"],
    ["83", "5"],
  ],
  reverseWeek: [
    ["8\n3\n5\n6\n1\n9\n4", "4\n9\n1\n6\n5\n3\n8"],
    ["1\n2\n3\n4\n5\n6\n7", "7\n6\n5\n4\n3\n2\n1"],
    ["0\n0\n0\n0\n0\n0\n25", "25\n0\n0\n0\n0\n0\n0"],
    ["23\n5\n23\n5\n0\n5\n0", "0\n5\n0\n5\n23\n5\n23"],
    [
      "12500\n5410\n3000\n4320\n10235\n44500\n2000",
      "2000\n44500\n10235\n4320\n3000\n5410\n12500",
    ],
  ],
  tally: [
    ["5\n3\n-2\n0\n4\n7", "3"],
    ["1\n0", "0"],
    ["1\n8", "1"],
    ["3\n-3\n-2\n-1", "0"],
    ["4\n1\n2\n3\n4", "4"],
    ["6\n0\n-1\n1\n2\n0\n-3", "2"],
  ],
};
export const normalizeOutput = (s: string) =>
  s
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .join("\n");
