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

  factorialSum: project(
    ["Two calls, one function", "Deux appels, une fonction"],
    [
      "Read two integers from 0 through 8, one per line. Write a function that returns a factorial. Call it for each number and print only the sum of the two results.",
      "Lis deux entiers de 0 à 8, un par ligne. Écris une fonction qui renvoie une factorielle. Appelle-la pour chaque nombre puis affiche uniquement la somme des deux résultats.",
    ],
    [
      "Define the function before the algorithm. Set its local TDO scope to the function name. Start the product at 1.",
      "Définis la fonction avant l’algorithme. Choisis son nom comme portée de ses variables locales dans le TDO. Initialise le produit à 1.",
    ],
  ),
  orderFive: project(
    ["Five scores in order", "Cinq scores dans l’ordre"],
    [
      "Read five integer scores, one per line. Sort them using bubble or selection sort. Print all five in ascending order, one per line. Keep duplicates.",
      "Lis cinq scores entiers, un par ligne. Trie-les par bulles ou par sélection. Affiche les cinq scores dans l’ordre croissant, un par ligne. Garde les doublons.",
    ],
    [
      "The array runs from 0 to 4. If you compare neighbors, start the last pair at 3.",
      "Le tableau va de 0 à 4. Si tu compares des voisins, la dernière paire commence à 3.",
    ],
  ),
  firstMatch: project(
    ["First occurrence", "Première occurrence"],
    [
      "Read five unsorted integers into an array, then read the target as a sixth input. Print its first index starting at 0, or −1 if it is absent. Use one value per line.",
      "Lis cinq entiers non triés dans un tableau puis la cible en sixième entrée. Affiche son premier indice à partir de 0 ou −1 si elle est absente. Utilise une valeur par ligne.",
    ],
    [
      "Keep the original order. Start with −1 and stop updating the result after the first match.",
      "Garde l’ordre initial. Pars de −1 et cesse de modifier le résultat après la première égalité.",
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
  factorialSum: [
    ["3\n4", "30"],
    ["0\n0", "2"],
    ["1\n5", "121"],
    ["4\n4", "48"],
    ["8\n0", "40321"],
  ],
  orderFive: [
    ["8\n2\n6\n4\n3", "2\n3\n4\n6\n8"],
    ["5\n4\n3\n2\n1", "1\n2\n3\n4\n5"],
    ["1\n1\n2\n2\n3", "1\n1\n2\n2\n3"],
    ["10\n2\n2\n0\n10", "0\n2\n2\n10\n10"],
    ["4\n4\n4\n4\n4", "4\n4\n4\n4\n4"],
  ],
  firstMatch: [
    ["8\n2\n6\n2\n3\n2", "1"],
    ["9\n1\n6\n9\n1\n9", "0"],
    ["5\n1\n2\n8\n4\n4", "4"],
    ["2\n5\n3\n4\n6\n1", "-1"],
    ["3\n7\n0\n2\n8\n0", "2"],
  ],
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
